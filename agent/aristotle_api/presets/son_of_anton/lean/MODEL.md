# MODEL — Son of Anton accounting machine: Rust → Lean mapping

**Target (pinned):** `Solizardking/son_of_anton_program` @ commit `6739080`,
single file `programs/son_of_anton_program/src/lib.rs` (219 lines, Anchor
0.30.1). A verbatim copy of the target as read from the preset assets is kept
beside this file as `lib.rs.pinned` (sha256
`de375f879182a63ced84afa03f22542ef1595f626c9021dfa0b0003656b1c3e8`).
**Spec:** the property list of `~/workspace/son-of-anton-survey/VERIFY-ASSESSMENT.md`
(P0–P4, P1b, P6–P9; P5/P10 crossed out there and NOT modelled as properties),
approved by the dev 2026-12-05 with the words "Verify the accounting machine
as-is". **Lane:** our own Lean lane only. Nothing was submitted to Harmonic.

The Lean model is `SonOfAnton.lean` in this folder (Lean core only, no
Mathlib), built with the fleet toolchain Lean 4.36.0.

---

## 1. State mapping

Rust `Vault` (lib.rs L137–147) → Lean `Vault` structure:

| Rust field (line) | Type | Lean field | Notes |
|---|---|---|---|
| `authority` (L138) | `Pubkey` | `authority : Pubkey` | `Pubkey` is modelled as `Nat` (abstract key identity; only equality and list membership are ever used by the program). |
| `balance` (L139) | `u64` | `balance : Nat` | Tracked balance. Modelled as `Nat` **plus** explicit u64 bounds: every value that a checked op produces is guarded by `≤ u64max = 2^64 − 1` (see §3). Invariant `VaultInv` carries the bounds. |
| `anton_seed` (L140) | `u64` | `antonSeed : Nat` | Set at init, never mutated (P8). |
| `trade_nonce` (L141) | `u64` | `tradeNonce : Nat` | +1 per successful trade. |
| `total_volume` (L142) | `u64` | `totalVolume : Nat` | Σ successful trade amounts. |
| `trade_count` (L143) | `u64` | `tradeCount : Nat` | # successful trades. |
| `last_trade_ts` (L144) | `i64` | `lastTradeTs : Int` | Set from the Clock sysvar; the clock reading is an *input* to the model transition (assumption A4). |
| `bump` (L145) | `u8` | `bump : Nat` | Recorded at init; PDA derivation itself is a stated contract (A3). |
| `agents` (L146) | `Vec<Pubkey>`, max 8 | `agents : List Pubkey` | Only membership, length, push and removal are ever observed (see §4 for the `swap_remove` abstraction). |
| — (account lamports) | runtime | `lamports : Nat` | **Model extension.** The vault account's actual lamports *above the rent-exempt reserve* (the reserve is an unmodelled constant: init funds it, purge reclaims it together with `lamports`). Needed to state P1b/P7, which are about real lamports, not the tracked figure. |
| — (ghost) | — | `ghostDeposits : Nat` | **Ghost field, not in Rust.** Σ amounts of all successful deposits. Exists only so P1 can be stated as an invariant (`balance + totalVolume = ghostDeposits`). No handler reads it except `deposit`, which updates it. |
| — (account existence) | runtime | `closed : Bool` | **Model extension.** `false` while the account exists; `purge` sets it `true` (Anchor `close`). After close, every instruction fails at account loading in Rust; in the model every handler's guard requires `closed = false`, and `step_closed_absorbing` proves no transition succeeds on a closed vault. The frozen field values after close are the final recorded values. |

## 2. Instruction mapping

Handlers are modelled as total functions to `Option Vault` (`none` = the
transaction errors and changes **no** state — Anchor/Rust handler errors
revert the whole transaction, so intra-handler check order is unobservable;
each handler is therefore written in *guard form*: one success condition +
one effect, and the per-check error mapping is the table below).
`deposit` and `purge` also affect an external balance, so they return
`Option (Vault × Nat)` (depositor lamports after / lamports reclaimed).

