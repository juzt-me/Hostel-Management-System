"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";

interface CartItem {
  id: string;
  propertyId: string;
  property: { name: string; images: string[]; area: { name: string } };
  roomId?: string;
  durationMonths: number;
  checkInDate?: string;
}

interface CartContextType {
  items: CartItem[];
  count: number;
  refresh: () => void;
}

const CartContext = createContext<CartContextType>({ items: [], count: 0, refresh: () => {} });

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  const refresh = () => {
    fetch("/api/cart")
      .then((r) => r.json())
      .then((data) => setItems(data.items ?? []))
      .catch(() => {});
  };

  useEffect(() => { refresh(); }, []);

  return (
    <CartContext.Provider value={{ items, count: items.length, refresh }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
