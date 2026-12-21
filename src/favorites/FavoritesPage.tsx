import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import ListingCard from "../components/ListingCard";
import Footer from "../components/Footer";
import { useFavorites } from "../favorites/FavoritesContextInner";
import { useListings } from "../lib/useListings";

export default function FavoritesPage() {
  const { favoriteIds } = useFavorites();
  const { listings, loading, error } = useListings();

  const saved = listings.filter((l) => favoriteIds.includes(l.id));

  return (
    <div className="min-h-[calc(100vh-4rem)]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <h1 className="flex items-center gap-2 text-3xl font-extrabold text-neutral-900">
          <Heart className="h-7 w-7 fill-red-500 text-red-500" />
          Saved homes
        </h1>
        <p className="mt-1 text-neutral-500">
          {loading
            ? "Loading…"
            : saved.length === 0
              ? "Nothing saved yet"
              : `${saved.length} home${saved.length === 1 ? "" : "s"} saved`}
        </p>

        {error && (
          <p className="mt-6 rounded-lg bg-red-50 p-4 text-sm text-red-700">{error}</p>
        )}

        {!loading && !error && saved.length === 0 && (
          <div className="mt-10 flex flex-col items-center gap-3 rounded-2xl border border-dashed border-neutral-300 bg-white p-16 text-center">
            <Heart className="h-10 w-10 text-neutral-300" />
            <p className="text-lg font-semibold text-neutral-700">
              You haven't saved any homes yet
            </p>
            <p className="max-w-sm text-sm text-neutral-500">
              Tap the heart on any listing to keep track of the places you love.
            </p>
            <Link
              to="/search"
              className="mt-2 rounded-full bg-primary-600 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-primary-700"
            >
              Start browsing
            </Link>
          </div>
        )}

        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {saved.map((listing) => (
            <ListingCard key={listing.id} listing={listing} />
          ))}
        </div>
      </div>
      <Footer />
    </div>
  );
}
