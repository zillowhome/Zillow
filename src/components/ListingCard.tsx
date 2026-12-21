import { Link } from "react-router-dom";
import { Bath, BedDouble, MapPin, Ruler } from "lucide-react";
import FavoriteButton from "./FavoriteButton";
import { formatFullPrice, formatSqft, pricePerSqft } from "../lib/format";
import { listingSlug } from "../lib/useListings";
import type { Listing } from "../types";

const statusBadge: Record<Listing["status"], { label: string; className: string }> = {
  for_sale: { label: "For sale", className: "bg-primary-600 text-white" },
  for_rent: { label: "For rent", className: "bg-accent-500 text-white" },
  sold: { label: "Sold", className: "bg-neutral-700 text-white" },
};

export default function ListingCard({ listing }: { listing: Listing }) {
  const badge = statusBadge[listing.status];

  return (
    <Link
      to={`/property/${listingSlug(listing)}`}
      className="group flex flex-col overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-neutral-200 transition duration-200 hover:-translate-y-0.5 hover:shadow-xl"
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={listing.photo_url}
          alt={listing.address}
          loading="lazy"
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
        <span
          className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-xs font-bold ${badge.className}`}
        >
          {badge.label}
        </span>
        <div className="absolute right-3 top-3">
          <FavoriteButton id={listing.id} size="sm" />
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-1 p-4">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-xl font-extrabold text-neutral-900">
            {formatFullPrice(listing.price)}
            {listing.status === "for_rent" && (
              <span className="text-sm font-medium text-neutral-500">/mo</span>
            )}
          </span>
          <span className="text-xs text-neutral-400">
            {pricePerSqft(listing.price, listing.sqft)}
          </span>
        </div>

        <p className="flex items-center gap-1 text-sm text-neutral-600">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-neutral-400" />
          <span className="truncate">
            {listing.address}, {listing.city}, {listing.state} {listing.zip}
          </span>
        </p>

        <div className="mt-2 flex items-center gap-4 border-t border-neutral-100 pt-2 text-sm text-neutral-700">
          <span className="flex items-center gap-1.5">
            <BedDouble className="h-4 w-4 text-neutral-400" />
            {listing.beds === 0 ? "Studio" : `${listing.beds} bd`}
          </span>
          <span className="flex items-center gap-1.5">
            <Bath className="h-4 w-4 text-neutral-400" />
            {listing.baths} ba
          </span>
          <span className="flex items-center gap-1.5">
            <Ruler className="h-4 w-4 text-neutral-400" />
            {formatSqft(listing.sqft)}
          </span>
        </div>

        <p className="mt-1 text-xs font-medium uppercase tracking-wide text-neutral-400">
          {listing.property_type}
        </p>
      </div>
    </Link>
  );
}
