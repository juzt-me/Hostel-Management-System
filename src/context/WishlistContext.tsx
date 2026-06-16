"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";

interface WishlistContextType {
  propertyIds: Set<string>;
  count: number;
  refresh: () => void;
}

const WishlistContext = createContext<WishlistContextType>({
  propertyIds: new Set(),
  count: 0,
  refresh: () => {},
});

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [propertyIds, setPropertyIds] = useState<Set<string>>(new Set());

  const refresh = () => {
    fetch("/api/wishlist")
      .then((r) => r.json())
      .then((data) => setPropertyIds(new Set((data.items ?? []).map((i: { propertyId: string }) => i.propertyId))))
      .catch(() => {});
  };

  useEffect(() => { refresh(); }, []);

  return (
    <WishlistContext.Provider value={{ propertyIds, count: propertyIds.size, refresh }}>
      {children}
    </WishlistContext.Provider>
  );
}

export const useWishlist = () => useContext(WishlistContext);
