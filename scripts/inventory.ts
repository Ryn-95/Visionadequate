import { existsSync } from "node:fs";
import { products } from "../src/data/products";
import { groups } from "../src/data/rentals";
import { bodies, exampleFor, scenarios, conflicts, interview, resolve } from "../src/lib/rental";
import { advice } from "../src/data/productAdvice";
import assert from "node:assert/strict";

export function validate(pool = products) {
  const ids = pool.map(p => p.id);
  assert.equal(new Set(ids).size, ids.length, "Identifiants dupliqués");
  assert.equal(new Set(groups.map(g => g.slug)).size, groups.length);
  for (const p of pool) {
    assert(p.id === p.slug && /^[a-z0-9-]+$/.test(p.id) && p.model && p.brand, p.id);
    assert(p.pricePerDay > 0 && p.agencyFee >= 0 && p.agencyFee <= p.pricePerDay &&
      [p.pricePerDay, p.agencyFee].every(n => Number.isSafeInteger(Math.round(n*100)) && Math.round(n*100)/100 === n), p.id + " tarif");
    assert(!(p.status && p.available), p.id + " statut contradictoire");
    assert(groups.filter(g => g.key === p.category).length === 1 && advice[p.id], p.id);
    resolve(advice[p.id][1], pool);
    for (const path of [p.imageUrl, ...p.gallery ?? []]) {
      assert(path && existsSync("public" + path), p.id + " " + path);
    }
    if (p.check) console.warn(p.id, p.check);
  }
  for (const g of groups) assert(pool.some(p => p.category === g.key), g.slug);
  for (const selection of [...groups.map(g => g.selection), ...bodies.map(interview), ...scenarios.flatMap(s => s.variants), ...pool.map(p => exampleFor(p)?.parts.map(v => v.id) ?? [])]) {
    assert.equal(new Set(selection).size, selection.length);
    assert.deepEqual(conflicts(resolve(selection, pool)), []);
  }
}
validate();
console.log(products.length + " fiches contrôlées");
