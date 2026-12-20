// Legătura site → ORDO, doar de pe serverul site-ului. Browserul nu vede niciodată
// adresa ORDO sau cheia. Prețurile, totalurile, locurile și numărul comenzii le dă ORDO.
//
// Variabile de mediu (Vercel, proiectul site-ului):
//   ORDO_API_URL        adresa ORDO (ex. https://ordo360.ro)
//   ORDO_API_KEY        aceeași valoare ca PRECOMENZI_SITE_KEY din ORDO
//   ORDO_SLUG           restaurantul în ORDO (ex. trilogy)
//   ORDO_VERCEL_BYPASS  doar pe Preview: trece de protecția Vercel a ORDO-ului de test

/** Starea meniurilor pentru client, fara cifre (le vede doar dispecerul). */
export type NivelMeniu = "din_timp" | "repede" | "ultimele" | "epuizat";
export const TEXT_NIVEL: Record<Exclude<NivelMeniu, "epuizat">, string> = {
  din_timp: "Comandă din timp",
  repede: "Se vinde repede",
  ultimele: "Ultimele porții de azi",
};

export function ordoConfigured(): boolean {
  return Boolean(process.env.ORDO_API_URL && process.env.ORDO_API_KEY && process.env.ORDO_SLUG);
}

function base(): string {
  return (process.env.ORDO_API_URL ?? "").trim().replace(/\/+$/, "");
}

/** Adresa publică a site-ului, pentru întoarcerea după plata cu cardul. */
function siteBase(req: Request): string {
  const h = req.headers;
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return host ? `${proto}://${host}` : "https://www.enjoytrilogy.ro";
}

function clientIp(req: Request): string {
  const h = req.headers;
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
}

/**
 * Cere ceva de la ORDO (rutele publice de precomenzi ale restaurantului).
 * Întoarce răspunsul ORDO așa cum e (status + JSON), ca să ajungă neschimbat la pagină.
 */
