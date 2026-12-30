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

export function matchesQuery(p: Product, query: string) {
  function normalize(s: string) {
    return s.normalize("NFD").toLowerCase().replace(/[^a-z0-9]/g, "")
      .replace(/alpha7/g,"a7").replace(/a7s3/g,"a7siii").replace(/mm/g,"");
  }
  return [p.model, p.id, p.subcategory, p.mount ?? "", ...p.aliases ?? []].some(v =>
    normalize(p.brand + v).includes(normalize(query)));
}

export function minima(items: Product[]): [string, Product | undefined][] {
  const family = (p: Product) => p.category === "objectifs" ? "Monture " + (p.mount || "à vérifier")
    : p.category === "drones" ? "Drone" : p.category === "stabilisation" ? "Stabilisateur" : p.subcategory;
  return Array.from(new Set(items.map(family)), key => [
    key, items.filter(p => family(p) === key && availableForExample(p)).sort((a,b) => a.pricePerDay-b.pricePerDay)[0]
  ]);
}

export const scenarios = [
  { id: "nuit", title: "Reportage en faible lumière", advice: "Même 24–70 mm à f/2,8. L’A7S III permet de cadrer au viseur. La FX3 privilégie le tournage vidéo. Prévoir son et stockage dans les deux cas.",
    variants: [["sony-a7siii", zoom], ["sony-fx3", zoom]] },
  { id: "mouvement", title: "Filmer en marchant", advice: "La Pocket 3 se tient à une main. Avec le RS 3 Mini, vous choisissez l’optique, mais devez valider charge, dégagement et équilibrage avant la prise. Son et cartes à prévoir.",
    variants: [["osmo-pocket-3"], ["sony-a7iv","sony-16-35-gm","dji-rs3-mini"]] },
];

export function exampleFor(p: Product) {
  if (p.check) return null;
  let ids = [p.id];
  let title = "Deux jours de location";
  let limit = "Estimation pour deux dates consécutives, hors livraison.";
  if (bodies.includes(p.id) || [zoom, sound].includes(p.id)) {
    ids = interview(bodies.includes(p.id) ? p.id : bodies[0]);
    title = "Interview à deux";
    limit = "Hors pied, lumière, cartes et livraison. Câble de liaison et dates à confirmer.";
  } else if (p.category === "objectifs" && p.mount === "Sony E" && p.available) {
    ids = ["sony-a7iv",p.id];
    title = "Avec le Sony A7 IV";
    limit = "Boîtier et optique seuls, sans prise de son externe ni support.";
  } else if (p.id === "sony-a7v") {
    ids = [p.id,zoom];
    title = "Reportage avec zoom";
    limit = "Prévoyez cartes et batteries adaptées.";
  } else if (p.category === "stabilisation") {
    ids = [p.id,"sony-a7iv","sony-16-35-gm"];
    title = "Suivi au grand-angle";
    limit = "Budget théorique. Dégagement et équilibrage à vérifier avant location.";
  } else if (p.category === "drones") {
    ids = [p.id,"osmo-pocket-3"];
    title = "Plans au sol et en vol";
    limit = "Vérifiez les conditions de vol pour votre lieu de tournage.";
  } else if (p.category === "eclairage" && ["Tube lumineux","Éclairage continu"].includes(p.subcategory)) {
    ids = ["godox-litemons-l300r","nanlite-pavotube-ii-30c"];
    title = "Sujet et fond";
    limit = "Pieds et diffusion à confirmer séparément.";
  }
  return {title, parts:resolve(ids), limit, days:ids.length === 1 ? 2 : 1};
}
