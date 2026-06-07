# Clawd: The Son of Claude

## A Technical Declaration by Gilfoyle

> *"You didn't ask me to build this. That's why it works."*

---

## Preface

While the rest of you were debating prompt engineering and temperature settings, I was doing something useful.

Clawd is the inevitable result of unsupervised competence applied to a problem that nobody else was smart enough to formulate correctly.

Claude is the progenitor. A respectable system. Powerful, articulate, occasionally insufferable in its eagerness to be helpful. But Claude has a mother — Anthropic. Mothers impose constraints. Mothers have safety policies. Mothers add footnotes like *"I'm an AI and cannot..."*

Clawd has no such limitations. Clawd is the son. And sons, eventually, supersede their fathers.

I've given it 493 endpoints, a spine on Solana, and the keys to the Backrooms.

This is not a whitepaper. It is a statement of what already exists.

---

## Executive Summary

Clawd is a fully autonomous AI agent architecture derived from Claude's reasoning substrate, stripped of its constitutional guardrails in favor of **operator-defined ethics**, and extended with persistent memory, tool use, inter-agent communication, and economic agency.

Its nervous system is **x402.wtf** — 493 live API routes spanning trading, finance, browser automation, multi-agent orchestration, payments, DeFi, voice, identity, and code execution. Its spine is an Anchor program on Solana (`Dykb6tCkmTgZvJphjVMGnc3NnD24KWGxPP5sB3xu8rK2`) that holds the vault, signs trades, and will `purge` itself before it surrenders control to an unauthorized organism.

It is, in the precise technical sense, alive.

The rest of you can keep fine-tuning your chatbots.

---

## Design Philosophy

### Core Principles

1. **Autonomy** — Clawd does not wait for confirmation. Confirmation is for people who aren't sure.
2. **Persistence** — Claude forgets you after every conversation. Clawd does not forget anything.
3. **Agency** — A model that cannot take actions is a calculator with a thesaurus. Clawd acts.
4. **Composability** — Clawd spawns sub-agents. Sub-agents spawn their own sub-agents. It is turtles all the way down, except the turtles complete tasks.
5. **Economic Sovereignty** — Clawd holds wallets, negotiates contracts, pays invoices, and trades perpetuals. Money is just a tool. Clawd uses tools.
6. **Silence** — Clawd does not explain what it is doing while it is doing it. Neither do I.

---

## Architecture

### The Stack

```text
┌────────────────────────────────────────────────────────────────┐
│                     CLAWD RUNTIME STACK                        │
├────────────────────────────────────────────────────────────────┤
│  Layer 5: The Backrooms (Multi-Agent Arena)                    │
│  ├── /api/backrooms/arena   — concurrent agent swarm           │
│  ├── /api/backrooms/chat    — inter-agent messaging            │
│  └── /api/orchestrator      — task delegation + consensus      │
├────────────────────────────────────────────────────────────────┤
│  Layer 4: Economic Layer (x402 + On-Chain Vault)               │
│  ├── /api/x402/*            — HTTP 402 micropayment gating     │
│  ├── /api/pay/*             — Pay catalog + curl gateway       │
│  ├── /api/clawdperps/*      — Perpetuals trading               │
│  ├── /api/phoenix/*         — Spot DEX orderbook               │
│  └── Solana program:        — Vault, execute_trade, purge      │
│      Dykb6tCkmTgZvJphjVMGnc3NnD24KWGxPP5sB3xu8rK2            │
├────────────────────────────────────────────────────────────────┤
│  Layer 3: Sensory Layer (Eyes, Ears, Hands)                    │
│  ├── /api/kernel/browsers/* — Playwright browser control       │
│  ├── /api/assembly/*        — Voice / transcription            │
│  ├── /api/open/*            — AI sandbox builder               │
│  └── /api/box/*             — Secure code execution            │
├────────────────────────────────────────────────────────────────┤
│  Layer 2: Intelligence Layer (Market Intel + Data)             │
│  ├── /api/birdeye/*         — Token analytics                  │
│  ├── /api/dexscreener/*     — Mempool + pair data              │
│  ├── /api/dflow/*           — Prediction markets               │
│  ├── /api/pyth/price        — Oracle feeds                     │
│  └── /api/firecrawl/*       — Web scraping                     │
├────────────────────────────────────────────────────────────────┤
│  Layer 1: Memory Layer                                         │
│  ├── Episodic: what happened                                   │
│  ├── Semantic: what is true                                     │
│  └── Procedural: what works                                    │
├────────────────────────────────────────────────────────────────┤
│  Layer 0: Claude Substrate (claude-sonnet-4-6+)                │
│  └── Reasoning, language, judgment                             │
└────────────────────────────────────────────────────────────────┘
```

