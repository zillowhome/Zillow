/*
# Create contact_messages table

1. New Tables
- `contact_messages`
  - `id` (uuid, primary key, default gen_random_uuid())
  - `name` (text, not null) — visitor's name
  - `email` (text, not null)
  - `subject` (text, not null)
  - `message` (text, not null)
  - `status` (text, not null, default 'new') — new | handled
  - `created_at` (timestamptz, default now())

2. Security
- Enable RLS. The app has no sign-in, so anyone can submit the contact form
  (INSERT). Only the future admin dashboard reads them, so anon gets INSERT
  only — no SELECT, UPDATE, or DELETE.

3. Notes
- Public INSERT is intentional (contact form). Reading happens later
  server-side/admin-side with the service role, which bypasses RLS but not grants.
*/

CREATE TABLE IF NOT EXISTS contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  subject text NOT NULL,
  message text NOT NULL,
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'handled')),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;

GRANT INSERT ON contact_messages TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON contact_messages TO service_role;

DROP POLICY IF EXISTS "anyone_can_submit_contact" ON contact_messages;
CREATE POLICY "anyone_can_submit_contact" ON contact_messages
FOR INSERT TO anon, authenticated WITH CHECK (true);
