/*
# Lock down first-admin internals

1. Purpose
- Security advisor findings from the profiles_first_admin migration:
  1. `_first_admin_claimed` table is exposed without RLS — lock entirely.
  2. `handle_new_user()` and `try_claim_first_admin()` are SECURITY DEFINER and
     executable via RPC by anon/authenticated — revoke EXECUTE from everyone
     except service_role. The trigger still runs (triggers don't use grants).

2. Tables modified
- `_first_admin_claimed`: ENABLE ROW LEVEL SECURITY, no policies (deny all),
  revoke all grants from anon/authenticated; service_role keeps full access.
- `handle_new_user()`, `try_claim_first_admin(uuid)`: REVOKE EXECUTE from
  PUBLIC, anon, authenticated; GRANT EXECUTE to service_role only.

3. Security
- Deny-by-default on the admin-claim machinery. Nobody can call the functions
  or read/modify the claim table through the Data API.
- The contact_messages INSERT warning is intentional: it's the public contact
  form (write-only, no read), so it stays as is.
*/

ALTER TABLE _first_admin_claimed ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON _first_admin_claimed FROM anon, authenticated;

REVOKE EXECUTE ON FUNCTION handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION try_claim_first_admin(uuid) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION handle_new_user() TO service_role;
GRANT EXECUTE ON FUNCTION try_claim_first_admin(uuid) TO service_role;
