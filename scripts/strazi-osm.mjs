#!/usr/bin/env node
// Generează src/app/sarbatori/lib/strazi.json cu numele străzilor din Valea Jiului,
// din API-ul principal OpenStreetMap (api.openstreetmap.org). Fără dependențe:
//   node scripts/strazi-osm.mjs
// Date: © OpenStreetMap contributors, ODbL.
//
// Cum funcționează: ia poligonul fiecărei localități (limita administrativă
// admin_level 8 din județul Hunedoara; pentru Lonea, poligonul de cartier din
// Petrila), descarcă zona în pătrate mici cu /api/0.6/map și păstrează drumurile
// cu nume care au cel puțin un nod în interiorul poligonului.

import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const API = "https://api.openstreetmap.org/api/0.6";
const OUT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../src/app/sarbatori/lib/strazi.json",
);
const HIGHWAY =
  /^(trunk|primary|secondary|tertiary|unclassified|residential|living_street|service|pedestrian|road)$/;

// ID-urile OSM ale limitelor. Scriptul verifică numele la fiecare rulare.
const ZONE = [
  { nume: "Vulcan", tip: "relation", id: 10493445 },
  { nume: "Lupeni", tip: "relation", id: 10493446 },
  { nume: "Uricani", tip: "relation", id: 10493447 },
  { nume: "Aninoasa", tip: "relation", id: 10493448 },
  { nume: "Petroșani", tip: "relation", id: 10493444 },
  { nume: "Petrila", tip: "relation", id: 10493449 },
  // Lonea face parte din Petrila; OSM are un poligon separat (place=neighbourhood).
  { nume: "Lonea", tip: "way", id: 210745456 },
];

const TILE = 0.05; // grade; pătratele se împart singure dacă au prea multe noduri
const PAUZA = 1500; // ms între cereri, ca să nu încărcăm API-ul

// Nume care clar nu sunt străzi (parcări, poduri, autogări).
const NU_E_STRADA = /^(parcare|pod|autogara)\b/i;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function get(url) {
  for (let incercare = 1; incercare <= 5; incercare++) {
    let res;
    try {
      res = await fetch(url, {
        headers: { "User-Agent": "strazi-osm-script/1.0", Accept: "application/json" },
        signal: AbortSignal.timeout(120_000),
      });
    } catch (err) {
      console.warn(`  eroare rețea (${err.cause?.code ?? err.name}), reîncerc…`);
      await sleep(5000 * incercare);
      continue;
    }
    if (res.ok) return { ok: true, data: await res.json() };
    if (res.status === 400 || res.status === 509) return { ok: false, status: res.status };
    if ([429, 500, 502, 503, 504].includes(res.status)) {
      console.warn(`  HTTP ${res.status}, reîncerc…`);
      await sleep(10_000 * incercare);
      continue;
    }
    throw new Error(`OSM API HTTP ${res.status} pentru ${url}`);
  }
  throw new Error(`OSM API: prea multe reîncercări pentru ${url}`);
}

// Poligonul unei zone ca listă de segmente (ray casting merge și fără asamblarea inelelor).
async function poligon(zona) {
  const r = await get(`${API}/${zona.tip}/${zona.id}/full.json`);
  if (!r.ok) throw new Error(`${zona.nume}: nu pot descărca limita (HTTP ${r.status})`);
  const els = r.data.elements;
  const noduri = new Map(els.filter((e) => e.type === "node").map((e) => [e.id, e]));
  const cai = new Map(els.filter((e) => e.type === "way").map((e) => [e.id, e]));
  const principal = els.find((e) => e.type === zona.tip && e.id === zona.id);
  const nume = principal?.tags?.name;
  if (nume !== zona.nume) throw new Error(`${zona.nume}: ${zona.tip}/${zona.id} se numește „${nume}”`);

  const ids =
    zona.tip === "way"
      ? [zona.id]
      : principal.members
          .filter((m) => m.type === "way" && (m.role === "outer" || m.role === "inner" || m.role === ""))
          .map((m) => m.ref);
  const segmente = [];
  for (const wid of ids) {
    const w = cai.get(wid);
    if (!w) continue;
    for (let i = 1; i < w.nodes.length; i++) {
      const a = noduri.get(w.nodes[i - 1]);
      const b = noduri.get(w.nodes[i]);
      if (a && b) segmente.push([a.lon, a.lat, b.lon, b.lat]);
    }
  }
  if (segmente.length < 3) throw new Error(`${zona.nume}: limită fără geometrie`);
  const xs = segmente.flatMap((s) => [s[0], s[2]]);
  const ys = segmente.flatMap((s) => [s[1], s[3]]);
  return {
    segmente,
    bbox: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)],
  };
}

