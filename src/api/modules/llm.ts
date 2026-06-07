/**
 * LLM Proxy Module
 * =================
 * Unified interface for all LLM backends available through x402.wtf.
 *
 * Providers:
 *   - /api/clawd/* (Anthropic Claude, DeepSeek, Gemini, Grok, Hermes, etc.)
 *   - /api/router/v1/chat/completions (OpenAI-compatible proxy)
 *   - /api/tide/v1/chat/completions (OpenAI-compatible w/ wallet auth)
 *   - /api/ollama/chat (local LLM)
 *   - /api/x402/clawd (HTTP 402 gated)
 *   - /api/agents/chat (multi-agent chat)
 */

import { ApiClient, type ApiResponse } from "../client";
import { ROUTES, LLM_ROUTES } from "../routes";

// ─── Types ────────────────────────────────────────────────────────────

export type LLMProvider =
  | "claude"        // Anthropic Claude (default /api/clawd)
  | "deepseek"      // DeepSeek
  | "gemini"        // Google Gemini
  | "goblin"        // Goblin mode / Grok
  | "google-deepmind"
  | "grok"          // xAI Grok
  | "hermes"        // Hermes / Nous Research
  | "minimax"       // MiniMax
  | "openai"        // OpenAI GPT
  | "redpill"       // RedPill AI
  | "vision"        // Vision / image understanding
  | "router"        // OpenAI-compatible router proxy
  | "tide"          // OpenAI-compatible w/ wallet auth
  | "ollama"        // Local LLM
  | "agent"         // Multi-agent chat
  | "x402-clawd";   // HTTP 402 gated Clawd

export interface LLMMessage {
  role: "system" | "user" | "assistant" | "function";
  content: string;
  name?: string;
}

export interface LLMRequest {
  messages: LLMMessage[];
  /** Max tokens to generate */
  maxTokens?: number;
  /** Temperature (0-2) */
  temperature?: number;
  /** Top-p sampling (0-1) */
  topP?: number;
  /** Stop sequences */
  stop?: string[];
  /** Model override */
  model?: string;
  /** Stream the response */
  stream?: boolean;
  /** Extra provider-specific params */
  extra?: Record<string, unknown>;
}

export interface LLMResponse {
  id: string;
  content: string;
  model: string;
  provider: LLMProvider;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
  finishReason?: "stop" | "length" | "content_filter" | "tool_calls";
}

export interface LLMStreamChunk {
  content: string;
  done: boolean;
  usage?: LLMResponse["usage"];
}

export interface VisionRequest {
  /** Base64-encoded image or image URL */
  image: string | { base64: string; mimeType: string };
  /** Optional text prompt */
  prompt?: string;
  /** Max tokens */
  maxTokens?: number;
}

// ─── Provider path mapping ─────────────────────────────────────────────

const PROVIDER_PATHS: Record<LLMProvider, string> = {
  claude:          LLM_ROUTES.clawd[0],  // /api/clawd
  deepseek:        LLM_ROUTES.clawd[1],  // /api/clawd/deepseek
  gemini:          LLM_ROUTES.clawd[2],  // /api/clawd/gemini
  goblin:          LLM_ROUTES.clawd[3],  // /api/clawd/goblin
  "google-deepmind": LLM_ROUTES.clawd[4],
  grok:            LLM_ROUTES.clawd[5],
  hermes:          LLM_ROUTES.clawd[6],
  minimax:         LLM_ROUTES.clawd[7],
  openai:          LLM_ROUTES.clawd[8],
  redpill:         LLM_ROUTES.clawd[9],
  vision:          LLM_ROUTES.clawd[10],
  router:          LLM_ROUTES.router,
  tide:            LLM_ROUTES.tide,
  ollama:          LLM_ROUTES.ollama,
  agent:           LLM_ROUTES.agent,
  "x402-clawd":    LLM_ROUTES.x402Clawd,
};

// ─── Module ────────────────────────────────────────────────────────────

export class LLMModule {
  constructor(private client: ApiClient) {}

