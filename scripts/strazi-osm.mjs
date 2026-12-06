#!/usr/bin/env node
// Generează src/app/sarbatori/lib/strazi.json cu numele străzilor din Valea Jiului,
// din OpenStreetMap (Overpass API). Fără dependențe: `node scripts/strazi-osm.mjs`.
// Date: © OpenStreetMap contributors, ODbL.

import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const ENDPOINT = "https://overpass-api.de/api/interpreter";
const OUT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../src/app/sarbatori/lib/strazi.json",
);
const ORASE = ["Vulcan", "Lupeni", "Uricani", "Aninoasa", "Petroșani", "Petrila"];
const HIGHWAY =
  "^(trunk|primary|secondary|tertiary|unclassified|residential|living_street|service|pedestrian|road)$";
// Județul Hunedoara (admin_level 4) – restrânge căutarea ca să evităm omonime.
const JUDET = 'area["boundary"="administrative"]["admin_level"="4"]["name"~"Hunedoara"]->.j;';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function overpass(query) {
  for (let incercare = 1; incercare <= 6; incercare++) {
    let res;
    try {
      res = await fetch(ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent": "strazi-osm-script/1.0",
      },
      body: new URLSearchParams({ data: query }),
      });
    } catch (err) {
      const asteapta = 10_000 * incercare;
      console.warn(`  eroare rețea (${err.cause?.code ?? err.message}), reîncerc peste ${asteapta / 1000}s…`);
      await sleep(asteapta);
      continue;
    }
    if (res.ok) return res.json();
    if ([429, 502, 503, 504].includes(res.status)) {
      const asteapta = 10_000 * incercare;
      console.warn(`  HTTP ${res.status}, reîncerc peste ${asteapta / 1000}s…`);
      await sleep(asteapta);
      continue;
    }
    throw new Error(`Overpass HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`);
  }
  throw new Error("Overpass: prea multe reîncercări");
}

const esc = (s) => s.replace(/\\/g, "\\\\").replace(/"/g, '\\"');

function curata(elements) {
  const nume = new Set();
  for (const el of elements) {
    const n = el.tags?.name?.trim().replace(/\s+/g, " ");
    if (!n) continue;
    if (!/\p{L}/u.test(n)) continue; // doar cifre/simboluri – nu e stradă
    nume.add(n);
  }
  return [...nume].sort((a, b) => a.localeCompare(b, "ro"));
}

// Străzi dintr-o zonă dată de un filtru pe relații (boundary/place) din județ.
async function strazi(relFilter) {
  const q = `[out:json][timeout:90];${JUDET}
rel(area.j)${relFilter};
map_to_area->.a;
way(area.a)["highway"~"${HIGHWAY}"]["name"];
out tags;`;
  const data = await overpass(q);
  return curata(data.elements ?? []);
}

const localitati = {};
for (const oras of ORASE) {
  console.log(`→ ${oras}`);
  localitati[oras] = await strazi(
    `["boundary"="administrative"]["admin_level"="8"]["name"="${esc(oras)}"]`,
  );
  console.log(`  ${localitati[oras].length} străzi`);
  await sleep(5000);
}

// Lonea: face parte din Petrila. Dacă OSM are o delimitare separată (poligon), o folosim.
console.log("→ Lonea");
let lonea = await strazi(
  '["name"="Lonea"][~"^(boundary|place)$"~"."]',
);
if (lonea.length === 0) {
  console.log("  fără delimitare separată în OSM – folosesc lista Petrila");
  lonea = localitati["Petrila"];
} else {
  console.log(`  delimitare proprie: ${lonea.length} străzi`);
}
localitati["Lonea"] = lonea;

for (const [oras, lista] of Object.entries(localitati)) {
  if (lista.length < 5) throw new Error(`${oras}: doar ${lista.length} străzi – verifică interogarea`);
}

const out = {
  sursa: "© OpenStreetMap contributors, ODbL",
  generat: new Date().toISOString(),
  localitati,
};
await writeFile(OUT, JSON.stringify(out, null, 2) + "\n", "utf8");
console.log(`Scris: ${path.relative(process.cwd(), OUT)}`);
