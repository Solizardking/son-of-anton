/**
 * Trading Module — Phoenix Perps, Imperial, DFlow, Jupiter, Darkswap
 * ===================================================================
 * Unified trading interface across all x402.wtf exchange integrations.
 *
 * Covers:
 *   - /api/perps/* (Phoenix perpetuals via Rise)
 *   - /api/clawdperps/* (Clawd perps agent)
 *   - /api/phoenix/* (spot/perps DEX orderbook)
 *   - /api/imperial/* (perps / AMM execution engine)
 *   - /api/dflow/* (prediction market / intent protocol)
 *   - /api/darkswap/* (OTC / dark pool)
 *   - /api/jupiter/* (Solana DEX aggregator)
 *   - /api/vulcan/* (Vulcan CLI MCP proxy for Phoenix)
 *   - /api/liq/* (liquidation data)
 *   - /api/percolator/* (Phoenix market launcher)
 *   - /api/perpsagent (perps agent)
 */

import { ApiClient, type ApiResponse } from "../client";
import { ROUTES } from "../routes";

// ─── Types ────────────────────────────────────────────────────────────

export interface MarketInfo {
  symbol: string;
  name: string;
  baseToken: string;
  quoteToken: string;
  tickSize: number;
  lotSize: number;
  minOrderSize: number;
  maxLeverage: number;
  fundingRate?: string;
}

export interface Ticker {
  symbol: string;
  price: string;
  priceChange24h: string;
  priceChangePercent24h: string;
  volume24h: string;
  openInterest: string;
  fundingRate: string;
  markPrice?: string;
  indexPrice?: string;
}

export interface Orderbook {
  symbol: string;
  bids: Array<{ price: string; size: string }>;
  asks: Array<{ price: string; size: string }>;
  timestamp: number;
}

export interface Candle {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface Trade {
  id: string;
  symbol: string;
  side: "buy" | "sell";
  price: string;
  size: string;
  timestamp: number;
  maker: boolean;
}

export type OrderSide = "buy" | "sell";
export type OrderType = "market" | "limit" | "stop" | "stop_limit" | "take_profit";

export interface Order {
  id: string;
  symbol: string;
  side: OrderSide;
  type: OrderType;
  price?: string;
  size: string;
  filled: string;
  remaining: string;
  status: "open" | "filled" | "cancelled" | "rejected" | "partially_filled";
  createdAt: number;
  tp?: string;
  sl?: string;
}

export interface Position {
  symbol: string;
  side: "long" | "short";
  size: string;
  entryPrice: string;
  markPrice: string;
  pnl: string;
  pnlPercent: string;
  liquidationPrice?: string;
  leverage: string;
  marginType: "cross" | "isolated";
  tp?: string;
  sl?: string;
}

export interface MarginStatus {
  equity: string;
  availableBalance: string;
  initialMargin: string;
  maintenanceMargin: string;
  marginRatio: string;
  healthLevel: "healthy" | "warning" | "danger" | "liquidation";
}

export interface PerpsAuthRequest {
  wallet: string;
  signature?: string;
}

export interface DepositRequest {
  amount: string;
  symbol?: string;
}

export interface WithdrawRequest {
  amount: string;
  address: string;
  symbol?: string;
}

// DFlow-specific
export interface DFlowMarket {
  id: string;
  title: string;
  description?: string;
  resolutionTime?: string;
  status: string;
  volume: string;
}

export interface DFlowEvent {
  id: string;
  title: string;
  markets?: DFlowMarket[];
}

export interface DFlowPosition {
  marketId: string;
  side: "yes" | "no";
  size: string;
  avgPrice: string;
  currentPrice: string;
  pnl: string;
}

// ─── Module ────────────────────────────────────────────────────────────

export class TradingModule {
  constructor(private client: ApiClient) {}

  // ══════════════════════════════════════════════════════════════════
  // Perps (Phoenix / Rise)
  // ══════════════════════════════════════════════════════════════════

  /** List available perps markets */
  async perpsMarkets(): Promise<ApiResponse<MarketInfo[]>> {
    return this.client.get(ROUTES.perps.root.path as string);
  }

  /** Get perps aggregator data */
  async perpsAggregator(params?: Record<string, string>): Promise<ApiResponse<unknown>> {
    return this.client.get(ROUTES.perps.aggregator.path as string, params);
  }

  /** Get wallet auth nonce for perps login */
  async perpsAuthNonce(): Promise<ApiResponse<{ nonce: string }>> {
    return this.client.get(ROUTES.perps.authNonce.path as string);
  }

  /** Login with wallet signature */
  async perpsLogin(body: PerpsAuthRequest): Promise<ApiResponse<unknown>> {
    return this.client.post(ROUTES.perps.authLoginWallet.path as string, body);
  }

