export type ListingStatus = "for_sale" | "for_rent" | "sold";

export interface Listing {
  id: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  price: number;
  beds: number;
  baths: number;
  sqft: number;
  lot_acres: number | null;
  year_built: number;
  property_type: string;
  status: ListingStatus;
  lat: number;
  lng: number;
  description: string;
  photo_url: string;
  photo_urls: string[];
  agent_name: string;
  agent_phone: string;
  hoa_monthly: number | null;
  featured: boolean;
  published: boolean;
  created_at: string;
}

export interface Filters {
  query: string;
  status: ListingStatus | "all";
  minPrice: number | null;
  maxPrice: number | null;
  beds: number;
  baths: number;
  propertyType: string;
  maxHoa: number | null;
}
