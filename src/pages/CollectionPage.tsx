import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { SlidersHorizontal } from "lucide-react";
import ListingCard from "../components/ListingCard";
import Footer from "../components/Footer";
import { useListings } from "../lib/useListings";
import type { Filters } from "../types";

interface CollectionPageProps {
  status: Filters["status"];
  title: string;
  subtitle: string;
  emptyCta: { to: string; label: string };
  onlyNew?: boolean;
}

export default function CollectionPage({ status, title, subtitle, emptyCta, onlyNew }: CollectionPageProps) {
  const { listings, loading, error } = useListings();
  const [sort, setSort] = useState("recommended");

  const results = useMemo(() => {
    let list = listings.filter((l) => (status === "all" ? true : l.status === status));
    if (onlyNew) list = list.filter((l) => l.year_built >= 2017);
    switch (sort) {
      case "newest":
        return [...list].sort((a, b) => b.created_at.localeCompare(a.created_at));
      case "price_asc":
        return [...list].sort((a, b) => a.price - b.price);
      case "price_desc":
        return [...list].sort((a, b) => b.price - a.price);
      case "size":
        return [...list].sort((a, b) => b.sqft - a.sqft);
      default:
        return list;
    }
  }, [listings, status, sort, onlyNew]);

  return (
    <div className="min-h-[calc(100vh-4rem)]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <h1 className="text-3xl font-extrabold text-neutral-900">{title}</h1>
        <p className="mt-1 text-neutral-500">{subtitle}</p>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-semibold text-neutral-700">
            {loading ? "Loading homes…" : `${results.length} home${results.length === 1 ? "" : "s"}`}
          </p>
          <label className="flex items-center gap-2 text-sm">
            <SlidersHorizontal className="h-4 w-4 text-neutral-400" />
            <span className="text-neutral-600">Sort by</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-sm font-semibold outline-none focus:border-primary-500"
            >
              <option value="recommended">Recommended</option>
              <option value="newest">Newest</option>
              <option value="price_asc">Price (low to high)</option>
              <option value="price_desc">Price (high to low)</option>
              <option value="size">Largest</option>
            </select>
          </label>
        </div>

        {error && <p className="mt-6 rounded-lg bg-red-50 p-4 text-sm text-red-700">{error}</p>}
        {loading && (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="aspect-[4/3] animate-pulse rounded-xl bg-neutral-200" />
            ))}
          </div>
        )}
        {!loading && !error && results.length === 0 && (
          <div className="mt-10 rounded-2xl border border-dashed border-neutral-300 bg-white p-16 text-center">
            <p className="text-lg font-semibold text-neutral-700">No homes here yet</p>
            <p className="mt-1 text-sm text-neutral-500">Check back soon or browse everything.</p>
            <Link
              to={emptyCta.to}
              className="mt-4 inline-block rounded-full bg-primary-600 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-primary-700"
            >
              {emptyCta.label}
            </Link>
          </div>
        )}
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((listing) => (
            <ListingCard key={listing.id} listing={listing} />
          ))}
        </div>
      </div>
      <Footer />
    </div>
  );
}