  /** Get perps challenge */
  async perpsChallenge(): Promise<ApiResponse<unknown>> {
    return this.client.get(ROUTES.perps.challenge.path as string);
  }

  /** Clawd chat for trading intent */
  async perpsClawdChat(body: { message: string }): Promise<ApiResponse<unknown>> {
    return this.client.post(ROUTES.perps.clawdChat.path as string, body);
  }

  /** Activate invite */
  async activateInvite(code: string): Promise<ApiResponse<unknown>> {
    return this.client.post(ROUTES.perps.inviteActivate.path as string, { code });
  }

  /** Activate invite with referral */
  async activateInviteWithReferral(code: string, referral: string): Promise<ApiResponse<unknown>> {
    return this.client.post(ROUTES.perps.inviteActivateRef.path as string, { code, referral });
  }

  /** Market maker operations */
  async marketMaker(body?: unknown): Promise<ApiResponse<unknown>> {
    return this.client.post(ROUTES.perps.marketMaker.path as string, body);
  }

  /** Rise: deposit */
  async riseDeposit(body: DepositRequest): Promise<ApiResponse<unknown>> {
    return this.client.post(ROUTES.perps.riseDeposit.path as string, body);
  }

  /** Rise: place order */
  async risePlaceOrder(body: {
    symbol: string;
    side: OrderSide;
    type: OrderType;
    size: string;
    price?: string;
    tp?: string;
    sl?: string;
    leverage?: string;
    isolated?: boolean;
    reduceOnly?: boolean;
  }): Promise<ApiResponse<{ orderId: string }>> {
    return this.client.post(ROUTES.perps.risePlaceOrder.path as string, body);
  }

  /** Rise: withdraw */
  async riseWithdraw(body: WithdrawRequest): Promise<ApiResponse<unknown>> {
    return this.client.post(ROUTES.perps.riseWithdraw.path as string, body);
  }

  /** Perps strategy */
  async perpsStrategy(body: {
    symbol: string;
    strategy: string;
    params?: Record<string, unknown>;
  }): Promise<ApiResponse<unknown>> {
    return this.client.post(ROUTES.perps.strategy.path as string, body);
  }

  // ══════════════════════════════════════════════════════════════════
  // Clawd Perps
  // ══════════════════════════════════════════════════════════════════

  /** Get clawd perps state */
  async clawdPerps(): Promise<ApiResponse<unknown>> {
    return this.client.get(ROUTES.clawdperps.root.path as string);
  }

  /** Clawd perps copy trading */
  async clawdPerpsCopy(): Promise<ApiResponse<unknown>> {
    return this.client.get(ROUTES.clawdperps.copy.path as string);
  }

  /** OODA loop data */
  async oodaLoop(): Promise<ApiResponse<unknown>> {
    return this.client.post(ROUTES.clawdperps.ooda.path as string);
  }

  // ══════════════════════════════════════════════════════════════════
  // Phoenix DEX (spot + perps orderbook)
  // ══════════════════════════════════════════════════════════════════

  /** List Phoenix markets */
  async phoenixMarkets(): Promise<ApiResponse<MarketInfo[]>> {
    return this.client.get(ROUTES.phoenix.markets.path as string);
  }

  /** Get Phoenix candles */
  async phoenixCandles(params?: {
    symbol?: string;
    interval?: string;
    limit?: string;
  }): Promise<ApiResponse<Candle[]>> {
    return this.client.get(ROUTES.phoenix.candles.path as string, params);
  }

  /** Get Phoenix orderbook */
  async phoenixOrderbook(params?: {
    symbol?: string;
    depth?: string;
  }): Promise<ApiResponse<Orderbook>> {
    return this.client.get(ROUTES.phoenix.orderbook.path as string, params);
  }

  /** Get Phoenix fills */
  async phoenixFills(params?: { symbol?: string; limit?: string }): Promise<ApiResponse<Trade[]>> {
    return this.client.get(ROUTES.phoenix.fills.path as string, params);
  }

  /** Get perp trader PnL */
  async phoenixPerpPnl(authority: string): Promise<ApiResponse<unknown>> {
    return this.client.get(`${ROUTES.phoenix.perpPnl(authority)}`);
  }

  /** Get perp trader state */
  async phoenixPerpState(authority: string): Promise<ApiResponse<unknown>> {
    return this.client.get(`${ROUTES.phoenix.perpState(authority)}`);
  }

  // ══════════════════════════════════════════════════════════════════
  // Imperial (perps / AMM)
  // ══════════════════════════════════════════════════════════════════

  /** Imperial swap */
  async imperialSwap(body: {
    inputMint: string;
    outputMint: string;
    amount: string;
    slippage?: number;
  }): Promise<ApiResponse<unknown>> {
    return this.client.post(ROUTES.imperial.swap.path as string, body);
  }

