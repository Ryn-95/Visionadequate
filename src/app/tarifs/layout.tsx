import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbJsonLd, faqJsonLd, servicesJsonLd } from "@/lib/seo";

const TITLE = "Tarifs photographe et vidéaste de mariage";
const DESCRIPTION =
  "Pour 4 h de mariage dans le Val-d’Oise ou à Paris, comptez 500 € en photo, 700 € en vidéo ou 1 200 € pour les deux. Comparez les formules de 4, 8 et 12 h.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/tarifs" },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: ["/assets/portfolio-web/mariage-sc/1.webp"] },
  openGraph: {
    images: ["/assets/portfolio-web/mariage-sc/1.webp"],
    title: TITLE,
    description: DESCRIPTION,
    url: "/tarifs",
    type: "website",
  },
};

export default function TarifsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <JsonLd
        data={[
          servicesJsonLd(),
          faqJsonLd(),
          breadcrumbJsonLd([
            { name: "Accueil", path: "/" },
            { name: "Prestations", path: "/tarifs" },
          ]),
        ]}
      />
      {children}
    </>
  );
}
