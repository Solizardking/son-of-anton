/**
 * Agent Infrastructure Module — Agent Registry, Kernel, Box, Backrooms
 * ====================================================================
 * Agent lifecycle management, browser automation, sandboxes, and comms.
 *
 * Covers:
 *   - /api/agents/* (multi-agent registry, deploy, mint, runtime)
 *   - /api/kernel/* (browser automation / Playwright)
 *   - /api/box/* (sandbox execution environment)
 *   - /api/backrooms/* (multi-agent arena)
 *   - /api/browser/* (trading agent browser sessions)
 *   - /api/clawd-monitor/* (agent monitoring)
 *   - /api/orchestrator (agent orchestration)
 *   - /api/tee/* (trusted execution environment)
 *   - /api/telegram/* (telegram bot)
 *   - /api/mail/*, /api/clawdmail/* (agent mail)
 *   - /api/discord/* (discord integration)
 *   - /api/assembly/* (voice agents)
 *   - /api/gateway/* (agent gateway / installer)
 *   - /api/ore/* (mining agent)
 */

import { ApiClient, type ApiResponse } from "../client";
import { ROUTES } from "../routes";

// ─── Types ────────────────────────────────────────────────────────────

export interface AgentInfo {
  id: string;
  name: string;
  description?: string;
  status: "active" | "idle" | "stopped" | "deploying";
  provider?: string;
  model?: string;
  wallet?: string;
  skills?: string[];
  createdAt?: string;
}

export interface AgentDeployment {
  id: string;
  agentId: string;
  status: "pending" | "deploying" | "live" | "failed" | "stopped";
  url?: string;
  provider?: string;
  createdAt: string;
}

export interface AgentRegistryEntry {
  identifier: string;
  name: string;
  description: string;
  version: string;
  author: string;
  skills: string[];
  authFlows: string[];
  paymentModels: string[];
  endpoint?: string;
}

export interface AgentMintRequest {
  name: string;
  symbol: string;
  uri: string;
  description?: string;
  attributes?: Array<{ trait_type: string; value: string }>;
}

export interface KernelBrowser {
  id: string;
  status: "idle" | "active" | "error";
  url?: string;
  createdAt: string;
}

export interface BoxSandbox {
  id: string;
  status: "creating" | "running" | "stopped" | "deleted";
  url?: string;
  files?: string[];
}

export interface ArenaSession {
  id: string;
  agents: AgentInfo[];
  status: "waiting" | "running" | "completed";
  messages?: Array<{ agent: string; content: string }>;
}

export interface HealthStatus {
  healthy: boolean;
  services: Record<string, boolean>;
  uptime?: number;
  version?: string;
}

// ─── Module ────────────────────────────────────────────────────────────

export class AgentInfraModule {
  constructor(private client: ApiClient) {}

  // ══════════════════════════════════════════════════════════════════
  // Agent Registry
  // ══════════════════════════════════════════════════════════════════

  /** List all agents */
  async agents(): Promise<ApiResponse<AgentInfo[]>> {
    return this.client.get(ROUTES.agents.list.path as string);
  }

  /** Get agent catalog */
  async agentCatalog(): Promise<ApiResponse<AgentRegistryEntry[]>> {
    return this.client.get(ROUTES.agents.catalog.path as string);
  }

  /** Get catalog JSON for an agent */
  async agentCatalogJson(identifier: string): Promise<ApiResponse<AgentRegistryEntry>> {
    return this.client.get(`${ROUTES.agents.catalogJson(identifier)}`);
  }

  /** Get agent registry */
  async agentRegistry(): Promise<ApiResponse<AgentRegistryEntry[]>> {
    return this.client.get(ROUTES.agents.registry.path as string);
  }

  /** Get registry JSON for an agent */
  async agentRegistryJson(identifier: string): Promise<ApiResponse<AgentRegistryEntry>> {
    return this.client.get(`${ROUTES.agents.registryJson(identifier)}`);
  }

  /** Get agent characters */
  async agentCharacters(): Promise<ApiResponse<unknown>> {
    return this.client.get(ROUTES.agents.characters.path as string);
  }

  /** Get agent runtime info */
  async agentRuntime(): Promise<ApiResponse<unknown>> {
    return this.client.get(ROUTES.agents.runtime.path as string);
  }

  /** Get agent skills */
  async agentSkills(): Promise<ApiResponse<unknown>> {
    return this.client.get(ROUTES.agents.skills.path as string);
  }

  /** Get agent templates */
  async agentTemplates(): Promise<ApiResponse<unknown>> {
    return this.client.get(ROUTES.agents.templates.path as string);
  }

