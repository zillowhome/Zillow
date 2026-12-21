import { createContext, useContext, useState } from "react";
import type { Filters, Listing } from "../types";

export const defaultFilters: Filters = {
  query: "",
  status: "for_sale",
  minPrice: null,
  maxPrice: null,
  beds: 0,
  baths: 0,
  propertyType: "any",
  maxHoa: null,
};

export interface SearchContextValue {
  filters: Filters;
  setFilters: (f: Filters) => void;
  resetFilters: () => void;
}

export const SearchContext = createContext<SearchContextValue>({
  filters: defaultFilters,
  setFilters: () => {},
  resetFilters: () => {},
});

export function useSearch() {
  return useContext(SearchContext);
}

export function SearchProvider({ children }: { children: React.ReactNode }) {
  const [filters, setFilters] = useState<Filters>(defaultFilters);
  return (
    <SearchContext.Provider
      value={{
        filters,
        setFilters,
        resetFilters: () => setFilters({ ...defaultFilters }),
      }}
    >
      {children}
    </SearchContext.Provider>
  );
}

export function applyFilters(listings: Listing[], filters: Filters) {
  const q = filters.query.trim().toLowerCase();
  return listings.filter((l) => {
    if (filters.status !== "all" && l.status !== filters.status) return false;
    if (filters.minPrice != null && l.price < filters.minPrice) return false;
    if (filters.maxPrice != null && l.price > filters.maxPrice) return false;
    if (filters.beds && l.beds < filters.beds) return false;
    if (filters.baths && l.baths < filters.baths) return false;
    if (filters.propertyType !== "any" && l.property_type !== filters.propertyType)
      return false;
    if (filters.maxHoa != null && (l.hoa_monthly ?? 0) > filters.maxHoa) return false;
    if (q) {
      const haystack = `${l.address} ${l.city} ${l.state} ${l.zip}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}
