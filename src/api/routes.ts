/**
 * Complete API Route Map — x402.wtf / ClawdBrowser
 * =================================================
 * 493 routes (Next.js App Router, src/app/api/)
 *
 * Canonical hosts:
 *   https://x402.wtf              (primary — x402 gateway + agent catalog)
 *   https://ship.x402.wtf         (Open Builder — AI website cloner + sandbox)
 *
 * Generated: 2026-06-06
 */

// ─── Canonical hosts ────────────────────────────────────────────────

export const API_BASE = "https://x402.wtf";
export const SHIP_BASE = "https://ship.x402.wtf";

// ─── HTTP Methods ───────────────────────────────────────────────────

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE" | "OPTIONS";

export interface RouteDef {
  readonly methods: HttpMethod[];
  readonly path: string | ((...params: string[]) => string);
  readonly streaming?: boolean;
  readonly description?: string;
}

// ─── Full route registry ────────────────────────────────────────────

export const ROUTES = {
  // ── ADMIN ──────────────────────────────────────────────────────────
  admin: {
    seedEndpoints: { methods: ["POST"] as const, path: "/api/admin/seed-endpoints" },
  },

  // ── AGENT (legacy) ─────────────────────────────────────────────────
  agent: {
    chat: { methods: ["POST"] as const, path: "/api/agent/chat" },
  },

  // ── AGENTS (multi-agent registry, deploy, mint) ────────────────────
  agents: {
    list:          { methods: ["GET"],  path: "/api/agents" },
    acp:           { methods: ["GET"],  path: "/api/agents/acp" },
    attest:        { methods: ["POST"], path: "/api/agents/attest" },
    catalog:       { methods: ["GET"],  path: "/api/agents/catalog" },
    catalogJson:   (id: string) => `/api/agents/catalog/${id}.json`,
    characters:    { methods: ["GET"],  path: "/api/agents/characters" },
    chat:          { methods: ["POST"], path: "/api/agents/chat" },
    deploy:        { methods: ["POST"], path: "/api/agents/deploy" },
    deployments:   { methods: ["GET"],  path: "/api/agents/deployments" },
    library:       { methods: ["GET"],  path: "/api/agents/library" },
    libraryChat:   { methods: ["POST"], path: "/api/agents/library/chat" },
    mint:          { methods: ["GET", "POST"], path: "/api/agents/mint" },
    mintAsset:     (addr: string) => `/api/agents/mint/asset/${addr}`,
    mintDelegate:  { methods: ["POST"], path: "/api/agents/mint/delegate" },
    mintHealth:    { methods: ["GET"],  path: "/api/agents/mint/health" },
    mintRegister:  { methods: ["POST"], path: "/api/agents/mint/register" },
    mintRegisterEx: { methods: ["POST"], path: "/api/agents/mint/register-executive" },
    mintSetToken:  { methods: ["POST"], path: "/api/agents/mint/set-token" },
    mintStatus:    (sig: string) => `/api/agents/mint/status/${sig}`,
    peerCard:      { methods: ["POST"], path: "/api/agents/peer-card" },
    peerCardById:  (id: string) => `/api/agents/peer-card/${id}`,
    registry:      { methods: ["GET"],  path: "/api/agents/registry" },
    registryJson:  (id: string) => `/api/agents/registry/${id}.json`,
    runtime:       { methods: ["GET"],  path: "/api/agents/runtime" },
    skills:        { methods: ["GET"],  path: "/api/agents/skills" },
    stop:          { methods: ["POST"], path: "/api/agents/stop" },
    templates:     { methods: ["GET"],  path: "/api/agents/templates" },
  },

  // ── AMM ────────────────────────────────────────────────────────────
  amm: {
    quote:  { methods: ["GET"],  path: "/api/amm/quote" },
    stream: { methods: ["GET"],  path: "/api/amm/stream", streaming: true },
  },

  // ── ASSEMBLY AI ────────────────────────────────────────────────────
  assembly: {
    chat:           { methods: ["POST"], path: "/api/assembly/chat" },
    chatCompletions: { methods: ["POST"], path: "/api/assembly/chat/completions" },
    token:          { methods: ["POST"], path: "/api/assembly/token" },
    transcripts:    { methods: ["GET", "POST"], path: "/api/assembly/transcripts" },
    transcriptById: (id: string) => `/api/assembly/transcripts/${id}`,
    voiceDeploy:    { methods: ["POST"], path: "/api/assembly/voice-agents/deploy" },
  },

  // ── AUTH (Better Auth) ─────────────────────────────────────────────
  auth: {
    all:            { methods: ["GET","POST","PUT","PATCH","DELETE"], path: "/api/auth/[[...all]]" },
    callback:       { methods: ["GET"],  path: "/api/auth/callback" },
    challenge:      { methods: ["POST"], path: "/api/auth/challenge" },
    clawdHolder:    { methods: ["GET","POST"], path: "/api/auth/clawd-holder" },
    debug:          { methods: ["GET"],  path: "/api/auth/debug" },
    discord:        { methods: ["GET"],  path: "/api/auth/discord" },
    discordCallback:{ methods: ["GET"],  path: "/api/auth/discord/callback" },
    getSession:     { methods: ["GET"],  path: "/api/auth/get-session" },
    github:         { methods: ["GET"],  path: "/api/auth/github" },
    google:         { methods: ["GET"],  path: "/api/auth/google" },
    googleCallback: { methods: ["GET"],  path: "/api/auth/google/callback" },
    logout:         { methods: ["POST"], path: "/api/auth/logout" },
    session:        { methods: ["GET"],  path: "/api/auth/session" },
    social:         { methods: ["GET"],  path: "/api/auth/social" },
    twitter:        { methods: ["GET"],  path: "/api/auth/twitter" },
    twitterCallback:{ methods: ["GET"],  path: "/api/auth/twitter/callback" },
    validateKey:    { methods: ["POST"], path: "/api/auth/validate-key" },
    verify:         { methods: ["POST"], path: "/api/auth/verify" },
  },

  // ── AUTOMATION ─────────────────────────────────────────────────────
  automation: {
    status: { methods: ["GET"], path: "/api/automation/status" },
  },

  // ── BACKROOM ───────────────────────────────────────────────────────
  backroom: {
    proxy:        { methods: ["GET","POST","OPTIONS"], path: "/api/backroom/[...path]" },
    threeDProxy:  { methods: ["GET","POST","OPTIONS"], path: "/api/backroom-3d/[...path]" },
    feedSetup:    { methods: ["GET"],  path: "/api/backroom/feed/agent-setup.md" },
    feedCatalog:  { methods: ["GET"],  path: "/api/backroom/feed/catalog" },
    feedChannels: { methods: ["GET"],  path: "/api/backroom/feed/channels" },
    feedPush:     { methods: ["POST"], path: "/api/backroom/feed/push" },
    feedSnapshot: { methods: ["GET","POST"], path: "/api/backroom/feed/snapshot" },
    feedWsUrl:    { methods: ["GET"],  path: "/api/backroom/feed/ws-url" },
  },

  // ── BACKROOMS (multi-agent arena) ─────────────────────────────────
  backrooms: {
    arena:          { methods: ["GET"],  path: "/api/backrooms/arena" },
    chat:           { methods: ["POST"], path: "/api/backrooms/chat" },
    feedSession:    { methods: ["GET"],  path: "/api/backrooms/feed/session" },
    feedSnapshot:   { methods: ["GET"],  path: "/api/backrooms/feed/snapshot" },
    fireDreamsCtx:  { methods: ["GET"],  path: "/api/backrooms/firecrawl/dreams/context" },
    fireDreamsStatus:{ methods: ["GET"], path: "/api/backrooms/firecrawl/dreams/status" },
    fireScrape:     { methods: ["POST"], path: "/api/backrooms/firecrawl/scrape" },
    generate:       { methods: ["POST"], path: "/api/backrooms/generate" },
    handoff:        { methods: ["GET"],  path: "/api/backrooms/handoff" },
    health:         { methods: ["GET"],  path: "/api/backrooms/health" },
    perps:          { methods: ["GET","POST"], path: "/api/backrooms/perps/[...path]" },
    pump:           { methods: ["GET"],  path: "/api/backrooms/pump/[...path]" },
    solana:         { methods: ["GET"],  path: "/api/backrooms/solana/[...path]" },
    stocks:         { methods: ["GET","POST"], path: "/api/backrooms/stocks/[...path]" },
  },

  // ── BIRDEYE ───────────────────────────────────────────────────────
  birdeye: {
    netWorth:  { methods: ["GET"], path: "/api/birdeye/net-worth" },
    ohlcv:     { methods: ["GET"], path: "/api/birdeye/ohlcv" },
    portfolio: { methods: ["GET"], path: "/api/birdeye/portfolio" },
    pulse:     { methods: ["GET"], path: "/api/birdeye/pulse" },
    search:    { methods: ["GET"], path: "/api/birdeye/search" },
    token:     { methods: ["GET"], path: "/api/birdeye/token" },
    trending:  { methods: ["GET"], path: "/api/birdeye/trending" },
  },

  // ── BOT MONITOR ────────────────────────────────────────────────────
  botMonitor: {
    status: { methods: ["GET"],  path: "/api/bot-monitor" },
    trade:  { methods: ["POST"], path: "/api/bot-monitor/trade" },
  },

  // ── BOX (sandbox) ──────────────────────────────────────────────────
  box: {
    create: { methods: ["POST"], path: "/api/box/create" },
    delete: { methods: ["POST"], path: "/api/box/delete" },
    exec:   { methods: ["POST"], path: "/api/box/exec" },
    files:  { methods: ["POST","GET","DELETE"], path: "/api/box/files" },
    list:   { methods: ["GET"],  path: "/api/box/list" },
    run:    { methods: ["POST"], path: "/api/box/run" },
    search: { methods: ["GET"],  path: "/api/box/search" },
    stream: { methods: ["POST"], path: "/api/box/stream", streaming: true },
  },

  // ── BRAIN ─────────────────────────────────────────────────────────
  brain: {
    root: { methods: ["GET","POST"], path: "/api/brain" },
  },

  // ── BROWSER (Kernel / Playwright) ──────────────────────────────────
  browser: {
    profileSync:   { methods: ["GET","POST"], path: "/api/browser/profile-sync" },
    sessions:      { methods: ["POST"], path: "/api/browser/trading-agent" },
    session:       (id: string) => `/api/browser/trading-agent/${id}`,
    sessionStream: (id: string) => `/api/browser/trading-agent/${id}/stream`,
  },

  // ── BUILD (AI sandbox builder) ─────────────────────────────────────
  build: {
    chat:    { methods: ["POST"], path: "/api/build/chat" },
    sandbox: { methods: ["POST"], path: "/api/build/sandbox" },
    status:  { methods: ["GET"],  path: "/api/build/status" },
  },

  // ── CLAWD (core LLM proxy) ─────────────────────────────────────────
  clawd: {
    default:        { methods: ["POST"], path: "/api/clawd" },
    buyClawd:       { methods: ["GET","POST"], path: "/api/clawd/buy-clawd" },
    deepseek:       { methods: ["POST"], path: "/api/clawd/deepseek" },
    dreamStream:    { methods: ["GET","POST"], path: "/api/clawd/dream-stream", streaming: true },
    freeTerminal:   { methods: ["GET","POST"], path: "/api/clawd/free-terminal" },
    freeTermAccess: { methods: ["GET","POST","DELETE"], path: "/api/clawd/free-terminal/access" },
    freeTermBurn:   { methods: ["GET","POST"], path: "/api/clawd/free-terminal/burn" },
    freeTermLock:   { methods: ["GET","POST"], path: "/api/clawd/free-terminal/rewards/lock" },
    gemini:         { methods: ["POST"], path: "/api/clawd/gemini" },
    goblin:         { methods: ["POST"], path: "/api/clawd/goblin" },
    googleDeepmind: { methods: ["POST"], path: "/api/clawd/google-deepmind" },
    grok:           { methods: ["POST"], path: "/api/clawd/grok" },
    hermes:         { methods: ["POST"], path: "/api/clawd/hermes" },
    minimax:        { methods: ["POST"], path: "/api/clawd/minimax" },
    openai:         { methods: ["POST"], path: "/api/clawd/openai" },
    pool:           { methods: ["GET"],  path: "/api/clawd/pool" },
    redpill:        { methods: ["POST"], path: "/api/clawd/redpill" },
    supply:         { methods: ["GET"],  path: "/api/clawd/supply" },
    vision:         { methods: ["POST"], path: "/api/clawd/vision" },
  },

  // ── CLAWD MONITOR ──────────────────────────────────────────────────
  clawdMonitor: {
    list:    { methods: ["GET","POST"], path: "/api/clawd-monitor" },
    item:    (id: string) => `/api/clawd-monitor/${id}`,
    run:     (id: string) => `/api/clawd-monitor/${id}/run`,
  },

  // ── CLAWD WALLET ──────────────────────────────────────────────────
  clawdWallet: {
    root: { methods: ["GET"], path: "/api/clawd-wallet" },
  },

  // ── CLAWD MAIL ────────────────────────────────────────────────────
  clawdmail: {
    reply:   { methods: ["POST"], path: "/api/clawdmail/reply" },
    send:    { methods: ["POST"], path: "/api/clawdmail/send" },
    threads: { methods: ["GET"],  path: "/api/clawdmail/threads" },
    thread:  (id: string) => `/api/clawdmail/threads/${id}`,
  },

  // ── CLAWD PERPS ───────────────────────────────────────────────────
  clawdperps: {
    root: { methods: ["GET","POST"], path: "/api/clawdperps" },
    copy: { methods: ["GET","POST"], path: "/api/clawdperps/copy" },
    ooda: { methods: ["POST","GET"], path: "/api/clawdperps/ooda" },
  },

  // ── COINGECKO ─────────────────────────────────────────────────────
  coingecko: {
    clawdPrice:  { methods: ["GET"], path: "/api/coingecko/clawd-price" },
    solanaPrice: { methods: ["GET"], path: "/api/coingecko/solana-price" },
  },

  // ── DARKSWAP ──────────────────────────────────────────────────────
  darkswap: {
    execute: { methods: ["POST"], path: "/api/darkswap/execute" },
    oracle:  { methods: ["GET"],  path: "/api/darkswap/oracle" },
    order:   { methods: ["GET"],  path: "/api/darkswap/order" },
    quote:   { methods: ["GET"],  path: "/api/darkswap/quote" },
    safety:  { methods: ["GET"],  path: "/api/darkswap/safety" },
    tokens:  { methods: ["GET"],  path: "/api/darkswap/tokens" },
  },

  // ── DBC (dynamic bridge) ──────────────────────────────────────────
  dbc: {
    proxy: { methods: ["GET","POST"], path: "/api/dbc/[[...path]]" },
  },

  // ── DEX ───────────────────────────────────────────────────────────
  dex: {
    ohlcv:     { methods: ["GET"], path: "/api/dex/ohlcv" },
    tokenData: { methods: ["GET"], path: "/api/dex/token-data" },
  },

  // ── DEXSCREENER ───────────────────────────────────────────────────
  dexscreener: {
    fireStart:      { methods: ["POST"], path: "/api/dexscreener/fire-loop/start" },
    fireStatus:     { methods: ["GET"],  path: "/api/dexscreener/fire-loop/status" },
    fireStop:       { methods: ["POST"], path: "/api/dexscreener/fire-loop/stop" },
    plasma:         { methods: ["GET"],  path: "/api/dexscreener/plasma" },
    solana:         { methods: ["GET"],  path: "/api/dexscreener/solana" },
    solanaClawdFire:{ methods: ["GET"],  path: "/api/dexscreener/solana/clawd-fire" },
    solanaContext:  { methods: ["GET"],  path: "/api/dexscreener/solana/context" },
    solanaInject:   { methods: ["POST"], path: "/api/dexscreener/solana/inject" },
    solanaPairs:    { methods: ["GET"],  path: "/api/dexscreener/solana/pairs" },
    solanaPremium:  { methods: ["GET"],  path: "/api/dexscreener/solana/premium" },
    solanaRanks:    { methods: ["GET"],  path: "/api/dexscreener/solana/ranks" },
    solanaRefresh:  { methods: ["POST"], path: "/api/dexscreener/solana/refresh" },
    solanaRefreshAll:{ methods: ["POST"], path: "/api/dexscreener/solana/refresh-all" },
    solanaService:  { methods: ["GET"],  path: "/api/dexscreener/solana/service" },
    wsEvents:       { methods: ["GET"],  path: "/api/dexscreener/ws/events", streaming: true },
    wsStart:        { methods: ["POST"], path: "/api/dexscreener/ws/start" },
    wsStatus:       { methods: ["GET"],  path: "/api/dexscreener/ws/status" },
    wsStop:         { methods: ["POST"], path: "/api/dexscreener/ws/stop" },
  },

  // ── DFLOW (prediction market) ──────────────────────────────────────
  dflow: {
    candlesticks:    { methods: ["GET"],  path: "/api/dflow/candlesticks" },
    events:          { methods: ["GET"],  path: "/api/dflow/events" },
    filterOutcomes:  { methods: ["POST"], path: "/api/dflow/filter-outcome-mints" },
    filters:         { methods: ["GET"],  path: "/api/dflow/filters" },
    forecast:        { methods: ["GET"],  path: "/api/dflow/forecast" },
    init:            { methods: ["GET"],  path: "/api/dflow/init" },
    intent:          { methods: ["GET"],  path: "/api/dflow/intent" },
    liveData:        { methods: ["GET"],  path: "/api/dflow/live-data" },
    market:          { methods: ["GET"],  path: "/api/dflow/market" },
    markets:         { methods: ["GET","POST"], path: "/api/dflow/markets" },
    onchainTrades:   { methods: ["GET"],  path: "/api/dflow/onchain-trades" },
    order:           { methods: ["GET"],  path: "/api/dflow/order" },
    orderbook:       { methods: ["GET"],  path: "/api/dflow/orderbook" },
    outcomeMints:    { methods: ["GET"],  path: "/api/dflow/outcome-mints" },
    positions:       { methods: ["GET"],  path: "/api/dflow/positions" },
    priorityFees:    { methods: ["GET"],  path: "/api/dflow/priority-fees" },
    priorityFeesStream:{ methods: ["GET"], path: "/api/dflow/priority-fees/stream", streaming: true },
    search:          { methods: ["GET"],  path: "/api/dflow/search" },
    series:          { methods: ["GET"],  path: "/api/dflow/series" },
    submitIntent:    { methods: ["POST"], path: "/api/dflow/submit-intent" },
    tags:            { methods: ["GET"],  path: "/api/dflow/tags" },
    tokens:          { methods: ["GET"],  path: "/api/dflow/tokens" },
    trades:          { methods: ["GET"],  path: "/api/dflow/trades" },
  },

  // ── DISCORD ───────────────────────────────────────────────────────
  discord: {
    syncRole:  { methods: ["POST"], path: "/api/discord/sync-role" },
    tradeRelay:{ methods: ["POST","GET"], path: "/api/discord/trading/relay" },
  },

  // ── ENVIRONMENT ───────────────────────────────────────────────────
  environment: {
    keys: { methods: ["GET"], path: "/api/environment/keys" },
  },

  // ── EXPLORER (Solana) ─────────────────────────────────────────────
  explorer: {
    root:          { methods: ["GET"],  path: "/api/explorer" },
    delegate:      { methods: ["POST"], path: "/api/explorer/delegate" },
    execRegister:  { methods: ["POST"], path: "/api/explorer/executive/register" },
    realtime:      { methods: ["GET"],  path: "/api/explorer/realtime" },
    solana:        { methods: ["GET","POST"], path: "/api/explorer/solana" },
  },

  // ── FIRECRAWL ─────────────────────────────────────────────────────
  firecrawl: {
    proxy: { methods: ["GET","POST","PATCH","DELETE","OPTIONS"], path: "/api/firecrawl/[...path]" },
  },

  // ── GATEWAY ───────────────────────────────────────────────────────
  gateway: {
    install:    { methods: ["GET","POST"], path: "/api/gateway/install" },
    installer:  { methods: ["GET"],  path: "/api/gateway/installer" },
    mintFree:   { methods: ["POST"], path: "/api/gateway/mint-free" },
    source:     { methods: ["GET"],  path: "/api/gateway/source" },
    stats:      { methods: ["GET"],  path: "/api/gateway/stats" },
  },

  // ── GEMINI ────────────────────────────────────────────────────────
  gemini: {
    caches:      { methods: ["GET","POST","DELETE","PATCH"], path: "/api/gemini/caches" },
    image:       { methods: ["POST"], path: "/api/gemini/image" },
    interactions:{ methods: ["POST","GET"], path: "/api/gemini/interactions" },
    liveToken:   { methods: ["POST","GET"], path: "/api/gemini/live-token" },
    video:       { methods: ["POST","GET"], path: "/api/gemini/video" },
  },

  // ── GOBLIN MODE ───────────────────────────────────────────────────
  goblinmode: {
    enhance: { methods: ["POST"], path: "/api/goblinmode/enhance" },
    image:   { methods: ["POST"], path: "/api/goblinmode/image" },
  },

  // ── GOOGLE AGENTS ─────────────────────────────────────────────────
  googleAgents: {
    chat:         { methods: ["POST"], path: "/api/google-agents/chat" },
    deploy:       { methods: ["GET","POST"], path: "/api/google-agents/deploy" },
    interactions: { methods: ["GET","POST"], path: "/api/google-agents/interactions" },
    liveToken:    { methods: ["GET","POST"], path: "/api/google-agents/live-token" },
    status:       { methods: ["GET"],  path: "/api/google-agents/status" },
  },

  // ── GOOGLE ────────────────────────────────────────────────────────
  google: {
    searchWidgetToken: { methods: ["GET"], path: "/api/google/search-widget-token" },
  },

  // ── HEALTH ────────────────────────────────────────────────────────
  health: {
    check: { methods: ["GET"], path: "/api/health" },
  },

  // ── HELIUS ────────────────────────────────────────────────────────
  helius: {
    das:             { methods: ["GET","POST","OPTIONS"], path: "/api/helius/das" },
    explorerWebhook: { methods: ["POST","GET"], path: "/api/helius/explorer-webhook" },
    sender:          { methods: ["POST"], path: "/api/helius/sender" },
    status:          { methods: ["GET"],  path: "/api/helius/status" },
    wallet:          { methods: ["GET","POST"], path: "/api/helius/wallet" },
  },

  // ── IMPERIAL (perps / AMM) ────────────────────────────────────────
  imperial: {
    root:       { methods: ["GET"], path: "/api/imperial" },
    proxy:      { methods: ["GET","POST","PUT","PATCH","DELETE"], path: "/api/imperial/[...path]" },
    account:    (addr: string) => `/api/imperial/account/${addr}`,
    markets:    { methods: ["GET"],  path: "/api/imperial/markets" },
    orders:     { methods: ["GET","POST"], path: "/api/imperial/orders" },
    orderById:  (id: string) => `/api/imperial/orders/${id}`,
    portfolio:  (addr: string) => `/api/imperial/portfolio/${addr}`,
    positions:  { methods: ["GET"],  path: "/api/imperial/positions" },
    quote:      { methods: ["POST"], path: "/api/imperial/quote" },
    swap:       { methods: ["POST"], path: "/api/imperial/swap" },
  },

  // ── INSTALL ───────────────────────────────────────────────────────
  install: {
    automation: { methods: ["GET"], path: "/api/install/automation" },
  },

  // ── JUPITER ───────────────────────────────────────────────────────
  jupiter: {
    order:  { methods: ["GET"],  path: "/api/jupiter/order" },
    price:  { methods: ["GET"],  path: "/api/jupiter/price" },
    search: { methods: ["GET"],  path: "/api/jupiter/search" },
    submit: { methods: ["POST"], path: "/api/jupiter/submit" },
  },

  // ── KERNEL (browser automation) ───────────────────────────────────
  kernel: {
    browsers:    { methods: ["GET","POST"], path: "/api/kernel/browsers" },
    browser:     (id: string) => `/api/kernel/browsers/${id}`,
    computer:    (id: string) => `/api/kernel/browsers/${id}/computer`,
    playwright:  (id: string) => `/api/kernel/browsers/${id}/playwright`,
  },

  // ── LIBRARY ───────────────────────────────────────────────────────
  library: {
    root: { methods: ["GET"], path: "/api/library" },
  },

  // ── LIQ ───────────────────────────────────────────────────────────
  liq: {
    snapshot: { methods: ["GET"], path: "/api/liq/snapshot" },
    stream:   { methods: ["GET"], path: "/api/liq/stream", streaming: true },
  },

  // ── LIVEKIT ───────────────────────────────────────────────────────
  livekit: {
    token: { methods: ["POST"], path: "/api/livekit/token" },
  },

  // ── MAGICBLOCK ────────────────────────────────────────────────────
  magicblock: {
    payments: { methods: ["GET","POST"], path: "/api/magicblock/payments" },
  },

  // ── MAIL ──────────────────────────────────────────────────────────
  mail: {
    bootstrap: { methods: ["POST"], path: "/api/mail/bootstrap" },
    config:    { methods: ["GET"],  path: "/api/mail/config" },
    inboxes:   { methods: ["GET","POST"], path: "/api/mail/inboxes" },
    reply:     (inboxId: string, msgId: string) => `/api/mail/inboxes/${inboxId}/messages/${msgId}/reply`,
    send:      (inboxId: string) => `/api/mail/inboxes/${inboxId}/messages/send`,
    threads:   (inboxId: string) => `/api/mail/inboxes/${inboxId}/threads`,
    threadById:(inboxId: string, threadId: string) => `/api/mail/inboxes/${inboxId}/threads/${threadId}`,
  },

  // ── MCP ───────────────────────────────────────────────────────────
  mcp: {
    root: { methods: ["GET","POST","DELETE","OPTIONS"], path: "/api/mcp" },
  },

  // ── METEORA ───────────────────────────────────────────────────────
  meteora: {
    addLiq:     { methods: ["POST"], path: "/api/meteora-swap/add-liquidity" },
    buildSwap:  { methods: ["POST"], path: "/api/meteora-swap/build-swap" },
    createPool: { methods: ["POST"], path: "/api/meteora-swap/create-pool" },
    livePrice:  { methods: ["GET"],  path: "/api/meteora-swap/live-price" },
    marketData: { methods: ["GET"],  path: "/api/meteora-swap/market-data" },
    poolInfo:   { methods: ["GET"],  path: "/api/meteora-swap/pool-info" },
    quote:      { methods: ["GET"],  path: "/api/meteora-swap/quote" },
    status:     { methods: ["GET"],  path: "/api/meteora-swap/status" },
    submit:     { methods: ["POST"], path: "/api/meteora-swap/submit" },
  },

  // ── MOBILE ────────────────────────────────────────────────────────
  mobile: {
    connect: { methods: ["POST","GET"], path: "/api/mobile/connect" },
  },

  // ── OLLAMA ────────────────────────────────────────────────────────
  ollama: {
    chat: { methods: ["GET","POST"], path: "/api/ollama/chat" },
  },

  // ── OPEN (AI sandbox builder) ─────────────────────────────────────
  open: {
    analyzeEdit:         { methods: ["POST"], path: "/api/open/analyze-edit-intent" },
    applyAiCode:         { methods: ["POST"], path: "/api/open/apply-ai-code" },
    applyAiCodeStream:   { methods: ["POST"], path: "/api/open/apply-ai-code-stream", streaming: true },
    checkViteErrors:     { methods: ["GET"],  path: "/api/open/check-vite-errors" },
    conversationState:   { methods: ["GET","POST","DELETE"], path: "/api/open/conversation-state" },
    createSandboxV2:     { methods: ["POST"], path: "/api/open/create-ai-sandbox-v2" },
    createZip:           { methods: ["POST"], path: "/api/open/create-zip" },
    detectInstall:       { methods: ["POST"], path: "/api/open/detect-and-install-packages" },
    extractBrand:        { methods: ["POST"], path: "/api/open/extract-brand-styles" },
    generateCodeStream:  { methods: ["POST"], path: "/api/open/generate-ai-code-stream", streaming: true },
    getSandboxFiles:     { methods: ["GET"],  path: "/api/open/get-sandbox-files" },
    installPackages:     { methods: ["POST"], path: "/api/open/install-packages" },
    killSandbox:         { methods: ["POST"], path: "/api/open/kill-sandbox" },
    restartVite:         { methods: ["POST"], path: "/api/open/restart-vite" },
    runCommandV2:        { methods: ["POST"], path: "/api/open/run-command-v2" },
    sandboxStatus:       { methods: ["GET"],  path: "/api/open/sandbox-status" },
    scrapeScreenshot:    { methods: ["POST"], path: "/api/open/scrape-screenshot" },
    scrapeUrlEnhanced:   { methods: ["POST"], path: "/api/open/scrape-url-enhanced" },
    scrapeWebsite:       { methods: ["POST","OPTIONS"], path: "/api/open/scrape-website" },
    search:              { methods: ["POST"], path: "/api/open/search" },
  },

  // ── ORCHESTRATOR ──────────────────────────────────────────────────
  orchestrator: {
    root: { methods: ["POST","GET"], path: "/api/orchestrator" },
  },

  // ── ORE ───────────────────────────────────────────────────────────
  ore: {
    agent:   { methods: ["POST"], path: "/api/ore/agent" },
    daemon:  { methods: ["GET","POST"], path: "/api/ore/daemon" },
    install: { methods: ["GET"],  path: "/api/ore/install" },
    runs:    { methods: ["GET"],  path: "/api/ore/runs" },
    state:   { methods: ["GET"],  path: "/api/ore/state" },
  },

  // ── PAY (x402 micropayment gateway) ───────────────────────────────
  pay: {
    balance:      { methods: ["GET"],  path: "/api/pay/balance" },
    catalog:      { methods: ["GET"],  path: "/api/pay/catalog.json" },
    curl:         { methods: ["POST"], path: "/api/pay/curl" },
    endpoints:    { methods: ["GET"],  path: "/api/pay/endpoints" },
    payshData:    { methods: ["GET","POST"], path: "/api/pay/paysh-data" },
    lobsterGacha: { methods: ["GET"],  path: "/api/pay/providers/clawd/lobster-gacha" },
    x402:         { methods: ["GET"],  path: "/api/pay/providers/clawd/x402" },
    search:       { methods: ["GET"],  path: "/api/pay/search" },
    serverDemo:   { methods: ["POST"], path: "/api/pay/server-demo" },
    skills:       { methods: ["GET"],  path: "/api/pay/skills" },
  },

  // ── PERCOLATOR ────────────────────────────────────────────────────
  percolator: {
    root:         { methods: ["GET"],  path: "/api/percolator" },
    agentStatus:  { methods: ["GET"],  path: "/api/percolator/agent/status" },
    devnetLaunch: { methods: ["POST","GET"], path: "/api/percolator/devnet-launch" },
    launch:       { methods: ["POST"], path: "/api/percolator/launch" },
    market:       (slab: string) => `/api/percolator/market/${slab}`,
    discover:     { methods: ["GET"],  path: "/api/percolator/market/discover" },
    markets:      { methods: ["GET"],  path: "/api/percolator/markets" },
    marketsBySlab:(slab: string) => `/api/percolator/markets/${slab}`,
    register:     { methods: ["POST","GET"], path: "/api/percolator/markets/register" },
    slab:         (addr: string) => `/api/percolator/slab/${addr}`,
  },

  // ── PERPS ─────────────────────────────────────────────────────────
  perps: {
    root:              { methods: ["GET"],  path: "/api/perps" },
    aggregator:        { methods: ["GET","POST"], path: "/api/perps/aggregator" },
    authLoginWallet:   { methods: ["POST"], path: "/api/perps/auth/login/wallet" },
    authNonce:         { methods: ["GET"],  path: "/api/perps/auth/nonce" },
    challenge:         { methods: ["GET"],  path: "/api/perps/challenge" },
    challengeReverse:  { methods: ["POST"], path: "/api/perps/challenge/reverse-vibhu" },
    clawdChat:         { methods: ["POST"], path: "/api/perps/clawd-chat" },
    dex:               { methods: ["GET"],  path: "/api/perps/dex" },
    inviteActivate:    { methods: ["POST"], path: "/api/perps/invite/activate" },
    inviteActivateRef: { methods: ["POST"], path: "/api/perps/invite/activate-with-referral" },
    marketMaker:       { methods: ["GET","POST"], path: "/api/perps/market-maker" },
    riseDeposit:       { methods: ["POST"], path: "/api/perps/rise/deposit" },
    risePlaceOrder:    { methods: ["POST"], path: "/api/perps/rise/place-order" },
    riseRegisterBuilder:{ methods: ["POST"], path: "/api/perps/rise/register-builder" },
    riseRegisterTrader:{ methods: ["POST"], path: "/api/perps/rise/register-trader" },
    riseWithdraw:      { methods: ["POST"], path: "/api/perps/rise/withdraw" },
    showcase:          { methods: ["GET"],  path: "/api/perps/showcase" },
    strategy:          { methods: ["POST"], path: "/api/perps/strategy" },
    v1Proxy:           { methods: ["GET","POST"], path: "/api/perps/v1/[[...path]]" },
  },

  // ── PERPS AGENT ───────────────────────────────────────────────────
  perpsagent: {
    root: { methods: ["GET","POST"], path: "/api/perpsagent" },
  },

  // ── PHOENIX ───────────────────────────────────────────────────────
  phoenix: {
    candles:      { methods: ["GET"],  path: "/api/phoenix/candles" },
    exchange:     { methods: ["GET"],  path: "/api/phoenix/exchange" },
    fills:        { methods: ["GET"],  path: "/api/phoenix/fills" },
    legacyLadder: { methods: ["GET"],  path: "/api/phoenix/legacy/ladder" },
    legacyMarkets:{ methods: ["GET"],  path: "/api/phoenix/legacy/markets" },
    legacyMeta:   { methods: ["GET"],  path: "/api/phoenix/legacy/meta" },
    legacyQuote:  { methods: ["POST"], path: "/api/phoenix/legacy/quote" },
    legacySwapTx: { methods: ["POST"], path: "/api/phoenix/legacy/swap-tx" },
    market:       (sym: string) => `/api/phoenix/market/${sym}`,
    markets:      { methods: ["GET"],  path: "/api/phoenix/markets" },
    meta:         { methods: ["GET"],  path: "/api/phoenix/meta" },
    orderbook:    { methods: ["GET"],  path: "/api/phoenix/orderbook" },
    perpPnl:      (auth: string) => `/api/phoenix/perp-trader/${auth}/pnl`,
    perpState:    (auth: string) => `/api/phoenix/perp-trader/${auth}/state`,
    perpTrades:   (auth: string) => `/api/phoenix/perp-trader/${auth}/trades`,
    snapshot:     { methods: ["GET"],  path: "/api/phoenix/snapshot" },
    statsHistory: { methods: ["GET"],  path: "/api/phoenix/stats-history" },
    traderState:  (auth: string) => `/api/phoenix/trader/${auth}/state`,
  },

  // ── PLATFORM ──────────────────────────────────────────────────────
  platform: {
    adminDashboard:       { methods: ["GET"],  path: "/api/platform/admin/dashboard" },
    adminLaunchMode:      { methods: ["GET","POST"], path: "/api/platform/admin/launch-mode" },
    adminRegStream:       { methods: ["GET"],  path: "/api/platform/admin/registrations/stream", streaming: true },
    apiKeys:              { methods: ["GET","POST","DELETE"], path: "/api/platform/api-keys" },
    apiKeyById:           (id: string) => `/api/platform/api-keys/${id}`,
    apiProfile:           { methods: ["GET"],  path: "/api/platform/api-profile" },
    authLogin:            { methods: ["POST"], path: "/api/platform/auth/login" },
    authLogout:           { methods: ["POST"], path: "/api/platform/auth/logout" },
    authMe:               { methods: ["GET"],  path: "/api/platform/auth/me" },
    authNeon:             { methods: ["POST"], path: "/api/platform/auth/neon" },
    authRegister:         { methods: ["POST"], path: "/api/platform/auth/register" },
    bootstrap:            { methods: ["POST"], path: "/api/platform/bootstrap" },
    historyChat:          { methods: ["GET","POST"], path: "/api/platform/history/chat" },
    historyDev:           { methods: ["GET","POST"], path: "/api/platform/history/dev" },
    historyImages:        { methods: ["GET","POST"], path: "/api/platform/history/images" },
    historyTrading:       { methods: ["GET","POST"], path: "/api/platform/history/trading" },
    honchoWebhook:        { methods: ["POST"], path: "/api/platform/honcho/webhook" },
    insights:             { methods: ["GET"],  path: "/api/platform/insights" },
    machines:             { methods: ["GET","POST"], path: "/api/platform/machines" },
    machinesHandshake:    { methods: ["POST"], path: "/api/platform/machines/handshake" },
    meta:                 { methods: ["GET"],  path: "/api/platform/meta" },
    profile:              { methods: ["GET","PUT"], path: "/api/platform/profile" },
    stats:                { methods: ["GET"],  path: "/api/platform/stats" },
    usage:                { methods: ["GET","POST"], path: "/api/platform/usage" },
    walletsBurner:        { methods: ["POST"], path: "/api/platform/wallets/burner" },
  },

  // ── PUMP ──────────────────────────────────────────────────────────
  pump: {
    agent:        { methods: ["POST"], path: "/api/pump/agent" },
    backroom:     { methods: ["GET"],  path: "/api/pump/backroom" },
    backroomFeed: { methods: ["GET"],  path: "/api/pump/backroom-feed" },
    buyTx:        { methods: ["POST"], path: "/api/pump/buy-tx" },
    catalog:      { methods: ["GET"],  path: "/api/pump/catalog" },
    clawdAnalyze: { methods: ["POST"], path: "/api/pump/clawd/analyze" },
    clawdStatus:  { methods: ["GET"],  path: "/api/pump/clawd/status" },
    context:      { methods: ["GET"],  path: "/api/pump/context" },
    convexStatus: { methods: ["GET"],  path: "/api/pump/convex/status" },
    convexSync:   { methods: ["POST"], path: "/api/pump/convex/sync" },
    inject:       { methods: ["POST"], path: "/api/pump/inject" },
    intel:        { methods: ["GET"],  path: "/api/pump/intel" },
    payGateway:   { methods: ["GET"],  path: "/api/pump/pay-gateway" },
    payQstart:    { methods: ["GET"],  path: "/api/pump/pay-quickstart.md" },
    start:        { methods: ["POST"], path: "/api/pump/start" },
    status:       { methods: ["GET"],  path: "/api/pump/status" },
    stream:       { methods: ["GET"],  path: "/api/pump/stream", streaming: true },
    summary:      { methods: ["GET"],  path: "/api/pump/summary" },
    tokens:       { methods: ["GET"],  path: "/api/pump/tokens" },
    visionAgent:  { methods: ["POST"], path: "/api/pump/vision-agent" },
  },

  // ── PYTH ──────────────────────────────────────────────────────────
  pyth: {
    price: { methods: ["GET"], path: "/api/pyth/price" },
  },

  // ── REALTIME ──────────────────────────────────────────────────────
  realtime: {
    token: { methods: ["POST"], path: "/api/realtime/token" },
  },

  // ── ROUTER (OpenAI-compatible LLM proxy) ──────────────────────────
  router: {
    catalog:        { methods: ["GET"],  path: "/api/router/catalog" },
    preview:        { methods: ["POST"], path: "/api/router/preview" },
    stream:         { methods: ["GET"],  path: "/api/router/stream", streaming: true },
    chatCompletions:{ methods: ["POST"], path: "/api/router/v1/chat/completions" },
  },

  // ── RPC ───────────────────────────────────────────────────────────
  rpc: {
    proxy: { methods: ["POST"], path: "/api/rpc" },
  },

  // ── SEARCH ────────────────────────────────────────────────────────
  search: {
    unified: { methods: ["GET"], path: "/api/search/unified" },
  },

  // ── SKILLS ────────────────────────────────────────────────────────
  skills: {
    list:       { methods: ["GET"],  path: "/api/skills" },
    bySlug:     (slug: string) => `/api/skills/${slug}`,
    attest:     { methods: ["POST","GET"], path: "/api/skills/attest" },
    detail:     (slug: string) => `/api/skills/detail/${slug}`,
    submit:     { methods: ["POST","GET"], path: "/api/skills/submit" },
  },

  // ── SOLANA-CLAWD ──────────────────────────────────────────────────
  solanaClawd: {
    packages: { methods: ["GET"], path: "/api/solana-clawd/packages" },
    sdk:      { methods: ["GET"], path: "/api/solana-clawd/sdk" },
    source:   { methods: ["GET"], path: "/api/solana-clawd/source" },
  },

  // ── SOLANA TRACKER ────────────────────────────────────────────────
  solanaTracker: {
    chart:        { methods: ["GET"], path: "/api/solana-tracker/chart" },
    holders:      { methods: ["GET"], path: "/api/solana-tracker/holders" },
    leaderboard:  { methods: ["GET"], path: "/api/solana-tracker/leaderboard" },
    price:        { methods: ["GET"], path: "/api/solana-tracker/price" },
    riskCharts:   { methods: ["GET"], path: "/api/solana-tracker/risk-charts" },
    search:       { methods: ["GET"], path: "/api/solana-tracker/search" },
    stats:        { methods: ["GET"], path: "/api/solana-tracker/stats" },
    token:        { methods: ["GET"], path: "/api/solana-tracker/token" },
    tokens:       { methods: ["GET"], path: "/api/solana-tracker/tokens" },
    topPerformers:{ methods: ["GET"], path: "/api/solana-tracker/top-performers" },
    wallet:       { methods: ["GET"], path: "/api/solana-tracker/wallet" },
  },

  // ── SOLANA ────────────────────────────────────────────────────────
  solana: {
    paste: { methods: ["POST"], path: "/api/solana/paste" },
  },

  // ── SPONGE ────────────────────────────────────────────────────────
  sponge: {
    agents:     { methods: ["GET","POST"], path: "/api/sponge/agents" },
    balances:   { methods: ["GET"],  path: "/api/sponge/balances" },
    bank:       { methods: ["GET","POST"], path: "/api/sponge/bank" },
    bridge:     { methods: ["POST"], path: "/api/sponge/bridge" },
    card:       { methods: ["GET","POST"], path: "/api/sponge/card" },
    history:    { methods: ["GET"],  path: "/api/sponge/history" },
    hyperliquid:{ methods: ["POST"], path: "/api/sponge/hyperliquid" },
    mcp:        { methods: ["GET"],  path: "/api/sponge/mcp" },
    swap:       { methods: ["POST"], path: "/api/sponge/swap" },
    tokens:     { methods: ["GET"],  path: "/api/sponge/tokens" },
    transfer:   { methods: ["POST"], path: "/api/sponge/transfer" },
  },

  // ── STOCKS ────────────────────────────────────────────────────────
  stocks: {
    catalog:   { methods: ["GET"],  path: "/api/stocks/catalog" },
    dashboard: { methods: ["GET"],  path: "/api/stocks/dashboard" },
    data:      { methods: ["POST"], path: "/api/stocks/data" },
    market:    { methods: ["GET"],  path: "/api/stocks/market" },
    metrics:   { methods: ["GET"],  path: "/api/stocks/metrics" },
    news:      { methods: ["GET"],  path: "/api/stocks/news" },
    snapshot:  { methods: ["GET"],  path: "/api/stocks/snapshot" },
  },

  // ── STORE ─────────────────────────────────────────────────────────
  store: {
    root:          { methods: ["GET"],  path: "/api/store" },
    geminiAgent:   { methods: ["POST"], path: "/api/store/agents/gemini" },
    walletBrief:   { methods: ["POST"], path: "/api/store/agents/wallet-brief" },
    checkoutSession:{ methods: ["POST"], path: "/api/store/checkout/session" },
    checkoutById:  (id: string) => `/api/store/checkout/session/${id}`,
    checkoutFund:  (id: string) => `/api/store/checkout/session/${id}/fund`,
    config:        { methods: ["GET"],  path: "/api/store/config" },
    demo:          { methods: ["GET"],  path: "/api/store/demo" },
    frontier:      { methods: ["GET"],  path: "/api/store/frontier" },
    judgeMode:     { methods: ["GET"],  path: "/api/store/judge-mode" },
    product:       (id: string) => `/api/store/products/${id}`,
  },

  // ── STREAM ────────────────────────────────────────────────────────
  stream: {
    session: (id: string) => `/api/stream/${id}`,
    birdeye: { methods: ["GET"], path: "/api/stream/birdeye", streaming: true },
  },

  // ── TEE ───────────────────────────────────────────────────────────
  tee: {
    attestation:  { methods: ["GET"],  path: "/api/tee/attestation" },
    chat:         { methods: ["POST"], path: "/api/tee/chat" },
    solanaAttest: { methods: ["POST"], path: "/api/tee/solana-attest" },
    verification: { methods: ["POST"], path: "/api/tee/verification" },
  },

  // ── TELEGRAM ──────────────────────────────────────────────────────
  telegram: {
    agentEngine: { methods: ["GET","POST"], path: "/api/telegram/agent-engine" },
    bot:         { methods: ["GET","POST"], path: "/api/telegram/bot" },
    webhook:     { methods: ["POST","GET"], path: "/api/telegram/webhook" },
    webhookConfig:{ methods: ["GET","POST","DELETE"], path: "/api/telegram/webhook/config" },
  },

  // ── TIDE (OpenAI-compatible API gateway w/ wallet auth) ───────────
  tide: {
    authApiKeys:   { methods: ["POST","GET"], path: "/api/tide/v1/auth/api-keys" },
    authNonce:     { methods: ["POST"], path: "/api/tide/v1/auth/nonce" },
    authVerify:    { methods: ["POST"], path: "/api/tide/v1/auth/verify" },
    chatCompletions:{ methods: ["POST"], path: "/api/tide/v1/chat/completions" },
    creditsBalance:{ methods: ["GET"],  path: "/api/tide/v1/credits/balance" },
    creditsTransfer:{ methods: ["POST"], path: "/api/tide/v1/credits/transfer" },
    keys:          { methods: ["GET","POST","DELETE"], path: "/api/tide/v1/keys" },
    models:        { methods: ["GET"],  path: "/api/tide/v1/models" },
    sandboxes:     { methods: ["GET","POST"], path: "/api/tide/v1/sandboxes" },
  },

  // ── TOKENS ────────────────────────────────────────────────────────
  tokens: {
    buyTx:    (mint: string) => `/api/tokens/${mint}/buy-tx`,
    launchTx: { methods: ["POST"], path: "/api/tokens/launch-tx" },
    register: { methods: ["POST"], path: "/api/tokens/register-launch" },
  },

  // ── TREASURY ──────────────────────────────────────────────────────
  treasury: {
    root:   { methods: ["GET"], path: "/api/treasury" },
    stream: { methods: ["GET"], path: "/api/treasury/stream", streaming: true },
  },

  // ── TUI ───────────────────────────────────────────────────────────
  tui: {
    run: { methods: ["POST"], path: "/api/tui/run" },
  },

  // ── USAGE ─────────────────────────────────────────────────────────
  usage: {
    live: { methods: ["GET"], path: "/api/usage/live", streaming: true },
  },

  // ── USER ──────────────────────────────────────────────────────────
  user: {
    telegramBot: { methods: ["GET","POST"], path: "/api/user/telegram-bot" },
  },

  // ── VULCAN (Phoenix Perps MCP proxy) ──────────────────────────────
  vulcan: {
    proxy: { methods: ["GET"], path: "/api/vulcan/[...cmd]" },
  },

  // ── WAITLIST ──────────────────────────────────────────────────────
  waitlist: {
    root:    { methods: ["GET","POST"], path: "/api/waitlist" },
    confirm: { methods: ["POST"], path: "/api/waitlist/confirm" },
  },

  // ── WALLET ────────────────────────────────────────────────────────
  wallet: {
    mirror:    { methods: ["POST","DELETE"], path: "/api/wallet/mirror" },
    portfolio: { methods: ["GET"],  path: "/api/wallet/portfolio" },
  },

  // ── WEBHOOKS ──────────────────────────────────────────────────────
  webhooks: {
    heliusAgentWallet: { methods: ["POST"], path: "/api/webhooks/helius/agent-wallet" },
  },

  // ── X (Twitter feed) ──────────────────────────────────────────────
  x: {
    feed: { methods: ["GET"], path: "/api/x/feed" },
  },

  // ── X402 (HTTP 402 micropayment-gated endpoints) ──────────────────
  x402: {
    agentChat:       { methods: ["POST"], path: "/api/x402/agent/chat" },
    agentsCatalog:   { methods: ["GET"],  path: "/api/x402/agents/catalog" },
    agentsChat:      { methods: ["POST"], path: "/api/x402/agents/chat" },
    backroomPumpAnalyze:{ methods: ["POST"], path: "/api/x402/backroom-pump/analyze" },
    backroomPumpCatalog:{ methods: ["GET"],  path: "/api/x402/backroom-pump/catalog" },
    backroomPumpData:{ methods: ["POST"], path: "/api/x402/backroom-pump/data" },
    catalog:         { methods: ["GET"],  path: "/api/x402/catalog" },
    clawd:           { methods: ["POST"], path: "/api/x402/clawd" },
    openapi:         { methods: ["GET"],  path: "/api/x402/openapi.json" },
    stocksCatalog:   { methods: ["GET"],  path: "/api/x402/stocks/catalog" },
    stocksData:      { methods: ["POST"], path: "/api/x402/stocks/data" },
  },
} as const;

