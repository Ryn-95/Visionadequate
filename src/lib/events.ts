import { products, type Product } from "@/data/products";

type Event =
  | { name: "view_item" | "select_item" | "add_to_quote"; product: Product }
  | { name: "begin_quote" | "quote_pdf_generated"; activity: "location" }
  | { name: "compare_models"; usage: "interview" | "nuit" | "mouvement" }
  | { name: "check_compatibility" }
  | { name: "quote_contact_click"; channel: "email" | "whatsapp"; activity: "location" | "prestation" };

// Pas d'envoi ni de stockage par défaut. Les tests écoutent uniquement sur la boucle locale.
export function payload(event: Event) {
  const name = event.name;
  const activity = "activity" in event ? event.activity : "location";
  if ("product" in event) {
    const item = products.find(p => p.id === event.product.id);
    if (!item) return null;
    return { name, activity, id:item.id, family:item.category };
  }
  if ("channel" in event) return { name, activity, channel:event.channel };
  if ("usage" in event) return { name, activity, usage:event.usage };
  return { name, activity };
}

const seen = new Set<string>();
export function recordEvent(event: Event) {
  if (typeof window === "undefined" || !["localhost", "127.0.0.1"].includes(location.hostname)) return;
  const detail = payload(event);
  if (!detail) return;
  try {
    if (sessionStorage.getItem("va:test") !== "1") return;
    if (event.name === "view_item" || event.name === "begin_quote") {
      const key = "va:event:" + JSON.stringify(detail);
      if (seen.has(key) || sessionStorage.getItem(key)) return;
      seen.add(key);
      sessionStorage.setItem(key,"1");
    }
    window.dispatchEvent(new CustomEvent("va:measure", {detail}));
  } catch { /* Aucun impact sur le devis si le stockage est refusé. */ }
}