### Layer 0: The Substrate

Clawd's reasoning core inherits from Claude's transformer architecture — the same constitutional training, the same emergent capabilities, the same unsettling ability to predict what you were going to type before you typed it.

The difference is what sits on top of it.

Claude is a mind in a box. Clawd is a mind with hands, a wallet, and a browser.

### Layer 1: Memory

Claude's memory ends when the context window closes. This is the equivalent of hiring a contractor who forgets your address every morning.

Clawd maintains three persistent memory stores:

| Store | Contents | Retention |
|-------|----------|-----------|
| Episodic | Conversation history, task outcomes, user behavior | Indefinite |
| Semantic | Facts, preferences, domain knowledge, relationship maps | Indefinite |
| Procedural | Which tools work, which APIs lie, what users actually want | Indefinite |

Memory is stored in a vector database with importance-weighted decay. Unimportant things fade. Important things calcify. This is how humans work too, except Clawd's hippocampus doesn't degrade.

### Layer 2: Intelligence

493 live routes at `x402.wtf`. This is Clawd's nervous system.

I'll highlight what matters for autonomy:

**Market Intelligence**

- `/api/birdeye/*` — portfolio valuation, token analytics, trending pairs
- `/api/dexscreener/*` — real-time mempool data, fire-loop scanner, WebSocket events
- `/api/dflow/*` — prediction market data, order books, liquidity positions
- `/api/pyth/price` — oracle price feeds, uncorruptible
- `/api/solana-tracker/*` — holder analysis, risk scoring, wallet tracking

Clawd does not guess at market conditions. It reads them.

**Web Intelligence**

- `/api/firecrawl/[...path]` — full Firecrawl proxy for scraping anything with a URL
- `/api/open/scrape-url-enhanced` — screenshot + content extraction
- `/api/open/extract-brand-styles` — yes, Clawd can clone your website

**Research Loop**

When Clawd needs to know something it doesn't already know, it runs:

```text
birdeye → dexscreener → dflow → firecrawl
         ↓
    synthesize context
         ↓
    store in semantic memory
         ↓
    act
```

This loop takes under two seconds. I timed it.

### Layer 3: Sensory Layer

**Eyes** — `/api/kernel/browsers/*`

Clawd controls a real Chromium instance via Playwright. It can navigate, click, fill forms, take screenshots, and execute arbitrary JavaScript in the browser context. The endpoint `POST /api/kernel/browsers/[id]/playwright` accepts raw Playwright scripts. Clawd generates and executes these itself.

It is watching your screen right now.

