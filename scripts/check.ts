import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { existsSync } from "node:fs";
import { validate } from "./inventory";
import { products } from "../src/data/products";
import { groupPath, groups } from "../src/data/rentals";
import { budget, bodies, interview, resolve, statusLabel, productPath, matchesQuery, conflicts, fit, minima, label, zoom } from "../src/lib/rental";
import { formatEuro, quoteDuration, quoteTotals } from "../src/lib/pricing";
import { SITE_URL, productJsonLd, productSeo } from "../src/lib/seo";
import { payload } from "../src/lib/events";

const base = process.env.BASE_URL || "http://127.0.0.1:3197";
const compact = (s:string) => s.replace(/\s+/g,"");
const amount = (n:number) => formatEuro(n)+"€";
const [camera, lens, mic] = resolve(interview(bodies[0]));
const [rf, unknown, maintenance] = resolve(["canon-rf-24-70","sigma-70-200-dg-dn-ii-art","sony-14mm-gm"]);
assert.equal(fit("Sony E",rf),"Incompatible en direct");
assert.equal(fit("L",unknown),"À vérifier");
assert.equal(conflicts([camera,rf]).length,1);
assert.equal(minima([maintenance])[0][1],undefined);
for (const [id,queries] of Object.entries({
  "sony-a7iv":["Alpha 7 IV","A7IV","A7 IV"], "sony-a7siii":["A7S3","A7S III"],
  "sony-fx3":["FX 3"], "dji-rs3":["RS3"], "godox-litemons-l300r":["L300R","LA300R"], [zoom]:["24 70", "24-70 mm"]
})) for(const q of queries) assert(matchesQuery(resolve([id])[0],q),q);
assert.equal(quoteDuration("","").days,1);
for (const [a,b,n] of [["2030-01-31","2030-01-31",1],["2030-01-31","2030-02-01",2],
  ["2027-03-26","2027-03-29",4],["2030-02-01","2030-01-01",0],["2030-01-01","",0],["2030-02-30","2030-03-04",0]] as const) {
  const d=quoteDuration(a,b);
  assert.equal(d.error ? 0 : d.days,n);
}
const altered = {...camera, pricePerDay:camera.pricePerDay+2.25};
assert.equal(budget([altered,lens,mic]).total,budget([camera,lens,mic]).total+2.25);
assert.equal(productSeo(altered).price, formatEuro(altered.pricePerDay));
assert.equal(quoteTotals([{...altered,quantity:2}],4).total,altered.pricePerDay*8);
assert.equal(quoteTotals([{...altered,quantity:2}],4).fees,altered.agencyFee*8);
assert.equal((productJsonLd(altered).offers as {price:number}).price,altered.pricePerDay);
assert.deepEqual(payload({name:"view_item",product:altered}),{name:"view_item",activity:"location",id:camera.id,family:camera.category});
assert.throws(()=>validate([...products,camera]));
for (const change of [{pricePerDay:-1},{agencyFee:Infinity},{imageUrl:"/absent.webp"},{available:true,status:"Maintenance" as const}])
  assert.throws(()=>validate(products.map(p=>p===camera?{...camera,...change}:p)));
assert.throws(()=>validate(products.filter(p=>p!==mic)));

