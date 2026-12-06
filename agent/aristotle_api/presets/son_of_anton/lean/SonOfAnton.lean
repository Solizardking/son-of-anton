/-
  Son of Anton — Lean model of the accounting machine, verified as-is.

  Target: Solizardking/son_of_anton_program @ 6739080,
  programs/son_of_anton_program/src/lib.rs (219 lines, Anchor 0.30.1).
  Mapping, assumptions (A1–A7) and the property→theorem map: MODEL.md.
  Spec: VERIFY-ASSESSMENT.md property list, approved by the dev
  2026-12-05 ("Verify the accounting machine as-is").

  Modelling choices that matter (all documented in MODEL.md):
  * `Pubkey` is `Nat`: only equality / list membership are observed.
  * u64 values are `Nat` disciplined by guard conjuncts `· ≤ u64max`,
    which are exactly the success conditions of the Rust `checked_*` ops.
  * Handlers are in guard form (one success condition + one effect);
    failed instructions change no state (transaction atomicity, A1).
  * `agents` removal uses `List.erase`, not Rust's `swap_remove`:
    the two are equal as sets, and membership/length are all the
    program ever observes (MODEL.md §4).
  * `lamports` counts lamports above the rent-exempt reserve (A6);
    `ghostDeposits` is a ghost field (Σ successful deposit amounts)
    that exists only to state P1.
  * P8 is SPLIT, as in the assessment: immutability of authority/seed
    is proved; post-init PDA re-derivation is FALSE in the source and
    is an explicit non-goal — no theorem in this file states it.
-/

/-- Abstract key identity: only equality and membership are observed. -/
abbrev Pubkey := Nat

/-- `2^64 - 1`: the bound every Rust `u64` checked op respects. -/
def u64max : Nat := 2 ^ 64 - 1

/-- Rust `u64::checked_add`, on `Nat`. -/
def cadd (a b : Nat) : Option Nat := if a + b ≤ u64max then some (a + b) else none

/-- Rust `u64::checked_sub`, on `Nat`. -/
def csub (a b : Nat) : Option Nat := if b ≤ a then some (a - b) else none

theorem cadd_eq_some_iff {a b c : Nat} :
    cadd a b = some c ↔ c = a + b ∧ a + b ≤ u64max := by
  unfold cadd
  by_cases h : a + b ≤ u64max
  · rw [if_pos h]; constructor
    · intro hh; exact ⟨(Option.some.inj hh).symm, h⟩
    · rintro ⟨rfl, -⟩; rfl
  · rw [if_neg h]; constructor
    · intro hh; simp at hh
    · rintro ⟨-, hle⟩; exact absurd hle h

theorem cadd_eq_none_iff {a b : Nat} :
    cadd a b = none ↔ u64max < a + b := by
  unfold cadd
  by_cases h : a + b ≤ u64max
  · rw [if_pos h]; exact iff_of_false (by simp) (by omega)
  · rw [if_neg h]; exact iff_of_true rfl (by omega)

theorem csub_eq_some_iff {a b c : Nat} :
    csub a b = some c ↔ c = a - b ∧ b ≤ a := by
  unfold csub
  by_cases h : b ≤ a
  · rw [if_pos h]; constructor
    · intro hh; exact ⟨(Option.some.inj hh).symm, h⟩
    · rintro ⟨rfl, -⟩; rfl
  · rw [if_neg h]; constructor
    · intro hh; simp at hh
    · rintro ⟨-, hle⟩; exact absurd hle h

theorem csub_eq_none_iff {a b : Nat} :
    csub a b = none ↔ a < b := by
  unfold csub
  by_cases h : b ≤ a
  · rw [if_pos h]; exact iff_of_false (by simp) (by omega)
  · rw [if_neg h]; exact iff_of_true rfl (by omega)

/-! ## State -/

structure Vault where
  authority : Pubkey
  balance : Nat
  antonSeed : Nat
  tradeNonce : Nat
  totalVolume : Nat
  tradeCount : Nat
  lastTradeTs : Int
  bump : Nat
  agents : List Pubkey
  /-- Model extension: actual lamports above the rent-exempt reserve (A6). -/
  lamports : Nat
  /-- Ghost: Σ amounts of all successful deposits. Only used to state P1. -/
  ghostDeposits : Nat
  /-- Model extension: `true` once `purge` has closed the account. -/
  closed : Bool
deriving DecidableEq, Repr

/-- `initVault` (lib.rs L17–29). PDA derivation is a stated contract (A3):
    the bump produced by Anchor's derivation is an input, recorded as-is. -/
def initVault (authority : Pubkey) (seed bump : Nat) : Vault :=
  { authority := authority, balance := 0, antonSeed := seed, tradeNonce := 0,
    totalVolume := 0, tradeCount := 0, lastTradeTs := 0, bump := bump,
    agents := [], lamports := 0, ghostDeposits := 0, closed := false }

/-! ## Handlers (guard form; see MODEL.md §2 for the check-by-check table) -/

