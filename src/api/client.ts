/**
 * Core API Client for x402.wtf / ClawdBrowser
 * ============================================
 * Handles authentication, streaming (SSE), error recovery, and x402 payments.
 *
 * Canonical hosts:
 *   https://x402.wtf              (primary)
 *   https://ship.x402.wtf         (Open Builder)
 */

import { API_BASE, SHIP_BASE, type HttpMethod } from "./routes";

// ─── Types ────────────────────────────────────────────────────────────

export type ApiHost = "x402" | "ship";

export interface ClientConfig {
  /** Which host to target */
  host?: ApiHost;
  /** API key for platform auth */
  apiKey?: string;
  /** Session cookie for Better Auth */
  sessionCookie?: string;
  /** Wallet public key for SIWS */
  walletPubkey?: string;
  /** Request timeout in ms (default 30s) */
  timeoutMs?: number;
  /** Number of retries on 5xx / network error */
  retries?: number;
  /** x402 payment config (for auto-paying 402 responses) */
  x402?: {
    /** Max USDC amount in base units (6 decimals). "5000000" = $5.00 */
    maxPaymentAmount?: string;
    /** Whether to auto-retry on 402 (default: false — requires explicit opt-in) */
    autoRetry?: boolean;
  };
}

export interface ApiResponse<T = unknown> {
  ok: boolean;
  status: number;
  data?: T;
  error?: {
    code: string;
    message: string;
    category?: string;
  };
  /** Set if this was a 402 payment-required response */
  paymentRequired?: boolean;
  /** Raw payment-required details if 402 */
  paymentDetails?: {
    amount: string;
    token: string;
    network: string;
    payTo: string;
    resource: string;
  };
  headers: Record<string, string>;
}

export interface StreamEvent<T = unknown> {
  event: string;
  data: T;
  id?: string;
  retry?: number;
}

// ─── HTTP Error ────────────────────────────────────────────────────────

export class ApiError extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

// ─── Client ────────────────────────────────────────────────────────────

export class ApiClient {
  private readonly base: string;
  private readonly config: Required<Omit<ClientConfig, "x402">> & {
    x402: NonNullable<ClientConfig["x402"]>;
  };

  constructor(config: ClientConfig = {}) {
    this.config = {
      host: config.host ?? "x402",
      apiKey: config.apiKey ?? "",
      sessionCookie: config.sessionCookie ?? "",
      walletPubkey: config.walletPubkey ?? "",
      timeoutMs: config.timeoutMs ?? 30_000,
      retries: config.retries ?? 2,
      x402: {
        maxPaymentAmount: config.x402?.maxPaymentAmount ?? "5000000",
        autoRetry: config.x402?.autoRetry ?? false,
      },
    };

    this.base = this.config.host === "ship" ? SHIP_BASE : API_BASE;
  }

  // ── Configuration helpers ─────────────────────────────────────────

  /** Set the API key for authenticated requests */
  setApiKey(key: string): void {
    this.config.apiKey = key;
  }

  /** Set the session cookie (from Better Auth) */
  setSessionCookie(cookie: string): void {
    this.config.sessionCookie = cookie;
  }

  /** Set the wallet pubkey for SIWS auth */
  setWalletPubkey(pubkey: string): void {
    this.config.walletPubkey = pubkey;
  }

  /** Switch the target host */
  setHost(host: ApiHost): void {
    this.config.host = host;
  }

  /** Get the current base URL */
  getBaseUrl(): string {
    return this.config.host === "ship" ? SHIP_BASE : API_BASE;
  }

  // ── Core request method ───────────────────────────────────────────

