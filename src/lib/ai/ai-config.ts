/**
 * LIKEFOOD — AI provider configuration (server-only, NOT a "use server" module).
 *
 * Supports two OpenAI-compatible providers:
 *   - "muse"   → Meta Model API (https://dev.meta.ai) — Muse Spark / Ember / Wonder
 *   - "openai" → OpenAI (gpt-4o-mini / gpt-4o)
 *
 * Selection:
 *   AI_PROVIDER=muse|openai   (explicit)
 *   otherwise: Muse if MODEL_API_KEY is set, else OpenAI.
 *
 * Muse env vars:
 *   MODEL_API_KEY       API key from dev.meta.ai (required for Muse)
 *   MUSE_BASE_URL       default https://api.meta.ai/v1
 *   MUSE_MODEL          default muse-spark-1.3   (chat, advisor, admin)
 *   MUSE_MODEL_FAST     default muse-ember-1.1   (summaries, classify, translate)
 *   MUSE_MODEL_PREMIUM  default = MUSE_MODEL     (e.g. muse-wonder-1.0)
 *   MUSE_REASONING_EFFORT default "low" for chat (minimal|low|medium|high|xhigh|max)
 */

import OpenAI from "openai";
import { getSystemSettingTrimmed } from "@/lib/system-settings";

export type AIProviderName = "muse" | "openai";
export type ModelTier = "default" | "premium" | "fast";

export interface AIProviderConfig {
  name: AIProviderName;
  apiKey: string;
  baseURL?: string;
  models: Record<ModelTier, string>;
  /** Muse models are reasoning models: no penalties/stop, use max_completion_tokens. */
  reasoning: boolean;
  reasoningEffort: string;
  timeoutMs: number;
  premiumTimeoutMs: number;
}

const env = (k: string) => (process.env[k] ?? "").trim();

export async function resolveAIProvider(): Promise<AIProviderConfig | null> {
  const museKey = env("MODEL_API_KEY") || env("MUSE_API_KEY");
  const explicit = env("AI_PROVIDER").toLowerCase();
  const useMuse = explicit ? explicit === "muse" : Boolean(museKey);

  if (useMuse) {
    if (!museKey) return null;
    const def = env("MUSE_MODEL") || "muse-spark-1.3";
    return {
      name: "muse",
      apiKey: museKey,
      baseURL: env("MUSE_BASE_URL") || "https://api.meta.ai/v1",
      models: {
        default: def,
        premium: env("MUSE_MODEL_PREMIUM") || def,
        fast: env("MUSE_MODEL_FAST") || "muse-ember-1.1",
      },
      reasoning: true,
      reasoningEffort: env("MUSE_REASONING_EFFORT") || "low",
      timeoutMs: 60_000,
      premiumTimeoutMs: 120_000,
    };
  }

  const openaiKey = env("OPENAI_API_KEY") || (await getSystemSettingTrimmed("openai_api_key")) || "";
  if (!openaiKey || openaiKey.startsWith("sk-proj-...")) return null;
  return {
    name: "openai",
    apiKey: openaiKey,
    baseURL: env("OPENAI_BASE_URL") || undefined,
    models: { default: "gpt-4o-mini", premium: "gpt-4o", fast: "gpt-4o-mini" },
    reasoning: false,
    reasoningEffort: "",
    timeoutMs: 15_000,
    premiumTimeoutMs: 30_000,
  };
}

let _client: OpenAI | null = null;
let _clientSig = "";

export async function getAIClient(): Promise<{ client: OpenAI; config: AIProviderConfig } | null> {
  const config = await resolveAIProvider();
  if (!config) return null;
  const sig = `${config.name}|${config.baseURL ?? ""}|${config.apiKey}`;
  if (!_client || _clientSig !== sig) {
    _client = new OpenAI({
      apiKey: config.apiKey,
      timeout: config.premiumTimeoutMs,
      maxRetries: 2, // SDK handles 429/5xx with backoff + Retry-After
      ...(config.baseURL ? { baseURL: config.baseURL } : {}),
    });
    _clientSig = sig;
  }
  return { client: _client, config };
}

/** Map a requested model (may be a legacy gpt-* name) to the active provider's model. */
export function pickModel(config: AIProviderConfig, tier: ModelTier, requested?: string): string {
  if (requested) {
    const isGpt = /^gpt-|^o\d/.test(requested);
    const isMuse = requested.startsWith("muse-");
    if (config.name === "openai" && isGpt) return requested;
    if (config.name === "muse" && isMuse) return requested;
    if (requested === "gpt-4o") return config.models.premium;
    if (requested === "gpt-4o-mini") return config.models.default;
  }
  return config.models[tier];
}

export interface SamplingOptions {
  maxTokens: number;
  temperature?: number;
  topP?: number;
  frequencyPenalty?: number;
  presencePenalty?: number;
  reasoningEffort?: string;
}

/**
 * Provider-specific sampling params.
 * Muse: reasoning models — penalties/stop unsupported, max_completion_tokens counts
 * reasoning tokens too (so we add headroom), temperature best left at default.
 */
export function samplingParams(config: AIProviderConfig, o: SamplingOptions): Record<string, unknown> {
  if (config.reasoning) {
    const effort = o.reasoningEffort || config.reasoningEffort;
    const headroom = effort === "minimal" ? 1000 : effort === "low" ? 3000 : 8000;
    return {
      max_completion_tokens: o.maxTokens + headroom,
      reasoning_effort: effort,
    };
  }
  return {
    max_tokens: o.maxTokens,
    ...(o.temperature !== undefined ? { temperature: o.temperature } : {}),
    ...(o.topP !== undefined ? { top_p: o.topP } : {}),
    ...(o.frequencyPenalty ? { frequency_penalty: o.frequencyPenalty } : {}),
    ...(o.presencePenalty ? { presence_penalty: o.presencePenalty } : {}),
  };
}
