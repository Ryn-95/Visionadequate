"use client";

import { recordEvent } from "@/lib/events";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { products } from "@/data/products";
import { bodies, budget, fit, interview, label, logistics, productPath, resolve, scenarios, statusLabel, zoom, availableForExample } from "@/lib/rental";
import { formatEuro, quoteDuration } from "@/lib/pricing";
import { useCart } from "@/context/CartContext";
import { QuoteSelection } from "@/components/catalogue/QuoteSelection";

const euro = (n: number) => formatEuro(n) + " €";
const notes = [
  "Photo et vidéo. En 4K 60p, prévoyez davantage de recul pour le recadrage.",
  "Viseur et faible lumière. Moins de définition pour recadrer les photos.",
  "Priorité vidéo. Cadrage sur écran, poignée XLR à vérifier.",
];

export function Planner() {
  const { dates, setDates } = useCart();
  const [variant, setVariant] = useState<string[] | null>(null);
  const [index, setIndex] = useState(0);
  const [lens, setLens] = useState(zoom);
  const [removed, setRemoved] = useState<string[]>([]);
  const options = bodies.map(id => resolve(interview(id)));
  const base = budget(options[0]).total;
  const initial = variant ? resolve(variant) : options[index];
  const list = initial.map(p => p.category === "objectifs" ? resolve([lens])[0] : p);
  const chosen = list.filter(p => !removed.includes(p.id));
  const {days, error} = quoteDuration(dates.start, dates.end);
  const {total, fees} = budget(chosen, days);

  return <>
    <nav className="mt-5 flex flex-wrap gap-4 text-sm font-bold underline" aria-label="Choisir le tournage">
      <a href="#interview">Interview</a><a href="#nuit">Faible lumière</a><a href="#mouvement">En mouvement</a>
    </nav>
    <section className="mt-8" id="interview">
      <h2 className="text-3xl font-black tracking-tight">Interview à deux voix</h2>
      <p className="my-3 max-w-3xl text-sm leading-relaxed">Un boîtier Sony E, le 24–70 mm GM II et un DJI Mic 2 (deux émetteurs et un récepteur). La liaison audio et le câble sont à vérifier. Hors pied, lumière, stockage et livraison.</p>
      <table className="compare w-full text-left text-sm">
        <caption className="text-left text-xs leading-relaxed my-4">Budget indicatif pour un jour · Somme des tarifs du catalogue, frais d’agence inclus. Calcul vérifié le 30 décembre 2026. Aucun stock en temps réel.</caption>
        <thead><tr>{["Boîtier seul","Optique + son","Trois références","Choix et limites"].map(h => <th scope="col" key={h}>{h}</th>)}</tr></thead>
        <tbody>{options.map((parts,i) => {
          const [camera,optic,mic] = parts;
          const amount = budget(parts).total;
          return <tr key={camera.id} className={!variant && index === i ? "bg-white" : ""}>
            <th scope="row">
              <Link className="flex items-center gap-3" href={productPath(camera)}>
                <Image width={92} height={72} alt="" className="object-contain w-20 h-16 mix-blend-multiply" src={camera.imageUrl} />
                <span><span className="block text-lg font-black">{label(camera)}</span>{euro(camera.pricePerDay)} / jour
                  <span className="block text-xs mt-1">{statusLabel(camera)}</span></span>
              </Link>
            </th>
            <td><Link href={productPath(optic)}>24–70 · {euro(optic.pricePerDay)}</Link><br/><Link href={productPath(mic)}>Mic 2 · {euro(mic.pricePerDay)}</Link></td>
            <td><strong className="text-3xl tracking-tight block">{euro(amount)}</strong>par jour {i > 0 && `(${amount >= base ? "+" : ""}${euro(amount-base)})`}</td>
            <td><p className="max-w-sm">{notes[i]}</p>
              <a className="inline-block font-bold underline underline-offset-4 py-3" href="#selection"
                onClick={() => {recordEvent({name:"compare_models",usage:"interview"}); setVariant(null); setIndex(i); setRemoved([]); setLens(zoom);}}>Choisir cette configuration ↓</a>
            </td>
          </tr>;
        })}</tbody>
      </table>
    </section>
    <div className="grid md:grid-cols-2 gap-6 mt-8">
      {scenarios.map(s => <section key={s.id} id={s.id} className="border-t border-black pt-5">
        <h2 className="text-2xl font-black tracking-tight">{s.title}</h2>
        <p className="text-sm my-3 leading-relaxed">{s.advice}</p>
        {s.variants.map((ids,i) => {
          const parts = resolve(ids);
          const amount = budget(parts).total;
          const diff = amount - budget(resolve(s.variants[0])).total;
          return <div key={ids[0]} className="bg-white mt-2 p-4 text-sm">
            <p>{parts.map(p => <Link className="underline inline-block mr-3" key={p.id} href={productPath(p)}>{label(p)}{!availableForExample(p) && " · " + statusLabel(p)}</Link>)}</p>
            <a href="#selection" className="inline-block py-3 font-bold" onClick={() => {
              recordEvent({name:"compare_models",usage:s.id === "nuit" ? "nuit" : "mouvement"}); setVariant(ids); setRemoved([]); setLens(parts.find(p => p.category === "objectifs")?.id ?? zoom);
            }}>Modifier · {euro(amount)}/jour {i > 0 && `(${diff >= 0 ? "+" : ""}${euro(diff)})`} ↓</a>
          </div>;
        })}
      </section>)}
    </div>
    <section id="selection" className="grid gap-7 lg:grid-cols-[1.25fr_1fr] mt-9">
      <div>
        <h2 className="text-3xl font-black tracking-tight mb-5">Modifier le matériel</h2>
        {initial.some(p => p.category === "objectifs") && <label className="block text-sm font-bold">Objectif Sony E
          <select className="w-full bg-white border border-black p-3 mt-2 mb-4 font-normal" value={lens}
            onChange={e => {setLens(e.target.value); setRemoved(removed.filter(id => id !== lens));}}>
            {products.filter(p => fit("Sony E", p) === "Montage direct" && availableForExample(p)).map(p =>
              <option value={p.id} key={p.id}>{label(p)} · {euro(p.pricePerDay)}</option>)}
          </select>
        </label>}
        {list.map(p => <label key={p.id} className="flex gap-3 items-center py-4 text-sm border-t border-black/30">
          <input type="checkbox" className="shrink-0" checked={!removed.includes(p.id)}
            onChange={e => setRemoved(e.target.checked ? removed.filter(id => id !== p.id) : [...removed,p.id])} />
          <span>{label(p)}</span><strong className="ml-auto whitespace-nowrap">{euro(p.pricePerDay)}</strong>
        </label>)}
        <p className="text-sm my-3">Décochez ce que vous possédez déjà. {removed.length > 0 && "Sélection partielle, prévoyez les pièces retirées."}</p>
        <p className="text-sm my-3">Prévoyez un support adapté à la charge et des cartes compatibles. Vérifiez batteries, chargeur et son avant de partir.</p>
        {list.some(p => p.category === "stabilisation") && <p className="text-sm mb-3">Vérifiez l’équilibrage avec cette optique, même sous la limite de poids.</p>}
        <Link href="/location/objectifs-photo#choix" className="text-sm underline font-bold">Choisir selon mon recul et ma monture</Link>
      </div>
      <div className="bg-[#111] text-white p-5 md:p-8 min-w-0">
        <p className="text-xs uppercase tracking-widest mb-5">Estimation · {euro(budget(chosen).total)} par jour</p>
        <div className="grid sm:grid-cols-2 gap-3">
          {(["start","end"] as const).map(key => <label className="text-sm min-w-0" key={key}>{key === "start" ? "Date de début" : "Date de fin"}
            <input className="block w-full min-w-0 bg-white text-black py-3 px-2 mt-2" type="date" value={dates[key]}
              onChange={e => setDates({...dates, [key]:e.target.value})} /></label>)}
        </div>
        <p className="my-4 text-xs leading-relaxed text-neutral-300">{logistics.terms}</p>
        <div aria-live="polite" className="mb-5">
          {error ? <p role="alert">{error}</p> : <><p className="font-black text-3xl">{euro(total)} · {days} jour{days > 1 && "s"}</p><p className="text-sm">dont {euro(fees)} de frais inclus</p></>}
        </div>
        <QuoteSelection selection={chosen} disabled={!!error}/>
        <p className="mt-4 text-xs leading-relaxed">Envoyez votre demande par e-mail ou WhatsApp depuis le devis. La sélection ne réserve aucune date. <a className="underline" href="/documents/conditions-location.pdf">Assurance et dépôt (PDF)</a></p>
      </div>
    </section>
  </>;
}