  /** Get agent library */
  async agentLibrary(): Promise<ApiResponse<unknown>> {
    return this.client.get(ROUTES.agents.library.path as string);
  }

  /** Chat with library agent */
  async agentLibraryChat(body: { message: string }): Promise<ApiResponse<unknown>> {
    return this.client.post(ROUTES.agents.libraryChat.path as string, body);
  }

  /** Get ACP endpoint */
  async agentACP(): Promise<ApiResponse<unknown>> {
    return this.client.get(ROUTES.agents.acp.path as string);
  }

  // ══════════════════════════════════════════════════════════════════
  // Agent Deployment
  // ══════════════════════════════════════════════════════════════════

  /** Deploy an agent */
  async deployAgent(body: {
    identifier: string;
    config?: Record<string, unknown>;
  }): Promise<ApiResponse<AgentDeployment>> {
    return this.client.post(ROUTES.agents.deploy.path as string, body);
  }

  /** List agent deployments */
  async agentDeployments(): Promise<ApiResponse<AgentDeployment[]>> {
    return this.client.get(ROUTES.agents.deployments.path as string);
  }

  /** Stop an agent */
  async stopAgent(body: { agentId: string }): Promise<ApiResponse<unknown>> {
    return this.client.post(ROUTES.agents.stop.path as string, body);
  }

  // ══════════════════════════════════════════════════════════════════
  // Agent Minting (Metaplex NFT)
  // ══════════════════════════════════════════════════════════════════

  /** Mint an agent NFT */
  async mintAgent(body: AgentMintRequest): Promise<ApiResponse<{ mint: string; signature: string }>> {
    return this.client.post(ROUTES.agents.mintRegister.path as string, body);
  }

  /** Register executive agent */
  async mintRegisterExecutive(body: unknown): Promise<ApiResponse<unknown>> {
    return this.client.post(ROUTES.agents.mintRegisterEx.path as string, body);
  }

  /** Set token for agent minting */
  async mintSetToken(body: { token: string }): Promise<ApiResponse<unknown>> {
    return this.client.post(ROUTES.agents.mintSetToken.path as string, body);
  }

  /** Check mint status by signature */
  async mintStatus(signature: string): Promise<ApiResponse<unknown>> {
    return this.client.get(`${ROUTES.agents.mintStatus(signature)}`);
  }

  /** Get mint health */
  async mintHealth(): Promise<ApiResponse<unknown>> {
    return this.client.get(ROUTES.agents.mintHealth.path as string);
  }

  /** Delegate mint */
  async mintDelegate(body: unknown): Promise<ApiResponse<unknown>> {
    return this.client.post(ROUTES.agents.mintDelegate.path as string, body);
  }

  // ══════════════════════════════════════════════════════════════════
  // Peer Card (agent identity)
  // ══════════════════════════════════════════════════════════════════

  /** Generate a peer card */
  async peerCard(body: { agentId: string }): Promise<ApiResponse<unknown>> {
    return this.client.post(ROUTES.agents.peerCard.path as string, body);
  }

  /** Get peer card by agent ID */
  async peerCardById(agentId: string): Promise<ApiResponse<unknown>> {
    return this.client.get(`${ROUTES.agents.peerCardById(agentId)}`);
  }

  // ══════════════════════════════════════════════════════════════════
  // Agent Attestation
  // ══════════════════════════════════════════════════════════════════

  /** Attest an agent */
  async attestAgent(body: { agentId: string; proof?: unknown }): Promise<ApiResponse<unknown>> {
    return this.client.post(ROUTES.agents.attest.path as string, body);
  }

  // ══════════════════════════════════════════════════════════════════
  // Kernel (browser automation)
  // ══════════════════════════════════════════════════════════════════

  /** List browsers */
  async kernelBrowsers(): Promise<ApiResponse<KernelBrowser[]>> {
    return this.client.get(ROUTES.kernel.browsers.path as string);
  }

  /** Create a new browser session */
  async kernelCreateBrowser(): Promise<ApiResponse<KernelBrowser>> {
    return this.client.post(ROUTES.kernel.browsers.path as string);
  }

  /** Delete a browser session */
  async kernelDeleteBrowser(id: string): Promise<ApiResponse<unknown>> {
    return this.client.del(`${ROUTES.kernel.browser(id)}`);
  }

  /** Computer-use command via browser */
  async kernelComputer(
    id: string,
    body: { action: string; params?: unknown }
  ): Promise<ApiResponse<unknown>> {
    return this.client.post(`${ROUTES.kernel.computer(id)}`, body);
  }

