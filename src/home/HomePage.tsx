import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Building2, ChevronRight, HomeIcon, KeyRound, MapPin, Search } from "lucide-react";
import ListingCard from "../components/ListingCard";
import MortgageCalculator from "../components/MortgageCalculator";
import Footer from "../components/Footer";
import { useListings } from "../lib/useListings";
import { agents } from "../lib/agents";
import { useSearch } from "../search/SearchContext";
import type { ListingStatus } from "../types";

const cityLinks = [
  { name: "New York", state: "NY" },
  { name: "Los Angeles", state: "CA" },
  { name: "Miami", state: "FL" },
  { name: "Houston", state: "TX" },
  { name: "Chicago", state: "IL" },
  { name: "Atlanta", state: "GA" },
  { name: "Phoenix", state: "AZ" },
  { name: "San Diego", state: "CA" },
];

function HeroSearch() {
  const { filters, setFilters } = useSearch();
  const { listings } = useListings();
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<ListingStatus | "all">("for_sale");
  const navigate = useNavigate();

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const seen = new Set<string>();
    return listings
      .filter((l) => {
        const hay = `${l.city}, ${l.state} ${l.zip} ${l.address}`.toLowerCase();
        if (!hay.includes(q)) return false;
        const label = `${l.city}, ${l.state} ${l.zip}`;
        if (seen.has(label)) return false;
        seen.add(label);
        return true;
      })
      .slice(0, 5)
      .map((l) => ({ label: `${l.city}, ${l.state} ${l.zip}`, sub: l.address }));
  }, [query, listings]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setFilters({ ...filters, query, status: tab });
    navigate("/search");
  };

  const tabs: { value: ListingStatus | "all"; label: string; icon: typeof HomeIcon }[] = [
    { value: "for_sale", label: "Buy", icon: HomeIcon },
    { value: "for_rent", label: "Rent", icon: KeyRound },
    { value: "all", label: "All", icon: Building2 },
  ];

  return (
    <div className="w-full max-w-xl rounded-2xl bg-white/95 p-3 shadow-2xl backdrop-blur">
      <div className="flex justify-center gap-1 pb-3">
        {tabs.map(({ value, label, icon: Icon }) => (
          <button
            key={value}
            onClick={() => setTab(value)}
            className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-semibold transition ${
              tab === value ? "bg-primary-600 text-white" : "text-neutral-600 hover:bg-neutral-100"
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>
      <form onSubmit={submit} className="relative flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Enter city, neighborhood, or address"
            className="w-full rounded-full border border-neutral-300 py-2.5 pl-9 pr-4 text-sm outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
          />
          {suggestions.length > 0 && (
            <ul className="absolute left-0 right-0 top-full z-10 mt-1 overflow-hidden rounded-xl border border-neutral-200 bg-white py-1 text-left shadow-lg">
              {suggestions.map((s) => (
                <li key={s.label}>
                  <button
                    type="submit"
                    onClick={() => setFilters({ ...filters, query: s.label, status: tab })}
                    className="flex w-full flex-col px-4 py-2 text-left transition hover:bg-primary-50"
                  >
                    <span className="text-sm font-semibold text-neutral-800">{s.label}</span>
                    <span className="text-xs text-neutral-500">{s.sub}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <button
          type="submit"
          className="rounded-full bg-primary-600 px-8 py-2.5 text-sm font-bold text-white transition hover:bg-primary-700"
        >
          Search
        </button>
      </form>
    </div>
  );
}

export default function HomePage() {
  const { listings, loading, error } = useListings();

  const featured = listings.filter((l) => l.status === "for_sale").slice(0, 6);
  const recent = listings.slice(0, 3);
  const newConstruction = listings.filter((l) => l.year_built >= 2017).slice(0, 3);
  const topAgents = agents.slice(0, 3);

  return (
    <div>
      <section className="relative overflow-hidden">
        <img
          src="https://images.pexels.com/photos/186077/pexels-photo-186077.jpeg?auto=compress&cs=tinysrgb&w=1600"
          alt="Beautiful home at sunset"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-neutral-900/60" />
        <div className="relative mx-auto flex max-w-3xl flex-col items-center px-4 py-24 text-center sm:py-32">
          <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
            Find a place you'll love to call home
          </h1>
          <p className="mt-4 max-w-xl text-lg text-neutral-100">
            Browse homes for sale and rent, compare prices, and save your favorites — all in one place.
          </p>
          <div className="mt-8 flex w-full justify-center">
            <HeroSearch />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold text-neutral-900">Featured homes for sale</h2>
            <p className="mt-1 text-sm text-neutral-500">Hand-picked homes from across the country</p>
          </div>
          <Link to="/buy" className="hidden shrink-0 text-sm font-semibold text-primary-600 hover:text-primary-700 sm:block">
            Browse all homes →
          </Link>
        </div>
        {error && <p className="mt-6 rounded-lg bg-red-50 p-4 text-sm text-red-700">{error}</p>}
        {loading && (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="aspect-[4/3] animate-pulse rounded-xl bg-neutral-200" />
            ))}
          </div>
        )}
        {!loading && !error && (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        )}
      </section>

      <section className="bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex items-end justify-between">
            <h2 className="text-2xl font-bold text-neutral-900">Recently added</h2>
            <Link to="/search" className="hidden text-sm font-semibold text-primary-600 hover:text-primary-700 sm:block">
              See more →
            </Link>
          </div>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {recent.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <h2 className="text-2xl font-bold text-neutral-900">Explore popular cities</h2>
        <CityGrid />
      </section>

      <section className="bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-bold text-neutral-900">New construction</h2>
              <p className="mt-1 text-sm text-neutral-500">Brand-new homes from trusted builders</p>
            </div>
            <Link to="/new-construction" className="hidden text-sm font-semibold text-primary-600 hover:text-primary-700 sm:block">
              View all →
            </Link>
          </div>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {newConstruction.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="flex items-end justify-between">
          <h2 className="text-2xl font-bold text-neutral-900">Top-rated agents</h2>
          <Link to="/agents" className="hidden text-sm font-semibold text-primary-600 hover:text-primary-700 sm:block">
            Find an agent →
          </Link>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {topAgents.map((agent) => (
            <Link
              key={agent.slug}
              to={`/agents/${agent.slug}`}
              className="flex items-center gap-4 rounded-xl border border-neutral-200 bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-lg"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary-100 text-lg font-extrabold text-primary-700">
                {agent.name.split(" ").map((n) => n[0]).join("")}
              </span>
              <span>
                <span className="block font-bold text-neutral-900">{agent.name}</span>
                <span className="block text-sm text-neutral-500">
                  {agent.city}, {agent.state} · ★ {agent.rating} ({agent.reviews})
                </span>
              </span>
              <ChevronRight className="ml-auto h-5 w-5 text-neutral-300" />
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-white py-12" id="mortgage-calculator">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 className="text-2xl font-bold text-neutral-900">Mortgage calculator</h2>
          <p className="mt-1 text-sm text-neutral-500">
            Estimate your monthly payment in seconds.{" "}
            <Link to="/mortgage" className="font-semibold text-primary-600 hover:text-primary-700">
              Full mortgage tools →
            </Link>
          </p>
          <div className="mt-8">
            <MortgageCalculator />
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

function CityGrid() {
  const { filters, setFilters } = useSearch();
  const navigate = useNavigate();
  return (
    <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
      {cityLinks.map((city) => (
        <button
          key={city.name}
          onClick={() => {
            setFilters({ ...filters, query: `${city.name}, ${city.state}`, status: "all" });
            navigate("/search");
          }}
          className="rounded-xl border border-neutral-200 bg-white px-4 py-5 text-center font-semibold text-neutral-700 transition hover:border-primary-300 hover:bg-primary-50 hover:text-primary-700"
        >
          <MapPin className="mx-auto mb-1 h-4 w-4 text-primary-500" />
          {city.name}, {city.state}
        </button>
      ))}
    </div>
  );
}