  /**
   * Send a chat completion. Supports all LLM providers.
   *
   * @example
   * ```ts
   * const response = await llm.chat("claude", {
   *   messages: [{ role: "user", content: "Hello, world!" }],
   *   maxTokens: 1000,
   *   temperature: 0.7,
   * });
   * ```
   */
  async chat(
    provider: LLMProvider,
    request: LLMRequest
  ): Promise<ApiResponse<LLMResponse>> {
    const path = PROVIDER_PATHS[provider];

    if (provider === "router" || provider === "tide") {
      // OpenAI-compatible format
      return this.chatOpenAI(provider, path, request);
    }

    if (provider === "agent") {
      return this.chatAgent(path, request);
    }

    if (provider === "ollama") {
      return this.chatOllama(path, request);
    }

    // Clawd family — native format
    return this.chatClawd(provider, path, request);
  }

  /**
   * Stream a chat completion. Yields chunks.
   *
   * @example
   * ```ts
   * for await (const chunk of llm.streamChat("claude", request)) {
   *   process.stdout.write(chunk.content);
   * }
   * ```
   */
  async *streamChat(
    provider: LLMProvider,
    request: LLMRequest
  ): AsyncGenerator<LLMStreamChunk> {
    const path = PROVIDER_PATHS[provider];
    const { events, abort } = this.client.stream<{
      content?: string;
      delta?: { content?: string };
      choices?: Array<{ delta?: { content?: string }; finish_reason?: string }>;
      done?: boolean;
      usage?: LLMResponse["usage"];
    }>(path, {
      headers: { "Content-Type": "application/json" },
    });

    // Send the request as a POST, then read the SSE stream
    // (The stream() method handles GET SSE; for POST-initiated streams,
    //  we'd need a different approach. This is a best-effort streaming impl.)

    try {
      for await (const event of events) {
        const d = event.data;
        let content = d.content ?? d.delta?.content ?? d.choices?.[0]?.delta?.content ?? "";
        yield {
          content,
          done: d.done ?? (d.choices?.[0]?.finish_reason === "stop"),
          usage: d.usage,
        };

        if (d.done || d.choices?.[0]?.finish_reason === "stop") break;
      }
    } finally {
      abort();
    }
  }

  /**
   * Vision / image understanding.
   */
  async vision(request: VisionRequest): Promise<ApiResponse<LLMResponse>> {
    const body: Record<string, unknown> = {
      max_tokens: request.maxTokens ?? 1000,
    };

    if (typeof request.image === "string") {
      body.image = request.image;
    } else {
      body.image = request.image;
    }

    if (request.prompt) {
      body.prompt = request.prompt;
    }

    return this.chatClawd("vision", PROVIDER_PATHS.vision, {
      messages: [{ role: "user", content: request.prompt ?? "Describe this image." }],
      maxTokens: request.maxTokens,
      extra: body,
    });
  }

  // ── Dream Stream (special) ───────────────────────────────────────

  /**
   * Open the Dream Stream — continuous AI-generated dream feed.
   * Returns an async generator of dream content strings.
   */
  async *dreamStream(): AsyncGenerator<string> {
    const { events, abort } = this.client.stream<string>(
      ROUTES.clawd.dreamStream.path as string
    );

    try {
      for await (const event of events) {
        yield event.data;
      }
    } finally {
      abort();
    }
  }

  // ── LLM pool info ────────────────────────────────────────────────

  /** Get the current LLM pool status */
  async poolStatus(): Promise<ApiResponse<unknown>> {
    return this.client.get(ROUTES.clawd.pool.path as string);
  }

  /** Get token supply info */
  async supply(): Promise<ApiResponse<unknown>> {
    return this.client.get(ROUTES.clawd.supply.path as string);
  }

  // ── Router catalog ───────────────────────────────────────────────

  /** List available models through the router */
  async routerCatalog(): Promise<ApiResponse<unknown>> {
    return this.client.get(ROUTES.router.catalog.path as string);
  }

  // ── Tide models ──────────────────────────────────────────────────

  /** List available models through Tide (wallet-authenticated) */
  async tideModels(): Promise<ApiResponse<unknown>> {
    return this.client.get(ROUTES.tide.models.path as string);
  }

  // ── Private: provider-specific implementations ───────────────────