  /** Playwright command via browser */
  async kernelPlaywright(
    id: string,
    body: { action: string; params?: unknown }
  ): Promise<ApiResponse<unknown>> {
    return this.client.post(`${ROUTES.kernel.playwright(id)}`, body);
  }

  // ══════════════════════════════════════════════════════════════════
  // Trading Agent Browser
  // ══════════════════════════════════════════════════════════════════

  /** Create trading agent browser session */
  async browserSession(body: unknown): Promise<ApiResponse<{ sessionId: string }>> {
    return this.client.post(ROUTES.browser.sessions.path as string, body);
  }

  /** Get trading agent session */
  async browserSessionById(sessionId: string): Promise<ApiResponse<unknown>> {
    return this.client.get(`${ROUTES.browser.session(sessionId)}`);
  }

  /** Delete trading agent session */
  async browserSessionDelete(sessionId: string): Promise<ApiResponse<unknown>> {
    return this.client.del(`${ROUTES.browser.session(sessionId)}`);
  }

  // ══════════════════════════════════════════════════════════════════
  // Box (sandbox execution)
  // ══════════════════════════════════════════════════════════════════

  /** Create a sandbox */
  async boxCreate(config?: Record<string, unknown>): Promise<ApiResponse<BoxSandbox>> {
    return this.client.post(ROUTES.box.create.path as string, config);
  }

  /** List sandboxes */
  async boxList(): Promise<ApiResponse<BoxSandbox[]>> {
    return this.client.get(ROUTES.box.list.path as string);
  }

  /** Execute code in sandbox */
  async boxExec(body: { boxId: string; code?: string; command?: string; language?: string }): Promise<ApiResponse<unknown>> {
    return this.client.post(ROUTES.box.exec.path as string, body);
  }

  /** Run a command in sandbox */
  async boxRun(body: { boxId: string; command: string }): Promise<ApiResponse<unknown>> {
    return this.client.post(ROUTES.box.run.path as string, body);
  }

  /** Delete a sandbox */
  async boxDelete(boxId: string): Promise<ApiResponse<unknown>> {
    return this.client.post(ROUTES.box.delete.path as string, { boxId });
  }

  /** Manage files in sandbox */
  async boxFiles(body: { boxId: string; action: "list" | "read" | "write" | "delete"; path?: string; content?: string }): Promise<ApiResponse<unknown>> {
    return this.client.post(ROUTES.box.files.path as string, body);
  }

  /** Search in sandbox */
  async boxSearch(query: string): Promise<ApiResponse<unknown>> {
    return this.client.get(ROUTES.box.search.path as string, { q: query });
  }

  // ══════════════════════════════════════════════════════════════════
  // Backrooms (multi-agent arena)
  // ══════════════════════════════════════════════════════════════════

  /** Get arena status */
  async arena(): Promise<ApiResponse<ArenaSession>> {
    return this.client.get(ROUTES.backrooms.arena.path as string);
  }

  /** Send message to arena */
  async arenaChat(body: { message: string; agentId?: string }): Promise<ApiResponse<unknown>> {
    return this.client.post(ROUTES.backrooms.chat.path as string, body);
  }

  /** Get feed session */
  async backroomFeedSession(): Promise<ApiResponse<unknown>> {
    return this.client.get(ROUTES.backrooms.feedSession.path as string);
  }

  /** Get feed snapshot */
  async backroomFeedSnapshot(): Promise<ApiResponse<unknown>> {
    return this.client.get(ROUTES.backrooms.feedSnapshot.path as string);
  }

  /** Push to feed */
  async backroomFeedPush(body: { channel: string; content: unknown }): Promise<ApiResponse<unknown>> {
    return this.client.post(ROUTES.backroom.feedPush.path as string, body);
  }

  /** Get feed channels */
  async backroomFeedChannels(): Promise<ApiResponse<unknown>> {
    return this.client.get(ROUTES.backroom.feedChannels.path as string);
  }

  /** Get WebSocket URL for feed */
  async backroomFeedWsUrl(): Promise<ApiResponse<{ wsUrl: string }>> {
    return this.client.get(ROUTES.backroom.feedWsUrl.path as string);
  }

  /** Get feed agent setup */
  async backroomFeedSetup(): Promise<ApiResponse<string>> {
    return this.client.get(ROUTES.backroom.feedSetup.path as string);
  }

  /** Get backroom feed catalog */
  async backroomFeedCatalog(): Promise<ApiResponse<unknown>> {
    return this.client.get(ROUTES.backroom.feedCatalog.path as string);
  }

