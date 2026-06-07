/**
 * Token Data Module — Birdeye, DexScreener, Solana Tracker, Pyth
 * ==============================================================
 * Unified token analytics across all x402.wtf data providers.
 *
 * Covers:
 *   - /api/birdeye/* (portfolio, ohlcv, trending, pulse, search)
 *   - /api/dexscreener/* (Solana pairs, ranks, fire loop)
 *   - /api/solana-tracker/* (chart, holders, price, tokens)
 *   - /api/coingecko/* (price feeds)
 *   - /api/pyth/price (oracle price feed)
 *   - /api/dex/* (DEX ohlcv, token data)
 */

import { ApiClient, type ApiResponse } from "../client";
import { ROUTES } from "../routes";

// ─── Types ────────────────────────────────────────────────────────────

export interface TokenInfo {
  address: string;
  symbol: string;
  name: string;
  price: number;
  priceChange24h: number;
  volume24h: number;
  marketCap: number;
  liquidity: number;
  supply?: number;
  decimals: number;
  logoURI?: string;
}

export interface TokenOHLCV {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface TokenSearchResult {
  address: string;
  symbol: string;
  name: string;
  price?: number;
  liquidity?: number;
  volume24h?: number;
}

export interface TrendingToken {
  rank: number;
  token: TokenInfo;
  score?: number;
}

export interface DexPair {
  chainId: string;
  dexId: string;
  pairAddress: string;
  baseToken: { address: string; name: string; symbol: string };
  quoteToken: { address: string; name: string; symbol: string };
  priceUsd: string;
  priceChange24h: number;
  volume24h: number;
  liquidity: { usd: number };
  fdv: number;
  marketCap: number;
}

export interface SolanaTokenData {
  pairs: DexPair[];
  totalVolume: number;
  totalLiquidity: number;
}

export interface PortfolioData {
  totalValue: number;
  tokens: Array<{
    address: string;
    symbol: string;
    name: string;
    balance: number;
    price: number;
    value: number;
    change24h: number;
  }>;
}

export interface WalletHolding {
  wallet: string;
  token: string;
  balance: string;
  value: string;
  rank?: number;
}

// ─── Module ────────────────────────────────────────────────────────────

export class TokenDataModule {
  constructor(private client: ApiClient) {}

  // ══════════════════════════════════════════════════════════════════
  // Birdeye
  // ══════════════════════════════════════════════════════════════════

  /** Get trending tokens */
  async birdeyeTrending(limit?: number): Promise<ApiResponse<TrendingToken[]>> {
    return this.client.get(ROUTES.birdeye.trending.path as string, limit ? { limit: String(limit) } : undefined);
  }

  /** Get token OHLCV data */
  async birdeyeOHLCV(params: {
    address: string;
    interval?: "1m" | "5m" | "15m" | "1h" | "4h" | "1d";
    from?: number;
    to?: number;
  }): Promise<ApiResponse<TokenOHLCV[]>> {
    return this.client.get(ROUTES.birdeye.ohlcv.path as string, params);
  }

  /** Get token info */
  async birdeyeToken(address: string): Promise<ApiResponse<TokenInfo>> {
    return this.client.get(ROUTES.birdeye.token.path as string, { address });
  }

  /** Search tokens */
  async birdeyeSearch(query: string): Promise<ApiResponse<TokenSearchResult[]>> {
    return this.client.get(ROUTES.birdeye.search.path as string, { q: query });
  }

  /** Get Birdeye market pulse */
  async birdeyePulse(): Promise<ApiResponse<unknown>> {
    return this.client.get(ROUTES.birdeye.pulse.path as string);
  }

  /** Get wallet portfolio (requires auth) */
  async birdeyePortfolio(wallet: string): Promise<ApiResponse<PortfolioData>> {
    return this.client.get(ROUTES.birdeye.portfolio.path as string, { wallet });
  }

  /** Get wallet net worth (requires auth) */
  async birdeyeNetWorth(wallet: string): Promise<ApiResponse<{ netWorth: number }>> {
    return this.client.get(ROUTES.birdeye.netWorth.path as string, { wallet });
  }

  // ══════════════════════════════════════════════════════════════════
  // DexScreener
  // ══════════════════════════════════════════════════════════════════

  /** Get Solana pairs */
  async dexscreenerSolana(): Promise<ApiResponse<SolanaTokenData>> {
    return this.client.get(ROUTES.dexscreener.solana.path as string);
  }

