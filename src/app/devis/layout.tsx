import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Devis de location de matériel photo et vidéo",
  description:
    "Choisissez le matériel et vos dates pour calculer le tarif de location. Téléchargez le devis PDF ou préparez votre demande de disponibilité dans le Val-d’Oise.",
  robots: { index: false, follow: true },
  alternates: { canonical: "/devis" },
  twitter: { card: "summary_large_image", title: "Devis de location de matériel photo et vidéo", description: "Choisissez le matériel et vos dates pour calculer le tarif de location. Téléchargez le devis PDF ou préparez votre demande de disponibilité dans le Val-d’Oise.", images: ["/assets/materielsdetails/1-sony-a7iv/1-sony-a7iv-.webp"] },
  openGraph: {
    images: ["/assets/materielsdetails/1-sony-a7iv/1-sony-a7iv-.webp"],
    title: "Devis de location de matériel photo et vidéo",
    description:
      "Calculez le tarif de votre sélection de matériel photo et vidéo dans le Val-d’Oise et préparez votre demande de disponibilité.",
    url: "/devis",
    type: "website",
  },
};

export default function DevisLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Accueil", path: "/" },
            { name: "Devis", path: "/devis" },
          ]),
        ]}
      />
      {children}
    </>
  );
}
