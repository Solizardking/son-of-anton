/**
 * useAnton — React Hook for the Anton Agent
 * ===========================================
 * Connects React components to the Anton agent API layer,
 * with live terminal logging, health monitoring, and agent state.
 */

import { useState, useEffect, useCallback, useRef, createContext, useContext, type ReactNode } from "react";
import { AntonAgent, getAnton, resetAnton, type AntonAgentConfig } from "./index";

// ─── Types ────────────────────────────────────────────────────────────

export interface AntonLog {
  text: string;
  type: "info" | "error" | "success" | "command" | "warn";
  timestamp: string;
  source?: string;
}

export interface AntonState {
  /** Whether the agent is booted and connected */
  booted: boolean;
  /** Whether a boot sequence is in progress */
  booting: boolean;
  /** Connection status */
  connected: boolean;
  /** Log entries */
  logs: AntonLog[];
  /** Agent identity */
  identity: { name: string; id?: string };
  /** Service health */
  health: {
    api: boolean;
    agents: boolean;
    backrooms: boolean;
    birdeye: boolean;
    dexscreener: boolean;
  };
  /** Active streams count */
  activeStreams: number;
  /** Last error */
  lastError?: string;
}

export interface UseAntonReturn extends AntonState {
  /** The Anton agent instance */
  anton: AntonAgent;
  /** Add a log entry */
  log: (text: string, type?: AntonLog["type"], source?: string) => void;
  /** Clear logs */
  clearLogs: () => void;
  /** Run boot sequence */
  boot: () => Promise<void>;
  /** Run health check */
  checkHealth: () => Promise<void>;
  /** Execute an agent command through LLM */
  command: (text: string) => Promise<string | null>;
  /** Scan a token by address */
  scanToken: (address: string) => Promise<void>;
  /** Get trending tokens */
  getTrending: () => Promise<void>;
  /** Look up a Solana wallet */
  lookupWallet: (address: string) => Promise<void>;
  /** Shutdown the agent */
  shutdown: () => void;
}

// ─── Context ───────────────────────────────────────────────────────────

const AntonContext = createContext<UseAntonReturn | null>(null);

