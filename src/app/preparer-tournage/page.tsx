import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/ui/Header";
import { Footer } from "@/components/ui/Footer";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbJsonLd } from "@/lib/seo";
import { bodies, budget, interview, logistics, resolve } from "@/lib/rental";
import { formatEuro } from "@/lib/pricing";
import { Planner } from "./Planner";

const path = "/preparer-tournage";
const price = formatEuro(budget(resolve(interview(bodies[0]))).total);
const title = "Location pour une interview à deux et budgets de tournage (95)";
const description = `Comparez Sony A7 IV, A7S III et FX3 avec un 24–70 et un DJI Mic 2. Exemple à ${price} €/jour. Retrait sur rendez-vous à Garges-lès-Gonesse.`;
const images = [encodeURI(resolve([bodies[0]])[0].imageUrl)];
export const metadata: Metadata = {
  title: { absolute: title }, description, alternates: { canonical: path },
  openGraph: { title, description, url: path, images },
  twitter: { card: "summary_large_image", title, description, images },
};

export default function Production() {
  return <>
    <Header />
    <JsonLd data={[breadcrumbJsonLd([{name:"Accueil",path:"/"},{name:"Budget de tournage",path}])]} />
    <main className="pt-[72px] md:pt-[96px]">
      <div className="mx-auto max-w-[1320px] px-5 md:px-12 py-8 md:py-14">
        <p className="text-xs font-bold uppercase tracking-widest"><Link href="/catalogue" className="underline">Locations</Link> / Val-d’Oise · 95</p>
        <h1 className="text-[clamp(2rem,6.2vw,5.25rem)] font-black uppercase tracking-tighter leading-[.98] my-5">Préparer un tournage.</h1>
        <p className="text-sm md:text-base">{logistics.pickup} <Link href="/#retrait" className="underline">Conditions de remise</Link></p>
        <Planner />
        <p className="border-t border-black pt-6 mt-10 text-sm">Besoin d’une équipe pour réaliser les images ? <Link className="underline font-bold" href="/tarifs#demande-devis">Demander une prestation photo ou vidéo</Link></p>
      </div>
    </main>
    <Footer />
  </>;
}
