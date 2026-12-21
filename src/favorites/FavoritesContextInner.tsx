import { createContext, useContext } from "react";

export interface FavoritesContextValue {
  favoriteIds: string[];
  isFavorite: (id: string) => boolean;
  toggleFavorite: (id: string) => void;
  count: number;
}

export const FavoritesContext = createContext<FavoritesContextValue>({
  favoriteIds: [],
  isFavorite: () => false,
  toggleFavorite: () => {},
  count: 0,
});

export function useFavorites() {
  return useContext(FavoritesContext);
}
