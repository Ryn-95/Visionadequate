"use client";

import { recordEvent } from "@/lib/events";

import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import { products, type Product } from "@/data/products";

export type CartItem = Product & { quantity: number };
type Dates = { start: string; end: string };
type Cart = {
  items: CartItem[];
  loaded: boolean;
  temporary: boolean;
  dates: Dates;
  setDates: (v: Dates) => void;
  addItem: (p: Product) => void;
  addSelection: (list: Product[]) => void;
  changeQuantity: (id: string, delta: number) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
};

const key = "vision_adequate_cart";
const dateKey = "vision_adequate_dates";
const CartContext = createContext<Cart | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [dates, setDates] = useState<Dates>({ start: "", end: "" });
  const [loaded, setLoaded] = useState(false);
  const [temporary, setTemporary] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        const saved = JSON.parse(localStorage.getItem(key) || "[]");
        if (Array.isArray(saved)) {
          setItems(products.flatMap(product => {
            const quantity = saved.find(v => v?.id === product.id)?.quantity;
            return Number.isSafeInteger(quantity) && quantity > 0 ? [{...product, quantity}] : [];
          }));
        }
        const d = JSON.parse(sessionStorage.getItem(dateKey) || "null");
        if (typeof d?.start === "string" && typeof d?.end === "string") setDates(d);
      } catch { setTemporary(true); }
      setLoaded(true);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!loaded || temporary) return;
    try {
      localStorage.setItem(key, JSON.stringify(items.map(({id, quantity}) => ({id, quantity}))));
      sessionStorage.setItem(dateKey, JSON.stringify(dates));
    } catch {
      const frame = requestAnimationFrame(() => setTemporary(true));
      return () => cancelAnimationFrame(frame);
    }
  }, [items, dates, loaded, temporary]);

  function addSelection(list: Product[]) {
    for (const product of products) {
      if (list.some(p => p.id === product.id) && !items.some(i => i.id === product.id))
        recordEvent({name:"add_to_quote", product});
    }
    setItems(current => {
      const missing = products.filter(p => list.some(v => v.id === p.id) && !current.some(i => i.id === p.id));
      return [...current, ...missing.map(p => ({ ...p, quantity: 1 }))];
    });
  }
  function changeQuantity(id: string, delta: number) {
    setItems(current => current.map(item => item.id === id && item.quantity + delta > 0 &&
      Number.isSafeInteger(item.quantity + delta) ? {...item, quantity: item.quantity + delta} : item));
  }
  return <CartContext.Provider value={{
    items, loaded, temporary, dates, setDates, addSelection, addItem: p => addSelection([p]),
    changeQuantity, removeItem: id => setItems(current => current.filter(i => i.id !== id)),
    clearCart: () => { setItems([]); setDates({start: "", end: ""}); }
  }}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw Error("CartProvider absent");
  return context;
}
