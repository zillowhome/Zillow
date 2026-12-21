import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import type { Listing } from "../types";

let cache: Listing[] | null = null;

export function invalidateListings() {
  cache = null;
}

export function useListings() {
  const [listings, setListings] = useState<Listing[]>(cache ?? []);
  const [loading, setLoading] = useState(!cache);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (cache) return;
    let cancelled = false;

    (async () => {
      const { data, error } = await supabase
        .from("listings")
        .select("*")
        .order("created_at", { ascending: false });

      if (cancelled) return;
      if (error) {
        setError("We couldn't load listings right now. Please try again.");
        setLoading(false);
        return;
      }
      cache = data ?? [];
      setListings(cache);
      setLoading(false);
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  return { listings, loading, error };
}

export function listingSlug(listing: Listing): string {
  return [
    listing.address,
    listing.city,
    listing.state,
    listing.zip,
    listing.id.slice(0, 8),
  ]
    .join(" ")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function useListing(slugOrId: string | undefined) {
  const { listings, loading, error } = useListings();
  const listing = listings.find(
    (l) => l.id === slugOrId || listingSlug(l).endsWith(slugOrId ?? "~~~")
  );
  return { listing, loading, error };
}