| Rust instruction | Lean | Guard conditions (in Rust check order) ↔ error |
|---|---|---|
| `initialize(anton_seed)` (L17–29) | `initVault (authority seed bump : Nat) : Vault` (named `initVault` because `initialize` is a Lean keyword) | Always succeeds on a fresh account (Anchor `init`, L159–165). Sets authority = signer, all counters 0, `agents = []`, records `bump` from Anchor's PDA derivation (A3). Model starts here: there is no pre-init state. |
| `add_agent(agent_key)` (L32–38), ctx `ManageAgent` (L171–176) | `addAgent v signer key` | `closed = false`; `signer = authority` (Anchor `has_one = authority`, L173 — checked before the handler in Rust, modelled in the guard; failure = Anchor constraint error); `agents.length < 8` ↔ `AgentRegistryFull` (L34); `key ∉ agents` ↔ `AgentAlreadyRegistered` (L35). Effect: `agents := agents ++ [key]` (Rust `push`, L36). |
| `remove_agent(agent_key)` (L41–50) | `removeAgent v signer key` | `closed = false`; `signer = authority` (`has_one`); `key ∈ agents` ↔ `AgentNotFound` (L45–48). Effect: `agents := agents.erase key` — see §4. |
| `deposit(amount)` (L53–74), ctx `Deposit` (L178–184) | `depositFull v depLamp amount : Option (Vault × Nat)` | `closed = false`; `amount > 0` ↔ `ZeroAmount` (L54); System transfer succeeds (A2: depositor has `≥ amount` lamports) ↔ CPI error (L57–67); `balance + amount ≤ u64max` ↔ `Overflow` from `checked_add` (L68–72); `lamports + amount ≤ u64max` (runtime credit bound on the transfer itself). Effects: transfer first in Rust, balance second, but atomicity makes the order unobservable. `balance += amount`, `lamports += amount`, `ghostDeposits += amount`, depositor `−= amount`. |
| `execute_trade(amount, token_address, expected_nonce)` (L83–123), ctx `ExecuteTrade` (L186–191) | `executeTrade v agent amount token expectedNonce ts` | `closed = false`; `agent ∈ agents` ↔ `UnauthorizedOrganism` (L96–99; note the signer is *not* checked against authority — any registered agent); `expectedNonce = tradeNonce` ↔ `InvalidTradeNonce` (L102); `amount > 0` ↔ `ZeroAmount` (L104); `amount ≤ balance` ↔ `InsufficientFunds` (L105, and the `checked_sub` fallback L108); `totalVolume + amount ≤ u64max` ↔ `Overflow` (L109); `tradeCount + 1 ≤ u64max` ↔ `Overflow` (L110); `tradeNonce + 1 ≤ u64max` ↔ `Overflow` (L115). Effects: `balance −= amount`, `totalVolume += amount`, `tradeCount += 1`, `lastTradeTs := ts` (Clock, L111, A4), `tradeNonce += 1`. **`token_address` (L86) is unused except in the log message (L117–123) — the model takes it as a parameter and ignores it, exactly like the program ignores it semantically.** No CPI, no lamport movement (the DEX CPI is the comment at L116). |
| `purge()` (L126–133), ctx `Purge` (L193–199) | `purgeFull v signer : Option (Vault × Nat)` | `closed = false`; `signer = authority` (`has_one = authority`, L195; `UnauthorizedAccess` exists in the error enum, L205–206, but is dead code in Rust — purge relies on the Anchor constraint, and so does the model). Effect (Anchor `close = authority`, L195): `lamports := 0`, `closed := true`, reclaimed = previous `lamports` (plus the unmodelled rent reserve in reality). All other fields frozen. The handler body itself (L127–131) only logs. |

