/*
# Seed sample real estate listings

1. Purpose
- Populates the `listings` table with 12 fictional demo listings spread across six US cities.
- All photos are stock images from Pexels; agent names/phones are fictional.

2. Tables modified
- `listings`: INSERT only. Idempotent via NOT EXISTS guard on address, so re-running
  the migration never duplicates rows.

3. Security
- No policy changes; rows inherit the public-read policies from the previous migration.

4. Notes
- Prices, coordinates, and details are realistic but entirely fictional.
*/

INSERT INTO listings (
  address, city, state, zip, price, beds, baths, sqft, lot_acres, year_built,
  property_type, status, lat, lng, description, photo_url, photo_urls,
  agent_name, agent_phone, hoa_monthly
)
SELECT * FROM (VALUES
  (
    '4812 Willow Creek Dr', 'Austin', 'TX', '78745', 649000, 4, 3, 2450, 0.28, 2016,
    'Single-family', 'for_sale', 30.2074, -97.7912,
    'A light-filled modern farmhouse on a quiet cul-de-sac. Open-concept kitchen with quartz counters and a sprawling backyard shaded by mature oaks. Minutes to South Congress shops and restaurants.',
    'https://images.pexels.com/photos/186077/pexels-photo-186077.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    '["https://images.pexels.com/photos/186077/pexels-photo-186077.jpeg?auto=compress&cs=tinysrgb&h=650&w=940","https://images.pexels.com/photos/8089172/pexels-photo-8089172.jpeg?auto=compress&cs=tinysrgb&h=650&w=940","https://images.pexels.com/photos/8135496/pexels-photo-8135496.jpeg?auto=compress&cs=tinysrgb&h=650&w=940"]'::jsonb,
    'Sarah Mitchell', '(512) 555-0142', 0::int
  ),
  (
    '1205 Pearl St Apt 302', 'Austin', 'TX', '78702', 2450000, 2, 2, 1680, NULL, 2021,
    'Condo', 'for_sale', 30.2622, -97.7274,
    'Luxury penthouse-style condo in the heart of East Austin. Floor-to-ceiling windows, a private rooftop terrace, and skyline views from every room. Building amenities include a pool and fitness center.',
    'https://images.pexels.com/photos/37747587/pexels-photo-37747587.png?auto=compress&cs=tinysrgb&h=650&w=940',
    '["https://images.pexels.com/photos/37747587/pexels-photo-37747587.png?auto=compress&cs=tinysrgb&h=650&w=940","https://images.pexels.com/photos/8135507/pexels-photo-8135507.jpeg?auto=compress&cs=tinysrgb&h=650&w=940","https://images.pexels.com/photos/7173666/pexels-photo-7173666.jpeg?auto=compress&cs=tinysrgb&h=650&w=940"]'::jsonb,
    'David Chen', '(512) 555-0187', 450
  ),
  (
    '3107 Mount Bonnell Rd', 'Austin', 'TX', '78731', 1299, 1, 1, 720, NULL, 2019,
    'Apartment', 'for_rent', 30.3187, -97.7750,
    'Charming one-bedroom apartment near Mount Bonnell with hill-country views, updated appliances, and a shared pool. Water and trash included in rent. Cats welcome.',
    'https://images.pexels.com/photos/7005298/pexels-photo-7005298.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    '["https://images.pexels.com/photos/7005298/pexels-photo-7005298.jpeg?auto=compress&cs=tinysrgb&h=650&w=940","https://images.pexels.com/photos/6782358/pexels-photo-6782358.jpeg?auto=compress&cs=tinysrgb&h=650&w=940"]'::jsonb,
    'Priya Raman', '(512) 555-0119', 35
  ),
  (
    '742 Kittridge Ave', 'Denver', 'CO', '80219', 525000, 3, 2, 1890, 0.15, 1998,
    'Single-family', 'for_sale', 39.7108, -105.0266,
    'Classic brick ranch in the Harvey Park neighborhood. Renovated kitchen, finished basement, and an oversized two-car garage. A spacious fenced yard backs to a greenbelt.',
    'https://images.pexels.com/photos/7587470/pexels-photo-7587470.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    '["https://images.pexels.com/photos/7587470/pexels-photo-7587470.jpeg?auto=compress&cs=tinysrgb&h=650&w=940","https://images.pexels.com/photos/7061421/pexels-photo-7061421.jpeg?auto=compress&cs=tinysrgb&h=650&w=940","https://images.pexels.com/photos/28586197/pexels-photo-28586197.jpeg?auto=compress&cs=tinysrgb&h=650&w=940"]'::jsonb,
    'Marcus Webb', '(303) 555-0173', NULL
  ),
  (
    '1500 Blake St Apt 805', 'Denver', 'CO', '80202', 3200, 2, 2, 1150, NULL, 2018,
    'Apartment', 'for_rent', 39.7508, -105.0007,
    'Sleek loft in LoDo with exposed brick, industrial windows, and secured parking. Walk to Union Station, Coors Field, and dozens of restaurants. Gym and rooftop lounge on site.',
    'https://images.pexels.com/photos/17634651/pexels-photo-17634651.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    '["https://images.pexels.com/photos/17634651/pexels-photo-17634651.jpeg?auto=compress&cs=tinysrgb&h=650&w=940","https://images.pexels.com/photos/7005296/pexels-photo-7005296.jpeg?auto=compress&cs=tinysrgb&h=650&w=940"]'::jsonb,
    'Elena Ortiz', '(303) 555-0155', 75
  ),
  (
    '8814 Highland Ridge Way', 'Denver', 'CO', '80238', 745000, 4, 3, 2870, 0.22, 2015,
    'Single-family', 'sold', 39.7892, -104.7766,
    'Modern two-story in Central Park with a mountain-view primary suite, chef''s kitchen with a big island, and a finished basement. Sold well above asking in a weekend.',
    'https://images.pexels.com/photos/4832530/pexels-photo-4832530.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    '["https://images.pexels.com/photos/4832530/pexels-photo-4832530.jpeg?auto=compress&cs=tinysrgb&h=650&w=940","https://images.pexels.com/photos/7214456/pexels-photo-7214456.jpeg?auto=compress&cs=tinysrgb&h=650&w=940"]'::jsonb,
    'Marcus Webb', '(303) 555-0173', 88
  ),
  (
    '1420 10th Ave, Capitol Hill', 'Seattle', 'WA', '98122', 895000, 3, 2, 1740, 0.12, 1924,
    'Townhouse', 'for_sale', 47.6205, -122.3130,
    'Restored Craftsman townhouse with original millwork, updated systems, and a lush private courtyard. Two blocks from Volunteer Park and the Broadway retail strip.',
    'https://images.pexels.com/photos/31406334/pexels-photo-31406334.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    '["https://images.pexels.com/photos/31406334/pexels-photo-31406334.jpeg?auto=compress&cs=tinysrgb&h=650&w=940","https://images.pexels.com/photos/8082197/pexels-photo-8082197.jpeg?auto=compress&cs=tinysrgb&h=650&w=940"]'::jsonb,
    'Julia Nakamura', '(206) 555-0164', NULL
  ),
  (
    '2201 5th Ave Apt 1902', 'Seattle', 'WA', '98121', 2850000, 2, 2, 1520, NULL, 2020,
    'Condo', 'for_sale', 47.6144, -122.3396,
    'High-floor corner unit in the Belltower district with panoramic Puget Sound and Olympic Mountain views. Smart-home controls, imported stone kitchen, 24-hour concierge.',
    'https://images.pexels.com/photos/38527765/pexels-photo-38527765.png?auto=compress&cs=tinysrgb&h=650&w=940',
    '["https://images.pexels.com/photos/38527765/pexels-photo-38527765.png?auto=compress&cs=tinysrgb&h=650&w=940","https://images.pexels.com/photos/8135496/pexels-photo-8135496.jpeg?auto=compress&cs=tinysrgb&h=650&w=940"]'::jsonb,
    'Tom Brennan', '(206) 555-0128', 720
  ),
  (
    '630 Alton Rd Apt 7C', 'Miami Beach', 'FL', '33139', 4100, 2, 2, 1240, NULL, 2017,
    'Condo', 'for_rent', 25.7617, -80.1918,
    'Bright bayfront condo with wraparound balcony, resort-style pool, and a fitness center overlooking the water. Furnished option available. Parking included.',
    'https://images.pexels.com/photos/40747787/pexels-photo-40747787.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    '["https://images.pexels.com/photos/40747787/pexels-photo-40747787.jpeg?auto=compress&cs=tinysrgb&h=650&w=940","https://images.pexels.com/photos/6636314/pexels-photo-6636314.jpeg?auto=compress&cs=tinysrgb&h=650&w=940"]'::jsonb,
    'Carlos Delgado', '(305) 555-0139', 125
  ),
  (
    '3440 Virginia St', 'Miami', 'FL', '33133', 1150000, 4, 3, 2640, 0.31, 1958,
    'Single-family', 'for_sale', 25.7280, -80.2400,
    'Mid-century modern in Coconut Grove with terrazzo floors, a dramatic vaulted living room, and a tropical backyard with a heated pool. Fully renovated plumbing and roof.',
    'https://images.pexels.com/photos/37692742/pexels-photo-37692742.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    '["https://images.pexels.com/photos/37692742/pexels-photo-37692742.jpeg?auto=compress&cs=tinysrgb&h=650&w=940","https://images.pexels.com/photos/7045921/pexels-photo-7045921.jpeg?auto=compress&cs=tinysrgb&h=650&w=940"]'::jsonb,
    'Amara Joseph', '(305) 555-0191', NULL
  ),
  (
    '1815 N Halsted St Apt 4E', 'Chicago', 'IL', '60614', 2850, 2, 2, 1080, NULL, 2014,
    'Apartment', 'for_rent', 41.9161, -87.6492,
    'Sunny two-bedroom in Lincoln Park with in-unit laundry, a private balcony, and a heated garage spot. Steps to the Brown Line, the lakefront trail, and Lincoln Park Zoo.',
    'https://images.pexels.com/photos/36110470/pexels-photo-36110470.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    '["https://images.pexels.com/photos/36110470/pexels-photo-36110470.jpeg?auto=compress&cs=tinysrgb&h=650&w=940","https://images.pexels.com/photos/27359992/pexels-photo-27359992.jpeg?auto=compress&cs=tinysrgb&h=650&w=940"]'::jsonb,
    'Dan Kowalski', '(312) 555-0107', 60
  ),
  (
    '2217 W Cortez St', 'Chicago', 'IL', '60622', 699000, 3, 2, 1980, 0.1, 2012,
    'Townhouse', 'for_sale', 41.9012, -87.6870,
    'Wicker Park three-story with a rooftop deck, two private outdoor spaces, and a rare attached garage. Double-vanity primary suite and a walkable block near the Blue Line.',
    'https://images.pexels.com/photos/10827225/pexels-photo-10827225.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    '["https://images.pexels.com/photos/10827225/pexels-photo-10827225.jpeg?auto=compress&cs=tinysrgb&h=650&w=940","https://images.pexels.com/photos/7031412/pexels-photo-7031412.jpeg?auto=compress&cs=tinysrgb&h=650&w=940"]'::jsonb,
    'Dan Kowalski', '(312) 555-0107', 0
  ),
  (
    '3722 Abbott St', 'San Diego', 'CA', '92117', 1095000, 3, 2, 1720, 0.18, 1963,
    'Single-family', 'for_sale', 32.8153, -117.2160,
    'Mid-century coastal charmer minutes from Mission Bay. Refinished hardwoods, a remodeled spa bath, and a lemon-tree dotted backyard with a covered patio.',
    'https://images.pexels.com/photos/7710011/pexels-photo-7710011.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    '["https://images.pexels.com/photos/7710011/pexels-photo-7710011.jpeg?auto=compress&cs=tinysrgb&h=650&w=940","https://images.pexels.com/photos/6987720/pexels-photo-6987720.jpeg?auto=compress&cs=tinysrgb&h=650&w=940"]'::jsonb,
    'Nicole Tran', '(619) 555-0186', NULL
  ),
  (
    '555 Front St Apt 1204', 'San Diego', 'CA', '92101', 5400, 2, 2, 1310, NULL, 2019,
    'Apartment', 'for_rent', 32.7110, -117.1600,
    'Downtown high-rise corner unit overlooking the Gaslamp Quarter and the bay. Concierge, pool deck, and a residents'' lounge. Two secured parking spaces included.',
    'https://images.pexels.com/photos/15679648/pexels-photo-15679648.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    '["https://images.pexels.com/photos/15679648/pexels-photo-15679648.jpeg?auto=compress&cs=tinysrgb&h=650&w=940","https://images.pexels.com/photos/8135507/pexels-photo-8135507.jpeg?auto=compress&cs=tinysrgb&h=650&w=940"]'::jsonb,
    'Nicole Tran', '(619) 555-0186', 210
  )
) AS seed(
  address, city, state, zip, price, beds, baths, sqft, lot_acres, year_built,
  property_type, status, lat, lng, description, photo_url, photo_urls,
  agent_name, agent_phone, hoa_monthly
)
WHERE NOT EXISTS (
  SELECT 1 FROM listings l WHERE l.address = seed.address
);
