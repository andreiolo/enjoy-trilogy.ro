import { comandaMeniulZileiActiva, type MeniulZileiOrdo } from "../sarbatori/lib/ordo";

// Pauza de sărbători a meniului zilei (23 decembrie 2026 – 3 ianuarie 2027).
// Se termină singură când ORDO deschide comenzile pentru 4 ianuarie sau, cel târziu, pe 4 ianuarie la 00:00.
const PAUZA_PANA_LA = new Date("2027-01-04T00:00:00+02:00");

/** Termenul comenzilor de Revelion: după el dispar bannerul și butoanele de Revelion. */
const REVELION_PANA_LA = new Date("2026-12-28T22:00:00+02:00");

export function revelionDeschis(): boolean {
  return process.env.SARBATORI_ACTIV === "true" && new Date() < REVELION_PANA_LA;
}

export function ePauzaSarbatori(m: MeniulZileiOrdo | null): boolean {
  if (new Date() >= PAUZA_PANA_LA) return false;
  const seComanda = comandaMeniulZileiActiva() && Boolean(m?.comandaActiva && m.zile.some((z) => z.deschis));
  return !seComanda;
}

export interface ZiProgram {
  ziua: string;
  /** Orele restaurantului; null = închis. */
  ore: string | null;
  nota?: string;
  tip?: "revelion" | "revenire";
}

const NORMAL = "09:30–22";

export const PROGRAM_SARBATORI: ZiProgram[] = [
  { ziua: "2026-12-23", ore: NORMAL },
  { ziua: "2026-12-24", ore: "până la 18" },
  { ziua: "2026-12-25", ore: null },
  { ziua: "2026-12-26", ore: "14–22" },
  { ziua: "2026-12-27", ore: NORMAL },
  { ziua: "2026-12-28", ore: NORMAL, nota: "Ultima zi de comenzi Revelion", tip: "revelion" },
  { ziua: "2026-12-29", ore: NORMAL },
  { ziua: "2026-12-30", ore: NORMAL, nota: "Ridicare și livrare Revelion", tip: "revelion" },
  { ziua: "2026-12-31", ore: "până la 18", nota: "Ridicare și livrare Revelion", tip: "revelion" },
  { ziua: "2027-01-01", ore: null },
  { ziua: "2027-01-02", ore: "14–22" },
  { ziua: "2027-01-03", ore: NORMAL },
  { ziua: "2027-01-04", ore: NORMAL, nota: "Revine meniul zilei", tip: "revenire" },
];