function inauntru(poly, lon, lat) {
  const [x0, y0, x1, y1] = poly.bbox;
  if (lon < x0 || lon > x1 || lat < y0 || lat > y1) return false;
  let in_ = false;
  for (const [ax, ay, bx, by] of poly.segmente) {
    if (ay > lat !== by > lat && lon < ((bx - ax) * (lat - ay)) / (by - ay) + ax) in_ = !in_;
  }
  return in_;
}

// Pătratul atinge vreun poligon? (colț în poligon sau vârf de poligon în pătrat)
function atinge(polys, [x0, y0, x1, y1]) {
  return polys.some(
    (p) =>
      !(x1 < p.bbox[0] || x0 > p.bbox[2] || y1 < p.bbox[1] || y0 > p.bbox[3]) &&
      ([[x0, y0], [x0, y1], [x1, y0], [x1, y1], [(x0 + x1) / 2, (y0 + y1) / 2]].some(([x, y]) =>
        inauntru(p, x, y),
      ) ||
        p.segmente.some(([ax, ay]) => ax >= x0 && ax <= x1 && ay >= y0 && ay <= y1)),
  );
}

const noduri = new Map(); // id -> [lon, lat]
const drumuri = new Map(); // id -> { name, nodes }

async function descarca([x0, y0, x1, y1], adancime = 0) {
  const bbox = [x0, y0, x1, y1].map((v) => v.toFixed(5)).join(",");
  await sleep(PAUZA);
  const r = await get(`${API}/map.json?bbox=${bbox}`);
  if (!r.ok) {
    if (adancime >= 4) throw new Error(`Pătratul ${bbox} e prea dens chiar și împărțit`);
    const mx = (x0 + x1) / 2;
    const my = (y0 + y1) / 2;
    for (const t of [[x0, y0, mx, my], [mx, y0, x1, my], [x0, my, mx, y1], [mx, my, x1, y1]]) {
      await descarca(t, adancime + 1);
    }
    return;
  }
  for (const e of r.data.elements) {
    if (e.type === "node") noduri.set(e.id, [e.lon, e.lat]);
    else if (e.type === "way" && e.tags?.name && HIGHWAY.test(e.tags.highway ?? "")) {
      drumuri.set(e.id, { name: e.tags.name, nodes: e.nodes });
    }
  }
}

function curata(nume) {
  const set = new Set();
  for (const n of nume) {
    const s = n.trim().replace(/\s+/g, " ");
    if (!s || !/\p{L}/u.test(s)) continue; // doar cifre/simboluri – nu e stradă
    if (NU_E_STRADA.test(s)) continue;
    set.add(s);
  }
  return [...set].sort((a, b) => a.localeCompare(b, "ro"));
}

// 1. Limitele
const polys = [];
for (const z of ZONE) {
  console.log(`→ limita ${z.nume}`);
  polys.push(await poligon(z));
  await sleep(PAUZA);
}

// 2. Datele, pe pătrate care ating cel puțin o limită
const [X0, Y0, X1, Y1] = [
  Math.min(...polys.map((p) => p.bbox[0])),
  Math.min(...polys.map((p) => p.bbox[1])),
  Math.max(...polys.map((p) => p.bbox[2])),
  Math.max(...polys.map((p) => p.bbox[3])),
];
const patrate = [];
for (let x = X0; x < X1; x += TILE) {
  for (let y = Y0; y < Y1; y += TILE) {
    const t = [x, y, Math.min(x + TILE, X1), Math.min(y + TILE, Y1)];
    if (atinge(polys, t)) patrate.push(t);
  }
}
console.log(`→ descarc ${patrate.length} pătrate`);
for (const [i, t] of patrate.entries()) {
  await descarca(t);
  if ((i + 1) % 10 === 0) console.log(`  ${i + 1}/${patrate.length}`);
}

// 3. Clasificare
const localitati = {};
ZONE.forEach((z, i) => {
  const p = polys[i];
  const nume = [];
  for (const d of drumuri.values()) {
    if (d.nodes.some((id) => noduri.has(id) && inauntru(p, ...noduri.get(id)))) nume.push(d.name);
  }
  localitati[z.nume] = curata(nume);
  console.log(`${z.nume}: ${localitati[z.nume].length} străzi`);
});

for (const [oras, lista] of Object.entries(localitati)) {
  if (lista.length < 5) throw new Error(`${oras}: doar ${lista.length} străzi – verifică datele`);
}

const out = {
  sursa: "© OpenStreetMap contributors, ODbL",
  generat: new Date().toISOString(),
  localitati,
};
await writeFile(OUT, JSON.stringify(out, null, 2) + "\n", "utf8");
console.log(`Scris: ${path.relative(process.cwd(), OUT)}`);
