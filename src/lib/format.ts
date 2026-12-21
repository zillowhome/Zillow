export function formatPrice(price: number): string {
  if (price >= 1_000_000) {
    const millions = price / 1_000_000;
    return `$${millions % 1 === 0 ? millions.toFixed(0) : millions.toFixed(2)}M`;
  }
  if (price >= 1_000) {
    return `$${Math.round(price / 1_000)}K`;
  }
  return `$${price}`;
}

export function formatFullPrice(price: number): string {
  return `$${price.toLocaleString("en-US")}`;
}

export function formatRange(min: number | null, max: number | null): string {
  if (min != null && max != null) return `${formatPrice(min)} - ${formatPrice(max)}`;
  if (min != null) return `${formatPrice(min)}+`;
  if (max != null) return `Under ${formatPrice(max)}`;
  return "Any price";
}

export function formatSqft(sqft: number): string {
  return `${sqft.toLocaleString("en-US")} sqft`;
}

export function formatBedsBaths(beds: number, baths: number): string {
  const b = beds === 0 ? "Studio" : `${beds} bd`;
  return `${b} · ${baths} ba`;
}

export function pricePerSqft(price: number, sqft: number): string {
  return `$${Math.round(price / sqft)}/sqft`;
}
