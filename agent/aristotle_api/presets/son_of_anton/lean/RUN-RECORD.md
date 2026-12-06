# RUN RECORD — Son of Anton, Lean-lane verification of the accounting machine (as-is)

## Target pin

- **Program:** `Solizardking/son_of_anton_program` @ commit `6739080`
  (`673908081512a4f844587b101f645d7e99925d96`), single file
  `programs/son_of_anton_program/src/lib.rs`, 219 lines, Anchor 0.30.1.
- **Source as verified:** the preset copy in
  `~/workspace/aristotle-agent-repo/aristotle_api/presets/son_of_anton/lib.rs`,
  preserved verbatim in this folder as `lib.rs.pinned`,
  sha256 `de375f879182a63ced84afa03f22542ef1595f626c9021dfa0b0003656b1c3e8`.
- **Deliverables in this folder:** `MODEL.md` (Rust→Lean mapping +
  assumptions A1–A7), `SonOfAnton.lean` (model + proofs, Lean core only),
  `Audit.lean` + `audit-output.txt` (axiom audit), `lakefile.lean`,
  `lean-toolchain` (`leanprover/lean4:v4.36.0`).

## Spec approval

- **Spec:** the property list of
  `~/workspace/son-of-anton-survey/VERIFY-ASSESSMENT.md` (P0–P4, P1b, P6–P9;
  P5 authority-impotence and P10 fee bounds crossed out there, not attempted
  here), as embodied in the preset `SPEC.md` (R-1…R-10).
- **Approved by:** the dev, **2026-12-05 14:33 EST**, options tap + words:
  **"Verify the accounting machine as-is"** — resolving the assessment's
  blocking scope question (condition 1) as verify-as-is, and condition 4 the
  same way: the seeds-constraint gap (P8) and the tracked-vs-actual
  divergence (P1b) are documented findings/properties of this run, not
  fix-first items. No code fixes were made to the program. Nothing was
  submitted to Harmonic/Aristotle; no per-project Harmonic disclosure
  approval exists for this program and none was used. No credits spent
  anywhere.

## Lane and kernel verification

- **Lane: our own Lean lane only.** All proofs are self-written and were
  kernel-checked locally with the fleet toolchain **Lean 4.36.0**
  (`~/.elan/toolchains/leanprover--lean4---v4.36.0`):
  `lake build` → **exit 0, "Build completed successfully"**, zero errors,
  zero `sorry`/`admit` in `SonOfAnton.lean` (grep count 0; no
  "declaration uses sorry" warnings).
- **DeepSeek prover lane (lean-prover / DeepSeek-Prover-V2-7B): NOT USED —
  no theorem needed it.** Endpoint status at run time: the prover surfaces
  answered (`prove.clawdcompute.us`, `prover.clawdcompute.us`,
  `lean.clawdcompute.us` → HTTP 200; gateway root → 404 on GET, which is
  expected for the POST prove API; a gateway key is configured on this
  box). Every hole was closed by hand-written proof and the local kernel
  check, which is the acceptance rule: **a proof counts only where the
  Lean kernel accepted it with no sorry/admit — that is every theorem
  below marked PROVED.**
- **Axiom audit** (`Audit.lean`, output in `audit-output.txt`): all 37
  audited theorems depend only on the standard Lean axioms
  (`propext`, `Classical.choice`, `Quot.sound`) or on no axioms at all
  (`initialize_fields`). **No `sorryAx` anywhere.**

## Per-property outcomes (exactly as they stand)

