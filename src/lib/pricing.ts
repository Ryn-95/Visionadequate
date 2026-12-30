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

const DAY_MS = 86_400_000;

function parseCalendarDay(value: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const time = Date.parse(`${value}T00:00:00Z`);
  if (!Number.isFinite(time) || new Date(time).toISOString().slice(0, 10) !== value) return null;
  return time;
}

export function quoteDuration(start: string, end: string): { days: number; error: string | null } {
  if (!start && !end) return { days: 1, error: null };
  if (!start || !end) return { days: 1, error: "Renseignez les deux dates ou laissez-les toutes les deux vides." };
  const first = parseCalendarDay(start);
  const last = parseCalendarDay(end);
  if (first === null || last === null) return { days: 1, error: "Vérifiez les dates de location." };
  if (last < first) return { days: 1, error: "La date de fin doit être égale ou postérieure à la date de début." };
  return { days: Math.round((last - first) / DAY_MS) + 1, error: null };
}

