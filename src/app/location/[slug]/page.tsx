import { LensPicker } from "@/components/catalogue/LensPicker";
import { minima, logistics, label, budget } from "@/lib/rental";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Header } from "@/components/ui/Header";
import { Footer } from "@/components/ui/Footer";
import { ProductCard } from "@/components/catalogue/ProductCard";
import { QuoteSelection } from "@/components/catalogue/QuoteSelection";
import { JsonLd } from "@/components/seo/JsonLd";
import { products, type Product } from "@/data/products";
import { groups, groupFor, groupPath } from "@/data/rentals";
import { breadcrumbJsonLd, catalogueJsonLd, findProduct, SITE_NAME } from "@/lib/seo";
import { formatEuro } from "@/lib/pricing";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return groups.map(({ slug }) => ({ slug }));
}

function category(slug: string) {
  const group = groups.find(g => g.slug === slug);
  if (!group) notFound();
  const items = products.filter(p => p.category === group.key);
  if (!items.length) notFound();
  const minimum = minima(items);
  return { group, items, minimum };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { group, items, minimum } = category((await params).slug);
  const title = `${group.title} en Val-d’Oise (95)`;
  const description = `${group.label} à la journée à Garges-lès-Gonesse (95). Comparez les ${items.length} références et préparez votre devis. Livraison sur demande à Paris et en Île-de-France.`;
  const path = groupPath(group);
  const image = encodeURI(items[0].imageUrl);
  return {
    title: { absolute: title }, description, alternates: { canonical: path },
    openGraph: { type: "website", siteName: SITE_NAME, title, description, url: path, images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export default async function RentalPage({ params }: Props) {
  const { group, items, minimum } = category((await params).slug);
  const selection = group.selection.map(findProduct).filter((p): p is Product => !!p);
  const total = budget(selection).total;
  const crumbs = [
    { name: "Accueil", path: "/" },
    { name: "Locations", path: "/catalogue" },
    { name: group.label, path: groupPath(group) },
  ];
  return (
    <div className="min-h-screen bg-[#F4F4F0]">
      <JsonLd data={[breadcrumbJsonLd(crumbs), catalogueJsonLd(items, group.title)]} />
      <Header />
      <main className="pt-[72px] md:pt-[96px]">
        <div className="px-6 md:px-12 max-w-[1500px] mx-auto">
          <nav aria-label="Fil d’Ariane" className="flex flex-wrap gap-2 py-6 text-xs text-neutral-600">
            <Link href="/" className="hover:underline">Accueil</Link> /
            <Link href="/catalogue" className="hover:underline">Locations</Link> /
            <span aria-current="page">{group.label}</span>
          </nav>
          <div className="grid lg:grid-cols-[3fr_2fr] items-end gap-6 lg:gap-16 py-6 md:py-12">
            <div>
              <p className="mb-5 text-xs font-bold tracking-widest uppercase">Val-d’Oise (95) · Tarifs par jour</p>
              <h1 className="text-[clamp(2rem,5vw,4.8rem)] leading-[0.98] font-black uppercase tracking-tighter [overflow-wrap:anywhere]">{group.title}</h1>
            </div>
            <div className="text-[#444] text-sm md:text-base leading-relaxed max-w-xl">
              <p>{group.summary}</p>
              <p className="mt-3">{logistics.pickup} <Link href="/preparer-tournage" className="font-bold underline">Simuler un tournage</Link></p>
            </div>
          </div>
          <ul className="text-sm grid md:grid-cols-2 gap-3 mb-8">
            {minimum.map(([family,p]) => <li key={family}>
              <strong>{family}</strong> · {p ? <Link className="underline" href={`/catalogue/${p.id}`}>{label(p)} dès {formatEuro(p.pricePerDay)} €/jour</Link> : "dates et référence à vérifier"}
            </li>)}
          </ul>
          {group.key === "objectifs" && <LensPicker />}
          <section aria-label={group.label} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-l border-t border-[#111] mb-14">
            {items.map(p => <ProductCard key={p.id} product={p} viewMode="grid" />)}
          </section>
        </div>
        {selection.length === group.selection.length && (
          <section className="bg-[#111] text-white px-6 md:px-12 py-14">
            <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-10">
              <div>
                <p className="text-xs uppercase tracking-widest text-white/70 mb-4">Exemple de configuration</p>
                <h2 className="text-3xl md:text-4xl font-black tracking-tight leading-tight">{group.example}</h2>
              </div>
              <div>
                {selection.map(p => (
                  <Link key={p.id} href={`/catalogue/${p.id}`} className="flex justify-between gap-5 py-3 border-b border-white/30 text-sm hover:underline">
                    <span>{p.brand} {p.model}</span><span className="shrink-0">{formatEuro(p.pricePerDay)} €</span>
                  </Link>
                ))}
                <p className="text-xl font-bold my-5">{formatEuro(total)} € pour une journée</p>
                <p className="mb-4 text-sm">Exemple indicatif, frais inclus. Vérifiez les supports, le stockage, les câbles et la compatibilité des accessoires avant de réserver.</p>
                <QuoteSelection selection={selection} />
              </div>
            </div>
          </section>
        )}
        <section className="max-w-6xl mx-auto px-6 md:px-12 py-16">
          <h2 className="text-3xl font-black tracking-tight mb-8">{group.label} · Comment choisir ?</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {group.advice.map(([heading, body]) => (
              <div key={heading} className="border-t border-neutral-400 pt-5">
                <h3 className="font-bold mb-3">{heading}</h3>
                <p className="leading-relaxed text-sm text-neutral-700">{body}</p>
              </div>
            ))}
          </div>
          <div className="my-12 max-w-2xl">
            <h2 className="font-bold text-2xl mb-3">Préparer le retrait</h2>
            <p className="text-sm leading-relaxed">{logistics.schedule} {logistics.terms} Dépôt et justificatifs d’assurance à vérifier. <Link className="underline" href="/#retrait">Modalités de retrait</Link> · <Link className="underline" href="/devis">Vérifier mes dates par e-mail ou WhatsApp</Link></p>
            {group.key === "drones" && <Link className="inline-block mt-4 underline" href="/tarifs#demande-devis">Demander une prestation de prise de vue</Link>}
          </div>
          <nav aria-label="Autres locations" className="flex flex-wrap gap-5 text-sm font-bold">
            {group.next.map(key => {
              const related = groupFor(key);
              return related && <Link key={key} className="border-b border-black" href={groupPath(related)}>{related.label} ↗</Link>;
            })}
            <Link className="border-b border-black" href="/catalogue">Tout le catalogue ↗</Link>
          </nav>
        </section>
      </main>
      <Footer />
    </div>
  );
}
