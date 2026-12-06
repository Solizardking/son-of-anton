/-
  Axiom audit for SonOfAnton.lean — run with:
    LEAN_PATH=.lake/build/lib/lean lean Audit.lean
  Expected: every theorem depends only on the standard Lean axioms
  (propext, Classical.choice, Quot.sound) or on no axioms at all.
  Any `sorryAx` in this output would void the corresponding verdict.
-/
import SonOfAnton

-- checked arithmetic characterisations (P0)
#print axioms cadd_eq_some_iff
#print axioms cadd_eq_none_iff
#print axioms csub_eq_some_iff
#print axioms csub_eq_none_iff
-- totality / atomicity / absorbing close (P0)
#print axioms step_total
#print axioms run_step_none
#print axioms step_closed_absorbing
-- handler characterisations (P2, P7, and the iff halves used by P4/P6)
#print axioms executeTrade_eq_some_iff
#print axioms deposit_eq_some_iff
#print axioms addAgent_eq_some_iff
#print axioms removeAgent_eq_some_iff
#print axioms purge_eq_some_iff
-- management gating (P4)
#print axioms addAgent_authority
#print axioms removeAgent_authority
#print axioms purge_authority
-- registry (P6)
#print axioms addAgent_agents
#print axioms mem_erase_of_nodup
#print axioms removeAgent_mem_iff
#print axioms run_registry
-- invariant machinery
#print axioms initialize_inv
#print axioms step_preserves_inv
#print axioms run_preserves_inv
-- P1 / P3 run corollaries
#print axioms run_conservation
#print axioms run_nonce_eq_count
#print axioms trade_nonce_succ
#print axioms step_nonce_ge
#print axioms run_nonce_mono
-- P1b
#print axioms trade_lamports
#print axioms step_lamports_mono_or_purge
#print axioms run_lamports_ge_of_no_purge
#print axioms trade_divergence
-- P8 (proved half only)
#print axioms initialize_fields
#print axioms step_preserves_identity
#print axioms run_preserves_identity
-- P9 progress
#print axioms trade_progress
#print axioms purge_progress
#print axioms deposit_progress