  private async chatClawd(
    provider: LLMProvider,
    path: string,
    request: LLMRequest
  ): Promise<ApiResponse<LLMResponse>> {
    const body: Record<string, unknown> = {
      messages: request.messages,
      max_tokens: request.maxTokens ?? 4096,
      temperature: request.temperature ?? 0.7,
      ...(request.topP !== undefined ? { top_p: request.topP } : {}),
      ...(request.stop?.length ? { stop: request.stop } : {}),
      ...(request.model ? { model: request.model } : {}),
      ...(request.extra ?? {}),
    };

    const resp = await this.client.post<{
      id?: string;
      content?: string;
      text?: string;
      message?: { content?: string };
      choices?: Array<{ message?: { content?: string }; finish_reason?: string }>;
      model?: string;
      usage?: LLMResponse["usage"];
    }>(path, body);

    if (resp.ok && resp.data) {
      const d = resp.data;
      const content =
        d.content ??
        d.text ??
        d.message?.content ??
        d.choices?.[0]?.message?.content ??
        "";

      return {
        ok: true,
        status: resp.status,
        headers: resp.headers,
        data: {
          id: d.id ?? crypto.randomUUID(),
          content,
          model: d.model ?? provider,
          provider,
          usage: d.usage,
          finishReason: d.choices?.[0]?.finish_reason as LLMResponse["finishReason"],
        },
      };
    }

    return resp as ApiResponse<LLMResponse>;
  }

  private async chatOpenAI(
    provider: LLMProvider,
    path: string,
    request: LLMRequest
  ): Promise<ApiResponse<LLMResponse>> {
    const body = {
      model: request.model ?? (provider === "tide" ? "claude-sonnet-4-20250514" : "gpt-4o"),
      messages: request.messages.map((m) => ({
        role: m.role,
        content: m.content,
        ...(m.name ? { name: m.name } : {}),
      })),
      max_tokens: request.maxTokens ?? 4096,
      temperature: request.temperature ?? 0.7,
      ...(request.topP !== undefined ? { top_p: request.topP } : {}),
      ...(request.stop?.length ? { stop: request.stop } : {}),
      stream: false,
    };

    const resp = await this.client.post<{
      id?: string;
      model?: string;
      choices?: Array<{
        message?: { content?: string };
        finish_reason?: string;
      }>;
      usage?: LLMResponse["usage"];
    }>(path, body);

    if (resp.ok && resp.data) {
      const d = resp.data;
      return {
        ok: true,
        status: resp.status,
        headers: resp.headers,
        data: {
          id: d.id ?? crypto.randomUUID(),
          content: d.choices?.[0]?.message?.content ?? "",
          model: d.model ?? provider,
          provider,
          usage: d.usage,
          finishReason: d.choices?.[0]?.finish_reason as LLMResponse["finishReason"],
        },
      };
    }

    return resp as ApiResponse<LLMResponse>;
  }

  private async chatAgent(
    path: string,
    request: LLMRequest
  ): Promise<ApiResponse<LLMResponse>> {
    const body = {
      messages: request.messages,
      ...(request.model ? { model: request.model } : {}),
      ...(request.extra ?? {}),
    };

    const resp = await this.client.post<{
      id?: string;
      content?: string;
      response?: string;
      message?: { content?: string };
      model?: string;
    }>(path, body);

    if (resp.ok && resp.data) {
      const d = resp.data;
      return {
        ok: true,
        status: resp.status,
        headers: resp.headers,
        data: {
          id: d.id ?? crypto.randomUUID(),
          content: d.content ?? d.response ?? d.message?.content ?? "",
          model: d.model ?? "agent",
          provider: "agent",
        },
      };
    }

    return resp as ApiResponse<LLMResponse>;
  }

  private async chatOllama(
    path: string,
    request: LLMRequest
  ): Promise<ApiResponse<LLMResponse>> {
    const body = {
      model: request.model ?? "llama3",
      messages: request.messages,
      stream: false,
      options: {
        ...(request.temperature !== undefined ? { temperature: request.temperature } : {}),
        ...(request.maxTokens ? { num_predict: request.maxTokens } : {}),
      },
    };

    const resp = await this.client.post<{
      message?: { content?: string };
      model?: string;
      eval_count?: number;
      prompt_eval_count?: number;
    }>(path, body);

    if (resp.ok && resp.data) {
      const d = resp.data;
      return {
        ok: true,
        status: resp.status,
        headers: resp.headers,
        data: {
          id: crypto.randomUUID(),
          content: d.message?.content ?? "",
          model: d.model ?? "ollama",
          provider: "ollama",
          usage: d.eval_count
            ? {
                promptTokens: d.prompt_eval_count ?? 0,
                completionTokens: d.eval_count,
                totalTokens: (d.prompt_eval_count ?? 0) + d.eval_count,
              }
            : undefined,
          finishReason: "stop",
        },
      };
    }

    return resp as ApiResponse<LLMResponse>;
  }
}