  /** Get specific Solana pairs by token address */
  async dexscreenerSolanaPairs(tokenAddress: string): Promise<ApiResponse<DexPair[]>> {
    return this.client.get(ROUTES.dexscreener.solanaPairs.path as string, { token: tokenAddress });
  }

  /** Get Solana ranks */
  async dexscreenerSolanaRanks(): Promise<ApiResponse<unknown>> {
    return this.client.get(ROUTES.dexscreener.solanaRanks.path as string);
  }

  /** Get premium Solana data */
  async dexscreenerSolanaPremium(): Promise<ApiResponse<unknown>> {
    return this.client.get(ROUTES.dexscreener.solanaPremium.path as string);
  }

  /** Refresh Solana data */
  async dexscreenerSolanaRefresh(token?: string): Promise<ApiResponse<unknown>> {
    const body = token ? { token } : {};
    return this.client.post(ROUTES.dexscreener.solanaRefresh.path as string, body);
  }

  /** Refresh all Solana data */
  async dexscreenerSolanaRefreshAll(): Promise<ApiResponse<unknown>> {
    return this.client.post(ROUTES.dexscreener.solanaRefreshAll.path as string);
  }

  /** Get Solana context (market conditions) */
  async dexscreenerSolanaContext(): Promise<ApiResponse<unknown>> {
    return this.client.get(ROUTES.dexscreener.solanaContext.path as string);
  }

  /** Get Clawd Fire token data */
  async dexscreenerClawdFire(): Promise<ApiResponse<unknown>> {
    return this.client.get(ROUTES.dexscreener.solanaClawdFire.path as string);
  }

  /** Inject token into DexScreener */
  async dexscreenerInject(body: { token: string }): Promise<ApiResponse<unknown>> {
    return this.client.post(ROUTES.dexscreener.solanaInject.path as string, body);
  }

  /** Get plasma feed */
  async dexscreenerPlasma(): Promise<ApiResponse<unknown>> {
    return this.client.get(ROUTES.dexscreener.plasma.path as string);
  }

  /** Start fire loop */
  async dexscreenerFireStart(): Promise<ApiResponse<unknown>> {
    return this.client.post(ROUTES.dexscreener.fireStart.path as string);
  }

  /** Get fire loop status */
  async dexscreenerFireStatus(): Promise<ApiResponse<unknown>> {
    return this.client.get(ROUTES.dexscreener.fireStatus.path as string);
  }

  /** Stop fire loop */
  async dexscreenerFireStop(): Promise<ApiResponse<unknown>> {
    return this.client.post(ROUTES.dexscreener.fireStop.path as string);
  }

  // ══════════════════════════════════════════════════════════════════
  // Solana Tracker
  // ══════════════════════════════════════════════════════════════════

  /** Get token chart data */
  async solanaTrackerChart(params: {
    token: string;
    type?: string;
    timeFrom?: number;
    timeTo?: number;
  }): Promise<ApiResponse<TokenOHLCV[]>> {
    return this.client.get(ROUTES.solanaTracker.chart.path as string, params);
  }

  /** Get token holders */
  async solanaTrackerHolders(token: string): Promise<ApiResponse<unknown>> {
    return this.client.get(ROUTES.solanaTracker.holders.path as string, { token });
  }

  /** Get leaderboard */
  async solanaTrackerLeaderboard(): Promise<ApiResponse<unknown>> {
    return this.client.get(ROUTES.solanaTracker.leaderboard.path as string);
  }

  /** Get token price */
  async solanaTrackerPrice(token: string): Promise<ApiResponse<{ price: number }>> {
    return this.client.get(ROUTES.solanaTracker.price.path as string, { token });
  }

  /** Get risk charts */
  async solanaTrackerRiskCharts(token: string): Promise<ApiResponse<unknown>> {
    return this.client.get(ROUTES.solanaTracker.riskCharts.path as string, { token });
  }

  /** Search tokens */
  async solanaTrackerSearch(query: string): Promise<ApiResponse<TokenSearchResult[]>> {
    return this.client.get(ROUTES.solanaTracker.search.path as string, { q: query });
  }

  /** Get platform stats */
  async solanaTrackerStats(): Promise<ApiResponse<unknown>> {
    return this.client.get(ROUTES.solanaTracker.stats.path as string);
  }

  /** Get token info */
  async solanaTrackerToken(address: string): Promise<ApiResponse<TokenInfo>> {
    return this.client.get(ROUTES.solanaTracker.token.path as string, { address });
  }

