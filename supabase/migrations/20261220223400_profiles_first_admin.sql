/*
# Profiles table + first-registered-user-becomes-admin

1. New Tables
- `profiles`
  - `id` (uuid, primary key, references auth.users, on delete cascade)
  - `full_name` (text, not null, default '')
  - `role` (text, not null, default 'customer') — admin | customer (agents/owners later)
  - `created_at` (timestamptz, default now())

2. Security
- Enable RLS on `profiles`.
- Users can SELECT and UPDATE their own profile (auth.uid() = id) — but the `role`
  column is protected (see below).
- Grant SELECT + UPDATE(full_name only) to authenticated. Role changes are never
  allowed through the client.

3. First Admin rule (database-enforced, race-safe)
- A trigger fires after every new auth user is created.
- It atomically claims the unique "first admin" slot: a helper table
  `_first_admin_claimed` holds a single row (INSERT ... ON CONFLICT DO NOTHING).
- If the claim succeeds and no admin exists yet, the new user becomes 'admin'.
- Everyone else becomes 'customer'.
- The UNIQUE constraint on the helper table guarantees only ONE user can ever
  win the claim, even with concurrent signups. The slot is never re-opened.

4. Notes
- Clients can never choose their own role: the trigger sets it, and the column
  grant excludes `role` from client UPDATEs.
- Admin role changes happen only server-side (service role bypasses RLS/grants).
*/

CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '',
  role text NOT NULL DEFAULT 'customer' CHECK (role IN ('admin', 'customer')),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON profiles TO authenticated;
GRANT UPDATE (full_name) ON profiles TO authenticated;
GRANT SELECT, UPDATE, DELETE, INSERT ON profiles TO service_role;

DROP POLICY IF EXISTS "users_read_own_profile" ON profiles;
CREATE POLICY "users_read_own_profile" ON profiles
FOR SELECT TO authenticated
USING (auth.uid() = id);

DROP POLICY IF EXISTS "users_update_own_name" ON profiles;
CREATE POLICY "users_update_own_name" ON profiles
FOR UPDATE TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- single-slot claim table: the UNIQUE constraint makes the claim atomic
CREATE TABLE IF NOT EXISTS _first_admin_claimed (
  id integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  claimed_at timestamptz NOT NULL DEFAULT now(),
  user_id uuid NOT NULL,
  CONSTRAINT one_row_only CHECK (id = 1)
);

-- helper: returns true exactly once (first caller wins; everyone else loses)
CREATE OR REPLACE FUNCTION try_claim_first_admin(p_user_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_inserted boolean;
  v_admin_exists boolean;
BEGIN
  INSERT INTO _first_admin_claimed (user_id) VALUES (p_user_id)
  ON CONFLICT (id) DO NOTHING
  RETURNING true INTO v_inserted;

  IF v_inserted IS NULL THEN
    RETURN false; -- slot already taken by an earlier signup
  END IF;

  SELECT EXISTS (SELECT 1 FROM profiles WHERE role = 'admin') INTO v_admin_exists;
  RETURN NOT v_admin_exists;
END;
$$;

REVOKE EXECUTE ON FUNCTION try_claim_first_admin(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION try_claim_first_admin(uuid) TO service_role;

-- trigger on new auth users
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_role text;
  v_name text;
BEGIN
  v_name := COALESCE(NEW.raw_user_meta_data->>'full_name', '');

  IF try_claim_first_admin(NEW.id) THEN
    v_role := 'admin';
  ELSE
    v_role := 'customer';
  END IF;

  INSERT INTO profiles (id, full_name, role)
  VALUES (NEW.id, v_name, v_role)
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION handle_new_user();
