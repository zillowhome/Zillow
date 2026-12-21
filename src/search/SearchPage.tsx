import { useMemo, useState } from "react";
import { MapPin, SlidersHorizontal, X } from "lucide-react";
import { MapContainer, Marker, TileLayer, Tooltip } from "react-leaflet";
import ListingCard from "../components/ListingCard";
import { useListings } from "../lib/useListings";
import { createPriceMarker } from "../lib/marker";
import { applyFilters, defaultFilters, useSearch } from "../search/SearchContext";
import type { Filters, Listing } from "../types";

const propertyTypes = [
  { value: "any", label: "Any type" },
  { value: "Single-family", label: "House" },
  { value: "Condo", label: "Condo" },
  { value: "Townhouse", label: "Townhouse" },
  { value: "Apartment", label: "Apartment" },
];

const priceSteps = [0, 200_000, 400_000, 600_000, 800_000, 1_000_000, 1_500_000, 2_500_000];

const bedOptions = [0, 1, 2, 3, 4, 5];
const bathOptions = [0, 1, 2, 3];

function FilterPanel({
  filters,
  setFilters,
  onClose,
}: {
  filters: Filters;
  setFilters: (f: Filters) => void;
  onClose: () => void;
}) {
  const update = (patch: Partial<Filters>) => setFilters({ ...filters, ...patch });

  return (
    <div className="flex h-full flex-col gap-6 overflow-y-auto p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-neutral-900">Filters</h2>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setFilters({ ...defaultFilters, query: filters.query })}
            className="text-xs font-semibold text-primary-600 hover:text-primary-700"
          >
            Reset all
          </button>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 text-neutral-500 hover:bg-neutral-100 lg:hidden"
            aria-label="Close filters"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-semibold text-neutral-700">
          Price range
        </label>
        <div className="flex items-center justify-between text-sm text-neutral-600">
          <span>
            {filters.minPrice ? `$${(filters.minPrice / 1000).toFixed(0)}K` : "No min"}
          </span>
          <span>
            {filters.maxPrice ? `$${(filters.maxPrice / 1000).toFixed(0)}K` : "No max"}
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={priceSteps.length - 1}
          step={1}
          value={
            priceSteps.indexOf(filters.minPrice ?? 0) >= 0
              ? priceSteps.indexOf(filters.minPrice ?? 0)
              : 0
          }
          onChange={(e) =>
            update({ minPrice: priceSteps[Number(e.target.value)] || null })
          }
          className="mt-2 w-full"
          aria-label="Minimum price"
        />
        <input
          type="range"
          min={0}
          max={priceSteps.length - 1}
          step={1}
          value={
            priceSteps.indexOf(filters.maxPrice ?? 2_500_000) >= 0
              ? priceSteps.indexOf(filters.maxPrice ?? 2_500_000)
              : priceSteps.length - 1
          }
          onChange={(e) => {
            const v = priceSteps[Number(e.target.value)];
            update({ maxPrice: v === priceSteps[priceSteps.length - 1] ? null : v });
          }}
          className="w-full"
          aria-label="Maximum price"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-semibold text-neutral-700">
          Minimum beds
        </label>
        <div className="flex flex-wrap gap-2">
          {bedOptions.map((n) => (
            <button
              key={n}
              onClick={() => update({ beds: n })}
              className={`min-w-11 rounded-full border px-3 py-1.5 text-sm font-semibold transition ${
                filters.beds === n
                  ? "border-primary-600 bg-primary-600 text-white"
                  : "border-neutral-300 bg-white text-neutral-600 hover:border-primary-400"
              }`}
            >
              {n === 0 ? "Any" : n === 5 ? "5+" : n}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-semibold text-neutral-700">
          Minimum baths
        </label>
        <div className="flex flex-wrap gap-2">
          {bathOptions.map((n) => (
            <button
              key={n}
              onClick={() => update({ baths: n })}
              className={`min-w-11 rounded-full border px-3 py-1.5 text-sm font-semibold transition ${
                filters.baths === n
                  ? "border-primary-600 bg-primary-600 text-white"
                  : "border-neutral-300 bg-white text-neutral-600 hover:border-primary-400"
              }`}
            >
              {n === 0 ? "Any" : n === 3 ? "3+" : n}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-semibold text-neutral-700">
          Home type
        </label>
        <select
          value={filters.propertyType}
          onChange={(e) => update({ propertyType: e.target.value })}
          className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
        >
          {propertyTypes.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-semibold text-neutral-700">
          Max HOA fee (monthly)
        </label>
        <select
          value={filters.maxHoa ?? ""}
          onChange={(e) =>
            update({ maxHoa: e.target.value ? Number(e.target.value) : null })
          }
          className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
        >
          <option value="">Any</option>
          <option value="100">Up to $100</option>
          <option value="300">Up to $300</option>
          <option value="500">Up to $500</option>
        </select>
      </div>
    </div>
  );
}

export default function SearchPage() {
  const { listings, loading, error } = useListings();
  const { filters, setFilters } = useSearch();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  const results = useMemo(() => applyFilters(listings, filters), [listings, filters]);

  const center = useMemo<[number, number]>(() => {
    if (results.length === 0) return [39.5, -98.35];
    const lat = results.reduce((s, l) => s + l.lat, 0) / results.length;
    const lng = results.reduce((s, l) => s + l.lng, 0) / results.length;
    return [lat, lng];
  }, [results]);

  return (
    <div className="flex h-[calc(100vh-4rem)]">
      <div className="flex w-full flex-col overflow-hidden lg:w-[420px] lg:shrink-0 lg:border-r lg:border-neutral-200">
        <div className="flex items-center justify-between gap-2 border-b border-neutral-200 bg-white px-4 py-3">
          <p className="text-sm font-semibold text-neutral-700">
            {loading
              ? "Loading homes…"
              : `${results.length} home${results.length === 1 ? "" : "s"} found`}
          </p>
          <button
            onClick={() => setShowFilters(true)}
            className="flex items-center gap-1.5 rounded-full border border-neutral-300 px-3 py-1.5 text-sm font-semibold text-neutral-700 transition hover:border-primary-400 hover:text-primary-700 lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
          </button>
        </div>

        <div className="flex-1 overflow-y-auto bg-neutral-50 p-4">
          {error && (
            <p className="rounded-lg bg-red-50 p-4 text-sm text-red-700">{error}</p>
          )}
          {loading && (
            <div className="grid gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="aspect-[4/3] animate-pulse rounded-xl bg-neutral-200"
                />
              ))}
            </div>
          )}
          {!loading && !error && results.length === 0 && (
            <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-neutral-300 bg-white p-10 text-center">
              <MapPin className="h-8 w-8 text-neutral-300" />
              <p className="font-semibold text-neutral-700">No homes match</p>
              <p className="text-sm text-neutral-500">
                Try widening your price range or removing filters.
              </p>
            </div>
          )}
          <div className="grid gap-4">
            {results.map((listing: Listing) => (
              <div
                key={listing.id}
                onMouseEnter={() => setActiveId(listing.id)}
                onMouseLeave={() => setActiveId(null)}
              >
                <ListingCard listing={listing} />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="relative hidden flex-1 lg:block">
        <MapContainer
          center={center}
          zoom={results.length > 1 ? 10 : 13}
          scrollWheelZoom
          className="h-full w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {results.map((listing) => (
            <Marker
              key={listing.id}
              position={[listing.lat, listing.lng]}
              icon={createPriceMarker(listing, listing.id === activeId)}
            >
              <Tooltip direction="top" offset={[0, -8]} opacity={1}>
                {listing.address}
              </Tooltip>
            </Marker>
          ))}
        </MapContainer>
      </div>

      {showFilters && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="ml-auto h-full w-full max-w-sm bg-white shadow-2xl">
            <FilterPanel
              filters={filters}
              setFilters={setFilters}
              onClose={() => setShowFilters(false)}
            />
          </div>
        </div>
      )}

      <aside className="hidden w-72 shrink-0 border-l border-neutral-200 bg-white xl:block">
        <FilterPanel
          filters={filters}
          setFilters={setFilters}
          onClose={() => {}}
        />
      </aside>
    </div>
  );
}
