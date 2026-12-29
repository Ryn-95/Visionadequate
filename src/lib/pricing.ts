import type { Product } from "@/data/products";

export function quoteTotals(items: (Product & { quantity: number })[], days: number) {
  let totalCents = 0;
  let feeCents = 0;
  for (const item of items) {
    const units = item.quantity * days;
    totalCents += Math.round(item.pricePerDay * 100) * units;
    feeCents += Math.round(item.agencyFee * 100) * units;
  }
  return { total: totalCents / 100, fees: feeCents / 100 };
}

export function formatEuro(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(2).replace(".", ",");
}
