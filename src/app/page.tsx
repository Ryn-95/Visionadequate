import { bodies, budget, interview, label, logistics, resolve, statusLabel } from "@/lib/rental";
import { products } from "@/data/products";
import { ArrowRight, ArrowUpRight, CheckCircle2, HeadphonesIcon, Box } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { RentalDetails } from "@/components/catalogue/RentalDetails";
import { groupPath, groups } from "@/data/rentals";
import { Fragment } from "react";
import { Header } from "@/components/ui/Header";
import { Footer } from "@/components/ui/Footer";
import { formatEuro } from "@/lib/pricing";

export default function Home() {
  const example = resolve(interview(bodies[0]));
  return (
    <div className="min-h-screen bg-[#F4F4F0] text-[#111] font-sans selection:bg-[#111] selection:text-white">
      <Header variant="transparent" />

      <main className="pt-[72px] md:pt-[96px]">
        <section className="grid md:grid-cols-2 items-center gap-8 md:gap-0 px-6 md:px-12 pt-8 pb-10 md:pt-12 md:pb-20 min-h-[calc(100svh-72px)] md:min-h-[min(75vw,calc(100svh-96px))]">
          <div className="relative z-10 md:self-start md:pt-[min(5vh,4vw)]">
            <p className="text-[15vw] sm:text-[12vw] md:text-[8vw] font-black tracking-tighter leading-[0.86] uppercase">
              La norme <br />absolue.
            </p>
            <div className="mt-7 md:mt-10 flex flex-col items-start gap-6 xl:flex-row-reverse xl:justify-end xl:items-center xl:gap-8">
              <h1 className="max-w-xs xl:max-w-none text-[clamp(18px,1.4vw,22px)] [@media(max-width:360px)]:text-base font-[720] tracking-[-0.04em] leading-[1.26]">
                Location de matériel photo et vidéo{" "}
                <span className="block text-[#555] text-sm tracking-normal font-medium leading-[1.78]">à Garges-lès-Gonesse (Val-d’Oise, 95)</span>
              </h1>
              <Link href="/catalogue" className="group inline-flex items-center gap-3 bg-[#111] text-white px-7 py-4 md:px-8 md:py-5 rounded-full text-xs font-bold uppercase tracking-widest hover:bg-[#333] transition-colors">
                Accéder au catalogue <ArrowRight aria-hidden="true" size={16} className="motion-safe:group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
          <div className="relative h-[min(42svh,85vw)] [@media(max-height:650px)_and_(max-width:767px)]:h-[33svh] md:h-[min(70svh,46vw)]">
            <Image fill preload sizes="(max-width: 767px) 90vw, 46vw" src="/assets/materiels/9---rig.jpg"
              alt="Rig de caméra cinéma proposé par Vision Adéquate" className="object-contain mix-blend-multiply" />
          </div>
        </section>

        {/* MARQUEE TECHNIQUE */}
        <section className="border-y border-[#111] bg-[#111] text-[#F4F4F0] py-3 overflow-hidden flex whitespace-nowrap">
          <div className="animate-marquee flex items-center gap-8 text-[10px] font-mono font-bold tracking-[0.3em] uppercase">
            {[...Array(6)].map((_, i) => (
              <div key={i} aria-hidden={i > 0} className="flex items-center gap-8">
                <span className="flex items-center gap-2"><CheckCircle2 className="w-3 h-3" /> Contrôle Qualité Strict</span>
                <span className="w-1 h-1 bg-white rounded-full" />
                <span className="flex items-center gap-2"><HeadphonesIcon className="w-3 h-3" /> Retrait sur rendez-vous</span>
                <span className="w-1 h-1 bg-white rounded-full" />
                <span className="flex items-center gap-2"><Box className="w-3 h-3" /> Livraison sur devis</span>
                <span className="w-1 h-1 bg-white rounded-full" />
              </div>
            ))}
          </div>
        </section>

        {/* NOUVELLE SECTION: L'AGENCE / MANIFESTO */}
        <section className="px-6 md:px-12 py-[clamp(64px,7vw,114px)] bg-[#F4F4F0] text-[#111] border-b border-[#111]">
          <div className="flex flex-col md:flex-row gap-16 md:gap-32 items-center max-w-7xl mx-auto">
            <div className="w-full md:w-1/2 flex flex-col justify-center">
              <h2 className="text-5xl md:text-7xl font-black tracking-tighter uppercase leading-[0.85] mb-8">
                L&apos;Agence.
              </h2>
              <div className="text-[10px] font-bold text-[#888] uppercase tracking-[0.2em] mb-12 flex items-center gap-4">
                <span className="w-8 h-[1px] bg-[#888]"></span> Manifeste
              </div>
              <div className="space-y-8 text-[clamp(16px,1.24vw,20px)] font-[450] leading-[1.78] text-[#393939] [&_a]:text-[#171717] [&_a]:underline [&_a]:decoration-[#999] [&_a]:underline-offset-[0.2em] [&_a]:decoration-1 [&_a:hover]:decoration-black [&_a:focus-visible]:decoration-black">
                <p className="text-xl md:text-2xl font-bold text-[#111] leading-tight">
                  Besoin de matériel ou d’une équipe pour votre tournage ?
                </p>
                <p>
                  Louez à la journée nos {groups.map((group, i) => (
                    <Fragment key={group.key}>
                      {i > 0 && (i === groups.length - 1 ? " et " : ", ")}
                      <Link href={groupPath(group)} prefetch={false}>{group.inlineLabel}</Link>
                    </Fragment>
                  ))}.
                </p>
                <p>
                  Pour nous confier la prise de vue, découvrez nos <Link href="/tarifs">prestations photo et vidéo</Link>.
                </p>
              </div>
            </div>
            <div className="w-full md:w-1/2 flex items-center justify-center">
              <Image width={720} height={720} sizes="(max-width: 768px) 90vw, 45vw"
                src="/assets/L'Agence.png"
                alt="Manifeste Vision Adéquate"
                loading="lazy"
                decoding="async"
                className="w-full h-auto max-h-[70vh] object-contain"
              />
            </div>
          </div>
        </section>

        {/* PARTENAIRES / TRUSTED BY */}
        <section className="py-24 md:py-32 bg-[#050505] overflow-hidden border-y border-white/10">
          {/* Header éditorial, cohérent avec le reste du site */}
          <div className="px-6 md:px-12 mb-16 md:mb-20 flex flex-col items-center text-center">
            <div className="inline-flex items-center gap-4 mb-6">
              <span className="w-8 h-[1px] bg-white/25" />
              <span className="text-[10px] font-bold text-white/50 uppercase tracking-[0.35em]">Ils nous font confiance</span>
              <span className="w-8 h-[1px] bg-white/25" />
            </div>
            <h3 className="text-2xl md:text-4xl font-black text-white tracking-tighter uppercase leading-[0.9]">
              Studios & agences partenaires
            </h3>
          </div>

          <div
            className="max-w-[100vw] mx-auto"
            style={{ maskImage: 'linear-gradient(to right, transparent, black 12%, black 88%, transparent)', WebkitMaskImage: 'linear-gradient(to right, transparent, black 12%, black 88%, transparent)' }}
          >
            <div className="flex whitespace-nowrap relative items-stretch">
              <div className="animate-marquee-slow hover:[animation-play-state:paused] flex items-stretch pr-24 md:pr-32">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="flex items-stretch">
                    {[
                      { src: "/assets/RYN/Partenaire de confiance/Inspi Pnj.png", alt: "INSPI Studio", className: "max-h-[70%] grayscale brightness-200 mix-blend-screen" },
                      { src: "/assets/RYN/Partenaire de confiance/HELICE DOR .jpeg", alt: "Hélice d'Or", className: "max-h-[70%] grayscale invert mix-blend-screen" },
                      { src: "/assets/RYN/Partenaire de confiance/MowaAgency.png", alt: "MOWA Agency", className: "max-h-[50%] brightness-0 invert" },
                      { src: "/assets/RYN/Partenaire de confiance/Padpanikprod.png", alt: "Pad Panik Prod", className: "max-h-[62%] brightness-0 invert" },
                      { src: "/assets/RYN/Partenaire de confiance/PHOTO-2025-08-08-17-39-57-Photoroom.png", alt: "Le Bisso By Lion", className: "max-h-[68%] brightness-0 invert" },
                      { src: "/assets/RYN/Partenaire de confiance/PHOTO-2025-08-08-17-40-20-Photoroom.png", alt: "Charlito", className: "max-h-[42%] brightness-0 invert" },
                    ].map((partner, j) => (
                      <div
                        key={j}
                        className="flex items-center justify-center h-20 md:h-24 w-36 md:w-44 mx-2 md:mx-3 shrink-0 opacity-60 hover:opacity-100 transition-opacity duration-500"
                      >
                        <Image width={180} height={96} unoptimized
                          src={partner.src}
                          alt={partner.alt}
                          loading="lazy"
                          decoding="async"
                          className={`w-auto object-contain ${partner.className}`}
                        />
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* PRODUCT GRID - Blueprint Architectural Style */}
        <section className="px-6 md:px-12 py-16 border-b border-[#111]">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-6">
            <h2 className="text-5xl md:text-7xl font-black tracking-tighter uppercase leading-[0.9]">
              Sélection <br /> Technique
            </h2>
            <Link href="/catalogue" className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest border-b-2 border-[#111] pb-1 hover:opacity-50 transition-opacity">
              Voir tout l&apos;inventaire <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Grille avec bordures strictes */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-t border-l border-[#111]">
            {products.slice(0, 6).map((product) => (
              <Link href={`/catalogue/${product.id}`} key={product.id} className="group flex flex-col border-r border-b border-[#111] bg-[#F4F4F0] hover:bg-[#EBEBE6] transition-colors duration-300">
                
                {/* Zone Image */}
                <div className="relative aspect-[4/3] p-12 flex items-center justify-center overflow-hidden border-b border-[#111]">
                  {(
                    <div className="absolute top-4 left-4 border border-[#111] text-[#111] px-2 py-1 text-[9px] font-bold tracking-[0.2em] uppercase">
                      {statusLabel(product)}
                    </div>
                  )}
                  <Image width={640} height={480} sizes="(max-width: 768px) 90vw, 33vw"
                    unoptimized={!product.imageUrl.endsWith(".png")}
                    src={product.imageUrl}
                    alt={`${product.brand} ${product.model} en location`}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
                  />
                </div>
                
                {/* Zone Info */}
                <div className="p-6 flex flex-col flex-grow justify-between">
                  <div className="mb-8">
                    <div className="text-[10px] font-bold text-[#666] uppercase tracking-[0.2em] mb-2">{product.brand}</div>
                    <h3 className="text-2xl font-black tracking-tight uppercase leading-none">
                      {product.model}
                    </h3>
                  </div>
                  
                  <div className="flex justify-between items-end">
                    <div className="flex flex-wrap gap-2">
                      {product.specs.slice(0, 2).map((spec, i) => (
                        <span key={i} className="text-[9px] font-mono text-[#555] uppercase tracking-widest bg-white border border-[#DDD] px-2 py-1">
                          {spec}
                        </span>
                      ))}
                    </div>
                    <div className="text-right">
                      <div className="font-black text-xl leading-none">{formatEuro(product.pricePerDay)}€</div>
                      <div className="text-[9px] font-bold text-[#666] uppercase tracking-widest mt-1">/ Jour</div>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-10 md:mt-16 border-t border-[#111]/30">
            <RentalDetails title="Exemple de budget matériel">
              <div className="max-w-lg">
                <h3 className="font-bold text-[#111] mb-3">Exemple pour une interview à deux</h3>
                {example.map(p => (
                  <Link key={p.id} href={`/catalogue/${p.id}`} className="flex gap-4 justify-between py-2 hover:underline underline-offset-4">
                    {label(p)}<span className="whitespace-nowrap">{formatEuro(p.pricePerDay)} €</span>
                  </Link>
                ))}
                <p className="mt-3 pt-3 border-t border-black/20 font-bold">{formatEuro(budget(example).total)} € / jour</p>
                <p className="mt-1 text-xs leading-relaxed">Hors pied, lumière, stockage et livraison. Dates et connectique à confirmer.</p>
              </div>
            </RentalDetails>
            <Link href="/preparer-tournage#interview" className="group flex items-center justify-between py-5 border-b border-[#111]/30 text-sm md:text-base font-semibold hover:text-neutral-600">
              Interview à deux
              <span className="flex items-center gap-3">
                <span className="hidden sm:inline text-sm font-medium text-[#555]">Comparer les budgets</span>
                <ArrowUpRight aria-hidden="true" size={20} strokeWidth={1.5} className="motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5 transition-transform" />
              </span>
            </Link>
            <RentalDetails title="Retrait et retour" id="retrait">
              <div className="grid md:grid-cols-3 gap-6 md:gap-12 pt-2">
                <div>
                  <h3 className="font-bold text-[#111] mb-2">Retrait et livraison</h3>
                  <p>{logistics.pickup} Depuis Sarcelles ou Paris, prévoyez le retrait à Garges-lès-Gonesse. Pour une livraison, indiquez le lieu et les horaires du tournage.</p>
                </div>
                <div>
                  <h3 className="font-bold text-[#111] mb-2">Horaires et durée</h3>
                  <p>{logistics.schedule} {logistics.terms}</p>
                </div>
                <div>
                  <h3 className="font-bold text-[#111] mb-2">Avant votre location</h3>
                  <p>Faites préciser le dépôt de garantie au devis et confirmez la couverture du matériel avec l’agence. Préparez votre attestation d’assurance et prévoyez un état des lieux au retrait et au retour.</p>
                </div>
              </div>
              <div className="mt-6 flex flex-wrap gap-x-6 gap-y-4 font-semibold text-[#111] underline underline-offset-4">
                <a href="/documents/contrat-location.pdf">Contrat (PDF)</a>
                <a href="/documents/conditions-location.pdf">Conditions (PDF)</a>
                <Link href="/devis">Préparer le devis</Link>
              </div>
            </RentalDetails>
          </div>
        </section>

        {/* NOUVELLE SECTION: PORTFOLIO (Teaser) */}
        <section className="px-6 md:px-12 py-16 border-b border-[#111] bg-[#111] text-white">
          <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-8">
            <h2 className="text-5xl md:text-7xl font-black tracking-tighter uppercase leading-[0.9]">
              Portfolio <br /> Visuel.
            </h2>
            <Link href="/portfolio" className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest border-b-2 border-white pb-1 hover:opacity-50 transition-opacity">
              Voir le portfolio complet <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
          <Link href="/portfolio" className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {[
              "/assets/portfolio-opt/akenzo.webp",
              "/assets/portfolio-opt/charlito.webp",
              "/assets/portfolio-opt/marie-yoann.webp",
              "/assets/portfolio-opt/mariage-am.webp",
              "/assets/portfolio-opt/mariage-ca.webp",
              "/assets/portfolio-opt/mariage-sc.webp"
            ].map((src, i) => (
              <div key={i} className="aspect-square bg-[#222] overflow-hidden group">
                <Image unoptimized
                  src={src}
                  alt={i > 2 ? "Photographie de mariage par Vision Adéquate" : "Réalisation photo de Vision Adéquate"}
                  width={900}
                  height={900}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />
              </div>
            ))}
          </Link>
        </section>

        {/* NOUVELLE SECTION: PRESTATIONS & TARIFS (Teaser) */}
        <section className="py-32 bg-[#F4F4F0] text-[#111] border-y border-[#111] relative overflow-hidden">

          {/* Arrière-plan décoratif */}
          <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-[0.03]">
            <div className="absolute top-10 left-10 text-[20vw] font-black leading-none">PRICING</div>
            <div className="absolute bottom-10 right-10 text-[20vw] font-black leading-none">PHOTO</div>
          </div>

          <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
            <div className="flex flex-col lg:flex-row justify-between items-start gap-12">
              <div className="max-w-3xl">
                <div className="inline-flex items-center gap-4 mb-6">
                  <span className="w-12 h-[2px] bg-[#111]"></span>
                  <span className="text-[10px] font-bold text-[#111] uppercase tracking-[0.3em]">Investissement</span>
                </div>
                <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tighter leading-[0.95] mb-6 max-w-2xl">
                  Tarifs photo et vidéo.
                </h2>
                <p className="text-[#555] text-base md:text-lg font-medium leading-relaxed max-w-xl">
                  Séance photo dès 120 €, vidéo dès 150 €. Pour votre mariage, découvrez <Link href="/photographe-mariage-val-doise" className="underline">nos reportages et nos formules dans le Val-d’Oise</Link>.
                </p>
              </div>
              <div className="flex flex-col gap-4 shrink-0 w-full sm:w-auto">
                <Link href="/tarifs" className="group flex items-center justify-center gap-4 bg-[#111] text-[#F4F4F0] px-8 py-5 text-xs font-bold uppercase tracking-widest hover:bg-[#333] transition-colors">
                  Voir la grille complète <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>
          </div>
        </section>

      </main>

      <Footer home />
    </div>
  );
}
