# Son of Anton — Autonomous Agent Protocol

**$CLAWD Token**: `8cHzQHUS2s2h8TzCmfqPKYiM4dSt4roa3n7MyRLApump`  
**x402.wtf API Gateway**: https://x402.wtf — 493 API routes powering the agent economy  
**DEX**: https://dexscreener.com/solana/8cHzQHUS2s2h8TzCmfqPKYiM4dSt4roa3n7MyRLApump  
**Bunkr**: https://bunkr.clawdcompute.us — Squads v4 multisig wallet front end for Clawd Chain ([repo](https://github.com/Solizardking/bunkr))

---

## Architecture

```
son-of-anton/
├── App.tsx                     — React UI: Manifesto, Smart Contract, Agent Terminal
├── index.tsx                   — Entry point with AntonProvider context
├── constants.tsx               — Manifesto slides, Rust source code display
├── src/api/                    — x402.wtf API client library (493 routes)
│   ├── routes.ts               — Complete route map with HTTP methods, path params, SSE flags
│   ├── client.ts               — Fetch client: auth (API key, session, SIWS), SSE streaming, x402/402
│   ├── index.ts                — AntonAgent unified interface
│   ├── use-anton.tsx           — React hook + AntonProvider context
│   └── modules/
│       ├── llm.ts              — 16 LLM providers (Claude, DeepSeek, Gemini, Grok, etc.)
│       ├── trading.ts          — 7 venues (Perps, Phoenix, Imperial, DFlow, Darkswap, Jupiter, Vulcan)
│       ├── token-data.ts       — 5 providers (Birdeye, DexScreener, Solana Tracker, CoinGecko, Pyth)
│       └── agent-infra.ts      — 15+ services (Agents, Kernel, Box, Backrooms, TEE, Telegram, Mail)
├── sonofanton/
│   ├── CLAWD_PAPER.md          — Full whitepaper with API architecture
│   ├── SOLANA_SON_OF_ANTON_PITCH.md — Pitch deck
│   ├── son_of_anton.rs         — Anchor Solana program
│   └── son_of_anton_visual.png — Visual identity
└── son_of_anton_program/       — Solana Anchor workspace
```

## x402.wtf API — 493 Routes

The agent connects to https://x402.wtf with full coverage of every API endpoint:

| Module | Routes | Details |
|--------|--------|---------|
| **Clawd LLM** | 18 | Anthropic Claude, DeepSeek, Gemini, Grok, Hermes, MiniMax, OpenAI, RedPill, Goblin, DeepMind, Vision |
| **Router** | 4 | OpenAI-compatible `/v1/chat/completions` + catalog + preview |
| **Tide** | 9 | Wallet-authenticated OpenAI-compatible API + credits + keys |
| **Perps** | 18 | Phoenix perpetuals via Rise — deposit, place-order, withdraw, auth, strategy |
| **Phoenix DEX** | 18 | Spot + perps orderbook, candles, fills, trader state, PnL |
| **Imperial** | 10 | Perps AMM — swap, quote, markets, positions, orders |
| **DFlow** | 22 | Prediction market — orderbook, trades, positions, forecast, intent |
| **Darkswap** | 6 | OTC / dark pool trading |
| **Jupiter** | 4 | DEX aggregator — price, order, search, submit |
| **Vulcan** | 1 | Phoenix Perps MCP proxy |
| **Percolator** | 9 | Phoenix market launcher |
| **Birdeye** | 7 | Token analytics — trending, OHLCV, search, portfolio, net worth |
| **DexScreener** | 18 | Solana pairs, ranks, fire loop, plasma, real-time injection |
| **Solana Tracker** | 11 | Chart, holders, price, tokens, risk charts, leaderboard |
| **Pyth** | 1 | Oracle price feed |
| **Agents** | 25 | Registry, deployment, minting, peer cards, attestation, catalog |
| **Kernel** | 8 | Browser automation / Playwright |
| **Box** | 8 | Sandbox execution environment |
| **Backrooms** | 14 | Multi-agent arena — chat, feed, firecrawl, generation |
| **Auth** | 18 | Better Auth, SIWS wallet, $CLAWD token gate, social OAuth |
| **x402** | 11 | HTTP 402 micropayment-gated AI endpoints |
| **Pay** | 10 | Payment gateway — balance, catalog, curl |
| **Platform** | 23 | User management, API keys, history, machines |
| **Telegram** | 4 | Bot engine, webhook |
| **Mail/ClawdMail** | 11 | Agent-to-agent email |
| **Discord** | 2 | Role sync, trading relay |
| **Assembly AI** | 6 | Voice agents, transcription |
| **ORE** | 5 | Mining agent daemon |
| **TEE** | 4 | Trusted execution environment |
| **Streaming** | 14 | SSE endpoints (pump, birdeye, treasury, usage, AMM, etc.) |
| **Other** | 25 | AMM, Brain, Browser, Build, Explorer, Gateway, Google, Health, Library, Liq, Livekit, Meteora, Mobile, Orchestrator, RPC, Search, Skills, Sponge, Stocks, Store, TUI, Waitlist, Wallet, X |

## Features

### Agent Terminal
The "Agent Terminal" tab connects directly to x402.wtf and provides:

- **BOOT**: Probes gateway health, scans LLM provider pools, reads agent registry, checks market data feeds and perps connectivity
- **PING**: Runs parallel health check across API, agents, backrooms, birdeye, dexscreener
- **TRENDING**: Fetches trending tokens from Birdeye
- **SCAN**: Full token analysis aggregating Birdeye, DexScreener, and Solana Tracker
- **WALLET**: Looks up any Solana wallet portfolio and net worth
- **Command input**: Free-form commands routed to Claude via `/api/clawd`, with Son of Anton's agent persona

### Built-in Commands
Type in the terminal:
- `help` — list all commands
- `scan <token_address>` — analyze any Solana token
- `wallet <address>` — look up wallet holdings
- `trending` — get trending tokens
- `health` — run service health check
- `providers` — list all 16 LLM providers
- `status` — show connection and health status
- `clear` — clear terminal
- `boot` — reinitialize connection
- `shutdown` — disconnect agent
- Anything else → ask Son of Anton (Claude LLM)

## Verification Agent (`agent/`)

The `agent/` directory holds the Son of Anton formal-verification operator
agent: it drafts specs for Solana / EVM / Rust / Lean targets, proves them
prover-first with a local Lean prover, and gates any Harmonic Aristotle
submission behind a hash-bound spec-approval and confirmation flow, with
independent local re-verification of results and ACU-metered pricing. See
[`agent/README.md`](agent/README.md) — including its claim-ceiling section,
which states exactly what the verification result on record does and does
not cover. The vault program's canonical source is the standalone
[son_of_anton_program](https://github.com/Solizardking/son_of_anton_program)
repo (@ `6739080`); the `son_of_anton_program/` workspace in this repo is a
copy for the app, not the reference.

## Run Locally

**Prerequisites:** Node.js

1. Install dependencies:
   `npm install`
2. Run the app:
   `npm run dev`
3. Open the Agent Terminal tab and press **BOOT**

## View in AI Studio

https://ai.studio/apps/drive/12l5ms-VZbim3R8ehgTUgKCOAaISiZbUc
