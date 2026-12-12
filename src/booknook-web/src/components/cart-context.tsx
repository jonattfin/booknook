"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

interface CartContextValue {
  items: string[];
  count: number;
  add: (listingId: string) => void;
  remove: (listingId: string) => void;
  clear: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<string[]>([]);

  useEffect(() => {
    const stored = window.localStorage.getItem("booknook.cart");
    if (stored) {
      try {
        setItems(JSON.parse(stored));
      } catch {
        setItems([]);
      }
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem("booknook.cart", JSON.stringify(items));
  }, [items]);

  const add = (listingId: string) => {
    setItems((current) => current.includes(listingId) ? current : [...current, listingId]);
  };
  const remove = (listingId: string) => setItems((current) => current.filter((id) => id !== listingId));
  const clear = () => setItems([]);

  return (
    <CartContext.Provider value={{ items, count: items.length, add, remove, clear }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within CartProvider");
  return context;
}
