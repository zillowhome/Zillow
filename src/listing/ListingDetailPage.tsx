import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Bath,
  BedDouble,
  Building2,
  Calendar,
  CheckCircle2,
  MapPin,
  Phone,
  Ruler,
} from "lucide-react";
import FavoriteButton from "../components/FavoriteButton";
import ChatWithAdmin from "../components/ChatWithAdmin";
import Footer from "../components/Footer";
import { useListing } from "../lib/useListings";
import { calcMortgage, usd } from "../lib/mortgage";
import { formatFullPrice, formatSqft, pricePerSqft } from "../lib/format";

export default function ListingDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { listing, loading, error } = useListing(slug);
  const [activePhoto, setActivePhoto] = useState(0);
  const [showPhone, setShowPhone] = useState(false);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="aspect-video animate-pulse rounded-2xl bg-neutral-200" />
      </div>
    );
  }

  if (error || !listing) {
    return (
      <div className="mx-auto flex max-w-2xl flex-col items-center gap-4 px-4 py-24 text-center">
        <Building2 className="h-10 w-10 text-neutral-300" />
        <h1 className="text-2xl font-bold text-neutral-900">
          This listing isn't available
        </h1>
        <p className="text-neutral-500">
          {error ?? "It may have been removed from the market."}
        </p>
        <Link
          to="/search"
          className="rounded-full bg-primary-600 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-primary-700"
        >
          Browse homes
        </Link>
      </div>
    );
  }

  const photos = listing.photo_urls?.length
    ? listing.photo_urls
    : [listing.photo_url];

  const facts = [
    { icon: BedDouble, label: "Bedrooms", value: listing.beds === 0 ? "Studio" : listing.beds },
    { icon: Bath, label: "Bathrooms", value: listing.baths },
    { icon: Ruler, label: "Living area", value: formatSqft(listing.sqft) },
    {
      icon: Calendar,
      label: "Year built",
      value: listing.year_built,
    },
  ];

  const features = [
    listing.hoa_monthly != null ? `HOA fee: ${listing.hoa_monthly}/mo` : "No HOA",
    listing.lot_acres != null ? `${listing.lot_acres} acre lot` : null,
    listing.property_type,
    listing.status === "for_rent" ? "Lease available" : "Move-in ready",
  ].filter(Boolean) as string[];

  const monthlyBreakdown = calcMortgage({
    price: listing.status === "for_rent" ? listing.price : listing.price,
    downPaymentPct: 20,
    interestRate: 6.5,
    years: 30,
    taxRatePct: 1.1,
    insuranceYearly: 1800,
    hoaMonthly: listing.hoa_monthly ?? 0,
  });
  const monthlyEstimate =
    listing.status === "for_rent"
      ? listing.price
      : monthlyBreakdown.monthlyTotal;

  return (
    <div>
      <div className="mx-auto max-w-7xl px-4 pt-4 sm:px-6">
        <Link
          to="/search"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-neutral-500 transition hover:text-neutral-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to search
        </Link>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6">
        <div className="relative overflow-hidden rounded-2xl">
          <img
            src={photos[activePhoto]}
            alt={listing.address}
            className="aspect-video w-full object-cover"
          />
          <div className="absolute right-4 top-4">
            <FavoriteButton id={listing.id} />
          </div>
          <span className="absolute left-4 top-4 rounded-full bg-primary-600 px-3 py-1 text-xs font-bold uppercase tracking-wide text-white">
            {listing.status === "for_rent" ? "For rent" : listing.status === "sold" ? "Sold" : "For sale"}
          </span>
        </div>

        {photos.length > 1 && (
          <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
            {photos.map((url, i) => (
              <button
                key={url}
                onClick={() => setActivePhoto(i)}
                className={`h-16 w-24 shrink-0 overflow-hidden rounded-lg ring-2 transition ${
                  i === activePhoto
                    ? "ring-primary-600"
                    : "opacity-70 ring-transparent hover:opacity-100"
                }`}
              >
                <img src={url} alt={`Photo ${i + 1}`} className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 pb-12 sm:px-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <h1 className="text-3xl font-extrabold text-neutral-900">
            {formatFullPrice(listing.price)}
            {listing.status === "for_rent" && (
              <span className="text-base font-medium text-neutral-500">/mo</span>
            )}
          </h1>
          <p className="mt-1 flex items-center gap-1.5 text-neutral-600">
            <MapPin className="h-4 w-4 text-neutral-400" />
            {listing.address}, {listing.city}, {listing.state} {listing.zip}
          </p>
          <p className="mt-1 text-sm text-neutral-400">
            {pricePerSqft(listing.price, listing.sqft)} · {listing.property_type}
          </p>

          {listing.status !== "for_rent" && (
            <div className="mt-4 rounded-xl bg-primary-50 p-4">
              <p className="text-sm font-semibold text-primary-800">
                Estimated monthly payment: {usd(monthlyEstimate)}/mo
              </p>
              <p className="mt-0.5 text-xs text-primary-700">
                Based on {usd(monthlyBreakdown.downPayment)} down ({usd(monthlyBreakdown.monthlyPrincipalInterest)}
                P&I, {usd(monthlyBreakdown.monthlyTax)} taxes, {usd(monthlyBreakdown.monthlyInsurance)} insurance).
                Estimate only — see the{" "}
                <Link to="/mortgage" className="font-bold underline">
                  mortgage calculator
                </Link>.
              </p>
            </div>
          )}

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {facts.map(({ icon: Icon, label, value }) => (
              <div
                key={label}
                className="rounded-xl border border-neutral-200 bg-white p-4 text-center"
              >
                <Icon className="mx-auto h-5 w-5 text-primary-600" />
                <p className="mt-1.5 font-bold text-neutral-900">{value}</p>
                <p className="text-xs text-neutral-500">{label}</p>
              </div>
            ))}
          </div>

          <h2 className="mt-10 text-xl font-bold text-neutral-900">About this home</h2>
          <p className="mt-3 leading-relaxed text-neutral-600">{listing.description}</p>

          <h2 className="mt-8 text-xl font-bold text-neutral-900">Features</h2>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {features.map((f) => (
              <li key={f} className="flex items-center gap-2 text-neutral-600">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-primary-600" />
                {f}
              </li>
            ))}
          </ul>
        </div>

        <aside className="h-fit rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm lg:sticky lg:top-20">
          <p className="text-sm text-neutral-500">Listed by</p>
          <p className="mt-1 text-lg font-bold text-neutral-900">{listing.agent_name}</p>
          <div className="mt-6 flex flex-col gap-3">
            <a
              href={`tel:${listing.agent_phone}`}
              className="flex items-center justify-center gap-2 rounded-full bg-primary-600 py-3 text-sm font-bold text-white transition hover:bg-primary-700"
            >
              <Phone className="h-4 w-4" />
              {showPhone ? listing.agent_phone : "Show phone number"}
            </a>
            {!showPhone && (
              <button
                onClick={() => setShowPhone(true)}
                className="rounded-full border border-neutral-300 py-3 text-sm font-bold text-neutral-700 transition hover:border-primary-400 hover:text-primary-700"
              >
                Request a tour
              </button>
            )}
          </div>
          <div className="mt-3">
            <ChatWithAdmin listing={listing} />
          </div>
          <p className="mt-4 text-xs text-neutral-400">
            Demo listing. Contact info is fictional and for display only.
          </p>
        </aside>
      </div>

      <Footer />
    </div>
  );
}
