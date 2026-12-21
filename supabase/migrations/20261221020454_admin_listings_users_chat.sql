/*
# Admin foundation: listing management, user management, chat tables

1. Purpose
- Gives authenticated admins server-enforced control over listings and users,
  and creates the chat system tables (conversations + messages).

2. Schema changes
- `listings`: new columns `featured` (boolean, default false) and `published`
  (boolean, default true). Public read policy hides unpublished rows from
  non-admins. Admins get INSERT/UPDATE/DELETE policies + grants.
- `profiles`: new column `suspended` (boolean, default false). Admin policies:
  read all profiles, update role/suspension.
- New tables `chat_conversations` and `chat_messages` for visitor-admin chat
  with optional property reference, status tracking, and timestamps.

3. Security
- `is_admin()` SECURITY DEFINER helper (avoids recursive RLS on profiles).
- `can_access_conversation(uuid)` SECURITY DEFINER: true if the caller owns the
  conversation (authenticated) or presents the conversation's guest token
  (via x-guest-token request header).
- Chat RLS: customers/guests see and post to only their own conversations;
  admins see all and manage conversation status. 'admin' sender requires
  actual admin.
- Guests authenticate via random token sent in x-guest-token header.

4. Notes
- Grants: chat tables to anon+authenticated; listings write grants to
  authenticated; service_role unaffected.
*/

ALTER TABLE profiles ADD COLUMN IF NOT EXISTS suspended boolean NOT NULL DEFAULT false;
ALTER TABLE listings ADD COLUMN IF NOT EXISTS featured boolean NOT NULL DEFAULT false;
ALTER TABLE listings ADD COLUMN IF NOT EXISTS published boolean NOT NULL DEFAULT true;

GRANT UPDATE (full_name, role, suspended) ON profiles TO authenticated;
GRANT INSERT, UPDATE, DELETE ON listings TO authenticated;

CREATE TABLE IF NOT EXISTS chat_conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id uuid REFERENCES listings(id) ON DELETE SET NULL,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL DEFAULT auth.uid(),
  guest_name text,
  guest_email text,
  guest_token text,
  subject text NOT NULL DEFAULT 'General enquiry',
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'pending', 'resolved')),
  last_message_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS chat_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid NOT NULL REFERENCES chat_conversations(id) ON DELETE CASCADE,
  sender text NOT NULL CHECK (sender IN ('customer', 'admin')),
  body text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_chat_messages_conversation
  ON chat_messages (conversation_id, created_at);
CREATE INDEX IF NOT EXISTS idx_chat_conversations_recent
  ON chat_conversations (last_message_at DESC);

ALTER TABLE chat_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE ON chat_conversations TO anon, authenticated;
GRANT SELECT, INSERT ON chat_messages TO anon, authenticated;

CREATE OR REPLACE FUNCTION is_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid() AND role = 'admin' AND suspended = false
  );
$$;

CREATE OR REPLACE FUNCTION can_access_conversation(p_conversation_id uuid)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM chat_conversations c
    WHERE c.id = p_conversation_id
      AND (
        c.user_id = auth.uid()
        OR (
          c.guest_token IS NOT NULL
          AND c.guest_token = COALESCE(
            current_setting('request.headers', true)::json ->> 'x-guest-token', ''
          )
        )
      )
  );
$$;

REVOKE EXECUTE ON FUNCTION is_admin() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION can_access_conversation(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION is_admin() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION can_access_conversation(uuid) TO anon, authenticated;

-- Listings: admin-only writes; public sees only published rows
DROP POLICY IF EXISTS "public_read_listings" ON listings;
CREATE POLICY "public_read_listings" ON listings
FOR SELECT TO anon, authenticated
USING (
  published = true OR is_admin()
);

DROP POLICY IF EXISTS "admin_insert_listings" ON listings;
CREATE POLICY "admin_insert_listings" ON listings
FOR INSERT TO authenticated
WITH CHECK (is_admin());

DROP POLICY IF EXISTS "admin_update_listings" ON listings;
CREATE POLICY "admin_update_listings" ON listings
FOR UPDATE TO authenticated
USING (is_admin())
WITH CHECK (is_admin());

DROP POLICY IF EXISTS "admin_delete_listings" ON listings;
CREATE POLICY "admin_delete_listings" ON listings
FOR DELETE TO authenticated
USING (is_admin());

-- Profiles: admins read all and manage role/suspension
DROP POLICY IF EXISTS "admin_read_profiles" ON profiles;
CREATE POLICY "admin_read_profiles" ON profiles
FOR SELECT TO authenticated
USING (is_admin());

DROP POLICY IF EXISTS "admin_update_profiles" ON profiles;
CREATE POLICY "admin_update_profiles" ON profiles
FOR UPDATE TO authenticated
USING (is_admin())
WITH CHECK (is_admin());

-- Chat: customers/guests own their conversations; admins see all
DROP POLICY IF EXISTS "chat_conv_select" ON chat_conversations;
CREATE POLICY "chat_conv_select" ON chat_conversations
FOR SELECT TO anon, authenticated
USING (can_access_conversation(id) OR is_admin());

DROP POLICY IF EXISTS "chat_conv_insert" ON chat_conversations;
CREATE POLICY "chat_conv_insert" ON chat_conversations
FOR INSERT TO anon, authenticated
WITH CHECK (auth.uid() IS NULL OR user_id = auth.uid());

DROP POLICY IF EXISTS "chat_conv_update" ON chat_conversations;
CREATE POLICY "chat_conv_update" ON chat_conversations
FOR UPDATE TO authenticated
USING (is_admin())
WITH CHECK (is_admin());

DROP POLICY IF EXISTS "chat_msg_select" ON chat_messages;
CREATE POLICY "chat_msg_select" ON chat_messages
FOR SELECT TO anon, authenticated
USING (can_access_conversation(conversation_id) OR is_admin());

DROP POLICY IF EXISTS "chat_msg_insert" ON chat_messages;
CREATE POLICY "chat_msg_insert" ON chat_messages
FOR INSERT TO anon, authenticated
WITH CHECK (
  can_access_conversation(conversation_id)
  AND (
    sender = 'customer'
    OR (sender = 'admin' AND is_admin())
  )
);
