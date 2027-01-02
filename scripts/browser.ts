import { chromium, expect } from "@playwright/test";
import { groups } from "../src/data/rentals";
import { products } from "../src/data/products";
import { statusLabel, label, budget, bodies, interview, resolve } from "../src/lib/rental";
import { formatEuro } from "../src/lib/pricing";

async function run() {
  const baseURL=process.env.BASE_URL || "http://127.0.0.1:3197";
  if(!["localhost","127.0.0.1"].includes(new URL(baseURL).hostname)) throw Error("Serveur local requis");
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
  const errors:string[]=[];
  const observed:string[]=[];
  const create=async(width:number)=>{
    const page=await browser.newPage({baseURL,viewport:{width,height:840}});
    page.setDefaultTimeout(4800);
    page.on("pageerror",e=>errors.push(e.message));
    await page.route("**/*",route=>new URL(route.request().url()).origin===baseURL ? route.continue() : route.abort());
    return page;
  };
  try {
    for(const width of [360,390,768,1440]) {
      const p=await create(width);
      for(const path of ["/","/catalogue","/location/objectifs-photo","/catalogue/sony-fx3","/preparer-tournage","/devis","/photographe-mariage-val-doise","/tarifs"]) {
        await p.goto(path);
        await expect(p.locator("h1")).toBeVisible();
        await p.evaluate(()=>document.fonts.ready.then(()=>true));
        const layout=await p.evaluate(()=>[
          document.documentElement.scrollWidth,
          ...Array.from(document.querySelectorAll("main button, main select, main td, main th, main input")).filter(el=>{
            const b=el.getBoundingClientRect();
            return b.width && (b.left< -1 || b.right>innerWidth+1);
          }).map(el=>el.outerHTML.slice(0,90)),
        ]);
        expect(layout,path+" @"+width).toEqual([width]);
        if(path==="/" && width<768) {
          const menu=p.locator("header button");
          await menu.focus(); await p.keyboard.press("Enter");
          await expect(p.locator("#menu-mobile")).toBeVisible();
          await p.keyboard.press("Tab"); await p.keyboard.press("Escape");
          await expect(menu).toBeFocused();
          await expect(p.locator("#menu-mobile")).toBeHidden();
        }
        if (path === "/") {
          const hero = p.locator("main > section").first();
          await expect(hero.locator("a")).toHaveCount(1);
          await expect(hero.locator("a")).toHaveAttribute("href", "/catalogue");
          await expect(hero.locator("a")).toBeInViewport();
          await expect(hero.locator("img")).toBeInViewport({ ratio: 0.9 });
          await expect(p.getByRole("link", { name: /Interview à deux/ })).toHaveAttribute("href", "/preparer-tournage#interview");
          await expect(hero.locator("h1")).toHaveText("Location de matériel photo et vidéo à Garges-lès-Gonesse (Val-d’Oise, 95)");
          const links = p.locator('main a[href^="/location/"]');
          await expect(links).toHaveCount(groups.length);
          for (const link of await links.all()) await expect(link).toBeVisible();
          const budgetPanel = p.locator("main details").filter({ hasText: "Exemple de budget matériel" });
          const toggle = budgetPanel.locator("summary");
          const kit = budgetPanel.locator("a");
          await expect(kit).toHaveCount(3);
          await expect(kit.first()).toBeHidden();
          await toggle.press("Enter");
          await expect(kit.first()).toBeVisible();
          await p.keyboard.press("Tab");
          await expect(kit.first()).toBeFocused();
          await toggle.press("Space");
          await expect(kit.first()).toBeHidden();
          await expect(p.locator("#retrait")).toBeHidden();
          await p.locator('footer a[href="#retrait"]').click();
          await expect(p.locator("#retrait")).toBeInViewport();
          await expect(p.locator("#retrait a[href$='.pdf']")).toHaveCount(2);
        }
        if (path === "/catalogue") {
          const nav = p.locator('nav[aria-label="Location par catégorie"]');
          await expect(nav.locator("a")).toHaveCount(groups.length);
          await expect(nav).toBeHidden();
          const guides = p.locator("main details").filter({ has: nav }).locator("summary");
          await guides.press("Enter");
          await expect(nav).toBeVisible();
          await p.keyboard.press("Tab");
          await expect(nav.locator("a").first()).toBeFocused();
          await guides.press("Space");
          await expect(nav).toBeHidden();
        }
        if(path==="/devis") await expect(p.getByText("Étape suivante")).toBeDisabled();
        if(path==="/preparer-tournage") {
          await expect(p.locator("tbody tr")).toHaveCount(3);
          await p.locator("#mouvement a[href='#selection']").first().click();
          await expect(p.locator("#selection input[type=checkbox]")).toHaveCount(1);
          await p.locator("#nuit a[href='#selection']").first().click();
          await expect(p.locator("#selection input[type=checkbox]")).toHaveCount(2);
          await p.locator("#selection select").selectOption("sony-16-35-gm");
          await p.locator("#selection input[type=checkbox]").first().uncheck();
          await expect(p.locator("#selection")).toContainText(formatEuro(resolve(["sony-16-35-gm"])[0].pricePerDay)+" € par jour");
        }
        if(path==="/tarifs") {
          await p.getByLabel("Nom",{exact:true}).fill("Essai local");
          const email=p.getByLabel("E-mail",{exact:true});
          await email.fill("incorrect");
          const send=p.getByRole("button",{name:"Envoyer par email"});
          await expect(send).toBeDisabled();
          await email.fill("test@example.invalid");
          await expect(send).toBeEnabled();
        }
        if(process.env.EVIDENCE && ["/preparer-tournage","/catalogue/sony-fx3","/location/objectifs-photo"].includes(path)) {
          await p.screenshot({fullPage:true,path:process.env.EVIDENCE+"/ecrans/"+width+path.replaceAll("/","_")+".png"});
        }
      }
      console.log(width,"px, 8 écrans, menus, scénarios, formulaire OK");
      await p.close();
    }
    const p=await create(390);
    await p.goto("/preparer-tournage");
    await p.locator('main a[href="/#retrait"]').click();
    await expect(p.locator("#retrait")).toBeInViewport();
    await p.exposeFunction("observeEvent",(s:string)=>observed.push(s));
    await p.addInitScript(()=>{
      sessionStorage.setItem("va:test","1");
      window.addEventListener("va:measure",(e)=>{
        const data=(e as CustomEvent).detail;
        (window as unknown as {observeEvent:(s:string)=>void}).observeEvent(JSON.stringify(data));
      });
    });
    await p.goto("/catalogue");
    const search=p.locator('input[aria-label="Rechercher un modèle"]:visible').first();
    await search.fill("nexistepas");
    await expect(p.getByText(/Aucune référence/)).toBeVisible();
    await search.fill("Alpha 7 IV");
    await p.locator('main a[href="/catalogue/sony-a7iv"]').first().click();
    await p.getByRole("button",{name:"Ajouter au devis"}).click();
    await expect(p.getByRole("button",{name:"Ajouté au devis"})).toBeDisabled();
    await p.reload();
    await expect(p.getByRole("button",{name:"Déjà au devis"})).toBeDisabled();
    await p.goBack();
    await expect(search).toHaveValue("Alpha 7 IV");
    await p.goto("/location/objectifs-photo");
    const options=p.locator("#choix select");
    await options.first().selectOption("sony-a7iv");
    await options.nth(1).selectOption("Sport");
    await expect(p.locator('#choix a[href*="canon-rf"]')).toHaveCount(0);
    await expect(p.locator("#choix")).toContainText("Aucun 70-200 mm confirmé");
    await options.first().selectOption("Canon RF");
    await p.locator('#choix a[href*="canon-rf-70"]').click();
    await expect(p.locator("main [role=alert]")).toContainText("incompatible");
    await p.goto("/catalogue/sony-14mm-gm");
    await expect(p.getByRole("button",{name:"Demander une autre date"})).toBeEnabled();
    await p.goto("/preparer-tournage");
    await p.locator("#interview tbody tr").first().getByRole("link",{name:/Choisir cette/}).click();
    await expect(p.locator("#selection")).toContainText("1 référence(s) déjà au devis");
    await p.getByLabel("Date de début").fill("2027-03-26");
    await p.getByLabel("Date de fin").fill("2027-03-25");
    const add=p.getByRole("button",{name:/Ajouter la sélection/});
    await expect(add).toBeDisabled();
    await p.getByLabel("Date de fin").fill("2027-03-29");
    await add.click();
    await p.waitForURL("**/devis");
    const items=resolve(interview(bodies[0]));
    const [body,,mic]=items;
    await expect(p.locator("main")).toContainText(formatEuro(budget(items,4).total)+"€");
    await p.getByLabel("Augmenter "+body.model).click();
    await expect(p.locator("main")).toContainText(formatEuro(budget([...items,body],4).total)+"€");
    await p.getByLabel("Retirer "+mic.model).click();
    await p.reload();
    await expect(p.locator("main")).toContainText(formatEuro(budget([body,body,items[1]],4).total)+"€");
    await p.getByText("Étape suivante").click();
    await p.getByLabel("E-mail",{exact:true}).fill("invalide");
    const pdf=p.getByRole("button",{name:"PDF",exact:true});
    await expect(pdf).toBeDisabled();
    await p.getByLabel("E-mail",{exact:true}).fill("test@example.invalid");
    const downloaded=p.waitForEvent("download");
    await pdf.click();
    const file=await downloaded;
    if(process.env.EVIDENCE) await file.saveAs(process.env.EVIDENCE+"/weekend.pdf");
    const email=p.getByText("Ouvrir mon e-mail");
    await expect(email).toBeVisible();
    await email.evaluate(el=>el.addEventListener("click",e=>e.preventDefault(),{once:true}));
    await email.click();
    await expect.poll(()=>observed.filter(s=>s.includes("quote_contact_click")).length).toBe(1);
    const events=observed.map(s=>JSON.parse(s));
    for(const [name,n] of Object.entries({view_item:3,begin_quote:1,add_to_quote:3,quote_pdf_generated:1,select_item:1,compare_models:1,check_compatibility:3}))
      expect(events.filter(e=>e.name===name),name).toHaveLength(n);
    for(const event of events) for (const key of Object.keys(event))
      expect(["name","activity","family","id","usage","channel"]).toContain(key);
    expect(observed.join("")).not.toMatch(/invalid|mailto|weekend|lead_received|booking_confirmed/);
    await p.close();
    const blocked=await create(360);
    await blocked.addInitScript(`
      for(const k of ["localStorage","sessionStorage"]) Object.defineProperty(window,k,{get:()=>{throw new DOMException("refus","SecurityError");}});
    `);
    await blocked.goto("/preparer-tournage");
    await expect(blocked.locator("#selection")).toContainText("Stockage refusé");
    await blocked.getByRole("button",{name:/Ajouter la sélection/}).click();
    await blocked.waitForURL("**/devis");
    await expect(blocked.locator("main")).toContainText(formatEuro(budget(items).total)+"€");
    const all=await create(360);
    await all.goto("/catalogue");
    await all.evaluate(ids=>localStorage.setItem("vision_adequate_cart",JSON.stringify(ids.map(id=>({id,quantity:1,pricePerDay:9999})))),products.map(p=>p.id));
    await all.goto("/devis");
    await expect(all.getByLabel(/^Retirer /)).toHaveCount(products.length);
    await expect(all.locator("main")).toContainText(formatEuro(budget(products).total)+"€");
    await all.getByText("Étape suivante").click();
    const proof=all.waitForEvent("download");
    await all.getByRole("button",{name:"PDF",exact:true}).click();
    const pdfAll=await proof;
    if(process.env.EVIDENCE) await pdfAll.saveAs(process.env.EVIDENCE+"/parc-test.pdf");
    const recap=decodeURIComponent((await all.getByText("Ouvrir mon e-mail").getAttribute("href")) || "");
    for(const product of products) {
      expect(recap).toContain(label(product)+" · "+formatEuro(product.pricePerDay)+" €/jour · "+statusLabel(product));
      if(product.included) expect(recap).toContain(product.included);
      await all.goto("/catalogue/"+product.id);
      await expect(all.getByRole("button",{name:"Déjà au devis"})).toBeDisabled();
      expect(await all.evaluate(()=>document.documentElement.scrollWidth),product.id).toBe(360);
      const gallery=product.gallery??[product.imageUrl];
      for(const [j,src] of gallery.entries()) {
        if(j) await all.getByLabel("Image suivante").click();
        const img=all.locator('main img[alt*="– vue '+(j+1)+'"]');
        await expect.poll(()=>img.evaluate(el=>(el as HTMLImageElement).naturalWidth),{message:src}).toBeGreaterThan(0);
        const u=new URL((await img.getAttribute("src"))!, baseURL);
        expect(decodeURIComponent(u.searchParams.get("url") || u.pathname)).toEqual(src);
      }
    }
    console.log(products.length,"fiches, galeries, ancien panier, PDF et récapitulatif vérifiés");
    expect(errors).toEqual([]);
    console.log("Retour, dates, panier, compatibilité, stockage refusé, PDF, événements et absence de doublons OK");
  } finally { await browser.close(); }
}
run().catch(e=>{console.error(e);process.exitCode=1;});