/-- `add_agent` (L32–38) + `ManageAgent`'s `has_one = authority` (L173). -/
def addAgent (v : Vault) (signer key : Pubkey) : Option Vault :=
  if v.closed = false ∧ signer = v.authority ∧ v.agents.length < 8 ∧ key ∉ v.agents then
    some { v with agents := v.agents ++ [key] }
  else none

/-- `remove_agent` (L41–50) + `has_one`. Removal is `List.erase`; the
    source's `swap_remove` is set-equal to it (MODEL.md §4). -/
def removeAgent (v : Vault) (signer key : Pubkey) : Option Vault :=
  if v.closed = false ∧ signer = v.authority ∧ key ∈ v.agents then
    some { v with agents := v.agents.erase key }
  else none

/-- `deposit` (L53–74). Returns the new vault and the depositor's lamports
    after the transfer. The System transfer is a stated contract (A2). -/
def depositFull (v : Vault) (depLamp amount : Nat) : Option (Vault × Nat) :=
  if v.closed = false ∧ 0 < amount ∧ amount ≤ depLamp ∧
      v.balance + amount ≤ u64max ∧ v.lamports + amount ≤ u64max then
    some ({ v with balance := v.balance + amount, lamports := v.lamports + amount, ghostDeposits := v.ghostDeposits + amount }, depLamp - amount)
  else none

/-- `execute_trade` (L83–123). `token` is taken and ignored, exactly as the
    program ignores it (log message only). `ts` is the Clock reading (A4).
    This transition moves NO lamports: the DEX CPI in the source is a
    comment (L116). That is a proved property of this model (P1b), not a
    defect of the model. -/
def executeTrade (v : Vault) (agent : Pubkey) (amount : Nat) (token : Pubkey)
    (expectedNonce : Nat) (ts : Int) : Option Vault :=
  if v.closed = false ∧ agent ∈ v.agents ∧ expectedNonce = v.tradeNonce ∧
      0 < amount ∧ amount ≤ v.balance ∧
      v.totalVolume + amount ≤ u64max ∧ v.tradeCount + 1 ≤ u64max ∧
      v.tradeNonce + 1 ≤ u64max then
    some { v with balance := v.balance - amount, totalVolume := v.totalVolume + amount, tradeCount := v.tradeCount + 1, tradeNonce := v.tradeNonce + 1, lastTradeTs := ts }
  else none

/-- `purge` (L126–133) + `Purge`'s `has_one = authority` and
    `close = authority` (L195). Returns the new (closed) vault and the
    lamports reclaimed by the authority (rent reserve excluded, A6). -/
def purgeFull (v : Vault) (signer : Pubkey) : Option (Vault × Nat) :=
  if v.closed = false ∧ signer = v.authority then
    some ({ v with lamports := 0, closed := true }, v.lamports)
  else none

/-! ## Instruction sequences (a run = a sequence of transactions, A1) -/

inductive Instr where
  | addAgent (signer key : Pubkey)
  | removeAgent (signer key : Pubkey)
  | deposit (depLamp amount : Nat)
  | trade (agent : Pubkey) (amount : Nat) (token : Pubkey) (expectedNonce : Nat) (ts : Int)
  | purge (signer : Pubkey)
deriving DecidableEq, Repr

def Instr.isPurge : Instr → Bool
  | .purge _ => true
  | _ => false

def step (v : Vault) (i : Instr) : Option Vault :=
  match i with
  | .addAgent s k => addAgent v s k
  | .removeAgent s k => removeAgent v s k
  | .deposit d a => (depositFull v d a).map Prod.fst
  | .trade ag a t n ts => executeTrade v ag a t n ts
  | .purge s => (purgeFull v s).map Prod.fst

/-- Fold a list of instructions; a failed instruction leaves the state
    unchanged (transaction atomicity) and the run continues. -/
def run (v : Vault) : List Instr → Vault
  | [] => v
  | i :: rest => run ((step v i).getD v) rest

/-! ## P0 — totality and atomic failure at model level -/

/-- Every step either succeeds or explicitly fails; the model has no
    partial operations, no traps, no panics. (Model-level P0; the Rust-side
    checked-arithmetic claim is a source fact — see MODEL.md §6.) -/
theorem step_total (v : Vault) (i : Instr) :
    step v i = none ∨ ∃ v', step v i = some v' := by
  cases h : step v i with
  | none => exact Or.inl rfl
  | some v' => exact Or.inr ⟨v', rfl⟩

/-- A failed instruction is atomic in a run: the state passes through
    unchanged. -/
theorem run_step_none {v : Vault} {i : Instr} {l : List Instr}
    (h : step v i = none) : run v (i :: l) = run v l := by
  show run ((step v i).getD v) l = run v l
  rw [h]; rfl

/-- A closed vault is absorbing: no instruction can succeed on it
    (models Anchor failing to load a closed account). -/
theorem step_closed_absorbing {v : Vault} (h : v.closed = true) (i : Instr) :
    step v i = none := by
  cases i <;> simp [step, addAgent, removeAgent, depositFull, executeTrade, purgeFull, h]

/-! ## Handler characterisations -/

/-- **P2 — trade gating, exact.** `execute_trade` succeeds iff every Rust
    check passes and no checked op overflows, and then the resulting state
    is exactly this. (Failure ⇒ no state change is `run_step_none`.) -/