| Property | Outcome | Theorem(s) |
|---|---|---|
| P0 no-panic / checked arithmetic | **PROVED (model level)** | `cadd_eq_some_iff`, `cadd_eq_none_iff`, `csub_eq_some_iff`, `csub_eq_none_iff`, `step_total`, `run_step_none`, `step_closed_absorbing`. Meaning: the model's checked ops have exactly the Rust success/failure conditions, every modelled step is a total function (success or explicit failure), and failure is atomic in a run. The Rust-side claim (all arithmetic in the source is `checked_*`, no `unsafe`) remains a source-inspection fact from the assessment — a Lean model cannot prove it about compiled Rust, and this record does not claim otherwise. |
| P1 accounting conservation | **PROVED** | `run_conservation` (via `run_preserves_inv`): for any run from init, `balance + totalVolume = ghostDeposits` (Σdeposits), with `totalVolume` = Σ successful trade amounts by construction. |
| P1b lamport conservation + divergence | **PROVED** | `step_lamports_mono_or_purge`, `run_lamports_ge_of_no_purge`, `trade_lamports` (a successful trade moves zero lamports), `trade_divergence` (after a successful trade on a well-formed open vault, tracked `balance < lamports` — the divergence is a proved theorem of the as-is program, not a caveat). Instruction-level scope per assumption A6 (plain transfers to the PDA are outside the instruction model). |
| P2 trade gating | **PROVED** | `executeTrade_eq_some_iff`: success ⟺ open ∧ signer is a registered agent ∧ `expectedNonce = tradeNonce` ∧ `0 < amount ≤ balance` ∧ no counter overflow, with the exact post-state; failure ⇒ no state change (`run_step_none`). |
| P3 nonce monotonicity | **PROVED** | `trade_nonce_succ` (+1 exactly per successful trade), `step_nonce_ge`, `run_nonce_mono`, `run_nonce_eq_count` (nonce = tradeCount invariantly). |
| P4 management gating | **PROVED** | `addAgent_authority`, `removeAgent_authority`, `purge_authority`: each succeeds only with `signer = authority` (Anchor `has_one`, assumption A5). |
| P6 registry integrity | **PROVED** | `addAgent_agents`, `removeAgent_mem_iff` (via `mem_erase_of_nodup`), `run_registry`: runs preserve `agents.Nodup ∧ agents.length ≤ 8`; add/remove change membership by exactly the named key (set semantics — the `swap_remove` order abstraction is MODEL.md §4). |
| P7 deposit binding | **PROVED** | `deposit_eq_some_iff`: under the System-transfer stated contract (A2), success ⟺ conditions, and tracked balance, vault lamports and depositor lamports each move by exactly `amount`. |
| P8 PDA / seed integrity | **SPLIT — half PROVED, half NOT ATTEMPTED (by design)** | Proved half: `initialize_fields` (init records authority/seed/bump as given; derivation itself is stated contract A3), `step_preserves_identity`, `run_preserves_identity` (authority and `anton_seed` are immutable across all steps/runs). Not attempted: post-init PDA re-derivation — **false in the source** (no `seeds` constraints in the `Deposit`/`ManageAgent`/`ExecuteTrade`/`Purge` contexts). It is recorded here as a finding, exactly as the assessment frames it; no theorem in this run states or implies it. |
| P9 honest-user progress | **PROVED (model level)** | `trade_progress`, `purge_progress`, `deposit_progress`: under the stated conditions (and the Clock assumption A4 for trades), the transition provably succeeds. This is the property the assessment assigns to the Lean lane; the Harmonic lane does no liveness reasoning. |

No property is UNRESOLVED. The only NOT ATTEMPTED item is the P8
post-init-derivation half, which is a documented false-in-source finding,
not a proof failure.

## Model assumptions (summary; full text in MODEL.md §5)

A1 transaction atomicity · A2 System transfer as stated contract ·
A3 PDA derivation as stated contract (P8 boundary) · A4 Clock sysvar
reading as transition input · A5 signer/authority checks as guard
hypotheses · A6 lamports counted above the rent-exempt reserve,
instruction-driven movement only · A7 Anchor account loading
(owner/discriminator) as given. Plus two structural abstractions:
`Pubkey = Nat` (equality/membership only) and `agents` removal modelled
as `List.erase` (set-equal to `swap_remove`; order is unobservable in
this program).

## ACU metering (estimate only — no charge)

Settlement for this service design is metering-only; nothing was charged
and no credits exist on this lane to spend. Metered against the dev's
pricing anchors (1 ACU = $0.20):

| Stage | ACUs | Note |
|---|---|---|
| Spec drafting | 25–50 | Already done — the assessment + preset SPEC (small-project anchor). |
| Proof search (this run) | ≈350–800 (estimate) | Assessment's scaled anchor for ~9 properties on this 219-line program. Realised on our own Lean lane at local compute cost; under the Son of Anton pricing rule, prover-first closures are not billed at the external proof-search rate, so a customer-facing meter would land at or under this range, never over the approved cap. |
| Report generation | 25–50 | This record + MODEL.md (small-project anchor). |
| **Total** | **≈400–900 ACUs ≈ $80–$180** | Labelled estimate throughout, matching the assessment. Harmonic credit burn: not applicable — the Harmonic lane was not used. |

## Claim ceiling (read before quoting this record)

For the properties marked PROVED, the claim is **"formally verified
under documented assumptions"** — and the verdict covers **the Lean model
of the accounting machine** as mapped in MODEL.md: the Rust source's
state-transition semantics under assumptions A1–A7. It does **not**
cover: the deployed bytecode or sBPF build, Anchor's generated code as
compiled, the System Program, PDA derivation cryptography, signature
verification, the program-ID discrepancy (README/`declare_id!` vs
`Anchor.toml` — still unresolved, deployment/value-at-risk still not
checked on-chain), or any future version of `execute_trade` with a real
DEX CPI — **a verdict on this stub does not transfer to that program.**
The proved headline about the as-is program stands: `execute_trade`
moves no funds, tracked and actual balances diverge after the first
trade (proved, P1b), lamports leave only via `purge`, and authority is
root by design (P4 + the trust assumption, not a safety property).
