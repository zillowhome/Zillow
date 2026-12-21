export interface Agent {
  slug: string;
  name: string;
  title: string;
  agency: string;
  city: string;
  state: string;
  phone: string;
  email: string;
  rating: number;
  reviews: number;
  salesLastYear: number;
  bio: string;
  specialties: string[];
}

export const agents: Agent[] = [
  {
    slug: "sarah-mitchell",
    name: "Sarah Mitchell",
    title: "Senior Listing Agent",
    agency: "HomeSeek Realty Austin",
    city: "Austin",
    state: "TX",
    phone: "(512) 555-0142",
    email: "sarah.mitchell@homeseek.example",
    rating: 4.9,
    reviews: 187,
    salesLastYear: 64,
    bio: "Sarah has helped hundreds of families find homes across Central Texas. She specializes in modern single-family homes and knows every neighborhood from Zilker to Mueller.",
    specialties: ["Single-family homes", "First-time buyers", "Relocation"],
  },
  {
    slug: "david-chen",
    name: "David Chen",
    title: "Luxury Condo Specialist",
    agency: "HomeSeek Realty Austin",
    city: "Austin",
    state: "TX",
    phone: "(512) 555-0187",
    email: "david.chen@homeseek.example",
    rating: 4.8,
    reviews: 142,
    salesLastYear: 51,
    bio: "David focuses on downtown Austin condominiums and high-rise living. His clients value his straight talk on HOA health, building reserves, and true market value.",
    specialties: ["Condos & high-rises", "Investment properties", "Luxury"],
  },
  {
    slug: "marcus-webb",
    name: "Marcus Webb",
    title: "Managing Broker",
    agency: "HomeSeek Realty Denver",
    city: "Denver",
    state: "CO",
    phone: "(303) 555-0173",
    email: "marcus.webb@homeseek.example",
    rating: 5.0,
    reviews: 221,
    salesLastYear: 78,
    bio: "A Denver native, Marcus has watched the metro grow for three decades. He guides buyers through competitive offers and helps sellers price to move without leaving money behind.",
    specialties: ["Competitive-market strategy", "New construction", "Suburban homes"],
  },
  {
    slug: "julia-nakamura",
    name: "Julia Nakamura",
    title: "Senior Agent",
    agency: "HomeSeek Realty Seattle",
    city: "Seattle",
    state: "WA",
    phone: "(206) 555-0164",
    email: "julia.nakamura@homeseek.example",
    rating: 4.9,
    reviews: 165,
    salesLastYear: 58,
    bio: "Julia specializes in Seattle's classic Craftsmans and townhomes on Capitol Hill and Queen Anne. She is known for spotting value in homes others overlook.",
    specialties: ["Historic homes", "Townhouses", "Walkable neighborhoods"],
  },
  {
    slug: "amara-joseph",
    name: "Amara Joseph",
    title: "Waterfront & Luxury Agent",
    agency: "HomeSeek Realty Miami",
    city: "Miami",
    state: "FL",
    phone: "(305) 555-0191",
    email: "amara.joseph@homeseek.example",
    rating: 4.7,
    reviews: 198,
    salesLastYear: 83,
    bio: "Amara covers Coconut Grove to Miami Beach, from mid-century gems to bayfront towers. She advises on flood zones, insurance, and the true cost of waterfront ownership.",
    specialties: ["Waterfront", "Luxury condos", "International buyers"],
  },
  {
    slug: "dan-kowalski",
    name: "Dan Kowalski",
    title: "Agent",
    agency: "HomeSeek Realty Chicago",
    city: "Chicago",
    state: "IL",
    phone: "(312) 555-0107",
    email: "dan.kowalski@homeseek.example",
    rating: 4.8,
    reviews: 176,
    salesLastYear: 69,
    bio: "Dan works Lincoln Park, Wicker Park, and the Near North Side. Renters-turned-buyers are his specialty — he walks first-timers through condos, assessments, and every step to closing.",
    specialties: ["Condos", "First-time buyers", "City living"],
  },
  {
    slug: "nicole-tran",
    name: "Nicole Tran",
    title: "Senior Agent",
    agency: "HomeSeek Realty San Diego",
    city: "San Diego",
    state: "CA",
    phone: "(619) 555-0186",
    email: "nicole.tran@homeseek.example",
    rating: 4.9,
    reviews: 154,
    salesLastYear: 62,
    bio: "Nicole helps buyers find coastal character from Pacific Beach to Clairemont. She is a sharp negotiator in San Diego's fast-moving market and a resource for VA and first-time buyer programs.",
    specialties: ["Coastal homes", "VA loans", "Negotiation"],
  },
  {
    slug: "elena-ortiz",
    name: "Elena Ortiz",
    title: "Rental Specialist",
    agency: "HomeSeek Realty Denver",
    city: "Denver",
    state: "CO",
    phone: "(303) 555-0155",
    email: "elena.ortiz@homeseek.example",
    rating: 4.6,
    reviews: 98,
    salesLastYear: 120,
    bio: "Elena matches Denver renters with lofts, apartments, and townhomes downtown. She keeps a running list of buildings with the best amenities per dollar.",
    specialties: ["Rentals", "Downtown lofts", "Lease negotiation"],
  },
];

export function agentBySlug(slug: string | undefined): Agent | undefined {
  return agents.find((a) => a.slug === slug);
}
