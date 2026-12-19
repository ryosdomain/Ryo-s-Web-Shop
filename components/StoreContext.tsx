"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { products, type Product } from "@/data/products";

type Store = {
  selected: Product | null;
  open: (p: Product) => void;
  close: () => void;
  cart: Record<string, number>;
  add: (id: string, q: number) => void;
  setQty: (id: string, q: number) => void;
  clear: () => void;
  count: number;
  total: number;
  cartOpen: boolean;
  setCartOpen: (v: boolean) => void;
  martActive: boolean;
  setMartActive: (v: boolean) => void;
};
const Ctx = createContext<Store | null>(null);
export const useStore = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error("StoreProvider is missing");
  return c;
};

export function StoreProvider({ children }: { children: ReactNode }) {
  const [selected, setSelected] = useState<Product | null>(null);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [cartOpen, setCartOpen] = useState(false);
  const [martActive, setMartActive] = useState(false);

  const open = useCallback((p: Product) => setSelected(p), []);
  const close = useCallback(() => setSelected(null), []);
  const add = useCallback((id: string, q: number) => setCart((c) => ({ ...c, [id]: (c[id] ?? 0) + q })), []);
  const setQty = useCallback((id: string, q: number) => setCart((c) => {
    const n = { ...c };
    if (q < 1) delete n[id]; else n[id] = q;
    return n;
  }), []);
  const clear = useCallback(() => setCart({}), []);

  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (selected) setSelected(null);
      else if (cartOpen) setCartOpen(false);
    };
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, [selected, cartOpen]);

  const value = useMemo<Store>(() => {
    const e = Object.entries(cart);
    return {
      selected, open, close, cart, add, setQty, clear, cartOpen, setCartOpen, martActive, setMartActive,
      count: e.reduce((a, [, q]) => a + q, 0),
      total: e.reduce((a, [id, q]) => a + (products.find((p) => p.id === id)?.price ?? 0) * q, 0),
    };
  }, [selected, open, close, cart, add, setQty, clear, cartOpen, martActive]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
