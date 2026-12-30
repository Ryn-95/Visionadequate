"use client";

import { assetPath } from "@/lib/assets";
import { recordEvent } from "@/lib/events";

import { groupFor, groupPath } from "@/data/rentals";
import { rentalAdvice } from "@/data/productAdvice";
import { ArrowRight, ArrowLeft, ArrowUpRight, CheckCircle2, HelpCircle, PackageOpen, ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { use, useEffect, useState, useRef } from "react";
import { label, statusLabel, logistics, conflicts, budget, exampleFor, productPath } from "@/lib/rental";
import { products } from "@/data/products";
import { useCart } from "@/context/CartContext";
import Image from "next/image";
import { Header } from "@/components/ui/Header";
import { Footer } from "@/components/ui/Footer";
import { formatEuro } from "@/lib/pricing";

export default function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [added, setAdded] = useState(false);
  const [activeImage, setActiveImage] = useState(0);
  const { addItem, items, loaded } = useCart();

  
  const touchStartX = useRef<number | null>(null);
  const realProduct = products.find(p => p.id === id);
  useEffect(() => {
    if (realProduct) recordEvent({name:"view_item", product:realProduct});
  }, [realProduct]);
  if (!realProduct) notFound();
  const product = {
    name: realProduct.model,
    brand: realProduct.brand,

    images: (realProduct.gallery ?? [realProduct.imageUrl]).map(assetPath),
    desc: realProduct.description,
    specs: [["Type", realProduct.subcategory], ["Marque", realProduct.brand],
            ["Caractéristiques", realProduct.specs.join(" · ")]]
  };

  const status = statusLabel(realProduct);
  const group = groupFor(realProduct.category);
  const { tip, related } = rentalAdvice(realProduct, products);
  const name = label(realProduct);
  const kit = [{qty: "1", name: realProduct.included ? name + " · " + realProduct.included : name}];

  const already = items.some(p => p.id === realProduct.id);
  const warnings = conflicts([...items,realProduct]);
  const example = exampleFor(realProduct);

  const handleAdd = () => {
    if (already) return;
    addItem(realProduct);
    setAdded(true);
    setTimeout(() => setAdded(false), 3000);
  };

  const total = product.images.length;
  const goNext = () => setActiveImage((i: number) => (i + 1) % total);
  const goPrev = () => setActiveImage((i: number) => (i - 1 + total) % total);

  // Swipe tactile (mobile)
  const onTouchStart = (e: React.TouchEvent) => { touchStartX.current = e.touches[0].clientX; };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(dx) > 40) { dx < 0 ? goNext() : goPrev(); }
    touchStartX.current = null;
  };

  return (
    <div className="min-h-screen bg-[#F4F4F0] text-[#111] font-sans selection:bg-[#111] selection:text-white">
      <Header variant="default" />

      <main className="pt-[72px] md:pt-[96px]">
        {/* TOP BAR - Breadcrumb & Price */}
        <div className="flex justify-between items-center gap-4 px-4 md:px-12 h-12 md:h-14 border-b border-black/10 text-[10px] font-semibold uppercase tracking-normal sm:tracking-[0.15em] text-[#555] whitespace-nowrap">
          <Link href="/catalogue" className="flex items-center gap-2 hover:text-[#111] transition-colors shrink-0">
            <ArrowLeft className="w-3.5 h-3.5 shrink-0" /> <span className="hidden xs:inline sm:inline">Retour à l&apos;inventaire</span><span className="sm:hidden">Retour</span>
          </Link>
          <div className="flex items-center gap-2 shrink-0">
            <span className="sm:hidden tracking-normal text-xs font-bold">{formatEuro(realProduct.pricePerDay)} €/jour</span>
            <span className="hidden sm:inline text-[#555]">REF. {id.toUpperCase()}</span>
            <span className="hidden sm:inline w-1 h-1 bg-[#CCC] rounded-full" />
            <span className={status === "Dates à confirmer" ? "text-neutral-700" : "text-amber-900"}>{status}</span>
          </div>
        </div>

        {/*
          Grille sur desktop : la galerie occupe la colonne gauche et le bloc
          « frais d'agence » se place dessous. Sur mobile on repasse en pile et
          l'ordre place le nom, le prix et le bouton juste après la galerie,
          plutôt que derrière le pavé explicatif.
        */}
        <div className="flex flex-col lg:grid lg:grid-cols-[58fr_42fr]">
          {/* GAUCHE : GALERIE (Sticky sur Desktop) */}
          <div className="order-1 w-full lg:col-start-1 lg:row-start-1 lg:border-r border-black/10">
            <div className="lg:sticky lg:top-[96px] lg:h-[calc(100vh-152px)] flex flex-col">
              {/* Stage produit */}
              <div
                onTouchStart={onTouchStart}
                onTouchEnd={onTouchEnd}
                className="group relative flex-1 flex items-center justify-center px-6 md:px-8 py-10 h-[32vh] min-h-[230px] lg:min-h-[360px] lg:h-auto overflow-hidden select-none"
              >
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_100%_90%_at_50%_38%,_#FDFDFB_0%,_#EEEEE8_55%,_#E4E4DD_100%)]" />
                <Image
                  key={activeImage}
                  width={960} height={800}
                  sizes="(max-width: 1024px) 85vw, 48vw"
                  unoptimized={!product.images[activeImage].endsWith(".png")}
                  preload={activeImage === 0}
                  src={product.images[activeImage]}
                  alt={`${name} en location chez Vision Adéquate – vue ${activeImage + 1}`}
                  draggable={false}
                  className="relative z-10 max-w-[80%] max-h-[85%] w-auto h-auto object-contain mix-blend-multiply drop-shadow-[0_35px_55px_rgba(0,0,0,0.22)]"
                />

                {total > 1 && (
                  <>
                    {/* Flèches navigation */}
                    <button
                      onClick={goPrev}
                      aria-label="Image précédente"
                      className="absolute left-4 md:left-6 top-1/2 -translate-y-1/2 z-20 w-11 h-11 md:w-12 md:h-12 rounded-full bg-white/85 backdrop-blur-sm border border-black/10 flex items-center justify-center text-[#111] shadow-sm hover:bg-white hover:scale-105 active:scale-95 transition-all"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      onClick={goNext}
                      aria-label="Image suivante"
                      className="absolute right-4 md:right-6 top-1/2 -translate-y-1/2 z-20 w-11 h-11 md:w-12 md:h-12 rounded-full bg-white/85 backdrop-blur-sm border border-black/10 flex items-center justify-center text-[#111] shadow-sm hover:bg-white hover:scale-105 active:scale-95 transition-all"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                    {/* Compteur */}
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 text-[11px] font-semibold tabular-nums text-[#111] bg-white/70 backdrop-blur-sm px-3 py-1 rounded-full border border-black/5">
                      {activeImage + 1} / {total}
                    </div>
                  </>
                )}
              </div>

              {/* Miniatures (toujours visibles) */}
              {total > 1 && (
                <div className="shrink-0 flex gap-2.5 md:gap-3 justify-center flex-wrap px-6 py-4 md:py-5 border-t border-black/10 bg-[#F4F4F0]">
                  {product.images.map((img: string, i: number) => (
                    <button
                      key={img}
                      onClick={() => setActiveImage(i)}
                      aria-label={`Voir la photo ${i + 1} du ${product.name}`}
                      className={`relative w-14 h-14 md:w-16 md:h-16 rounded-xl overflow-hidden bg-[#EBEBE6] flex items-center justify-center transition-all duration-300 ${i === activeImage ? 'ring-2 ring-[#111] ring-offset-2 ring-offset-[#F4F4F0]' : 'opacity-45 hover:opacity-100'}`}
                    >
                      <Image width={64} height={64} unoptimized={!img.endsWith(".png")} src={img} alt="" decoding="async" className="w-full h-full object-contain p-2 mix-blend-multiply" />
                    </button>
                  ))}
                </div>
              )}
            </div>

          </div>

          {/* Frais d'agence — transparence client */}
          <div className="order-3 px-6 md:px-8 py-6 md:py-8 border-t lg:border-r border-black/10 bg-[#EBEBE6]/60 lg:col-start-1 lg:row-start-2">
            <p className="text-xs font-medium text-[#666] leading-relaxed"><span data-nosnippet="">
              Le tarif comprend les frais d’agence. Dépôt de garantie et justificatifs d’assurance à confirmer avant la remise. Aucune couverture supplémentaire n’est présumée.
            </span></p>
          </div>

          {/* DROITE : INFOS & DEVIS */}
          <div className="order-2 w-full flex flex-col lg:col-start-2 lg:row-start-1 lg:row-span-2">
            {/* Product Header */}
            <div className="px-5 md:px-10 pt-5 md:pt-10 pb-5">
              {group && <Link className="inline-block text-xs font-semibold text-[#555] underline underline-offset-4 mb-5" href={groupPath(group)}>{group.label}</Link>}
              <h1 className="font-black tracking-tighter uppercase leading-[0.98] mb-6 [overflow-wrap:anywhere]">
                <span className="block text-xs tracking-widest mb-3">Location · Val-d’Oise (95)</span>
                <span className="text-4xl xl:text-5xl 2xl:text-6xl">{name}</span>
              </h1>
              <p className="text-base font-medium text-[#666] leading-relaxed max-w-md">
                {product.desc} {realProduct.mount && `Monture ${realProduct.mount}.`} {realProduct.aliases?.join(" · ")}
                {realProduct.manual && <a className="underline ml-2" href={realProduct.manual}>Fiche du fabricant</a>}
              </p>
            </div>

            {/* Price */}
            <div className="px-5 xl:px-10 py-5 border-y border-black/10 flex gap-3 items-end justify-between">
              <div>
                <div className="text-[10px] font-semibold text-[#555] uppercase tracking-[0.2em] mb-1.5">Tarif journalier</div>
                <div className="text-xs font-medium text-[#666] uppercase tracking-wider">
                  Dont {formatEuro(realProduct.agencyFee)}€ de frais d&apos;agence inclus
                </div>
              </div>
              <div className="font-black text-4xl xl:text-5xl leading-none tracking-tighter">{formatEuro(realProduct.pricePerDay)}€</div>
            </div>

            {/* CTA */}
            <div className="px-5 md:px-10 py-5 flex flex-col gap-3">
              <p className="text-sm leading-relaxed text-neutral-700 mb-2">
                {logistics.pickup} {realProduct.check} {realProduct.included}
              </p>
              {warnings.map(msg => <p key={msg} role="alert" className="text-sm font-bold text-red-800">{msg} Ajoutez uniquement pour un autre boîtier.</p>)}
              {!realProduct.available && <p className="text-sm font-bold">{status} · Demandez une autre date ou consultez les alternatives.</p>}
              <button disabled={!loaded || already}
                onClick={handleAdd}
                className={`group w-full py-5 rounded-full text-xs font-bold uppercase tracking-widest transition-all flex justify-center items-center gap-2 ${
                  added ? "bg-emerald-600 text-white" : "bg-[#111] text-white hover:bg-[#333]"
                }`}
              >
                {added ? (
                  <><CheckCircle2 className="w-4 h-4" /> Ajouté au devis</>
                ) : (
                  <>{already ? "Déjà au devis" : realProduct.available ? "Ajouter au devis" : "Demander une autre date"} <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" /></>
                )}
              </button>
              <Link href="/devis" className="w-full py-5 rounded-full text-xs font-bold uppercase tracking-widest transition-colors flex justify-center items-center gap-2 border border-[#111]/20 text-[#111] hover:bg-[#111] hover:text-white">
                Voir mon devis
              </Link>
              <div className="flex gap-4 flex-wrap text-sm font-bold underline">
                <Link href="/location/objectifs-photo#choix">Choisir une optique</Link>
                <Link href="/preparer-tournage">Budgets de tournage</Link>
                <Link href="/#retrait">Retrait et conditions</Link>
              </div>
              <p className="text-xs">Indiquez les dates et envoyez votre demande par e-mail ou WhatsApp. Aucune réservation automatique.</p>
              {example && <aside className="border-t border-black pt-4 mt-2 text-sm leading-relaxed">
                <strong>{example.title} · {formatEuro(budget(example.parts, example.days).total)} € pour {example.days} jour{example.days > 1 && "s"}</strong>
                <p>{example.parts.map(p => <Link key={p.id} className="underline mr-3" href={productPath(p)}>{label(p)}</Link>)}</p>
                <p>{example.limit}</p>
              </aside>}
            </div>

            {/* Quick Specs */}
            <div className="px-8 md:px-14 pb-16 pt-4">
              <div className="text-[10px] font-semibold text-[#555] uppercase tracking-[0.25em] mb-4">Spécifications clés</div>
              <div className="flex flex-col">
                {product.specs.map(([label, value], i: number) => (
                  <div key={i} className="flex justify-between items-center gap-4 py-4 border-b border-black/10">
                    <span className="text-xs font-semibold text-[#888] uppercase tracking-wider">{label}</span>
                    <span className="text-sm font-bold text-[#111] text-right">{value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* SECTION: DANS LA VALISE & FAQ (Blueprint Style) */}
        <section className="border-t border-black/10 grid grid-cols-1 md:grid-cols-2 overflow-hidden">
          {/* Dans la valise */}
          <div className="border-b md:border-b-0 md:border-r border-black/10 flex flex-col">
            {tip && (
              <div className="p-8 md:p-10 border-b border-black/10">
                <h2 className="text-xl md:text-2xl font-bold tracking-tight mb-4">Conseil de location · {name}</h2>
                <p className="text-base leading-relaxed max-w-xl text-[#444]">{tip}</p>
              </div>
            )}
            <div className="p-8 md:p-10 border-b border-black/10">
              <div className="flex items-start justify-between gap-4 mb-4">
                <h2 className="flex items-center gap-4 text-2xl md:text-4xl font-black tracking-tighter uppercase leading-[0.9]">
                  <PackageOpen className="w-6 h-6 md:w-9 md:h-9 shrink-0" /> Matériel chiffré.
                </h2>
                <span className="shrink-0 text-[10px] font-bold uppercase tracking-widest text-white bg-[#111] px-3 py-1.5">
                  {kit.length === 1 ? "1 référence" : `${kit.length} éléments`}
                </span>
              </div>
              <p className="text-sm font-medium text-[#666] leading-relaxed max-w-md">
                Seule la référence indiquée est comptée. Faites confirmer le détail de la valise, les batteries, le chargeur, les câbles et les supports nécessaires.
              </p>
            </div>

            {/* Kit list */}
            <ul className="flex flex-col">
              {kit.map((item, i) => (
                <li
                  key={i}
                  className="group flex items-center gap-5 md:gap-6 px-8 md:px-16 py-5 border-b border-[#DDD] last:border-b-0 hover:bg-[#EBEBE6] transition-colors"
                >
                  <span className="shrink-0 text-[10px] font-bold text-[#AAA] tabular-nums tracking-widest w-6">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="shrink-0 flex items-center justify-center w-10 h-10 border border-[#111] font-black text-sm tabular-nums group-hover:bg-[#111] group-hover:text-white transition-colors">
                    ×{item.qty}
                  </span>
                  <span className="text-sm md:text-base font-bold tracking-tight uppercase leading-tight">
                    {item.name}
                  </span>
                  <CheckCircle2 className="w-4 h-4 text-[#111] ml-auto shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
                </li>
              ))}
            </ul>
          </div>
          
          {/* FAQ */}
          <div className="p-8 md:p-10 bg-[#EBEBE6]">
            <h2 className="flex items-center gap-4 text-2xl md:text-3xl font-black tracking-tighter uppercase mb-8 md:mb-12"><HelpCircle className="w-6 h-6 md:w-8 md:h-8 shrink-0" /> Assistance & FAQ.</h2>
            <div className="space-y-8">
              {[
                { q: "Comment réserver ?", a: "Ajoutez chaque référence au devis et indiquez vos dates. Envoyez ensuite votre demande par e-mail ou WhatsApp. La réservation est confirmée après validation du devis." },
                { q: "Quels sont les horaires de retrait ?", a: logistics.schedule + " " + logistics.terms },
                { q: "Quelle caution et quelle assurance prévoir ?", a: "Le montant de la caution dépend de la sélection. Demandez confirmation du montant et des justificatifs d’assurance à fournir avant le retrait. Consultez les conditions de location en bas de page." },
                { q: "Livrez-vous sur le plateau ?", a: "Livraison à Paris et en Île-de-France sur devis, selon le lieu et la date." },
                { q: "Votre matériel est-il en bon état ?", a: "Tous nos équipements sont contrôlés, nettoyés et testés avant chaque location. Nous demandons à nos clients de restituer le matériel dans l'état dans lequel il a été remis. En cas de perte, de casse ou de détérioration, des frais pourront être appliqués conformément au contrat de location." },
                { q: "Comment utiliser le matériel ?", a: "Le matériel est destiné à une utilisation conforme à sa fonction. Toute modification, sous-location ou utilisation inadaptée est interdite. Notre équipe reste disponible pour répondre à vos questions et vous conseiller avant votre événement." }
              ].map((faq, i) => (
                <div key={i} className="border-b border-[#CCC] pb-6">
                  <div className="text-xs font-bold uppercase tracking-widest mb-3">{faq.q}</div>
                  <div className="text-sm font-medium text-[#555] leading-relaxed">{faq.a}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SUGGESTIONS */}
        <section className="border-t border-black/10 px-6 md:px-12 py-16 md:py-24">
          <div className="flex justify-between items-end mb-10 md:mb-14 gap-8">
            <h2 className="text-3xl md:text-5xl font-black tracking-tighter uppercase leading-[0.9]">
              À comparer <br/> ou à ajouter
            </h2>
            <Link href="/catalogue" className="hidden md:flex items-center gap-2 text-xs font-semibold uppercase tracking-widest border-b-2 border-[#111] pb-1 hover:opacity-50 transition-opacity shrink-0">
              Tout l&apos;inventaire <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
            {related.map((sugg, i) => (
              <Link href={`/catalogue/${sugg.id}`} key={i} className="group flex flex-col rounded-3xl overflow-hidden bg-white border border-black/10 hover:border-black/20 hover:shadow-[0_20px_40px_rgba(0,0,0,0.08)] transition-all duration-500">
                <div className="relative aspect-[4/3] p-10 flex items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_center,_#FFFFFF_0%,_#ECECE6_100%)]">
                  <Image width={360} height={280} sizes="(max-width: 760px) 48vw, 320px"
                    src={sugg.imageUrl}
                    alt={`${sugg.brand} ${sugg.model} en location`}
                    loading="lazy"
                    decoding="async"
                    className="max-w-[70%] max-h-[75%] w-auto h-auto object-contain mix-blend-multiply drop-shadow-[0_15px_25px_rgba(0,0,0,0.15)] group-hover:scale-105 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
                  />
                </div>
                <div className="p-6 flex flex-wrap gap-2 items-end justify-between">
                  <div>
                    <div className="text-[10px] font-semibold text-[#555] uppercase tracking-[0.2em] mb-1.5">{sugg.brand} · {statusLabel(sugg)}</div>
                    <h3 className="text-xl font-black tracking-tight uppercase leading-none">
                      {sugg.model}
                    </h3>
                  </div>
                  <div className="font-black text-lg shrink-0">{formatEuro(sugg.pricePerDay)}€ <span className="text-[9px] font-semibold text-[#555] uppercase tracking-widest">/ J</span></div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