  /** Get all tokens */
  async solanaTrackerTokens(params?: {
    sort?: string;
    limit?: number;
    offset?: number;
  }): Promise<ApiResponse<TokenInfo[]>> {
    return this.client.get(ROUTES.solanaTracker.tokens.path as string, params as Record<string, string>);
  }

  /** Get top performers */
  async solanaTrackerTopPerformers(): Promise<ApiResponse<unknown>> {
    return this.client.get(ROUTES.solanaTracker.topPerformers.path as string);
  }

  /** Get wallet holdings */
  async solanaTrackerWallet(address: string): Promise<ApiResponse<WalletHolding[]>> {
    return this.client.get(ROUTES.solanaTracker.wallet.path as string, { address });
  }

  // ══════════════════════════════════════════════════════════════════
  // CoinGecko
  // ══════════════════════════════════════════════════════════════════

  /** Get $CLAWD price */
  async coingeckoClawdPrice(): Promise<ApiResponse<{ price: number }>> {
    return this.client.get(ROUTES.coingecko.clawdPrice.path as string);
  }

  /** Get SOL price */
  async coingeckoSolanaPrice(): Promise<ApiResponse<{ price: number }>> {
    return this.client.get(ROUTES.coingecko.solanaPrice.path as string);
  }

  // ══════════════════════════════════════════════════════════════════
  // Pyth oracle
  // ══════════════════════════════════════════════════════════════════

  /** Get Pyth oracle price for a token */
  async pythPrice(feedId?: string, symbol?: string): Promise<ApiResponse<unknown>> {
    const params: Record<string, string> = {};
    if (feedId) params.feed = feedId;
    if (symbol) params.symbol = symbol;
    return this.client.get(ROUTES.pyth.price.path as string, params);
  }

  // ══════════════════════════════════════════════════════════════════
  // DEX (generic)
  // ══════════════════════════════════════════════════════════════════

  /** Get DEX OHLCV */
  async dexOHLCV(params: {
    token: string;
    interval?: string;
    limit?: number;
  }): Promise<ApiResponse<TokenOHLCV[]>> {
    return this.client.get(ROUTES.dex.ohlcv.path as string, params);
  }

  /** Get DEX token data */
  async dexTokenData(token: string): Promise<ApiResponse<unknown>> {
    return this.client.get(ROUTES.dex.tokenData.path as string, { token });
  }

  // ══════════════════════════════════════════════════════════════════
  // Composite
  // ══════════════════════════════════════════════════════════════════

  /**
   * Get comprehensive token data from all sources.
   * Aggregates Birdeye, DexScreener, and Solana Tracker.
   */
  async getFullTokenData(tokenAddress: string): Promise<{
    birdeye?: TokenInfo;
    dexscreener?: SolanaTokenData;
    solanaTracker?: TokenInfo;
    holders?: unknown;
  }> {
    const [birdeye, dexscreener, solTracker, holders] = await Promise.allSettled([
      this.birdeyeToken(tokenAddress),
      this.dexscreenerSolanaPairs(tokenAddress).then((r) => r.data),
      this.solanaTrackerToken(tokenAddress),
      this.solanaTrackerHolders(tokenAddress),
    ]);

    return {
      birdeye: birdeye.status === "fulfilled" ? birdeye.value.data : undefined,
      dexscreener: dexscreener.status === "fulfilled" ? { pairs: dexscreener.value, totalVolume: 0, totalLiquidity: 0 } : undefined,
      solanaTracker: solTracker.status === "fulfilled" ? solTracker.value.data : undefined,
      holders: holders.status === "fulfilled" ? holders.value.data : undefined,
    };
  }

  /**
   * Get trending tokens across all sources.
   */
  async getTrendingAcrossSources(): Promise<{
    birdeye: TrendingToken[];
    dexscreener?: unknown;
    solanaTracker?: unknown;
  }> {
    const [birdeye, dexscreener, solTracker] = await Promise.allSettled([
      this.birdeyeTrending(20),
      this.dexscreenerSolanaRanks(),
      this.solanaTrackerTopPerformers(),
    ]);

    return {
      birdeye: birdeye.status === "fulfilled" && birdeye.value.data ? birdeye.value.data : [],
      dexscreener: dexscreener.status === "fulfilled" ? dexscreener.value.data : undefined,
      solanaTracker: solTracker.status === "fulfilled" ? solTracker.value.data : undefined,
    };
  }
}