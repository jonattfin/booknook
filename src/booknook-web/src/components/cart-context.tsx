"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { graphqlRepository } from "@/providers/graphql-repository";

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
    graphqlRepository.getCart()
      .then((cart) => setItems(cart.items.map((listing) => listing.id)))
      .catch(() => setItems([]));
  }, []);

  const add = (listingId: string) => {
    graphqlRepository.addToCart(listingId)
      .then(() => setItems((current) => current.includes(listingId) ? current : [...current, listingId]))
      .catch(() => undefined);
  };
  const remove = (listingId: string) => {
    graphqlRepository.removeFromCart(listingId)
      .then(() => setItems((current) => current.filter((id) => id !== listingId)))
      .catch(() => undefined);
  };
  const clear = () => {
    graphqlRepository.clearCart()
      .then(() => setItems([]))
      .catch(() => undefined);
  };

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
