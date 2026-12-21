/*
# Backfill profiles + allow self-provisioning profile rows

1. Purpose
- Two fixes for accounts that signed up before the profiles trigger existed:
  1. Backfill: create profile rows for any auth.users entry missing one.
     The FIRST user by creation time gets role 'admin' (they registered first,
     matching the first-registration-admin rule); everyone else 'customer'.
  2. Self-provisioning: authenticated users may INSERT their own profile row
     (id = auth.uid(), role forced 'customer') so accounts created before the
     trigger existed heal themselves on next sign-in. The WITH CHECK blocks
     anyone from claiming 'admin' through this path.

2. Tables modified
- `profiles`: data backfill via INSERT ... SELECT with explicit roles;
  new INSERT policy "users_create_own_profile" scoped to authenticated with
  check (auth.uid() = id AND role = 'customer'); GRANT INSERT to authenticated.

3. Security
- Role self-assignment to 'admin' is impossible: the insert policy requires
  role = 'customer'. Admin role changes remain service-role-only.
*/

-- Backfill missing profiles; earliest registered user becomes admin
INSERT INTO profiles (id, full_name, role)
SELECT u.id,
       COALESCE(u.raw_user_meta_data->>'full_name', ''),
       CASE
         WHEN u.created_at = (SELECT MIN(created_at) FROM auth.users) THEN 'admin'
         ELSE 'customer'
       END
FROM auth.users u
WHERE NOT EXISTS (SELECT 1 FROM profiles p WHERE p.id = u.id);

GRANT INSERT ON profiles TO authenticated;

DROP POLICY IF EXISTS "users_create_own_profile" ON profiles;
CREATE POLICY "users_create_own_profile" ON profiles
FOR INSERT TO authenticated
WITH CHECK (auth.uid() = id AND role = 'customer');
