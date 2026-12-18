// Tipurile și apelurile contului, folosite din pagini (browser). Totul trece prin /api/cont/...
import { TARI, type ValTelefon } from "../sarbatori/Telefon";

export interface AdresaCont { id: string; eticheta: string | null; oras: string; adresa: string; observatii: string | null }
export interface ComandaCont {
  numar: string; ziua: string | null; interval: string | null; oras: string | null; ridicare: boolean;
  stare: string; platita: boolean; plataCard: boolean; total: number; produse: string;
}
export interface ContClient {
  email: string | null; nume: string | null; telefon: string | null;
  ziNastere: { zi: number; luna: number } | null; oferte: boolean; deCompletat: boolean; cuGoogle: boolean;
  adrese: AdresaCont[]; comenzi: ComandaCont[];
}
export interface RaspunsEu { ok: true; cont: ContClient; orase: string[] }

export async function api<T = { ok: true }>(ruta: string, method: "GET" | "POST" | "PATCH" | "DELETE" = "GET", body?: unknown): Promise<(T & { ok: true }) | { ok: false; error: string; status: number }> {
  try {
    const r = await fetch(`/api/cont/${ruta}`, {
      method,
      cache: "no-store",
      headers: body !== undefined ? { "content-type": "application/json" } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok || !d?.ok) return { ok: false, error: d?.error ?? "Ceva n-a mers. Încearcă din nou.", status: r.status };
    return d as T & { ok: true };
  } catch {
    return { ok: false, error: "Nu am putut ajunge la server. Verifică internetul.", status: 0 };
  }
}

/** Telefonul salvat în cont („0722…” sau „+39…”) înapoi în câmpul de telefon. */
export function valTelefonDin(tel: string | null): ValTelefon {
  const t = (tel ?? "").replace(/\s/g, "");
  if (!t.startsWith("+")) return { tara: "RO", numar: t };
  const cifre = t.slice(1);
  const tara = [...TARI].sort((a, b) => b.prefix.length - a.prefix.length).find((x) => cifre.startsWith(x.prefix));
  return tara ? { tara: tara.cod, numar: cifre.slice(tara.prefix.length) } : { tara: "RO", numar: t };
}

export const LUNI = ["ianuarie", "februarie", "martie", "aprilie", "mai", "iunie", "iulie", "august", "septembrie", "octombrie", "noiembrie", "decembrie"];
export const telefonAscuns = (t: string | null) => {
  const d = (t ?? "").replace(/\s/g, "");
  return d.length > 6 ? `${d.slice(0, 4)} ··· ${d.slice(-3)}` : d;
};
export const initiala = (n: string | null) => (n ?? "?").trim().charAt(0).toUpperCase() || "?";
