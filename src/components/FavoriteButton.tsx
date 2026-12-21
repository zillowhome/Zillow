import { Heart } from "lucide-react";
import { useFavorites } from "../favorites/FavoritesContextInner";

export default function FavoriteButton({
  id,
  size = "md",
}: {
  id: string;
  size?: "sm" | "md";
}) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const active = isFavorite(id);

  const dims = size === "sm" ? "h-8 w-8" : "h-10 w-10";
  const icon = size === "sm" ? "h-4 w-4" : "h-5 w-5";

  return (
    <button
      type="button"
      aria-label={active ? "Remove from saved homes" : "Save home"}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleFavorite(id);
      }}
      className={`${dims} flex items-center justify-center rounded-full bg-white/95 shadow-md transition hover:scale-105 hover:shadow-lg ${
        active ? "text-red-500" : "text-neutral-500"
      }`}
    >
      <Heart className={`${icon} ${active ? "fill-red-500" : ""}`} />
    </button>
  );
}
