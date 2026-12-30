import { products, type Product, type Mount } from "@/data/products";
import { quoteTotals } from "./pricing";

export const label = (p: Product) => p.brand === "Générique" ? p.model : `${p.brand} ${p.model}`;
export const availableForExample = (p: Product) => p.available && !p.status && !p.check;
export const statusLabel = (p: Product) => p.status ?? (!p.available ? "Indisponible" : p.check ? "Version à vérifier" : "Dates à confirmer");
export const productPath = (p: Product) => "/catalogue/" + p.id;
export const mounts: Mount[] = ["Sony E", "Canon RF", "L"];
export const logistics = {
  pickup: "Retrait à Garges-lès-Gonesse (95) sur rendez-vous. Livraison à Paris et en Île-de-France sur devis.",
  schedule: "Du lundi au vendredi sur rendez-vous, retrait de 10 h à 14 h et retour de 15 h à 18 h. Confirmez le créneau avec l’agence.",
  terms: "Dates de début et de fin incluses. Du vendredi au lundi, le calcul compte quatre jours. Conditions de week-end et TVA à confirmer.",
  request: "Merci de confirmer les dates, le contenu de la valise, le dépôt de garantie, l’assurance et la TVA. Livraison sur devis.",
};
export function resolve(ids: readonly string[], pool = products) {
  return ids.map(id => {
    const product = pool.find(p => p.id === id);
    if (!product) throw Error("Référence absente : " + id);
    return product;
  });
}
export function budget(selection: Product[], days = 1) {
  return quoteTotals(selection.map(p => ({ ...p, quantity: 1 })), days);
}
export const bodies = ["sony-a7iv", "sony-a7siii", "sony-fx3"];
export const zoom = "sony-24-70-gm-ii";
export const sound = "dji-mic-2";
export const interview = (id: string) => [id, zoom, sound];

export function fit(mount: Mount | undefined, lens: Product) {
  if (!mount || !lens.mount || lens.category !== "objectifs" || lens.check) return "À vérifier";
  return mount === lens.mount ? "Montage direct" : "Incompatible en direct";
}

export function conflicts(list: Product[]) {
  const cameras = list.filter(p => p.category === "cameras" && p.mount);
  return list.filter(p => p.category === "objectifs" && cameras.length &&
    !cameras.some(c => fit(c.mount, p) === "Montage direct")).map(p =>
      label(p) + (p.mount ? " incompatible en direct avec le boîtier sélectionné." : " · monture à vérifier."));
}
