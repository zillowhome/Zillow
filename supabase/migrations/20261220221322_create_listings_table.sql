/*
# Create listings table for real estate marketplace

1. New Tables
- `listings`
  - `id` (uuid, primary key, default gen_random_uuid())
  - `address` (text, not null) — street address of the property
  - `city` (text, not null)
  - `state` (text, not null) — two-letter state code
  - `zip` (text, not null) — ZIP code
  - `price` (integer, not null) — list price in USD (monthly rent for rentals)
  - `beds` (integer, not null) — 0 means studio
  - `baths` (numeric, not null) — bathroom count
  - `sqft` (integer, not null) — interior living area
  - `lot_acres` (numeric, nullable) — lot size in acres where applicable
  - `year_built` (integer, not null)
  - `property_type` (text, not null) — Single-family, Condo, Townhouse, Apartment
  - `status` (text, not null) — for_sale, for_rent, or sold
  - `lat` / `lng` (double precision, not null) — map coordinates
  - `description` (text, not null)
  - `photo_url` (text, not null) — primary photo
  - `photo_urls` (jsonb, not null) — full photo gallery
  - `agent_name` / `agent_phone` (text, not null) — fictional listing agent contact
  - `hoa_monthly` (integer, nullable) — HOA fee where applicable
  - `created_at` (timestamptz, default now())

2. Security
- Enable RLS on `listings`.
- The app has no sign-in; listings are intentionally public catalog data.
- Grant SELECT, INSERT, UPDATE, DELETE to anon + authenticated.
- Four separate policies scoped TO anon, authenticated allow public read of shared listings.

3. Notes
- Sample listings are seeded in a follow-up migration with explicit data.
- No auth exists in this app, so anon access to the catalog is intentional.
*/

CREATE TABLE IF NOT EXISTS listings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  address text NOT NULL,
  city text NOT NULL,
  state text NOT NULL,
  zip text NOT NULL,
  price integer NOT NULL,
  beds integer NOT NULL,
  baths numeric NOT NULL,
  sqft integer NOT NULL,
  lot_acres numeric,
  year_built integer NOT NULL,
  property_type text NOT NULL,
  status text NOT NULL CHECK (status IN ('for_sale', 'for_rent', 'sold')),
  lat double precision NOT NULL,
  lng double precision NOT NULL,
  description text NOT NULL,
  photo_url text NOT NULL,
  photo_urls jsonb NOT NULL DEFAULT '[]'::jsonb,
  agent_name text NOT NULL,
  agent_phone text NOT NULL,
  hoa_monthly integer,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE listings ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON listings TO anon, authenticated;

DROP POLICY IF EXISTS "public_read_listings" ON listings;
CREATE POLICY "public_read_listings" ON listings
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_insert_listings" ON listings;
CREATE POLICY "public_insert_listings" ON listings
FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "public_update_listings" ON listings;
CREATE POLICY "public_update_listings" ON listings
FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "public_delete_listings" ON listings;
CREATE POLICY "public_delete_listings" ON listings
FOR DELETE TO anon, authenticated USING (true);
