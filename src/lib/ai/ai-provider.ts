"use server";

/**
 * LIKEFOOD — Central AI Provider (ChatGPT)
 * ────────────────────────────────────────
 * Single source of truth for ALL AI model calls.
 * Features: caching, timeout, retry, logging, smart model routing, structured output.
 *
 * USAGE:
 *   import { callGPT, callGPTJSON } from "@/lib/ai/ai-provider";
 *   const text = await callGPT("Summarize this product", { task: "summarize" });
 *   const json = await callGPTJSON<{ tags: string[] }>(prompt, { task: "tag" });
 *
 * Copyright (c) 2026 LIKEFOOD Team
 */

import OpenAI from "openai";
import { getAIClient, noteProviderFailure, resolveAIProvider, pickModel, samplingParams, type ModelTier } from "./ai-config";
import { logAIUsage } from "./ai-logger";
import { logger } from "@/lib/logger";
import { getCache, setCache } from "@/lib/cache";
import type { GPTCallOptions, GPTResult, AIHealthStatus } from "./ai-types";

// ─── Config ──────────────────────────────────────────────────

const MAX_RETRIES = 1;
const RETRY_DELAY_MS = 300;

/** Task → model tier. Actual model name depends on the active provider (Muse / OpenAI). */
const TASK_TIER_MAP: Record<string, ModelTier> = {
  chat: "default",
  chatbot: "default",
  summarize: "fast",
  recommend: "default",
  translate: "fast",
  classify: "fast",
  "review-summary": "fast",
  "health-check": "fast",
  combo: "default",
  advisor: "premium",
  "product-compare": "premium",
  "product-analysis": "premium",
  "admin-insight": "premium",
  "content-generation": "premium",
  "content-banner": "default",
  "content-email": "premium",
  "content-caption": "default",
  "behavior-insight": "default",
  premium: "premium",
};

/** Tasks that benefit from premium timeout */
const PREMIUM_TASKS = new Set(["product-analysis", "admin-insight", "content-generation", "content-email", "advisor", "product-compare", "premium"]);

// ─── Response Cache (Redis + In-Memory Fallback) ─────────────
// Uses Redis when available, falls back to in-memory Map

const CACHEABLE_TASKS = new Set(["summarize", "review-summary", "classify", "translate", "chatbot"]);
const CACHE_TTL_SECONDS = 300; // 5 minutes

// Simple cache key generator for Redis
function getCacheKey(prompt: string, task: string, model: string): string {
  // Simple hash - for cache keys, we don't need cryptographic security
  const str = `${task}:${model}:${prompt}`;
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return `ai:${task}:${model}:${Math.abs(hash).toString(36)}`;
}

// ─── API Key ─────────────────────────────────────────────────

export async function getAPIKey(): Promise<string> {
  return (await resolveAIProvider())?.apiKey ?? "";
}

// ─── Client ──────────────────────────────────────────────────
// Provider (Muse via Meta Model API, or OpenAI) is resolved in ./ai-config

// ─── Core: callGPT ───────────────────────────────────────────

/**
 * Central GPT call. Every AI module MUST use this.
 * Returns null if API unavailable / all retries exhausted.
 */