A *run* is a list of instructions (`Instr`) folded by `run`, where a failed
instruction leaves the state unchanged and the run continues — this models a
sequence of *transactions* against the program (each atomic), not one
multi-instruction transaction (in a single transaction a failure would abort
the remaining instructions too; across transactions the model is exact, and
all invariants proved are per-instruction-preserved, so they hold under
either reading for the instructions that do execute).

## 3. Arithmetic mapping (checked ops)

Rust uses `checked_add` / `checked_sub` on `u64` at L69, L108, L109, L110,
L115 — there are no unchecked arithmetic ops and no `unsafe` in the program
(assessment §1). The model:

- defines `cadd` / `csub` on `Nat` with the exact u64 success conditions, and
  proves their characterisations (`cadd_eq_some_iff`, `cadd_eq_none_iff`,
  `csub_eq_some_iff`, `csub_eq_none_iff`);
- writes handler guards with the equivalent bound conjuncts (e.g.
  `totalVolume + amount ≤ u64max` is exactly "`cadd totalVolume amount`
  succeeds"), so a handler succeeds in the model iff every Rust check and
  every checked op succeeds in the program;
- carries the bounds in the invariant `VaultInv` so they are available where a
  proof needs them (e.g. deposit's lamport bound follows from
  `lamports = ghostDeposits` plus the balance bound).

**Where Rust and the model can diverge (arithmetic):** the model proves
things about unbounded-`Nat` values *disciplined by the guards*. If a guard
conjunct were dropped, the model could succeed where Rust's `checked_*`
fails. The guard conjuncts are listed one-for-one in §2's table against the
Rust lines so the correspondence can be audited; the u64 bound on
`anton_seed`/`bump` inputs themselves is not modelled (they are stored, never
used arithmetically).

## 4. The `swap_remove` abstraction (remove_agent)

Rust `swap_remove(idx)` (L49) replaces the removed element with the *last*
element and pops — it does not preserve list order. The model uses
`List.erase` (removes the element, preserves the order of the rest). These
differ as lists but are **equal as sets**, and set membership is the only
thing any part of this program ever observes about `agents`:
`contains` (L35, L97), `position` (L44, existence only), `len` (L34), `push`
(L36). No handler reads an agent by index or iterates in an observable order.
MODEL.md therefore records: *order of `agents` is a modelling abstraction;
all proved properties about `agents` are membership/length statements (P6 is
stated set-wise, exactly as the assessment/SPEC R-7 frames it).*

## 5. Modelling assumptions (stated contracts)

- **A1 — Atomicity.** A handler that errors changes no state (Solana
  transaction semantics). This is what licenses guard form (§2).
- **A2 — System Program transfer (deposit CPI) as a stated contract.** The
  transfer moves exactly `amount` from depositor to vault iff the depositor
  holds `≥ amount`; otherwise the instruction fails atomically. The System
  Program itself is not verified (the program's only CPI, L57–67).
- **A3 — PDA derivation as a stated contract.** `initialize`'s account is the
  PDA of `[b"anton_vault", authority, anton_seed.to_le_bytes()]` with the
  recorded bump (L160–163). The model takes `bump` as an input and records
  it; derivation itself (a hash) is not modelled. **This is exactly the
  proved half of P8. The other half — that post-init instructions re-derive
  the PDA — is FALSE in the source (no `seeds` constraints in `Deposit`,
  `ManageAgent`, `ExecuteTrade`, `Purge` contexts) and is a documented
  finding / explicit non-goal, NOT a theorem. The model does not prove a
  stronger version: in the model, later instructions act on whichever
  `Vault` value they are given, which is precisely the gap.**
- **A4 — Clock sysvar.** `Clock::get()` (L111) is assumed to succeed; its
  value is the transition input `ts : Int`. Timestamps are never used in any
  guard, so no property depends on the value.
- **A5 — Signer/authority checks as hypotheses.** Anchor constraint checks
  (`has_one`, `Signer`) are modelled as guard conjuncts on the `signer`
  parameter (§2). Signature verification itself is the runtime's, not the
  program's, and is out of scope.
- **A6 — Lamports accounting.** Model `lamports` counts lamports above the
  rent-exempt reserve (§1). Lamports can also arrive at a real PDA by plain
  transfer outside any instruction (assessment §2.2); such arrivals are
  outside the instruction model — P1b is a statement about
  instruction-driven lamport movement only, and says so.
- **A7 — Account loading.** Passing a `Vault` to a handler models Anchor
  having loaded a genuine program-owned account with a valid discriminator
  (Anchor's owner/discriminator checks). Combined with A3 this is the honest
  boundary of the P8 finding.

## 6. Property → theorem map

All in `SonOfAnton.lean`; `#print axioms` audit in `Audit.lean`.

| Property | Theorem(s) | Form |
|---|---|---|
| P0 | `cadd_eq_some_iff`, `cadd_eq_none_iff`, `csub_eq_some_iff`, `csub_eq_none_iff`, `step_total`, `run_step_none` | Model-level: checked-op characterisations; every step is a total function (success or explicit failure); failure is atomic in a run. The Rust-side claim (all arithmetic checked, no `unsafe`) is a source fact from the assessment — a Lean model cannot prove it about compiled Rust; see RUN-RECORD. |
| P1 | `run_conservation` (projection of `run_preserves_inv`) | For any run from `initialize`: `balance + totalVolume = ghostDeposits`, i.e. tracked balance = Σdeposits − Σtrades, since `totalVolume` accumulates exactly the successful trade amounts (per-step: only `executeTrade` changes it, by `+amount`). |
| P1b | `trade_lamports`, `step_lamports_mono_or_purge`, `run_lamports_ge_of_no_purge`, `trade_divergence` | Per-step: lamports never decrease except via `purge` (→ 0); `execute_trade` moves zero lamports. Run corollary: a purge-free run never decreases lamports. Divergence: after a successful trade on a well-formed open vault, `balance < lamports` (tracked < actual), proved from the invariant. |
| P2 | `executeTrade_eq_some_iff` | Success ⟺ (open ∧ agent registered ∧ nonce matches ∧ 0 < amount ≤ balance ∧ no counter overflow), with the exact resulting state. Failure ⇒ no state change is `run_step_none`. |
| P3 | `trade_nonce_succ`, `step_nonce_ge`, `run_nonce_mono`, `run_nonce_eq_count` | Trade increments nonce by exactly 1; no step decreases it; runs are monotone; nonce = tradeCount invariantly. |
| P4 | `addAgent_authority`, `removeAgent_authority`, `purge_authority` | Each management handler succeeds only with `signer = authority`. |
| P6 | `addAgent_agents`, `removeAgent_mem_iff`, `run_registry` (via `VaultInv`) | Add: membership gains exactly the new key, length < 8 precondition; remove: membership loses exactly the named key (under Nodup, via `mem_erase_of_nodup`); runs preserve `agents.Nodup ∧ length ≤ 8`. |
| P7 | `deposit_eq_some_iff` | Success ⟺ conditions (incl. A2's funding condition), with tracked balance, lamports and depositor balance each moving by exactly `amount`. |
| P8 (half) | `initialize_fields`, `step_preserves_identity`, `run_preserves_identity` | Init records authority/seed/bump as given (derivation = A3); no step changes `authority` or `antonSeed`. Post-init derivation: **non-goal, documented in §5-A3 — not stated as a theorem anywhere.** |
| P9 | `trade_progress`, `purge_progress`, `deposit_progress` | Existence forms: under the stated conditions (and A4), the transition succeeds. This is the Lean lane carrying the liveness property the assessment assigns to it. |

Supporting invariant machinery: `VaultInv`, `initialize_inv`,
`addAgent_preserves_inv`, `removeAgent_preserves_inv`,
`deposit_preserves_inv`, `trade_preserves_inv`, `purge_preserves_inv`,
`step_preserves_inv`, `run_preserves_inv`, `step_closed_absorbing`.
