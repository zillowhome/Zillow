/*
# Restrict listings to read-only public access

1. Purpose
- The app only displays listings; it never writes them from the browser.
- Previously, anon/authenticated could INSERT, UPDATE, and DELETE any listing
  (flagged by the security linter as overly permissive).
- This migration removes those write policies and grants, leaving public
  read-only access to the catalog. Writes happen only via migrations/server-side.

2. Tables modified
- `listings`: DROP policies public_insert_listings, public_update_listings,
  public_delete_listings; REVOKE INSERT, UPDATE, DELETE from anon + authenticated.
  SELECT policy and grant remain unchanged.

3. Security
- Least-privilege hardening: the Data API can now only read listing rows.
*/

DROP POLICY IF EXISTS "public_insert_listings" ON listings;
DROP POLICY IF EXISTS "public_update_listings" ON listings;
DROP POLICY IF EXISTS "public_delete_listings" ON listings;

REVOKE INSERT, UPDATE, DELETE ON listings FROM anon, authenticated;
