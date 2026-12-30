"use client";

import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import type { Product } from "@/data/products";

export function QuoteSelection({ selection }: { selection: Product[] }) {
  const { items, addItem } = useCart();
  const router = useRouter();
  const missing = selection.filter(product => !items.some(item => item.id === product.id));
  return (
    <button type="button" className="bg-white text-[#111] hover:bg-neutral-200 rounded-full px-6 py-4 font-bold text-xs uppercase tracking-wider"
      onClick={() => {
        missing.forEach(addItem);
        router.push("/devis");
      }}>
      {missing.length ? "Ajouter la sélection au devis" : "Voir mon devis"} →
    </button>
  );
}
