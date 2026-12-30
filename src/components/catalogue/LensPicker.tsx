"use client";

import { recordEvent } from "@/lib/events";

import { useState } from "react";
import Link from "next/link";
import { products, type Mount } from "@/data/products";
import { fit, label, mounts, productPath, statusLabel, availableForExample } from "@/lib/rental";
import { formatEuro } from "@/lib/pricing";

export function LensPicker() {
  const [camera, setCamera] = useState("Sony E");
  const [use, setUse] = useState("Interview");
  const [space, setSpace] = useState("Recul moyen");
  const mount = products.find(p => p.id === camera)?.mount ?? camera as Mount;
  const lenses = products.filter(p => p.category === "objectifs");
  const focus = space === "Peu de recul" || use === "Immobilier" ? "16-35"
    : space === "Sujet éloigné" || use === "Sport" ? "70-200" : "24-70";
  const direct = lenses.filter(p => fit(mount,p) === "Montage direct");
  const matches = direct.filter(p => availableForExample(p) && p.id.includes(focus));
  const others = direct.filter(p => !matches.includes(p));
  const fields = [
    { title: "Boîtier ou monture", value: camera, change: setCamera,
      options: [...mounts.map(m => [m, "Monture " + m]), ...products.filter(p => p.category === "cameras" && p.mount).map(p => [p.id, label(p)])] },
    { title: "Usage", value: use, change: setUse, options: ["Interview", "Mariage", "Immobilier", "Sport"].map(x => [x,x]) },
    { title: "Distance", value: space, change: setSpace, options: ["Peu de recul","Recul moyen","Sujet éloigné"].map(x => [x,x]) },
  ];
  return <section id="choix" className="mb-9 border-y border-black py-6">
    <h2 className="text-2xl font-black tracking-tight">Quelle optique pour mon boîtier ?</h2>
    <div className="grid md:grid-cols-3 gap-3 my-5">
      {fields.map(f => <label key={f.title} className="text-sm font-bold min-w-0">{f.title}
        <select className="w-full border border-black bg-white p-3 mt-2 font-normal" value={f.value} onChange={e => { f.change(e.target.value); recordEvent({name:"check_compatibility"}); }}>
          {f.options.map(([value,name]) => <option key={value} value={value}>{name}</option>)}
        </select>
      </label>)}
    </div>
    <div aria-live="polite" className="text-sm leading-relaxed">
      <p><strong>{focus} mm</strong> · {focus === "16-35" ? "Gardez la pièce dans le cadre sans reculer. Évitez les visages près des bords." : focus === "70-200" ? "Isolez un sujet à distance. En intérieur étroit, le champ sera souvent trop serré." : "Passez du plan à deux au portrait depuis le même emplacement."}</p>
      {!matches.length && <p className="font-bold mt-2">Aucun {focus} mm confirmé dans cette monture. Vérifiez le recul avant de choisir une autre focale.</p>}
      <p className="mt-4 font-bold">Montage direct · {mount}</p>
      {[...matches,...others].map(p => <Link key={p.id} href={productPath(p)} className="py-3 border-b border-black/25 flex flex-wrap gap-2 justify-between">
        <span className="underline">{matches.includes(p) && "Pour ce cadre · "}{label(p)}</span><span>{formatEuro(p.pricePerDay)} €/jour · {statusLabel(p)} ↗</span>
      </Link>)}
      <p className="mt-4">Incompatibles en direct avec {mount} · {mounts.filter(m => m !== mount).join(" et ")}. Aucun adaptateur vérifié dans le parc.</p>
      {lenses.filter(p => !p.mount).map(p => <p key={p.id}><Link href={productPath(p)} className="underline">{label(p)}</Link> · {p.check}</p>)}
    </div>
  </section>;
}
