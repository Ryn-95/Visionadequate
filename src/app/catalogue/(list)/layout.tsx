import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbJsonLd, catalogueJsonLd } from "@/lib/seo";

const TITLE = "Location de matériel photo et vidéo pro";
const DESCRIPTION =
  "Comparez les tarifs à la journée des caméras, objectifs, micros et éclairages. Retrait à Garges-lès-Gonesse (95), livraison sur devis à Paris et en Île-de-France.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/catalogue" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "/catalogue",
    type: "website",
  },
};

export default function CatalogueLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <JsonLd
        data={[
          catalogueJsonLd(),
          breadcrumbJsonLd([
            { name: "Accueil", path: "/" },
            { name: "Locations", path: "/catalogue" },
          ]),
        ]}
      />
      {children}
    </>
  );
}