  /** Get Imperial quote */
  async imperialQuote(body: {
    inputMint: string;
    outputMint: string;
    amount: string;
  }): Promise<ApiResponse<unknown>> {
    return this.client.post(ROUTES.imperial.quote.path as string, body);
  }

  /** Get Imperial markets */
  async imperialMarkets(): Promise<ApiResponse<unknown>> {
    return this.client.get(ROUTES.imperial.markets.path as string);
  }

  /** Get Imperial positions */
  async imperialPositions(): Promise<ApiResponse<unknown>> {
    return this.client.get(ROUTES.imperial.positions.path as string);
  }

  // ══════════════════════════════════════════════════════════════════
  // DFlow (prediction market)
  // ══════════════════════════════════════════════════════════════════

  /** Search DFlow markets */
  async dflowSearch(query: string): Promise<ApiResponse<unknown>> {
    return this.client.get(ROUTES.dflow.search.path as string, { q: query });
  }

  /** Get DFlow markets */
  async dflowMarkets(): Promise<ApiResponse<DFlowMarket[]>> {
    return this.client.get(ROUTES.dflow.markets.path as string);
  }

  /** Get DFlow events */
  async dflowEvents(): Promise<ApiResponse<DFlowEvent[]>> {
    return this.client.get(ROUTES.dflow.events.path as string);
  }

  /** Get DFlow orderbook */
  async dflowOrderbook(params?: { market?: string }): Promise<ApiResponse<unknown>> {
    return this.client.get(ROUTES.dflow.orderbook.path as string, params);
  }

  /** Get DFlow positions for a wallet */
  async dflowPositions(wallet: string): Promise<ApiResponse<DFlowPosition[]>> {
    return this.client.get(ROUTES.dflow.positions.path as string, { wallet });
  }

  /** Submit intent */
  async dflowSubmitIntent(body: unknown): Promise<ApiResponse<unknown>> {
    return this.client.post(ROUTES.dflow.submitIntent.path as string, body);
  }

  /** Get DFlow forecast */
  async dflowForecast(marketId: string): Promise<ApiResponse<unknown>> {
    return this.client.get(ROUTES.dflow.forecast.path as string, { market: marketId });
  }

  // ══════════════════════════════════════════════════════════════════
  // Darkswap (OTC / dark pool)
  // ══════════════════════════════════════════════════════════════════

  /** Get darkswap quote */
  async darkswapQuote(params: {
    inputMint: string;
    outputMint: string;
    amount: string;
  }): Promise<ApiResponse<unknown>> {
    return this.client.get(ROUTES.darkswap.quote.path as string, params);
  }

  /** Execute darkswap order */
  async darkswapExecute(body: unknown): Promise<ApiResponse<unknown>> {
    return this.client.post(ROUTES.darkswap.execute.path as string, body);
  }

  // ══════════════════════════════════════════════════════════════════
  // Jupiter (DEX aggregator)
  // ══════════════════════════════════════════════════════════════════

  /** Get Jupiter quote */
  async jupiterPrice(params: {
    inputMint: string;
    outputMint: string;
    amount: string;
  }): Promise<ApiResponse<unknown>> {
    return this.client.get(ROUTES.jupiter.price.path as string, params);
  }

  /** Submit Jupiter swap */
  async jupiterSubmit(body: {
    quoteResponse: unknown;
    userPublicKey: string;
  }): Promise<ApiResponse<unknown>> {
    return this.client.post(ROUTES.jupiter.submit.path as string, body);
  }

  // ══════════════════════════════════════════════════════════════════
  // Vulcan CLI proxy (Phoenix Perps MCP)
  // ══════════════════════════════════════════════════════════════════

  /** Proxy to Vulcan CLI commands */
  async vulcan(cmd: string): Promise<ApiResponse<unknown>> {
    return this.client.get(`/api/vulcan/${cmd}`);
  }

  // ══════════════════════════════════════════════════════════════════
  // Liquidation data
  // ══════════════════════════════════════════════════════════════════

  /** Get liquidation snapshot */
  async liqSnapshot(): Promise<ApiResponse<unknown>> {
    return this.client.get(ROUTES.liq.snapshot.path as string);
  }

  // ══════════════════════════════════════════════════════════════════
  // Percolator (Phoenix market launcher)
  // ══════════════════════════════════════════════════════════════════

  /** List percolator markets */
  async percolatorMarkets(): Promise<ApiResponse<unknown>> {
    return this.client.get(ROUTES.percolator.markets.path as string);
  }

  /** Launch a market */
  async percolatorLaunch(body: unknown): Promise<ApiResponse<unknown>> {
    return this.client.post(ROUTES.percolator.launch.path as string, body);
  }
}