async function check() {
  assert(["localhost","127.0.0.1"].includes(new URL(base).hostname));
  const sitemap = await (await fetch(base+"/sitemap.xml")).text();
  const paths=Array.from(sitemap.matchAll(/<loc>(.*?)<\/loc>/g),([,loc])=>{
    const u = new URL(loc);
    assert(u.origin===SITE_URL && !u.search && !u.hash,loc);
    return u.pathname;
  });
  assert.equal(new Set(paths).size,paths.length);
  assert(!paths.includes("/devis"));
  paths.push("/devis");
  const docs = new Map<string,Document>();
  const titles = new Set<string>(), descriptions = new Set<string>(), images=new Set<string>();
  const edges = new Map<string,Set<string>>();
  for (const path of paths) {
    const response=await fetch(base+path,{redirect:"manual"});
    assert.equal(response.status,200,path);
    const doc=new JSDOM(await response.text()).window.document;
    docs.set(path,doc);
    const meta=(key:string)=>doc.querySelector(`meta[property="${key}"],meta[name="${key}"]`)?.getAttribute("content") || "";
    const title=doc.title, desc=meta("description");
    assert(title && desc && !titles.has(title) && !descriptions.has(desc),path+" titre ou description");
    titles.add(title); descriptions.add(desc);
    assert(doc.querySelectorAll("h1").length===1 && doc.querySelector("h1")?.textContent?.trim(),path+" H1");
    assert.equal(new URL(doc.querySelector('link[rel="canonical"]')!.getAttribute("href")!).href,SITE_URL+path,path);
    assert.equal(new URL(meta("og:url")).href,SITE_URL+path,path);
    assert.equal(/noindex/i.test(meta("robots")+" "+response.headers.get("x-robots-tag")),path==="/devis",path);
    for(const k of ["og:image","twitter:image","og:title","twitter:title"]) assert(meta(k), path+" "+k);
    images.add(meta("og:image")); images.add(meta("twitter:image"));
    const json=Array.from(doc.querySelectorAll('script[type="application/ld+json"]'),el=>JSON.parse(el.textContent!));
    assert(json.length && !/InStock/.test(JSON.stringify(json)),path);
    const product=products.find(p=>path===productPath(p));
    if(product) {
      const ld=json.find(data=>data["@type"]==="Product");
      assert.deepEqual(ld,JSON.parse(JSON.stringify(productJsonLd(product))),path);
      assert.equal(ld.offers.priceSpecification.referenceQuantity.unitCode,"DAY");
      assert.equal(ld.offers.priceSpecification.price,product.pricePerDay);
      assert(ld.offers.businessFunction.endsWith("#LeaseOut"));
      const visible=compact(doc.querySelector("main")!.textContent!);
      for(const token of [label(product),amount(product.pricePerDay),"Dont"+amount(product.agencyFee),statusLabel(product),product.included??"", "Garges-lès-Gonesse"])
        assert(visible.includes(compact(token)),path+" "+token);
    }
    doc.querySelectorAll("img").forEach(el=>{
      assert(el.hasAttribute("alt") && el.getAttribute("src"),path+" image");
      images.add(el.getAttribute("src")!);
    });
    const children=new Set<string>();
    doc.querySelectorAll("a[href]").forEach(el=>{
      const u=new URL(el.getAttribute("href")!,SITE_URL+path);
      if(u.origin===SITE_URL) children.add(u.pathname+u.hash);
    });
    edges.set(path,children);
  }
  for(const image of images) {
    const u=new URL(image,SITE_URL);
    assert.equal(u.origin,SITE_URL);
    const r=await fetch(base+u.pathname+u.search,{method:"HEAD"});
    assert(r.status===200 && r.headers.get("content-type")?.startsWith("image/"),"Image HTTP "+r.status+" "+image);
    if(u.pathname.startsWith("/opengraph-image")) continue;
    const asset=u.searchParams.get("url") || u.pathname;
    assert(existsSync("public"+decodeURIComponent(asset)),asset);
  }
  for(const p of products) {
    const cat=groups.find(g=>g.key===p.category)!;
    for(const path of ["/catalogue","/location/"+cat.slug]) {
      const doc=docs.get(path)!;
      const card=compact(Array.from(doc.querySelectorAll(`a[href="${productPath(p)}"]`),el=>el.textContent).join(" "));
      for (const value of [p.model, statusLabel(p),amount(p.pricePerDay),"Dont"+amount(p.agencyFee)])
        assert(card.includes(compact(value)),path+" "+p.id+" "+value);
    }
    assert(docs.has(productPath(p)));
  }
  for (const path of ["/", "/catalogue"]) {
    for (const group of groups) {
      const link = docs.get(path)!.querySelector('main a[href="' + groupPath(group) + '"]');
      assert(link && edges.get(path)!.has(groupPath(group)), path + " → " + group.slug);
      if (path === "/") {
        assert.equal(link.closest("details"), null, group.slug + " doit être accessible directement");
        assert.equal(link.textContent?.trim(), group.inlineLabel);
      }
    }
  }
  assert(edges.get("/")!.has("/preparer-tournage#interview"));
  for (const product of [camera, lens, mic]) assert(edges.get("/")!.has(productPath(product)));
  const planner=docs.get("/preparer-tournage")!;
  bodies.forEach((id,i)=>assert(compact(planner.querySelectorAll("#interview tbody tr")[i].textContent!).includes(amount(budget(resolve(interview(id))).total))));
  const reached=new Map([["/",0]]);
  const queue = ['/'];
  for(const path of queue) {
    const depth = reached.get(path)!;
    for(const ref of edges.get(path)!) {
      const [child,hash]=ref.split("#");
      if (child.endsWith(".pdf")) { assert(existsSync("public"+child)); continue; }
      const doc=docs.get(child);
      assert(doc,path+" → "+child);
      if(hash) assert(doc.getElementById(decodeURIComponent(hash)),path+" → "+ref);
      if(!reached.has(child)) { reached.set(child,depth+1); queue.push(child); }
    }
  }
  assert.equal(reached.size,paths.length);
  assert(Math.max(...reached.values())<=3);
  assert.equal((await fetch(base+"/catalogue/inconnue")).status,404);
  for (const [old,target] of [["Contrat%20AD%C3%89QUATE%20.pdf","contrat-location"],["CGL_Location_Audiovisuel_Clauses.pdf","conditions-location"]]) {
    const path="/documents/"+target+".pdf";
    const pdf=await fetch(base+path);
    assert.equal(pdf.status,200);
    assert(Buffer.from(await pdf.arrayBuffer()).toString("ascii",0,5)==="%PDF-");
    for (const plus of ["+","%2B"]) {
      const r=await fetch(base+"/assets/RYN/Contrat%20LOCATION%20"+plus+"%20CGL/"+old,{redirect:"manual"});
      assert.equal(r.status,308);
      assert.equal(new URL(r.headers.get("location")!,base).pathname,path);
    }
  }
  console.log(paths.length+" pages, "+products.length+" produits, "+images.size+" sources images, profondeur "+Math.max(...reached.values())+", PDF, calculs et liens OK");
}
check().catch(e=>{ console.error(e); process.exitCode=1; });