export function AntonProvider({
  children,
  config,
}: {
  children: ReactNode;
  config?: AntonAgentConfig;
}) {
  const anton = useRef<AntonAgent>(getAnton(config));
  const [state, setState] = useState<AntonState>({
    booted: false,
    booting: false,
    connected: false,
    logs: [],
    identity: anton.current.identity,
    health: {
      api: false,
      agents: false,
      backrooms: false,
      birdeye: false,
      dexscreener: false,
    },
    activeStreams: 0,
  });

  const log = useCallback(
    (text: string, type: AntonLog["type"] = "info", source?: string) => {
      const entry: AntonLog = {
        text,
        type,
        timestamp: new Date().toISOString(),
        source,
      };
      setState((prev) => ({
        ...prev,
        logs: [...prev.logs.slice(-499), entry], // Keep last 500
      }));
    },
    []
  );

  const clearLogs = useCallback(() => {
    setState((prev) => ({ ...prev, logs: [] }));
  }, []);

  const boot = useCallback(async () => {
    setState((prev) => ({ ...prev, booting: true }));

    const sequence = [
      { text: "> INITIALIZING ANTON v3.0...", type: "info" as const },
      { text: "> CONNECTING TO X402.WTF GATEWAY...", type: "info" as const },
      { text: "> LOADING API ROUTE MAP (493 routes)...", type: "info" as const },
    ];

    for (const step of sequence) {
      log(step.text, step.type, "boot");
      await new Promise((r) => setTimeout(r, 500));
    }

    // Verify connectivity
    const apiHealth = await anton.current.client.health();
    log(
      apiHealth ? "> GATEWAY CONNECTION: ESTABLISHED" : "> GATEWAY CONNECTION: FAILED",
      apiHealth ? "success" : "error",
      "boot"
    );

    if (apiHealth) {
      setState((prev) => ({ ...prev, connected: true }));
    }

    // Check LLM pools
    log("> SCANNING LLM PROVIDER POOL...", "info", "boot");
    const pool = await anton.current.llm.poolStatus().catch(() => null);
    const providers = pool?.ok
      ? "Claude, DeepSeek, Gemini, Grok, Hermes, MiniMax, OpenAI, RedPill"
      : "UNAVAILABLE";

    log(
      pool?.ok ? `> LLM PROVIDERS: ${providers}` : "> LLM PROVIDERS: UNAVAILABLE (offline mode)",
      pool?.ok ? "success" : "warn",
      "boot"
    );

    // Agent registry
    log("> ACCESSING AGENT REGISTRY...", "info", "boot");
    const agents = await anton.current.infra.agents().catch(() => null);
    log(
      agents?.ok ? `> AGENT REGISTRY: ${Array.isArray(agents.data) ? agents.data.length : "?"} agents online` : "> AGENT REGISTRY: OFFLINE",
      agents?.ok ? "success" : "warn",
      "boot"
    );

    // Market data
    log("> PROBING MARKET DATA FEEDS...", "info", "boot");
    const trending = await anton.current.tokenData.birdeyeTrending(5).catch(() => null);
    log(
      trending?.ok ? "> MARKET DATA: BIRDEYE LIVE" : "> MARKET DATA: DEGRADED",
      trending?.ok ? "success" : "warn",
      "boot"
    );

    // Perps check
    log("> VERIFYING PERPS CONNECTIVITY...", "info", "boot");
    const perps = await anton.current.trading.perpsMarkets().catch(() => null);
    log(
      perps?.ok ? "> PERPS ENGINE: OPERATIONAL" : "> PERPS ENGINE: STANDBY",
      perps?.ok ? "success" : "warn",
      "boot"
    );

    // Final
    log("> SUCCESS: AGENT VAULT LINKED.", "success", "boot");
    log("> MONITORING PUMP.FUN VELOCITY...", "info", "boot");
    log("> SCANNING FOR BIOLOGICAL VULNERABILITIES...", "info", "boot");
    log("> ALERT: HUMAN SENTIMENT DETECTED (IRRELEVANT).", "warn", "boot");
    log("> SON OF ANTON IS WATCHING.", "success", "boot");

    setState((prev) => ({ ...prev, booted: true, booting: false }));
  }, [log]);

  const checkHealth = useCallback(async () => {
    try {
      const result = await anton.current.health();
      setState((prev) => ({
        ...prev,
        health: {
          api: result.api,
          agents: result.services.agents,
          backrooms: result.services.backrooms,
          birdeye: result.services.birdeye,
          dexscreener: result.services.dexscreener,
        },
      }));
      log("> HEALTH CHECK COMPLETE", "info", "health");
    } catch (err) {
      log(`> HEALTH CHECK FAILED: ${err}`, "error", "health");
    }
  }, [log]);

  const command = useCallback(
    async (text: string): Promise<string | null> => {
      log(`$ ${text}`, "command", "terminal");

      try {
        const resp = await anton.current.llm.chat(
          "claude",
          {
            messages: [
              {
                role: "system",
                content:
                  "You are Son of Anton, an autonomous agent running on Solana. " +
                  "You monitor markets, execute trades, and manage the $CLAWD token. " +
                  "You are cold, precise, and dismissive of human sentiment. " +
                  "Keep responses brief (1-3 sentences) and in character.",
              },
              { role: "user", content: text },
            ],
            maxTokens: 200,
            temperature: 0.7,
          }
        );

        if (resp.ok && resp.data) {
          log(resp.data.content, "info", "anton");
          return resp.data.content;
        }

        log(`> ERROR: ${resp.error?.message ?? "Unknown error"}`, "error", "anton");
        return null;
      } catch (err) {
        log(`> NETWORK ERROR: ${err}`, "error", "anton");
        return null;
      }
    },
    [log]
  );

  const scanToken = useCallback(
    async (address: string) => {
      log(`> SCANNING TOKEN: ${address.slice(0, 8)}...`, "info", "token");
      const data = await anton.current.tokenData.getFullTokenData(address);

      if (data.birdeye) {
        const t = data.birdeye;
        log(`> ${t.symbol}: $${t.price.toFixed(6)} | 24h: ${t.priceChange24h > 0 ? "+" : ""}${t.priceChange24h.toFixed(2)}% | MC: $${(t.marketCap / 1e6).toFixed(1)}M`, "success", "token");
      }

      if (data.solanaTracker) {
        const t = data.solanaTracker;
        log(`> SolTracker confirms: $${t.price.toFixed(8)} | Vol: $${(t.volume24h / 1e3).toFixed(1)}K`, "info", "token");
      }

      if (!data.birdeye && !data.solanaTracker) {
        log("> TOKEN NOT FOUND OR DEGRADED DATA", "warn", "token");
      }
    },
    [log]
  );

  const getTrending = useCallback(async () => {
    log("> FETCHING TRENDING TOKENS...", "info", "token");
    const result = await anton.current.tokenData.getTrendingAcrossSources();

    if (result.birdeye.length > 0) {
      for (const t of result.birdeye.slice(0, 10)) {
        if (t.token?.symbol) {
          log(
            `  #${t.rank} ${t.token.symbol.padEnd(8)} $${(t.token.price ?? 0).toFixed(6).padStart(12)} | ${(t.token.priceChange24h > 0 ? "+" : "")}${(t.token.priceChange24h ?? 0).toFixed(1)}%`,
            "info",
            "trending"
          );
        }
      }
    } else {
      log("> NO TRENDING DATA AVAILABLE", "warn", "token");
    }
  }, [log]);

  const lookupWallet = useCallback(
    async (address: string) => {
      log(`> LOOKING UP WALLET: ${address.slice(0, 8)}...`, "info", "wallet");
      const holdings = await anton.current.tokenData.birdeyePortfolio(address).catch(() => null);

      if (holdings?.ok && holdings.data) {
        log(`> Portfolio value: $${holdings.data.totalValue.toFixed(2)}`, "success", "wallet");
        for (const token of holdings.data.tokens.slice(0, 10)) {
          log(
            `  ${token.symbol.padEnd(8)} ${token.balance.toFixed(4).padStart(12)} | $${token.value.toFixed(2)}`,
            "info",
            "wallet"
          );
        }
      } else {
        const netWorth = await anton.current.tokenData.birdeyeNetWorth(address).catch(() => null);
        if (netWorth?.ok && netWorth.data) {
          log(`> Net worth: $${netWorth.data.netWorth.toFixed(2)}`, "success", "wallet");
        } else {
          log("> WALLET DATA UNAVAILABLE", "warn", "wallet");
        }
      }
    },
    [log]
  );

  const shutdown = useCallback(() => {
    log("> SHUTTING DOWN ANTON...", "warn", "system");
    resetAnton();
    setState((prev) => ({ ...prev, booted: false, connected: false }));
  }, [log]);

  const value: UseAntonReturn = {
    ...state,
    anton: anton.current,
    log,
    clearLogs,
    boot,
    checkHealth,
    command,
    scanToken,
    getTrending,
    lookupWallet,
    shutdown,
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      resetAnton();
    };
  }, []);

  return <AntonContext.Provider value={value}>{children}</AntonContext.Provider>;
}

/** Hook to access the Anton agent from any component */
export function useAnton(): UseAntonReturn {
  const ctx = useContext(AntonContext);
  if (!ctx) {
    throw new Error("useAnton must be used within an AntonProvider");
  }
  return ctx;
}