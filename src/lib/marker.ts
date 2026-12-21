import L from "leaflet";
import { formatPrice } from "./format";
import type { Listing } from "../types";

export function createPriceMarker(
  listing: Listing,
  active: boolean
): L.DivIcon {
  return L.divIcon({
    className: "",
    html: `<div class="map-price-marker ${active ? "map-price-marker-active" : ""}">${formatPrice(listing.price)}</div>`,
    iconSize: undefined,
  });
}