theorem executeTrade_eq_some_iff {v v' : Vault} {agent : Pubkey} {amount : Nat}
    {token : Pubkey} {expectedNonce : Nat} {ts : Int} :
    executeTrade v agent amount token expectedNonce ts = some v' ↔
      (v.closed = false ∧ agent ∈ v.agents ∧ expectedNonce = v.tradeNonce ∧
        0 < amount ∧ amount ≤ v.balance ∧
        v.totalVolume + amount ≤ u64max ∧ v.tradeCount + 1 ≤ u64max ∧
        v.tradeNonce + 1 ≤ u64max) ∧
      v' = { v with balance := v.balance - amount, totalVolume := v.totalVolume + amount, tradeCount := v.tradeCount + 1, tradeNonce := v.tradeNonce + 1, lastTradeTs := ts } := by
  unfold executeTrade
  constructor
  · intro h
    by_cases hc : (v.closed = false ∧ agent ∈ v.agents ∧ expectedNonce = v.tradeNonce ∧
        0 < amount ∧ amount ≤ v.balance ∧
        v.totalVolume + amount ≤ u64max ∧ v.tradeCount + 1 ≤ u64max ∧
        v.tradeNonce + 1 ≤ u64max)
    · rw [if_pos hc] at h
      exact ⟨hc, (Option.some.inj h).symm⟩
    · rw [if_neg hc] at h; simp at h
  · rintro ⟨hc, rfl⟩
    rw [if_pos hc]

/-- **P7 — deposit binding, exact.** Under the System-transfer stated
    contract (A2): a successful deposit moves tracked balance, actual
    lamports and the depositor's lamports by exactly `amount`. -/
theorem deposit_eq_some_iff {v v' : Vault} {depLamp amount depAfter : Nat} :
    depositFull v depLamp amount = some (v', depAfter) ↔
      (v.closed = false ∧ 0 < amount ∧ amount ≤ depLamp ∧
        v.balance + amount ≤ u64max ∧ v.lamports + amount ≤ u64max) ∧
      v' = { v with balance := v.balance + amount, lamports := v.lamports + amount, ghostDeposits := v.ghostDeposits + amount } ∧
      depAfter = depLamp - amount := by
  unfold depositFull
  constructor
  · intro h
    by_cases hc : (v.closed = false ∧ 0 < amount ∧ amount ≤ depLamp ∧
        v.balance + amount ≤ u64max ∧ v.lamports + amount ≤ u64max)
    · rw [if_pos hc] at h
      obtain ⟨h1, h2⟩ := Prod.mk.inj (Option.some.inj h)
      exact ⟨hc, h1.symm, h2.symm⟩
    · rw [if_neg hc] at h; simp at h
  · rintro ⟨hc, rfl, rfl⟩
    rw [if_pos hc]

theorem addAgent_eq_some_iff {v v' : Vault} {signer key : Pubkey} :
    addAgent v signer key = some v' ↔
      (v.closed = false ∧ signer = v.authority ∧ v.agents.length < 8 ∧ key ∉ v.agents) ∧
      v' = { v with agents := v.agents ++ [key] } := by
  unfold addAgent
  constructor
  · intro h
    by_cases hc : (v.closed = false ∧ signer = v.authority ∧ v.agents.length < 8 ∧ key ∉ v.agents)
    · rw [if_pos hc] at h; exact ⟨hc, (Option.some.inj h).symm⟩
    · rw [if_neg hc] at h; simp at h
  · rintro ⟨hc, rfl⟩; rw [if_pos hc]

theorem removeAgent_eq_some_iff {v v' : Vault} {signer key : Pubkey} :
    removeAgent v signer key = some v' ↔
      (v.closed = false ∧ signer = v.authority ∧ key ∈ v.agents) ∧
      v' = { v with agents := v.agents.erase key } := by
  unfold removeAgent
  constructor
  · intro h
    by_cases hc : (v.closed = false ∧ signer = v.authority ∧ key ∈ v.agents)
    · rw [if_pos hc] at h; exact ⟨hc, (Option.some.inj h).symm⟩
    · rw [if_neg hc] at h; simp at h
  · rintro ⟨hc, rfl⟩; rw [if_pos hc]

theorem purge_eq_some_iff {v v' : Vault} {signer : Pubkey} {reclaimed : Nat} :
    purgeFull v signer = some (v', reclaimed) ↔
      (v.closed = false ∧ signer = v.authority) ∧
      v' = { v with lamports := 0, closed := true } ∧
      reclaimed = v.lamports := by
  unfold purgeFull
  constructor
  · intro h
    by_cases hc : (v.closed = false ∧ signer = v.authority)
    · rw [if_pos hc] at h
      obtain ⟨h1, h2⟩ := Prod.mk.inj (Option.some.inj h)
      exact ⟨hc, h1.symm, h2.symm⟩
    · rw [if_neg hc] at h; simp at h
  · rintro ⟨hc, rfl, rfl⟩; rw [if_pos hc]

/-! ## P4 — management gating (the forward halves, named) -/

theorem addAgent_authority {v v' : Vault} {signer key : Pubkey}
    (h : addAgent v signer key = some v') : signer = v.authority :=
  (addAgent_eq_some_iff.mp h).1.2.1

theorem removeAgent_authority {v v' : Vault} {signer key : Pubkey}
    (h : removeAgent v signer key = some v') : signer = v.authority :=
  (removeAgent_eq_some_iff.mp h).1.2.1

theorem purge_authority {v v' : Vault} {signer : Pubkey} {reclaimed : Nat}
    (h : purgeFull v signer = some (v', reclaimed)) : signer = v.authority :=
  (purge_eq_some_iff.mp h).1.2

/-! ## P6 — registry effects -/

theorem addAgent_agents {v v' : Vault} {signer key : Pubkey}
    (h : addAgent v signer key = some v') :
    v'.agents = v.agents ++ [key] ∧ key ∉ v.agents ∧ v.agents.length < 8 := by
  have h1 := (addAgent_eq_some_iff.mp h)
  exact ⟨by rw [h1.2], h1.1.2.2.2, h1.1.2.2.1⟩

/-- Membership after `List.erase`, under `Nodup` (the registry invariant).
    Proved directly: core Lean has no `mem_erase` iff, and without `Nodup`
    the statement is false (erase removes only the first occurrence). -/
theorem mem_erase_of_nodup {l : List Pubkey} (hnd : l.Nodup) {a b : Pubkey} :
    a ∈ l.erase b ↔ a ∈ l ∧ a ≠ b := by
  induction l with
  | nil => simp
  | cons x xs ih =>
      have hx : x ∉ xs := (List.nodup_cons.mp hnd).1
      have hxs : xs.Nodup := (List.nodup_cons.mp hnd).2
      rw [List.erase_cons]
      by_cases hxb : (x == b) = true
      · have hxb2 : x = b := by simpa using hxb
        rw [if_pos hxb]
        constructor
        · intro h
          refine ⟨List.mem_cons_of_mem x h, ?_⟩
          rintro rfl
          exact hx (hxb2 ▸ h)
        · rintro ⟨h, hne⟩
          cases List.mem_cons.mp h with
          | inl hax => exact absurd (hax.trans hxb2) hne
          | inr h => exact h
      · have hxb2 : x ≠ b := by
          intro hcon; apply hxb; simp [hcon]
        rw [if_neg hxb]
        constructor
        · intro h
          cases List.mem_cons.mp h with
          | inl hax => exact ⟨by rw [hax]; exact List.mem_cons_self, fun he => hxb2 (hax ▸ he)⟩
          | inr h =>
              have h2 := (ih hxs).mp h
              exact ⟨List.mem_cons_of_mem x h2.1, h2.2⟩
        · rintro ⟨h, hne⟩
          cases List.mem_cons.mp h with
          | inl hax => rw [hax]; exact List.mem_cons_self
          | inr h => exact List.mem_cons_of_mem x ((ih hxs).mpr ⟨h, hne⟩)

theorem removeAgent_mem_iff {v v' : Vault} (hnd : v.agents.Nodup)
    {signer key : Pubkey} (h : removeAgent v signer key = some v') {a : Pubkey} :
    a ∈ v'.agents ↔ a ∈ v.agents ∧ a ≠ key := by
  have h1 := (removeAgent_eq_some_iff.mp h).2
  rw [h1]
  exact mem_erase_of_nodup hnd

/-! ## The invariant -/

/-- Well-formedness + accounting invariants of a vault. Everything in
    here is established by `initVault` and preserved by every
    successful step (and trivially by failed ones). -/
structure VaultInv (v : Vault) : Prop where
  nodup : v.agents.Nodup
  len_le : v.agents.length ≤ 8
  /-- P1, invariant form: tracked balance = Σdeposits − Σtrades,
      since `totalVolume` is exactly Σtrades. -/
  conservation : v.balance + v.totalVolume = v.ghostDeposits
  /-- P3, invariant form: nonce and trade count move together. -/
  nonce_eq_count : v.tradeNonce = v.tradeCount
  lamports_eq : v.closed = false → v.lamports = v.ghostDeposits
  closed_lamports : v.closed = true → v.lamports = 0
  balance_le : v.balance ≤ u64max
  volume_le : v.totalVolume ≤ u64max
  count_le : v.tradeCount ≤ u64max
  lamports_le : v.lamports ≤ u64max
  ghost_le : v.ghostDeposits ≤ u64max

theorem initialize_inv (a : Pubkey) (s b : Nat) : VaultInv (initVault a s b) where
  nodup := List.Pairwise.nil
  len_le := Nat.zero_le _
  conservation := rfl
  nonce_eq_count := rfl
  lamports_eq := by intro _; rfl
  closed_lamports := by intro h; simp [initVault] at h
  balance_le := Nat.zero_le _
  volume_le := Nat.zero_le _
  count_le := Nat.zero_le _
  lamports_le := Nat.zero_le _
  ghost_le := Nat.zero_le _

theorem addAgent_preserves_inv {v v' : Vault} {signer key : Pubkey}
    (h : addAgent v signer key = some v') (hv : VaultInv v) : VaultInv v' := by
  have h1 := addAgent_eq_some_iff.mp h
  obtain ⟨⟨hc, -, hlen, hkey⟩, rfl⟩ := h1
  refine { hv with
    nodup := ?_, len_le := ?_ }
  · show (v.agents ++ [key]).Nodup
    rw [List.nodup_append]
    refine ⟨hv.nodup, by simp, ?_⟩
    intro a ha b hb
    simp only [List.mem_singleton] at hb
    subst hb
    exact fun hh => hkey (hh ▸ ha)
  · show (v.agents ++ [key]).length ≤ 8
    rw [List.length_append]
    simp
    omega

theorem removeAgent_preserves_inv {v v' : Vault} {signer key : Pubkey}
    (h : removeAgent v signer key = some v') (hv : VaultInv v) : VaultInv v' := by
  have h1 := removeAgent_eq_some_iff.mp h
  obtain ⟨⟨-, -, hmem⟩, rfl⟩ := h1
  refine { hv with
    nodup := hv.nodup.erase key, len_le := ?_ }
  have hlen := List.length_erase_of_mem hmem (l := v.agents)
  have hle := hv.len_le
  show (v.agents.erase key).length ≤ 8
  omega

theorem deposit_preserves_inv {v v' : Vault} {depLamp amount depAfter : Nat}
    (h : depositFull v depLamp amount = some (v', depAfter)) (hv : VaultInv v) : VaultInv v' := by
  have h1 := deposit_eq_some_iff.mp h
  obtain ⟨⟨hc, -, -, hb, hl⟩, rfl, -⟩ := h1
  have hlam : v.lamports = v.ghostDeposits := hv.lamports_eq hc
  have hcons := hv.conservation
  refine { nodup := hv.nodup, len_le := hv.len_le, nonce_eq_count := hv.nonce_eq_count,
           volume_le := hv.volume_le, count_le := hv.count_le,
           conservation := ?_, lamports_eq := ?_, closed_lamports := ?_,
           balance_le := ?_, lamports_le := ?_, ghost_le := ?_ }
  · show v.balance + amount + v.totalVolume = v.ghostDeposits + amount
    omega
  · show v.closed = false → v.lamports + amount = v.ghostDeposits + amount
    intro _; omega
  · show v.closed = true → v.lamports + amount = 0
    intro hcon; rw [hc] at hcon; simp at hcon
  · show v.balance + amount ≤ u64max
    exact hb
  · show v.lamports + amount ≤ u64max
    exact hl
  · show v.ghostDeposits + amount ≤ u64max
    omega

theorem trade_preserves_inv {v v' : Vault} {agent : Pubkey} {amount : Nat}
    {token : Pubkey} {expectedNonce : Nat} {ts : Int}
    (h : executeTrade v agent amount token expectedNonce ts = some v') (hv : VaultInv v) :
    VaultInv v' := by
  have h1 := executeTrade_eq_some_iff.mp h
  obtain ⟨⟨-, -, -, -, hamt, hvol, hcnt, hnon⟩, rfl⟩ := h1
  have hcons := hv.conservation
  have hnonce := hv.nonce_eq_count
  have hbal := hv.balance_le
  refine { nodup := hv.nodup, len_le := hv.len_le, lamports_eq := hv.lamports_eq,
           closed_lamports := hv.closed_lamports, lamports_le := hv.lamports_le,
           ghost_le := hv.ghost_le,
           conservation := ?_, nonce_eq_count := ?_, balance_le := ?_,
           volume_le := ?_, count_le := ?_ }
  · show v.balance - amount + (v.totalVolume + amount) = v.ghostDeposits
    omega
  · show v.tradeNonce + 1 = v.tradeCount + 1
    omega
  · show v.balance - amount ≤ u64max
    omega
  · show v.totalVolume + amount ≤ u64max
    exact hvol
  · show v.tradeCount + 1 ≤ u64max
    exact hcnt

theorem purge_preserves_inv {v v' : Vault} {signer : Pubkey} {reclaimed : Nat}
    (h : purgeFull v signer = some (v', reclaimed)) (hv : VaultInv v) : VaultInv v' := by
  have h1 := purge_eq_some_iff.mp h
  obtain ⟨⟨-, -⟩, rfl, -⟩ := h1
  refine { hv with
    lamports_eq := by intro hh; simp at hh,
    closed_lamports := by intro _; rfl,
    lamports_le := by simp [u64max] }

theorem step_preserves_inv {v : Vault} (hv : VaultInv v) (i : Instr) :
    VaultInv ((step v i).getD v) := by
  cases hs : step v i with
  | none => exact hv
  | some v' =>
      cases i with
      | addAgent s k => exact addAgent_preserves_inv hs hv
      | removeAgent s k => exact removeAgent_preserves_inv hs hv
      | deposit d a =>
          cases hd : depositFull v d a with
          | none => simp [step, hd] at hs
          | some p =>
              obtain ⟨w, d'⟩ := p
              have hs2 : (depositFull v d a).map Prod.fst = some v' := hs
              rw [hd] at hs2
              have hEq : w = v' := Option.some.inj hs2
              subst hEq
              exact deposit_preserves_inv hd hv
      | trade ag a t n ts =>
          exact trade_preserves_inv (agent := ag) (amount := a) (token := t)
            (expectedNonce := n) (ts := ts) hs hv
      | purge s =>
          cases hd : purgeFull v s with
          | none => simp [step, hd] at hs
          | some p =>
              obtain ⟨w, r⟩ := p
              have hs2 : (purgeFull v s).map Prod.fst = some v' := hs
              rw [hd] at hs2
              have hEq : w = v' := Option.some.inj hs2
              subst hEq
              exact purge_preserves_inv hd hv

theorem run_preserves_inv {v : Vault} (hv : VaultInv v) (l : List Instr) :
    VaultInv (run v l) := by
  induction l generalizing v with
  | nil => exact hv
  | cons i rest ih => exact ih (step_preserves_inv hv i)

/-! ## P1 / P3 — run-level invariant corollaries -/

/-- **P1 — accounting conservation.** For any run of any instructions
    starting from a freshly initialised vault: tracked balance plus
    cumulative volume equals total deposits. Equivalently
    `balance = Σdeposits − Σtrades`, with `totalVolume` being Σtrades
    by construction (only `executeTrade` changes it, by `+amount`). -/
theorem run_conservation (a : Pubkey) (s b : Nat) (l : List Instr) :
    (run (initVault a s b) l).balance + (run (initVault a s b) l).totalVolume
      = (run (initVault a s b) l).ghostDeposits :=
  (run_preserves_inv (initialize_inv a s b) l).conservation

/-- **P3 (invariant half)** — nonce always equals the trade count. -/
theorem run_nonce_eq_count (a : Pubkey) (s b : Nat) (l : List Instr) :
    (run (initVault a s b) l).tradeNonce = (run (initVault a s b) l).tradeCount :=
  (run_preserves_inv (initialize_inv a s b) l).nonce_eq_count

/-- **P6 (run half)** — the registry stays duplicate-free and ≤ 8. -/
theorem run_registry (a : Pubkey) (s b : Nat) (l : List Instr) :
    (run (initVault a s b) l).agents.Nodup ∧ (run (initVault a s b) l).agents.length ≤ 8 :=
  ⟨(run_preserves_inv (initialize_inv a s b) l).nodup,
   (run_preserves_inv (initialize_inv a s b) l).len_le⟩

/-! ## P1b — lamport conservation and the divergence -/

/-- A successful trade moves zero lamports: the tracked balance falls,
    the actual lamports stay. This is the program as written (the DEX
    CPI is a comment in the source). -/
theorem trade_lamports {v v' : Vault} {agent : Pubkey} {amount : Nat}
    {token : Pubkey} {expectedNonce : Nat} {ts : Int}
    (h : executeTrade v agent amount token expectedNonce ts = some v') :
    v'.lamports = v.lamports := by
  have h1 := (executeTrade_eq_some_iff.mp h).2
  rw [h1]

/-- Per-step lamport behaviour: a successful step either is a purge
    (lamports → 0, vault closed) or does not decrease lamports. -/
theorem step_lamports_mono_or_purge {v v' : Vault} {i : Instr}
    (h : step v i = some v') :
    (i.isPurge = true ∧ v'.lamports = 0 ∧ v'.closed = true) ∨ v.lamports ≤ v'.lamports := by
  cases i with
  | addAgent s k =>
      have h1 := (addAgent_eq_some_iff.mp h).2
      right; rw [h1]; exact Nat.le_refl _
  | removeAgent s k =>
      have h1 := (removeAgent_eq_some_iff.mp h).2
      right; rw [h1]; exact Nat.le_refl _
  | deposit d a =>
      cases hd : depositFull v d a with
      | none => simp [step, hd] at h
      | some p =>
          obtain ⟨w, d'⟩ := p
          have hs2 : (depositFull v d a).map Prod.fst = some v' := h
          rw [hd] at hs2
          have hEq : w = v' := Option.some.inj hs2
          subst hEq
          have h2 := (deposit_eq_some_iff.mp hd).2.1
          right; rw [h2]
          show v.lamports ≤ v.lamports + a
          omega
  | trade ag a t n ts =>
      have h' : executeTrade v ag a t n ts = some v' := h
      right; rw [trade_lamports h']; exact Nat.le_refl _
  | purge s =>
      cases hd : purgeFull v s with
      | none => simp [step, hd] at h
      | some p =>
          obtain ⟨w, r⟩ := p
          have hs2 : (purgeFull v s).map Prod.fst = some v' := h
          rw [hd] at hs2
          have hEq : w = v' := Option.some.inj hs2
          subst hEq
          have h2 := purge_eq_some_iff.mp hd
          left
          exact ⟨rfl, by rw [h2.2.1], by rw [h2.2.1]⟩

/-- Run corollary of P1b: a purge-free run never decreases lamports. -/
theorem run_lamports_ge_of_no_purge {v : Vault} {l : List Instr}
    (hp : ∀ i ∈ l, i.isPurge = false) : v.lamports ≤ (run v l).lamports := by
  induction l generalizing v with
  | nil => exact Nat.le_refl _
  | cons i rest ih =>
      have hi : i.isPurge = false := hp i List.mem_cons_self
      have hrest : ∀ j ∈ rest, j.isPurge = false :=
        fun j hj => hp j (List.mem_cons_of_mem i hj)
      cases hs : step v i with
      | none =>
          show v.lamports ≤ (run ((step v i).getD v) rest).lamports
          rw [hs]
          exact ih hrest
      | some v' =>
          have hstep : v.lamports ≤ v'.lamports := by
            cases step_lamports_mono_or_purge hs with
            | inl hpurg =>
                have : i.isPurge = true := hpurg.1
                rw [hi] at this; simp at this
            | inr hge => exact hge
          have h2 := ih (v := v') hrest
          show v.lamports ≤ (run ((step v i).getD v) rest).lamports
          rw [hs]
          exact Nat.le_trans hstep h2

/-- The divergence, proved: after a successful trade on a well-formed
    open vault, the tracked balance is strictly below the actual
    lamports held. (`totalVolume ≥ amount > 0` of past trades is exactly
    the gap.) -/
theorem trade_divergence {v v' : Vault} (hv : VaultInv v) {agent : Pubkey} {amount : Nat}
    {token : Pubkey} {expectedNonce : Nat} {ts : Int}
    (h : executeTrade v agent amount token expectedNonce ts = some v') :
    v'.balance < v'.lamports := by
  have h1 := executeTrade_eq_some_iff.mp h
  have hpos : 0 < amount := h1.1.2.2.2.1
  have hlam : v.lamports = v.ghostDeposits := hv.lamports_eq h1.1.1
  have h2 := trade_preserves_inv h hv
  have hlam' : v'.lamports = v.lamports := trade_lamports h
  have hcons : v'.balance + v'.totalVolume = v'.ghostDeposits := h2.conservation
  have hghost : v'.ghostDeposits = v.ghostDeposits := by rw [h1.2]
  have hvol : v'.totalVolume = v.totalVolume + amount := by rw [h1.2]
  omega

/-! ## P3 — nonce behaviour per step -/

theorem trade_nonce_succ {v v' : Vault} {agent : Pubkey} {amount : Nat}
    {token : Pubkey} {expectedNonce : Nat} {ts : Int}
    (h : executeTrade v agent amount token expectedNonce ts = some v') :
    v'.tradeNonce = v.tradeNonce + 1 := by
  have h1 := (executeTrade_eq_some_iff.mp h).2
  rw [h1]

theorem step_nonce_ge {v v' : Vault} {i : Instr} (h : step v i = some v') :
    v.tradeNonce ≤ v'.tradeNonce := by
  cases i with
  | addAgent s k =>
      have h1 := (addAgent_eq_some_iff.mp h).2; rw [h1]; exact Nat.le_refl _
  | removeAgent s k =>
      have h1 := (removeAgent_eq_some_iff.mp h).2; rw [h1]; exact Nat.le_refl _
  | deposit d a =>
      cases hd : depositFull v d a with
      | none => simp [step, hd] at h
      | some p =>
          obtain ⟨w, d'⟩ := p
          have hs2 : (depositFull v d a).map Prod.fst = some v' := h
          rw [hd] at hs2
          have hEq : w = v' := Option.some.inj hs2
          subst hEq
          have h2 := (deposit_eq_some_iff.mp hd).2.1
          rw [h2]; exact Nat.le_refl _
  | trade ag a t n ts =>
      have h' : executeTrade v ag a t n ts = some v' := h
      have h1 := trade_nonce_succ h'
      omega
  | purge s =>
      cases hd : purgeFull v s with
      | none => simp [step, hd] at h
      | some p =>
          obtain ⟨w, r⟩ := p
          have hs2 : (purgeFull v s).map Prod.fst = some v' := h
          rw [hd] at hs2
          have hEq : w = v' := Option.some.inj hs2
          subst hEq
          have h2 := (purge_eq_some_iff.mp hd).2.1
          rw [h2]; exact Nat.le_refl _

theorem run_nonce_mono {v : Vault} (l : List Instr) :
    v.tradeNonce ≤ (run v l).tradeNonce := by
  induction l generalizing v with
  | nil => exact Nat.le_refl _
  | cons i rest ih =>
      cases hs : step v i with
      | none =>
          show v.tradeNonce ≤ (run ((step v i).getD v) rest).tradeNonce
          rw [hs]; exact ih
      | some v' =>
          have h2 := ih (v := v')
          show v.tradeNonce ≤ (run ((step v i).getD v) rest).tradeNonce
          rw [hs]
          exact Nat.le_trans (step_nonce_ge hs) h2

/-! ## P8 — the proved half: init records, and identity never changes.

    The other half of P8 (post-init instructions re-derive the PDA) is
    FALSE in the source — no `seeds` constraints outside `Initialize` —
    and is deliberately NOT stated here. See MODEL.md §5-A3. -/

theorem initialize_fields (a : Pubkey) (s b : Nat) :
    (initVault a s b).authority = a ∧ (initVault a s b).antonSeed = s ∧
    (initVault a s b).bump = b ∧ (initVault a s b).agents = [] ∧
    (initVault a s b).balance = 0 ∧ (initVault a s b).closed = false :=
  ⟨rfl, rfl, rfl, rfl, rfl, rfl⟩

theorem step_preserves_identity {v v' : Vault} {i : Instr} (h : step v i = some v') :
    v'.authority = v.authority ∧ v'.antonSeed = v.antonSeed := by
  cases i with
  | addAgent s k => have h1 := (addAgent_eq_some_iff.mp h).2; rw [h1]; exact ⟨rfl, rfl⟩
  | removeAgent s k => have h1 := (removeAgent_eq_some_iff.mp h).2; rw [h1]; exact ⟨rfl, rfl⟩
  | deposit d a =>
      cases hd : depositFull v d a with
      | none => simp [step, hd] at h
      | some p =>
          obtain ⟨w, d'⟩ := p
          have hs2 : (depositFull v d a).map Prod.fst = some v' := h
          rw [hd] at hs2
          have hEq : w = v' := Option.some.inj hs2
          subst hEq
          have h2 := (deposit_eq_some_iff.mp hd).2.1
          rw [h2]; exact ⟨rfl, rfl⟩
  | trade ag a t n ts =>
      have h' : executeTrade v ag a t n ts = some v' := h
      have h1 := (executeTrade_eq_some_iff.mp h').2; rw [h1]; exact ⟨rfl, rfl⟩
  | purge s =>
      cases hd : purgeFull v s with
      | none => simp [step, hd] at h
      | some p =>
          obtain ⟨w, r⟩ := p
          have hs2 : (purgeFull v s).map Prod.fst = some v' := h
          rw [hd] at hs2
          have hEq : w = v' := Option.some.inj hs2
          subst hEq
          have h2 := (purge_eq_some_iff.mp hd).2.1
          rw [h2]; exact ⟨rfl, rfl⟩

theorem run_identity_gen {v : Vault} (l : List Instr) :
    (run v l).authority = v.authority ∧ (run v l).antonSeed = v.antonSeed := by
  induction l generalizing v with
  | nil => exact ⟨rfl, rfl⟩
  | cons i rest ih =>
      cases hs : step v i with
      | none =>
          show (run ((step v i).getD v) rest).authority = v.authority ∧
            (run ((step v i).getD v) rest).antonSeed = v.antonSeed
          rw [hs]; exact ih
      | some v' =>
          have hid := step_preserves_identity hs
          have h2 := ih (v := v')
          show (run ((step v i).getD v) rest).authority = v.authority ∧
            (run ((step v i).getD v) rest).antonSeed = v.antonSeed
          rw [hs]
          exact ⟨h2.1.trans hid.1, h2.2.trans hid.2⟩

theorem run_preserves_identity (a : Pubkey) (s b : Nat) (l : List Instr) :
    (run (initVault a s b) l).authority = a ∧
    (run (initVault a s b) l).antonSeed = s := by
  have h := run_identity_gen (v := initVault a s b) l
  exact ⟨h.1, h.2⟩

/-! ## P9 — honest-user progress (the Lean lane carries liveness).
    Each is the existence half of the corresponding characterisation,
    named separately because the assessment counts it as its own
    property. Clock assumption A4 is the `ts` input for trades. -/

theorem trade_progress {v : Vault} {agent : Pubkey} {amount : Nat}
    {token : Pubkey} {expectedNonce : Nat} {ts : Int}
    (hclosed : v.closed = false) (hmem : agent ∈ v.agents)
    (hnonce : expectedNonce = v.tradeNonce) (hpos : 0 < amount)
    (hbal : amount ≤ v.balance) (hvol : v.totalVolume + amount ≤ u64max)
    (hcnt : v.tradeCount + 1 ≤ u64max) (hnon : v.tradeNonce + 1 ≤ u64max) :
    ∃ v', executeTrade v agent amount token expectedNonce ts = some v' :=
  ⟨_, (executeTrade_eq_some_iff).mpr
    ⟨⟨hclosed, hmem, hnonce, hpos, hbal, hvol, hcnt, hnon⟩, rfl⟩⟩

theorem purge_progress {v : Vault} {signer : Pubkey}
    (hclosed : v.closed = false) (hauth : signer = v.authority) :
    ∃ v' reclaimed, purgeFull v signer = some (v', reclaimed) :=
  ⟨_, _, (purge_eq_some_iff).mpr ⟨⟨hclosed, hauth⟩, rfl, rfl⟩⟩

theorem deposit_progress {v : Vault} {depLamp amount : Nat}
    (hclosed : v.closed = false) (hpos : 0 < amount) (hfund : amount ≤ depLamp)
    (hbal : v.balance + amount ≤ u64max) (hlam : v.lamports + amount ≤ u64max) :
    ∃ v' depAfter, depositFull v depLamp amount = some (v', depAfter) :=
  ⟨_, _, (deposit_eq_some_iff).mpr ⟨⟨hclosed, hpos, hfund, hbal, hlam⟩, rfl, rfl⟩⟩