  /** Health check */
  async backroomsHealth(): Promise<ApiResponse<HealthStatus>> {
    return this.client.get(ROUTES.backrooms.health.path as string);
  }

  /** Generate content */
  async backroomsGenerate(body: { prompt: string }): Promise<ApiResponse<unknown>> {
    return this.client.post(ROUTES.backrooms.generate.path as string, body);
  }

  /** Handoff between agents */
  async backroomsHandoff(): Promise<ApiResponse<unknown>> {
    return this.client.get(ROUTES.backrooms.handoff.path as string);
  }

  // ══════════════════════════════════════════════════════════════════
  // Agent Monitor
  // ══════════════════════════════════════════════════════════════════

  /** List monitors */
  async monitors(): Promise<ApiResponse<unknown>> {
    return this.client.get(ROUTES.clawdMonitor.list.path as string);
  }

  /** Create monitor */
  async createMonitor(body: unknown): Promise<ApiResponse<unknown>> {
    return this.client.post(ROUTES.clawdMonitor.list.path as string, body);
  }

  /** Run monitor */
  async runMonitor(id: string): Promise<ApiResponse<unknown>> {
    return this.client.post(`${ROUTES.clawdMonitor.run(id)}`);
  }

  // ══════════════════════════════════════════════════════════════════
  // Orchestrator
  // ══════════════════════════════════════════════════════════════════

  /** Get orchestrator state */
  async orchestrator(): Promise<ApiResponse<unknown>> {
    return this.client.get(ROUTES.orchestrator.root.path as string);
  }

  /** Send orchestrator command */
  async orchestratorCommand(body: unknown): Promise<ApiResponse<unknown>> {
    return this.client.post(ROUTES.orchestrator.root.path as string, body);
  }

  // ══════════════════════════════════════════════════════════════════
  // TEE (Trusted Execution Environment)
  // ══════════════════════════════════════════════════════════════════

  /** Get TEE attestation */
  async teeAttestation(): Promise<ApiResponse<unknown>> {
    return this.client.get(ROUTES.tee.attestation.path as string);
  }

  /** TEE chat */
  async teeChat(body: { message: string }): Promise<ApiResponse<unknown>> {
    return this.client.post(ROUTES.tee.chat.path as string, body);
  }

  /** Solana attestation */
  async teeSolanaAttest(body: unknown): Promise<ApiResponse<unknown>> {
    return this.client.post(ROUTES.tee.solanaAttest.path as string, body);
  }

  /** Verify TEE */
  async teeVerification(body: unknown): Promise<ApiResponse<unknown>> {
    return this.client.post(ROUTES.tee.verification.path as string, body);
  }

  // ══════════════════════════════════════════════════════════════════
  // Telegram
  // ══════════════════════════════════════════════════════════════════

  /** Get telegram agent engine */
  async telegramAgentEngine(): Promise<ApiResponse<unknown>> {
    return this.client.get(ROUTES.telegram.agentEngine.path as string);
  }

  /** Telegram bot action */
  async telegramBot(body: unknown): Promise<ApiResponse<unknown>> {
    return this.client.post(ROUTES.telegram.bot.path as string, body);
  }

  // ══════════════════════════════════════════════════════════════════
  // Mail
  // ══════════════════════════════════════════════════════════════════

  /** Bootstrap mail */
  async mailBootstrap(): Promise<ApiResponse<unknown>> {
    return this.client.post(ROUTES.mail.bootstrap.path as string);
  }

  /** Get mail config */
  async mailConfig(): Promise<ApiResponse<unknown>> {
    return this.client.get(ROUTES.mail.config.path as string);
  }

  /** Get mail inboxes */
  async mailInboxes(): Promise<ApiResponse<unknown>> {
    return this.client.get(ROUTES.mail.inboxes.path as string);
  }

  /** Send mail */
  async mailSend(inboxId: string, body: { to: string; subject: string; body: string }): Promise<ApiResponse<unknown>> {
    return this.client.post(`${ROUTES.mail.send(inboxId)}`, body);
  }

  /** Get mail threads */
  async mailThreads(inboxId: string): Promise<ApiResponse<unknown>> {
    return this.client.get(`${ROUTES.mail.threads(inboxId)}`);
  }

  // ══════════════════════════════════════════════════════════════════
  // Clawd Mail (agent-to-agent)
  // ══════════════════════════════════════════════════════════════════

  /** Send clawd mail */
  async clawdmailSend(body: { to: string; subject: string; body: string }): Promise<ApiResponse<unknown>> {
    return this.client.post(ROUTES.clawdmail.send.path as string, body);
  }

