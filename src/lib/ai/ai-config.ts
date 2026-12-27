/**
 * LIKEFOOD — AI provider configuration (server-only, NOT a "use server" module).
 *
 * Supports two OpenAI-compatible providers:
 *   - "muse"   → Meta Model API (https://dev.meta.ai) — Muse Spark / Ember / Wonder
 *   - "openai" → OpenAI (gpt-4o-mini / gpt-4o)
 *
 * Selection (first usable one wins, the others are kept as automatic backups):
 *   1. OpenAI key saved in Admin -> Settings -> Connections (always wins: it is what the admin typed last)
 *   2. AI_PROVIDER=muse|openai from the environment, otherwise Muse if a Muse key is set, else OpenAI
 *   3. The remaining configured provider
 * A provider that refuses the key, has no quota or cannot be reached is skipped for a short while.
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

/** Rejects empty values and copied placeholders such as "sk-proj-..." so they cannot hide a real key. */
const isUsableKey = (k: string) => k.length >= 20 && !k.includes("...");

function museConfig(): AIProviderConfig | null {
  const apiKey = env("MODEL_API_KEY") || env("MUSE_API_KEY");
  if (!apiKey) return null;
  const def = env("MUSE_MODEL") || "muse-spark-1.3";
  return {
    name: "muse",
    apiKey,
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

function openaiConfig(apiKey: string, baseURL?: string): AIProviderConfig | null {
  if (!isUsableKey(apiKey)) return null;
  return {
    name: "openai",
    apiKey,
    baseURL,
    models: { default: "gpt-4o-mini", premium: "gpt-4o", fast: "gpt-4o-mini" },
    reasoning: false,
    reasoningEffort: "",
    timeoutMs: 30_000,
    premiumTimeoutMs: 60_000,
  };
}

const signature = (c: AIProviderConfig) => `${c.name}|${c.baseURL ?? ""}|${c.apiKey}`;

/** Providers that just failed, by signature -> time until which they are skipped. A new key is a new signature. */
const skipUntil = new Map<string, number>();
const SKIP_MS = 2 * 60_000;

/**
 * Call after a failed request. Returns true when the provider itself is unusable (bad key, no quota,
 * unreachable), in which case the next getAIClient() picks a backup if there is one.
 */
export function noteProviderFailure(config: AIProviderConfig, err: unknown): boolean {
  const status = (err as { status?: number } | null)?.status;
  const code = (err as { code?: string | null } | null)?.code;
  const unreachable = err instanceof OpenAI.APIConnectionError && !(err instanceof OpenAI.APIConnectionTimeoutError);
  if (status !== 401 && status !== 403 && code !== "insufficient_quota" && !unreachable) return false;
  skipUntil.set(signature(config), Date.now() + SKIP_MS);
  return true;
}

async function configuredProviders(): Promise<AIProviderConfig[]> {
  const fromAdmin = openaiConfig(await getSystemSettingTrimmed("openai_api_key"));
  const fromEnv = openaiConfig(env("OPENAI_API_KEY"), env("OPENAI_BASE_URL") || undefined);
  const muse = museConfig();
  const envOrder = env("AI_PROVIDER").toLowerCase() === "openai" ? [fromEnv, muse] : [muse, fromEnv];
  return [fromAdmin, ...envOrder].filter((c): c is AIProviderConfig => c !== null);
}

export async function resolveAIProvider(): Promise<AIProviderConfig | null> {
  const all = await configuredProviders();
  const now = Date.now();
  return all.find((c) => (skipUntil.get(signature(c)) ?? 0) <= now) ?? all[0] ?? null;
}

let _client: OpenAI | null = null;
let _clientSig = "";

export async function getAIClient(): Promise<{ client: OpenAI; config: AIProviderConfig } | null> {
  const config = await resolveAIProvider();
  if (!config) return null;
  const sig = signature(config);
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
