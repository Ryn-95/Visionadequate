import type { MetadataRoute } from "next";
import { products } from "@/data/products";
import { groupPath, groups } from "@/data/rentals";
import { url } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  // La date de compilation n’est pas une date de modification éditoriale.
  return [
    "/", "/catalogue", "/tarifs", "/photographe-mariage-val-doise", "/portfolio", "/preparer-tournage",
    ...groups.map(groupPath),
    ...products.map(product => `/catalogue/${product.id}`),
  ].map(path => ({ url: url(path) }));
}