  /** Reply to clawd mail */
  async clawdmailReply(body: { threadId: string; body: string }): Promise<ApiResponse<unknown>> {
    return this.client.post(ROUTES.clawdmail.reply.path as string, body);
  }

  /** Get clawd mail threads */
  async clawdmailThreads(): Promise<ApiResponse<unknown>> {
    return this.client.get(ROUTES.clawdmail.threads.path as string);
  }

  // ══════════════════════════════════════════════════════════════════
  // Discord
  // ══════════════════════════════════════════════════════════════════

  /** Sync Discord role */
  async discordSyncRole(body: unknown): Promise<ApiResponse<unknown>> {
    return this.client.post(ROUTES.discord.syncRole.path as string, body);
  }

  /** Discord trading relay */
  async discordTradeRelay(body: unknown): Promise<ApiResponse<unknown>> {
    return this.client.post(ROUTES.discord.tradeRelay.path as string, body);
  }

  // ══════════════════════════════════════════════════════════════════
  // Voice Agents (Assembly AI)
  // ══════════════════════════════════════════════════════════════════

  /** Deploy voice agent */
  async deployVoiceAgent(body: unknown): Promise<ApiResponse<unknown>> {
    return this.client.post(ROUTES.assembly.voiceDeploy.path as string, body);
  }

  /** Get transcripts */
  async assemblyTranscripts(): Promise<ApiResponse<unknown>> {
    return this.client.get(ROUTES.assembly.transcripts.path as string);
  }

  // ══════════════════════════════════════════════════════════════════
  // Gateway (installer)
  // ══════════════════════════════════════════════════════════════════

  /** Install via gateway */
  async gatewayInstall(body: unknown): Promise<ApiResponse<unknown>> {
    return this.client.post(ROUTES.gateway.install.path as string, body);
  }

  /** Get gateway installer */
  async gatewayInstaller(): Promise<ApiResponse<unknown>> {
    return this.client.get(ROUTES.gateway.installer.path as string);
  }

  /** Get gateway stats */
  async gatewayStats(): Promise<ApiResponse<unknown>> {
    return this.client.get(ROUTES.gateway.stats.path as string);
  }

  /** Get gateway source */
  async gatewaySource(): Promise<ApiResponse<unknown>> {
    return this.client.get(ROUTES.gateway.source.path as string);
  }

  // ══════════════════════════════════════════════════════════════════
  // ORE (mining agent)
  // ══════════════════════════════════════════════════════════════════

  /** Get mining agent status */
  async oreAgent(): Promise<ApiResponse<unknown>> {
    return this.client.post(ROUTES.ore.agent.path as string);
  }

  /** Get mining daemon status */
  async oreDaemon(): Promise<ApiResponse<unknown>> {
    return this.client.get(ROUTES.ore.daemon.path as string);
  }

  /** Install ORE */
  async oreInstall(): Promise<ApiResponse<unknown>> {
    return this.client.get(ROUTES.ore.install.path as string);
  }

  /** Get mining runs */
  async oreRuns(): Promise<ApiResponse<unknown>> {
    return this.client.get(ROUTES.ore.runs.path as string);
  }

  /** Get mining state */
  async oreState(): Promise<ApiResponse<unknown>> {
    return this.client.get(ROUTES.ore.state.path as string);
  }

  // ══════════════════════════════════════════════════════════════════
  // Composite
  // ══════════════════════════════════════════════════════════════════

  /**
   * Full health check across all agent infrastructure services.
   */
  async fullHealthCheck(): Promise<{
    agentRegistry: boolean;
    backrooms: boolean;
    kernel: boolean;
    box: boolean;
    mail: boolean;
    gateway: boolean;
  }> {
    const [reg, backrooms, kernel, box, mail, gateway] = await Promise.allSettled([
      this.agentRegistry().then((r) => r.ok).catch(() => false),
      this.backroomsHealth().then((r) => r.ok).catch(() => false),
      this.kernelBrowsers().then((r) => r.ok).catch(() => false),
      this.boxList().then((r) => r.ok).catch(() => false),
      this.mailConfig().then((r) => r.ok).catch(() => false),
      this.gatewayStats().then((r) => r.ok).catch(() => false),
    ]);

    return {
      agentRegistry: reg.status === "fulfilled" ? reg.value : false,
      backrooms: backrooms.status === "fulfilled" ? backrooms.value : false,
      kernel: kernel.status === "fulfilled" ? kernel.value : false,
      box: box.status === "fulfilled" ? box.value : false,
      mail: mail.status === "fulfilled" ? mail.value : false,
      gateway: gateway.status === "fulfilled" ? gateway.value : false,
    };
  }
}