export async function callGPT(
  prompt: string,
  opts: GPTCallOptions = {}
): Promise<GPTResult | null> {
  const ai = await getAIClient();
  if (!ai) {
    console.warn("[AI_PROVIDER] ⚠️ No AI provider configured (set MODEL_API_KEY for Muse or OPENAI_API_KEY)");
    return null;
  }
  const { client, config } = ai;

  const task = opts.task ?? "";
  const model = pickModel(config, TASK_TIER_MAP[task] ?? "default", opts.model);
  const maxTokens = opts.maxTokens ?? 1000;
  const maxAttempts = opts.noRetry ? 1 : MAX_RETRIES + 1;
  const timeout = opts.timeoutMs ?? (PREMIUM_TASKS.has(task) ? config.premiumTimeoutMs : config.timeoutMs);
  const sampling = samplingParams(config, {
    maxTokens,
    temperature: opts.temperature ?? 0.55,
    topP: opts.topP,
    frequencyPenalty: opts.frequencyPenalty,
    presencePenalty: opts.presencePenalty,
    reasoningEffort: task === "health-check" || TASK_TIER_MAP[task] === "fast" ? "minimal" : undefined,
  });

  // Check cache for deterministic tasks (uses Redis when available)
  if (CACHEABLE_TASKS.has(task)) {
    const cacheKey = getCacheKey(prompt, task, model);
    try {
      const cached = await getCache<GPTResult>(cacheKey, "ai");
      if (cached) {
        logger.info(`[AI_PROVIDER] Cache hit | task=${task} | ${cached.text.length} chars`);
        return { ...cached, fromCache: true };
      }
    } catch (e) {
      logger.warn("[AI_PROVIDER] Cache read error", { error: e });
    }
  }

  const messages: OpenAI.ChatCompletionMessageParam[] = [];
  if (opts.systemMessage) {
    messages.push({ role: "system", content: opts.systemMessage });
  }
  messages.push({ role: "user", content: prompt });

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const start = Date.now();
    try {
      const completion = await client.chat.completions.create(
        { model, messages, ...sampling } as OpenAI.ChatCompletionCreateParamsNonStreaming,
        // Single retry layer: this loop retries; the SDK must not retry on top of it
        { timeout, maxRetries: 0 }
      );

      const text = completion.choices[0]?.message?.content?.trim() ?? "";
      const latencyMs = Date.now() - start;

      logger.info(
        `[AI_PROVIDER] ${task || "unknown"} | model=${model} | ${latencyMs}ms | ${text.length} chars | tokens=${completion.usage?.total_tokens ?? "?"} | attempt=${attempt}`
      );

      const result: GPTResult = {
        text,
        model,
        usage: completion.usage
          ? {
              prompt_tokens: completion.usage.prompt_tokens,
              completion_tokens: completion.usage.completion_tokens,
              total_tokens: completion.usage.total_tokens,
            }
          : undefined,
        latencyMs,
      };

      // Cache deterministic results (uses Redis when available)
      if (CACHEABLE_TASKS.has(task) && text.length > 0) {
        try {
          await setCache(getCacheKey(prompt, task, model), result, { ttl: CACHE_TTL_SECONDS, prefix: "ai" });
        } catch (e) {
          logger.warn("[AI_PROVIDER] Cache write error", { error: e });
        }
      }

      // Auto-log usage (non-blocking)
      logAIUsage({
        task: task || "unknown",
        model,
        promptTokens: completion.usage?.prompt_tokens ?? 0,
        completionTokens: completion.usage?.completion_tokens ?? 0,
        totalTokens: completion.usage?.total_tokens ?? 0,
        latencyMs,
        success: true,
        userId: opts.userId,
        sessionId: opts.sessionId,
      }).catch(() => {});

      return result;
    } catch (err: unknown) {
      const latencyMs = Date.now() - start;
      const errMsg = err instanceof Error ? err.message : String(err);
      const isQuota = errMsg.includes("insufficient_quota") || errMsg.includes("429");
      const isTimeout = errMsg.includes("timeout") || errMsg.includes("ETIMEDOUT");

      logger.error(
        `[AI_PROVIDER] ❌ ${task || "unknown"} | model=${model} | ${latencyMs}ms | attempt=${attempt}/${maxAttempts} | ${errMsg.slice(0, 150)}`
      );

      // Bad key / no quota / unreachable: go straight to the backup provider when there is one
      if (noteProviderFailure(config, err) && !opts.failover) {
        const next = await resolveAIProvider();
        if (next && (next.apiKey !== config.apiKey || next.baseURL !== config.baseURL)) {
          return callGPT(prompt, { ...opts, failover: true });
        }
      }

      // Don't retry on quota errors
      if (isQuota) {
        logAIUsage({ task: task || "unknown", model, promptTokens: 0, completionTokens: 0, totalTokens: 0, latencyMs, success: false, error: "quota_exceeded", userId: opts.userId, sessionId: opts.sessionId }).catch(() => {});
        return null;
      }

      // Retry on timeout / transient errors
      if (attempt < maxAttempts && (isTimeout || !errMsg.includes("400"))) {
        await sleep(RETRY_DELAY_MS * attempt);
        continue;
      }

      // Log final failure
      logAIUsage({ task: task || "unknown", model, promptTokens: 0, completionTokens: 0, totalTokens: 0, latencyMs, success: false, error: errMsg.slice(0, 200), userId: opts.userId, sessionId: opts.sessionId }).catch(() => {});
      return null;
    }
  }

  return null;
}

// ─── callGPTJSON ─────────────────────────────────────────────

/**
 * Call GPT and parse the response as JSON.
 * Returns null if parsing fails or API unavailable.
 */
