import { useEffect, useState } from "react";
import { FavoritesContext, type FavoritesContextValue } from "./FavoritesContextInner";

const STORAGE_KEY = "homeseek-favorites";

function readStoredIds(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((v) => typeof v === "string") : [];
  } catch {
    return [];
  }
}

export function FavoritesProvider({ children }: { children: React.ReactNode }) {
  const [ids, setIds] = useState<string[]>(readStoredIds);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    } catch {
      // storage unavailable (private mode); favorites stay in memory for the session
    }
  }, [ids]);

  const value: FavoritesContextValue = {
    favoriteIds: ids,
    isFavorite: (id: string) => ids.includes(id),
    toggleFavorite: (id: string) =>
      setIds((prev) =>
        prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]
      ),
    count: ids.length,
  };

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}
