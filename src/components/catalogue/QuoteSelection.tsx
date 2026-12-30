"use client";

import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import type { Product } from "@/data/products";
import { conflicts, label, statusLabel } from "@/lib/rental";

export function QuoteSelection({ selection, disabled = false, dark = false }: {
  selection: Product[]; disabled?: boolean; dark?: boolean;
}) {
  const { items, addSelection, loaded, temporary } = useCart();
  const router = useRouter();
  const missing = selection.filter(p => !items.some(i => i.id === p.id));
  const warnings = conflicts([...items, ...missing]);
  const pending = selection.filter(p => !p.available || p.check);
  return <div className="space-y-3 text-sm">
    {temporary && <p>Stockage refusé. Gardez cette page ouverte jusqu’au devis.</p>}
    {!!items.length && <p>{selection.length - missing.length} référence(s) déjà au devis. Les autres lignes et quantités seront conservées.</p>}
    {pending.map(p => <p key={p.id}>{label(p)} · {statusLabel(p)}. Demandez confirmation pour une autre date ou une alternative.</p>)}
    {warnings.map(text => <p role="alert" key={text}>{text} Prévoyez un autre boîtier ou modifiez le devis.</p>)}
    <button type="button" disabled={!loaded || !selection.length || disabled}
      className={`w-full rounded-full px-5 py-4 font-bold text-sm disabled:opacity-50 ${dark ? "bg-[#111] text-white" : "bg-white text-[#111]"}`}
      onClick={() => {
        if (missing.length) addSelection(missing);
        router.push("/devis");
      }}>
      {!missing.length && selection.length ? "Voir mon devis" : warnings.length ? "Ajouter pour des boîtiers distincts" : "Ajouter la sélection au devis"} →
    </button>
  </div>;
}