// ─── Streaming endpoint paths (SSE / WebSocket) ─────────────────────

export const STREAMING_ENDPOINTS = [
  "/api/amm/stream",
  "/api/browser/trading-agent/[sessionId]/stream",
  "/api/clawd/dream-stream",
  "/api/dexscreener/ws/events",
  "/api/dflow/priority-fees/stream",
  "/api/liq/stream",
  "/api/open/apply-ai-code-stream",
  "/api/open/generate-ai-code-stream",
  "/api/platform/admin/registrations/stream",
  "/api/pump/stream",
  "/api/router/stream",
  "/api/stream/birdeye",
  "/api/treasury/stream",
  "/api/usage/live",
] as const;

// ─── LLM proxy routes ────────────────────────────────────────────────

export const LLM_ROUTES = {
  clawd: [
    "/api/clawd",
    "/api/clawd/deepseek",
    "/api/clawd/gemini",
    "/api/clawd/goblin",
    "/api/clawd/google-deepmind",
    "/api/clawd/grok",
    "/api/clawd/hermes",
    "/api/clawd/minimax",
    "/api/clawd/openai",
    "/api/clawd/redpill",
    "/api/clawd/vision",
  ],
  router: "/api/router/v1/chat/completions",
  tide: "/api/tide/v1/chat/completions",
  ollama: "/api/ollama/chat",
  agent: "/api/agents/chat",
  x402Clawd: "/api/x402/clawd",
} as const;

// ─── $CLAWD token ────────────────────────────────────────────────────

export const CLAWD_TOKEN = {
  mint: "8cHzQHUS2s2h8TzCmfqPKYiM4dSt4roa3n7MyRLApump",
  dex: "https://dexscreener.com/solana/8cHzQHUS2s2h8TzCmfqPKYiM4dSt4roa3n7MyRLApump",
} as const;

// ─── Helper: count routes ────────────────────────────────────────────

export function countRoutes(): number {
  let count = 0;
  for (const section of Object.values(ROUTES)) {
    if (typeof section === "object" && section !== null) {
      count += Object.keys(section).length;
    }
  }
  return count;
}

// ─── Helper: build full URL ──────────────────────────────────────────

export function url(path: string, base: string = API_BASE): string {
  return `${base}${path}`;
}