export async function callGPTJSON<T = Record<string, unknown>>(
  prompt: string,
  opts: GPTCallOptions = {}
): Promise<T | null> {
  const result = await callGPT(prompt, {
    ...opts,
    systemMessage: (opts.systemMessage ?? "") + "\nRespond ONLY with valid JSON. No markdown, no explanation.",
  });
  if (!result) return null;

  try {
    // Try to extract JSON from response (may have ```json wrapper)
    let text = result.text;
    const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) text = jsonMatch[1];
    // Or try raw array/object
    const rawMatch = text.match(/[\[{][\s\S]*[\]}]/);
    if (rawMatch) text = rawMatch[0];
    return JSON.parse(text) as T;
  } catch {
    logger.error(`[AI_PROVIDER] JSON parse failed for task=${opts.task}: ${result.text.slice(0, 100)}`);
    return null;
  }
}

// ─── Cache Management ────────────────────────────────────────

export async function clearAICache(): Promise<void> {
  // Redis cache is managed automatically with TTL
  logger.info("[AI_PROVIDER] Cache clear requested (Redis TTL-based)");
}

export async function getAICacheStats(): Promise<{ size: number; maxSize: number }> {
  // Redis manages its own size; report nominal values
  return { size: 0, maxSize: 1000 };
}

// ─── Health Check ────────────────────────────────────────────

export async function checkAIHealth(): Promise<AIHealthStatus> {
  const start = Date.now();
  const ai = await getAIClient();
  const provider = ai?.config.name ?? "none";
  const model = ai ? ai.config.models.fast : "none";

  try {
    const result = await callGPT("Say OK", {
      task: "health-check",
      maxTokens: 5,
      temperature: 0,
      noRetry: true,
    });

    const latencyMs = Date.now() - start;

    if (result) {
      return {
        ok: true,
        provider,
        model,
        latencyMs,
        quotaOk: true,
        timestamp: new Date().toISOString(),
      };
    }

    return {
      ok: false,
      provider,
      model,
      latencyMs,
      error: "No response from model",
      quotaOk: false,
      timestamp: new Date().toISOString(),
    };
  } catch (error) {
    return {
      ok: false,
      provider,
      model,
      latencyMs: Date.now() - start,
      error: error instanceof Error ? error.message : "Unknown error",
      quotaOk: false,
      timestamp: new Date().toISOString(),
    };
  }
}

// ─── Public API Key getter ───────────────────────────────────

export async function getOpenAIApiKey(): Promise<string> {
  return getAPIKey();
}

// ─── Utils ───────────────────────────────────────────────────

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ─── Streaming GPT ───────────────────────────────────────────

interface StreamCallbacks {
  onChunk: (chunk: string) => void;
  onComplete?: (result: { text: string; usage?: { prompt_tokens: number; completion_tokens: number; total_tokens: number } }) => void;
  onError?: (error: Error) => void;
}

export async function callGPTStream(
  prompt: string,
  opts: GPTCallOptions = {},
  callbacks: StreamCallbacks
): Promise<{ model: string; usage?: { prompt_tokens: number; completion_tokens: number; total_tokens: number } } | null> {
  const ai = await getAIClient();
  if (!ai) {
    callbacks.onError?.(new Error("AI provider not configured"));
    return null;
  }
  const { client, config } = ai;

  const task = opts.task ?? "";
  const model = pickModel(config, TASK_TIER_MAP[task] ?? "default", opts.model);
  const sampling = samplingParams(config, {
    maxTokens: opts.maxTokens ?? 2000,
    temperature: opts.temperature ?? 0.7,
    topP: opts.topP,
  });

  const messages: OpenAI.ChatCompletionMessageParam[] = [];
  if (opts.systemMessage) {
    messages.push({ role: "system", content: opts.systemMessage });
  }
  messages.push({ role: "user", content: prompt });

  try {
    const stream = await client.chat.completions.create(
      { model, messages, ...sampling, stream: true } as OpenAI.ChatCompletionCreateParamsStreaming
    );

    let fullText = "";
    let totalCompletionTokens = 0;

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content ?? "";
      if (content) {
        fullText += content;
        callbacks.onChunk(content);
        
        // Count tokens (approximate)
        totalCompletionTokens += content.split(/\s+/).length * 1.3;
      }
    }

    const result = {
      model,
      usage: {
        prompt_tokens: Math.ceil(prompt.length / 4),
        completion_tokens: Math.ceil(totalCompletionTokens),
        total_tokens: Math.ceil(prompt.length / 4) + Math.ceil(totalCompletionTokens),
      },
    };

    callbacks.onComplete?.({
      text: fullText,
      usage: result.usage,
    });

    return result;
  } catch (err) {
    const error = err instanceof Error ? err : new Error(String(err));
    console.error("[AI_PROVIDER] Stream error:", error);
    noteProviderFailure(config, err);
    callbacks.onError?.(error);
    return null;
  }
}
