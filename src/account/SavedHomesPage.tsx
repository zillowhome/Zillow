import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import ListingCard from "../components/ListingCard";
import { useFavorites } from "../favorites/FavoritesContextInner";
import { useListings } from "../lib/useListings";

export default function SavedHomesPage() {
  const { favoriteIds } = useFavorites();
  const { listings, loading, error } = useListings();
  const saved = listings.filter((l) => favoriteIds.includes(l.id));

  return (
    <div>
      <h2 className="flex items-center gap-2 text-xl font-bold text-neutral-900">
        <Heart className="h-5 w-5 fill-red-500 text-red-500" />
        Saved homes
      </h2>
      {error && <p className="mt-4 rounded-lg bg-red-50 p-4 text-sm text-red-700">{error}</p>}
      {loading && <div className="mt-4 h-40 animate-pulse rounded-xl bg-neutral-200" />}
      {!loading && !error && saved.length === 0 && (
        <div className="mt-4 rounded-2xl border border-dashed border-neutral-300 bg-white p-12 text-center">
          <p className="font-semibold text-neutral-700">No saved homes yet</p>
          <p className="mt-1 text-sm text-neutral-500">
            Tap the heart on any listing to save it here.
          </p>
          <Link
            to="/search"
            className="mt-4 inline-block rounded-full bg-primary-600 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-primary-700"
          >
            Browse homes
          </Link>
        </div>
      )}
      <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {saved.map((listing) => (
          <ListingCard key={listing.id} listing={listing} />
        ))}
      </div>
    </div>
  );
}