  async request<T = unknown>(
    method: HttpMethod,
    path: string,
    options?: {
      body?: unknown;
      query?: Record<string, string>;
      headers?: Record<string, string>;
      /** Override default timeout */
      timeoutMs?: number;
      /** Skip auth headers */
      noAuth?: boolean;
    }
  ): Promise<ApiResponse<T>> {
    const url = this.buildUrl(path, options?.query);
    const headers = this.buildHeaders(options?.headers, options?.noAuth);
    const timeout = options?.timeoutMs ?? this.config.timeoutMs;
    const maxRetries = this.config.retries;

    let lastError: Error | null = null;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), timeout);

        const fetchInit: RequestInit = {
          method,
          headers,
          signal: controller.signal,
          credentials: "include", // cookies for Better Auth
        };

        if (options?.body && method !== "GET") {
          fetchInit.body = JSON.stringify(options.body);
          (headers as Record<string, string>)["Content-Type"] = "application/json";
        }

        const response = await fetch(url, fetchInit);
        clearTimeout(timer);

        // ── Handle 402 Payment Required ───────────────────────────
        if (response.status === 402) {
          const paymentInfo = await this.parse402Response(response);
          if (paymentInfo && this.config.x402.autoRetry) {
            const paidResponse = await this.retryWithX402Payment(
              url, method, fetchInit, paymentInfo, options?.body
            );
            if (paidResponse) return paidResponse as ApiResponse<T>;
          }

          // Return the 402 details to the caller
          return {
            ok: false,
            status: 402,
            paymentRequired: true,
            paymentDetails: paymentInfo ?? undefined,
            error: {
              code: "PAYMENT_REQUIRED",
              message: "HTTP 402 — payment required to access this resource",
            },
            headers: this.extractHeaders(response),
          };
        }

        const body = await this.parseBody(response);
        const respHeaders = this.extractHeaders(response);

        if (!response.ok) {
          const errBody = body as Record<string, unknown> | null;
          return {
            ok: false,
            status: response.status,
            error: {
              code: String(errBody?.code ?? `HTTP_${response.status}`),
              message: String(errBody?.message ?? errBody?.error ?? response.statusText),
              category: String(errBody?.category ?? ""),
            },
            headers: respHeaders,
          };
        }

        return {
          ok: true,
          status: response.status,
          data: body as T,
          headers: respHeaders,
        };
      } catch (err) {
        lastError = err as Error;
        if (err instanceof DOMException && err.name === "AbortError") {
          throw new ApiError(0, "TIMEOUT", `Request timed out after ${timeout}ms`);
        }

        // Only retry on network errors (not HTTP errors)
        if (attempt < maxRetries) {
          await this.sleep(Math.min(1000 * 2 ** attempt, 5000));
          continue;
        }
      }
    }

    throw new ApiError(0, "NETWORK_ERROR", lastError?.message ?? "Unknown network error");
  }

  // ── HTTP method shorthands ────────────────────────────────────────

  async get<T = unknown>(
    path: string,
    query?: Record<string, string | number | undefined>,
    headers?: Record<string, string>
  ): Promise<ApiResponse<T>> {
    // Normalize query values to strings
    const strQuery: Record<string, string> | undefined = query
      ? Object.fromEntries(
          Object.entries(query).filter(([, v]) => v !== undefined).map(([k, v]) => [k, String(v)])
        )
      : undefined;
    return this.request<T>("GET", path, { query: strQuery, headers });
  }

  async post<T = unknown>(
    path: string,
    body?: unknown,
    headers?: Record<string, string>
  ): Promise<ApiResponse<T>> {
    return this.request<T>("POST", path, { body, headers });
  }

  async put<T = unknown>(
    path: string,
    body?: unknown,
    headers?: Record<string, string>
  ): Promise<ApiResponse<T>> {
    return this.request<T>("PUT", path, { body, headers });
  }

  async patch<T = unknown>(
    path: string,
    body?: unknown,
    headers?: Record<string, string>
  ): Promise<ApiResponse<T>> {
    return this.request<T>("PATCH", path, { body, headers });
  }

  async del<T = unknown>(
    path: string,
    headers?: Record<string, string>
  ): Promise<ApiResponse<T>> {
    return this.request<T>("DELETE", path, { headers });
  }

  // ── Streaming (SSE) ──────────────────────────────────────────────

  /**
   * Open a Server-Sent Events stream. Returns an AbortController
   * and an async generator that yields parsed events.
   *
   * @example
   * ```ts
   * const { events, abort } = client.stream("/api/pump/stream");
   * for await (const evt of events) {
   *   console.log(evt.event, evt.data);
   * }
   * // Later: abort() to close the stream
   * ```
   */
  stream<T = unknown>(
    path: string,
    options?: {
      query?: Record<string, string>;
      headers?: Record<string, string>;
    }
  ): { events: AsyncGenerator<StreamEvent<T>>; abort: () => void } {
    const url = this.buildUrl(path, options?.query);
    const headers = this.buildHeaders(options?.headers);
    const controller = new AbortController();

    const events = this.readSSE<T>(url, headers, controller.signal);

    return {
      events,
      abort: () => controller.abort(),
    };
  }

  private async *readSSE<T>(
    url: string,
    headers: Record<string, string>,
    signal: AbortSignal
  ): AsyncGenerator<StreamEvent<T>> {
    const response = await fetch(url, {
      headers,
      signal,
      credentials: "include",
    });

    if (!response.ok || !response.body) {
      throw new ApiError(
        response.status,
        "SSE_ERROR",
        `Failed to open SSE stream: ${response.statusText}`
      );
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        let currentEvent = "";
        let currentData = "";
        let currentId: string | undefined;
        let currentRetry: number | undefined;

        for (const line of lines) {
          if (line.startsWith("event: ")) {
            currentEvent = line.slice(7).trim();
          } else if (line.startsWith("data: ")) {
            currentData += (currentData ? "\n" : "") + line.slice(6);
          } else if (line.startsWith("id: ")) {
            currentId = line.slice(4).trim();
          } else if (line.startsWith("retry: ")) {
            currentRetry = parseInt(line.slice(7).trim(), 10);
          } else if (line === "" && currentData) {
            // Empty line = dispatch event
            let parsed: T;
            try {
              parsed = JSON.parse(currentData) as T;
            } catch {
              parsed = currentData as unknown as T;
            }

            yield {
              event: currentEvent || "message",
              data: parsed,
              id: currentId,
              retry: currentRetry,
            };

            currentEvent = "";
            currentData = "";
            currentId = undefined;
            currentRetry = undefined;
          }
        }
      }
    } finally {
      reader.releaseLock();
    }
  }

  // ── WebSocket URL ────────────────────────────────────────────────

  /**
   * Resolve a WebSocket URL for streaming endpoints.
   * E.g., /api/backroom/feed/ws-url → returns wss:// URL
   */
  async getWsUrl(path: string): Promise<string> {
    const resp = await this.get<{ wsUrl: string; url?: string }>(path);
    if (resp.ok && resp.data) {
      return resp.data.wsUrl ?? resp.data.url ?? "";
    }
    throw new ApiError(resp.status, "WS_URL_ERROR", "Failed to resolve WebSocket URL");
  }

  // ── Health check ─────────────────────────────────────────────────

  async health(): Promise<boolean> {
    try {
      const resp = await this.get("/api/health");
      return resp.ok;
    } catch {
      return false;
    }
  }

  // ── Internal helpers ─────────────────────────────────────────────

  private buildUrl(path: string, query?: Record<string, string>): string {
    const url = new URL(path, this.base);
    if (query) {
      for (const [key, value] of Object.entries(query)) {
        url.searchParams.set(key, value);
      }
    }
    return url.toString();
  }

  private buildHeaders(
    extra?: Record<string, string>,
    noAuth?: boolean
  ): Record<string, string> {
    const headers: Record<string, string> = {
      Accept: "application/json",
      ...extra,
    };

    if (!noAuth) {
      if (this.config.apiKey) {
        headers["Authorization"] = `Bearer ${this.config.apiKey}`;
      }
      if (this.config.walletPubkey) {
        headers["X-Wallet-Pubkey"] = this.config.walletPubkey;
      }
    }

    return headers;
  }

  private async parseBody(response: Response): Promise<unknown> {
    const contentType = response.headers.get("content-type") ?? "";
    if (contentType.includes("application/json")) {
      return response.json();
    }
    if (contentType.includes("text/")) {
      return response.text();
    }
    return response.arrayBuffer();
  }

  private extractHeaders(response: Response): Record<string, string> {
    const headers: Record<string, string> = {};
    response.headers.forEach((value, key) => {
      headers[key] = value;
    });
    return headers;
  }

  private async parse402Response(
    response: Response
  ): Promise<ApiResponse["paymentDetails"] | null> {
    // Try X-PAYMENT-REQUIRED header
    const headerVal = response.headers.get("x-payment-required");
    if (headerVal) {
      try {
        const decoded = JSON.parse(atob(headerVal));
        return {
          amount: decoded.accepts?.[0]?.maxAmountRequired ?? "0",
          token: decoded.accepts?.[0]?.token ?? "",
          network: decoded.accepts?.[0]?.network ?? "solana-mainnet",
          payTo: decoded.accepts?.[0]?.payTo ?? "",
          resource: decoded.accepts?.[0]?.resource ?? "",
        };
      } catch {
        // fall through
      }
    }

    // Try body
    try {
      const body = await response.clone().json();
      if (body && typeof body === "object" && "accepts" in body) {
        return {
          amount: body.accepts?.[0]?.maxAmountRequired ?? "0",
          token: body.accepts?.[0]?.token ?? "",
          network: body.accepts?.[0]?.network ?? "solana-mainnet",
          payTo: body.accepts?.[0]?.payTo ?? "",
          resource: body.accepts?.[0]?.resource ?? "",
        };
      }
    } catch {
      // not JSON
    }

    return null;
  }

  private async retryWithX402Payment(
    url: string,
    method: HttpMethod,
    originalInit: RequestInit,
    paymentInfo: NonNullable<ApiResponse<unknown>["paymentDetails"]>,
    body?: unknown
  ): Promise<ApiResponse<unknown> | null> {
    // The actual x402 payment creation requires a Solana signer (Keypair)
    // and is handled by the dedicated X402PaymentClient.
    // Here we just signal that auto-retry is not yet implemented
    // without a signer — caller must handle 402 manually.
    console.warn(
      "[x402] Payment required but no signer configured. " +
        `Amount: ${paymentInfo.amount} ${paymentInfo.token} ` +
        `→ ${paymentInfo.payTo}`
    );
    return null;
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

// ─── Singleton factory ──────────────────────────────────────────────────

let defaultClient: ApiClient | null = null;

/** Get or create the default API client */
export function getApiClient(config?: ClientConfig): ApiClient {
  if (!defaultClient) {
    defaultClient = new ApiClient(config);
  }
  return defaultClient;
}

/** Reset the default client (e.g., after logout) */
export function resetApiClient(): void {
  defaultClient = null;
}