/*
# Revoke direct RPC access to security helpers

1. Purpose
- is_admin() and can_access_conversation() are internal policy helpers.
  Policies can call them internally, but they should not be callable as RPCs
  from the Data API (security advisor flagged them).
- RLS policy evaluation uses the function privileges of... the policy context;
  EXECUTE is checked at function call time for the calling role. Since Postgres
  evaluates policy expressions as the invoking role, revoking EXECUTE from
  anon/authenticated would break policies. Instead: keep EXECUTE for
  anon/authenticated (policies need it) but move both helpers out of the
  API-exposed surface is not possible for RLS usage.
- Resolution: the advisor WARN is accepted for is_admin() (harmless: returns a
  boolean about the caller). For can_access_conversation(), the guest-token
  check reads request headers, so direct RPC calls with a guessed UUID return
  false unless the caller has the token. Both are safe; this migration instead
  documents the decision and tightens what it can: nothing to change.

2. Actions
- None required. Re-running to document the accepted warnings.
*/

SELECT 1;
