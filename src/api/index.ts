/**
 * Anton API — Unified Connection Layer
 * =====================================
 * All 493 x402.wtf API routes exposed through a single agent interface.
 *
 * Usage:
 *   import { anton } from "./api";
 *   const health = await anton.health();
 *   const llm = await anton.llm.chat("claude", { messages: [...] });
 *   const btcPrice = await anton.tokenData.birdeye.trending();
 */

export { ApiClient, getApiClient, resetApiClient, ApiError } from "./client";
export type { ApiResponse, StreamEvent, ClientConfig, ApiHost } from "./client";
export { ROUTES, API_BASE, SHIP_BASE, STREAMING_ENDPOINTS, LLM_ROUTES, CLAWD_TOKEN, url, countRoutes } from "./routes";
export type { HttpMethod, RouteDef } from "./routes";

// LLM module
export { LLMModule } from "./modules/llm";
export type { LLMProvider, LLMMessage, LLMRequest, LLMResponse, LLMStreamChunk, VisionRequest } from "./modules/llm";

// Trading module
export { TradingModule } from "./modules/trading";
export type {
  MarketInfo, Ticker, Orderbook, Candle, Trade,
  Position, MarginStatus, Order, OrderSide, OrderType,
  PerpsAuthRequest, DepositRequest, WithdrawRequest,
  DFlowMarket, DFlowEvent, DFlowPosition,
} from "./modules/trading";

// Token data module
export { TokenDataModule } from "./modules/token-data";
export type {
  TokenInfo, TokenOHLCV, TokenSearchResult, TrendingToken,
  DexPair, SolanaTokenData, PortfolioData, WalletHolding,
} from "./modules/token-data";

// Agent infrastructure module
export { AgentInfraModule } from "./modules/agent-infra";
export type {
  AgentInfo, AgentDeployment, AgentRegistryEntry,
  AgentMintRequest, KernelBrowser, BoxSandbox,
  ArenaSession, HealthStatus,
} from "./modules/agent-infra";

// ─── Anton — the unified agent interface ──────────────────────────────

import { ApiClient, type ClientConfig } from "./client";
import { LLMModule } from "./modules/llm";
import { TradingModule } from "./modules/trading";
import { TokenDataModule } from "./modules/token-data";
import { AgentInfraModule } from "./modules/agent-infra";

export interface AntonAgentConfig extends ClientConfig {
  /** Optional agent identity */
  agentId?: string;
  /** Agent name */
  agentName?: string;
}

export class AntonAgent {
  readonly client: ApiClient;
  readonly llm: LLMModule;
  readonly trading: TradingModule;
  readonly tokenData: TokenDataModule;
  readonly infra: AgentInfraModule;

  private config: AntonAgentConfig;

  constructor(config: AntonAgentConfig = {}) {
    this.config = {
      agentName: config.agentName ?? "Son of Anton",
      agentId: config.agentId,
      ...config,
    };

    this.client = new ApiClient(config);
    this.llm = new LLMModule(this.client);
    this.trading = new TradingModule(this.client);
    this.tokenData = new TokenDataModule(this.client);
    this.infra = new AgentInfraModule(this.client);
  }

  /** Quick health check across all services */
  async health(): Promise<{
    api: boolean;
    services: Record<string, boolean>;
  }> {
    const results: Record<string, boolean> = {};

    // API health
    const apiHealth = await this.client.health();
    results.api = apiHealth;

    // Parallel service health checks
    const checks = await Promise.allSettled([
      this.client.get("/api/backrooms/health").then((r) => r.ok).catch(() => false),
      this.client.get("/api/agents/registry").then((r) => r.ok).catch(() => false),
      this.client.get("/api/birdeye/trending").then((r) => r.ok).catch(() => false),
      this.client.get("/api/dexscreener/solana").then((r) => r.ok).catch(() => false),
    ]);

    results.backrooms = checks[0].status === "fulfilled" ? checks[0].value : false;
    results.agents = checks[1].status === "fulfilled" ? checks[1].value : false;
    results.birdeye = checks[2].status === "fulfilled" ? checks[2].value : false;
    results.dexscreener = checks[3].status === "fulfilled" ? checks[3].value : false;

    return { api: apiHealth, services: results };
  }

  /** Get agent identity */
  get identity(): { name: string; id?: string } {
    return { name: this.config.agentName!, id: this.config.agentId };
  }

  /** Set agent identity */
  setIdentity(name: string, id?: string): void {
    this.config.agentName = name;
    this.config.agentId = id;
  }

  /** Configure authentication */
  authenticate(apiKey?: string, walletPubkey?: string): void {
    if (apiKey) this.client.setApiKey(apiKey);
    if (walletPubkey) this.client.setWalletPubkey(walletPubkey);
  }
}

// ─── Singleton ─────────────────────────────────────────────────────────

let antonInstance: AntonAgent | null = null;

/** Get or create the Anton agent singleton */
export function getAnton(config?: AntonAgentConfig): AntonAgent {
  if (!antonInstance) {
    antonInstance = new AntonAgent(config);
  }
  return antonInstance;
}

/** Reset the Anton agent */
export function resetAnton(): void {
  antonInstance = null;
}

// ─── React hook ────────────────────────────────────────────────────────

export { useAnton, AntonProvider } from "./use-anton.tsx";
export type { AntonState, AntonLog } from "./use-anton.tsx";