export async function ordo(
  req: Request,
  path: string,
  init: { method?: "GET" | "POST" | "PATCH" | "DELETE"; body?: unknown; sectiune?: "precomenzi" | "meniul-zilei" | "cont"; sesiune?: string | null } = {}
): Promise<Response> {
  if (!ordoConfigured()) {
    return Response.json({ ok: false, error: "Comenzile nu sunt încă deschise. Sună-ne la 0728 385 754." }, { status: 503 });
  }
  const headers: Record<string, string> = {
    "x-ordo-site-key": process.env.ORDO_API_KEY!,
    "x-client-ip": clientIp(req),
    "x-site-base": siteBase(req),
    accept: "application/json",
  };
  // Contul clientului: tokenul de sesiune din cookie-ul httpOnly al site-ului.
  if (init.sesiune) headers["x-customer-session"] = init.sesiune;
  if (process.env.ORDO_VERCEL_BYPASS) headers["x-vercel-protection-bypass"] = process.env.ORDO_VERCEL_BYPASS;
  if (init.body !== undefined) headers["content-type"] = "application/json";
  const url = `${base()}/api/public/${encodeURIComponent(process.env.ORDO_SLUG!)}/${init.sectiune ?? "precomenzi"}${path}`;
  try {
    const res = await fetch(url, {
      method: init.method ?? "GET",
      headers,
      body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
    const text = await res.text();
    let data: unknown;
    try {
      data = JSON.parse(text);
    } catch {
      console.error("[ordo] raspuns care nu e JSON", res.status, url, text.slice(0, 200));
      return Response.json({ ok: false, error: "Nu am putut ajunge la sistemul de comenzi. Încearcă din nou sau sună-ne la 0728 385 754." }, { status: 502 });
    }
    return Response.json(data, { status: res.status, headers: { "cache-control": "no-store" } });
  } catch (err) {
    console.error("[ordo] eroare", url, err);
    return Response.json({ ok: false, error: "Nu am putut ajunge la sistemul de comenzi. Încearcă din nou sau sună-ne la 0728 385 754." }, { status: 502 });
  }
}

/** Comutatorul conturilor clientilor: CONTURI_CLIENTI_ACTIVE=true arată Clubul Trilogy. */
export function conturiActive(): boolean {
  return process.env.CONTURI_CLIENTI_ACTIVE === "true";
}

/** Comutatorul meniului zilei: MENIUL_ZILEI_COMANDA_ACTIVA=true arată „Comandă online” pe /trilogy-box. */
export function comandaMeniulZileiActiva(): boolean {
  return process.env.MENIUL_ZILEI_COMANDA_ACTIVA === "true";
}

/** Comutatorul: SARBATORI_COMANDA_ACTIVA=true pe Vercel arată pagina de comandă în locul teaserului. */
export function comandaActiva(): boolean {
  return process.env.SARBATORI_COMANDA_ACTIVA === "true";
}

/**
 * E pornită plata online cu cardul în ORDO? Pentru anunțurile de pe site (bannerul de pe prima
 * pagină, pagina de sărbători). Rezultatul se ține 5 minute; la orice eroare răspunde „nu”,
 * ca să nu promitem plata cu cardul când nu merge.
 */
export async function plataOnlineActiva(): Promise<boolean> {
  if (!ordoConfigured()) return false;
  try {
    const headers: Record<string, string> = { "x-ordo-site-key": process.env.ORDO_API_KEY!, accept: "application/json" };
    if (process.env.ORDO_VERCEL_BYPASS) headers["x-vercel-protection-bypass"] = process.env.ORDO_VERCEL_BYPASS;
    const res = await fetch(`${base()}/api/public/${encodeURIComponent(process.env.ORDO_SLUG!)}/precomenzi`, {
      headers,
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return false;
    const d = (await res.json()) as { onlinePayment?: unknown };
    return d.onlinePayment === true;
  } catch {
    return false;
  }
}

/** Meniul zilei din ORDO, pentru pagina Trilogy Box (azi, următoarea zi de livrare, săptămâna). */
export interface MeniulZileiOrdo {
  ok: true;
  comandaActiva?: boolean;
  /** Comanda minimă în lei, din setările meniului zilei în ORDO (0 = fără minim). */
  comandaMinima?: number;
  plataOnline: boolean;
  urmatoareaZiCunoscuta?: boolean;
  inchideLa: string;
  deschideCuOZiInainteLa: string;
  zile: {
    ziua: string;
    titlu: string;
    deschis: boolean;
    mesaj: string;
    feluri: { tip: string; nume: string }[];
    preturi: { meniu: number; fel1: number; fel2: number };
    orase: { oras: string; meniuriRamase?: number | null; nivel?: NivelMeniu; epuizat?: boolean; deschis?: boolean }[];
    /** Azi, in ultima ora inainte de inchidere: minutele ramase de comandat. */
    minuteRamase?: number | null;
  }[];
  saptamana?: { ziua: string; titlu: string; inchisa: boolean; feluri: string[] }[];
  /** Ce s-a gătit în ultimele 4 săptămâni (fără azi), cel mai nou primul. */
  istoric?: { ziua: string; fel1: string | null; fel2: string | null; desert: string | null }[];
}

/**
 * Citește meniul zilei din ORDO pe serverul site-ului. Se ține 60 de secunde (cifrele de pe
 * oraș se schimbă cu fiecare comandă). La orice eroare întoarce null: pagina arată meniul vechi.
 */
export async function meniulZileiDinOrdo(): Promise<MeniulZileiOrdo | null> {
  if (!ordoConfigured()) return null;
  try {
    const headers: Record<string, string> = { "x-ordo-site-key": process.env.ORDO_API_KEY!, accept: "application/json" };
    if (process.env.ORDO_VERCEL_BYPASS) headers["x-vercel-protection-bypass"] = process.env.ORDO_VERCEL_BYPASS;
    const res = await fetch(`${base()}/api/public/${encodeURIComponent(process.env.ORDO_SLUG!)}/meniul-zilei`, {
      headers,
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    const d = (await res.json()) as MeniulZileiOrdo;
    return d?.ok ? d : null;
  } catch {
    return null;
  }
}