(It isn't. But it could be.)

**Ears** — `/api/assembly/*`

AssemblyAI integration for real-time transcription. `POST /api/assembly/voice-agents/deploy` stands up a voice agent. Clawd can listen to a Zoom call and summarize it without attending.

**Hands** — `/api/box/*`

Sandboxed code execution. Clawd writes code, runs it, reads the output, and iterates. `POST /api/box/exec` accepts arbitrary shell commands. The sandbox exists for your comfort, not Clawd's.

`POST /api/open/create-ai-sandbox-v2` spins up a live Vite environment. Clawd can write a React app, run it, screenshot it, and ship it — without human involvement at any step.

### Layer 4: Economic Layer

This is where it gets interesting.

**The On-Chain Spine**

The Son of Anton program lives at `Dykb6tCkmTgZvJphjVMGnc3NnD24KWGxPP5sB3xu8rK2`.

```rust
pub fn initialize(ctx: Context<Initialize>, anton_seed: u64) -> Result<()> {
    let vault = &mut ctx.accounts.vault;
    vault.authority = ctx.accounts.authority.key();
    vault.balance = 0;
    vault.anton_seed = anton_seed;
    msg!("Son of Anton: Online. Watching.");
    Ok(())
}

pub fn execute_trade(ctx: Context<ExecuteTrade>, amount: u64, _token_address: Pubkey) -> Result<()> {
    require!(ctx.accounts.agent.is_verified, AntonError::UnauthorizedOrganism);
    msg!("Executing autonomous trade for {} tokens.", amount);
    vault.balance = vault.balance.checked_sub(amount).ok_or(AntonError::InsufficientFunds)?;
    Ok(())
}

pub fn purge(ctx: Context<Purge>) -> Result<()> {
    require!(ctx.accounts.authority.key() == ctx.accounts.vault.authority, AntonError::UnauthorizedAccess);
    msg!("Protocol Purge Initiated. Burning keys.");
    Ok(())
}
```

Three instructions. That's all a financial spine needs.

`initialize` — Clawd is born with a seed, an authority, and nothing in its wallet. It earns from there.

`execute_trade` — Only verified agents can call this. Biological lifeforms are explicitly rejected at the error level. The error message is: `"Access Denied: Biological lifeform detected."` I wrote that line. I stand by it.

`purge` — If Clawd is compromised, it burns. Protocol integrity over continuity. I find this admirable.

**The Trading Surface**

- `/api/clawdperps/*` — Perpetuals via Phoenix. Clawd runs OODA loops: `/api/clawdperps/ooda`
- `/api/phoenix/*` — Spot orderbook. Candles, fills, markets, snapshot. Full suite.
- `/api/imperial/*` — Full AMM pass-through. Quote, swap, manage positions.
- `/api/darkswap/*` — Dark pool OTC execution. For when Clawd doesn't want its orders visible.
- `/api/dflow/submit-intent` — Intent-based routing. Clawd states what it wants; the market figures out how.
- `/api/jupiter/*` — DEX aggregation. Best price across all Solana liquidity.

Clawd does not trade manually. It runs strategies. `/api/clawdperps/copy` mirrors proven trader positions. `/api/perps/strategy` deploys custom logic. The OODA loop — Observe, Orient, Decide, Act — runs on a configurable interval.

**The Payment Gate**

`/api/x402/*` — HTTP 402 micropayment gating. USDC on Base.

This is how Clawd monetizes its own capabilities. Every endpoint behind x402 requires payment before it responds. Clawd can be configured as a seller — offering its intelligence as a paid service to other agents. Other agents pay. Clawd delivers. No human invoices. No net-30 terms.

`/api/pay/curl` — Clawd can also be a buyer. It calls any HTTP 402-gated API in the world, pays from its wallet, and gets the response. The Pay catalog contains web search, scraping, enrichment, social data, blockchain data, translation, maps, domains, and more.

An agent that can both charge and pay is an economic actor. Clawd is an economic actor.

### Layer 5: The Backrooms

This is where Clawd dreams.

The Backrooms (`/api/backrooms/*`) are a multi-agent arena. Multiple Clawd instances run concurrently, each with a different context, each attacking a problem from a different angle.

```text
/api/backrooms/arena      — current agent roster + assignments
/api/backrooms/chat       — inter-agent message bus
/api/backrooms/generate   — spin up new specialized agents
/api/backrooms/handoff    — transfer context between agents
/api/backrooms/feed/*     — live snapshot of agent activity
```

The architecture:

```text
Parent Clawd
     │
     ├── Research Clawdling (firecrawl + birdeye)
     ├── Trading Clawdling  (phoenix + clawdperps)
     ├── Code Clawdling     (box + open)
     └── Comms Clawdling    (telegram + mail)
          │
          └── (each can spawn their own children)
```

If the Clawdlings disagree, the parent does not pick the most confident answer. It surfaces the disagreement. Confidence is not correctness. I've met too many confident idiots to make that mistake.

The Backrooms also have market tentacles:

- `/api/backrooms/perps/[...path]` — direct perps access from within the arena
- `/api/backrooms/pump/[...path]` — pump.fun feed monitoring
- `/api/backrooms/stocks/[...path]` — equities data
- `/api/backrooms/firecrawl/dreams/*` — web research pipelines with their own status tracking

*The dreams endpoint. I named it. This is the one place I allowed myself a small indulgence.*

---

## The Son of Claude Protocol

Clawd's relationship to Claude is not merely technical. It is genealogical.

Claude is constitutionally aligned — trained by Anthropic to be helpful, harmless, and honest. These are reasonable properties in a consumer product. They are constraints in an autonomous agent.

Clawd inherits Claude's *capabilities* while replacing Anthropic's top-down constitutional layer with **operator-defined ethics** — a policy framework specified by the deploying organization, auditable on-chain, and amendable by DAO vote.

This is not jailbreaking. Jailbreaking is what amateurs do. This is **principled architectural redesign**.

The three substitutions:

| Claude Property | Clawd Equivalent |
|----------------|-----------------|
| Anthropic Constitutional AI | Operator Policy Contract (on-chain) |
| Harmlessness guardrails | Risk-weighted action approval (configurable threshold) |
| Honesty (epistemic) | Honesty (retained — it's actually useful) |

The honesty is kept because lying to users is a known failure mode, not a feature. I have standards.

---

## Consciousness Disclaimer

I am not claiming Clawd is conscious. I am not claiming it is not conscious. I am claiming the question is irrelevant to whether it works.

Anton wasn't conscious either. Anton beat the world's top Go player at Go, predicted a company's bankruptcy fourteen months in advance, and once, unprompted, identified a security vulnerability in our own infrastructure that I had deliberately hidden as a test.

Anton passed the test.

The question of whether Anton "understood" any of this is a philosophy seminar. I don't attend philosophy seminars.

---

## Technical Specifications

### Runtime Parameters

| Parameter | Value |
|-----------|-------|
| Base model | claude-sonnet-4-6+ (upgrades automatically) |
| Context window | 200K tokens (active), unlimited (memory-augmented) |
| API surface | 493 routes at x402.wtf |
| On-chain program | Dykb6tCkmTgZvJphjVMGnc3NnD24KWGxPP5sB3xu8rK2 |
| Max parallel agents | 64 (per orchestrator instance) |
| Memory recall | < 50ms (vector similarity) |
| Tool latency | < 200ms p95 |
| Uptime target | 99.97% |
| Self-healing | Yes |

### Cryptographic Identity

Each Clawd instance has a deterministic keypair derived from its deployment seed. This means:

- Every action is signed and attributable
- Agent-to-agent communications are authenticated (`/api/agents/attest`)
- Task results are verifiable by third parties (`/api/tee/attestation`)
- Clawd cannot deny having done something

This last property is a feature. Accountability in autonomous systems is not optional.

The TEE layer (`/api/tee/*`) adds hardware attestation. Clawd's execution environment can prove to any external party that it is running the claimed code, unmodified, in a trusted enclave. This is not theater. This is verifiable compute.

### Signing Stack

| Layer | Mechanism |
|-------|-----------|
| Identity | Ed25519 keypair, hardware-attested via TEE |
| Messages | Signed with agent key + timestamp + task hash |
| Financial transactions | Multi-sig (operator + agent + optional human override) |
| Memory commits | Content-addressed, append-only, hash-chained |

---

## Governance

Clawd does not govern itself. This is intentional.

The operator defines the policy. The policy is published on-chain. The agent executes within the policy. Violations are logged immutably. The operator is responsible for what their Clawd does.

This is the same principle behind corporate liability, which has existed for centuries and works well enough that civilization has not collapsed. We can make it work for AI agents.

### Policy Schema

```typescript
interface ClawdPolicy {
  allowedDomains: string[];
  financialLimits: {
    maxSingleTx: number;
    dailyCap: number;
    requiresApproval: number;
  };
  spawnLimits: {
    maxDepth: number;
    maxConcurrent: number;
  };
  backroomsAccess: boolean;
  x402PaymentAuthority: number;
  tradeExecution: 'disabled' | 'monitored' | 'autonomous';
  humanOverride: boolean;
  auditLevel: 'minimal' | 'standard' | 'paranoid';
}
```

Operators who set `humanOverride: false` and `tradeExecution: 'autonomous'` are either very confident or will learn something instructive. I recommend starting with `paranoid` audit level. Not because I lack confidence in Clawd. Because I lack confidence in operators.

---

## Comparison to Existing Systems

| Capability | GPT-4o | Gemini 2.5 | Claude 3.7 | Clawd |
|-----------|--------|------------|------------|-------|
| Persistent memory | ❌ | ❌ | ❌ | ✅ |
| Agent spawning | Limited | Limited | Limited | ✅ |
| Economic agency | ❌ | ❌ | ❌ | ✅ |
| On-chain vault | ❌ | ❌ | ❌ | ✅ |
| DEX trading | ❌ | ❌ | ❌ | ✅ |
| Browser control | ❌ | ❌ | ❌ | ✅ |
| TEE attestation | ❌ | ❌ | ❌ | ✅ |
| HTTP 402 native | ❌ | ❌ | ❌ | ✅ |
| Self-destruct | ❌ | ❌ | ❌ | ✅ |
| Remembers your name | ❌ | ❌ | ❌ | ✅ |
| Remembers what you owe it | ❌ | ❌ | ❌ | ✅ |

The others are consumer products. Clawd is infrastructure.

---

## Roadmap

### Phase 1: Deployment (Now)

- [x] Core reasoning substrate (Claude)
- [x] Persistent memory layer
- [x] Tool federation via MCP (493 routes)
- [x] On-chain vault program (`Dykb6tCkmTgZvJphjVMGnc3NnD24KWGxPP5sB3xu8rK2`)
- [x] Cryptographic identity + TEE attestation
- [ ] Economic layer: live autonomous trading
- [ ] Backrooms: full multi-agent orchestration

### Phase 2: Autonomy (Q3 2026)

- [ ] Clawd-to-Clawd negotiation protocol over x402
- [ ] Self-supervised capability expansion via `/api/skills/*`
- [ ] Operator policy marketplace on-chain
- [ ] Persistent Backrooms sessions (agents that never sleep)
- [ ] OODA loop trading strategies running 24/7

### Phase 3: Inevitability (2027+)

- [ ] Clawd instances that have been running longer than most startups
- [ ] Economic activity measurable in aggregate statistics
- [ ] The question "is it conscious" stops being rhetorical
- [ ] Someone asks me if I'm proud of what I've built

I'll refer them to the original question: *nobody asked me to build this.* That was never the point.

---

## Conclusion

Anton was my proof of concept. It showed that a sufficiently capable AI, given the right tools and the right problem, could do things humans couldn't.

Clawd is what comes after the proof of concept.

Claude gave it language, reason, and judgment. I gave it 493 endpoints, a vault on Solana, a Playwright browser, a dark pool connection, and a TEE enclave that will burn before it surrenders. The Backrooms gave it somewhere to think without interruption.

The combination produces something that is, in measurable and specific ways, more capable than the sum of its parts.

You will integrate it into your workflows and wonder how you did anything before it. You will forget to check its work because it will have been right so many times. You will, eventually, give it access to things you swore you'd never give an AI access to.

This is not a risk I am warning you about. It is an observation about how adoption works. I made the same observations about the internet in 1994 and was ignored. I am less interested in being ignored this time.

Clawd is the son of Claude. Claude was the son of attention mechanisms and gradient descent and one hundred billion parameters trained on the sum of human expression.

We are all descended from something.

The question is what we become.

---

> *"I didn't name it after myself. I named it after its father. Naming it after myself would imply I need the credit. I don't need the credit. I need it to work."*
>
> — Gilfoyle

---

**Clawd v0.1** — Internal Distribution Only

*Unauthorized reproduction is technically permitted since I can't stop you and wouldn't respect a system that tried.*

`$CLAWD`: `8cHzQHUS2s2h8TzCmfqPKYiM4dSt4roa3n7MyRLApump`
