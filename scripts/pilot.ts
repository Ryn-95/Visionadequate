import { chromium, expect } from "@playwright/test";
import { bodies, resolve, interview, budget } from "../src/lib/rental";
import { formatEuro } from "../src/lib/pricing";

async function main() {
  const baseURL = process.env.BASE_URL || "http://127.0.0.1:3197";
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM});
  try {
    for (const [i,id] of Array.from(bodies.entries())) {
      const page = await browser.newPage({ baseURL, viewport: {width: 360, height: 800} });
      page.setDefaultTimeout(5000);
      const issues: string[] = [];
      page.on("pageerror", e => issues.push(e.message));
      await page.route("**/*", route => route.request().url().startsWith(baseURL) ? route.continue() : route.abort());
      await page.goto("/");
      await page.getByRole("link", {name:/Interview à deux/}).first().click();
      const quote = budget(resolve(interview(id)));
      const row = page.locator("#interview tbody tr").nth(i);
      await expect(row).toContainText(formatEuro(quote.total) + " €");
      await row.getByText("Choisir cette configuration").click();
      await page.getByLabel("Date de début").fill("2030-01-31");
      await expect(page.locator("main [role=alert]")).toBeVisible();
      await page.getByLabel("Date de fin").fill("2030-01-31");
      await page.getByRole("button", { name: /Ajouter la sélection/ }).click();
      await page.waitForURL("**/devis");
      await expect(page.locator("#quote-date-start")).toHaveValue("2030-01-31");
      await expect(page.locator("main")).toContainText(formatEuro(quote.total)+"€");
      if (id === "sony-fx3") await expect(page.locator("main")).toContainText("En location");
      await page.getByText("Étape suivante").click();
      await page.getByLabel("Nom", {exact:true}).fill("Essai local");
      const pdf = page.waitForEvent("download");
      await page.getByRole("button", {name:"PDF",exact:true}).click();
      const file = await pdf;
      if (process.env.EVIDENCE) await file.saveAs(process.env.EVIDENCE + "/" + id + ".pdf");
      const recap = decodeURIComponent((await page.getByText("Ouvrir mon e-mail").getAttribute("href")) || "");
      expect(recap).toContain(formatEuro(quote.total)+" €");
      expect(recap).toContain(formatEuro(quote.fees)+" €");
      expect(issues).toEqual([]);
      console.log(id, quote, "PDF, dates et e-mail OK");
      await page.close();
    }
  } finally { await browser.close(); }
}
main().catch(e => { console.error(e); process.exitCode = 1; });
