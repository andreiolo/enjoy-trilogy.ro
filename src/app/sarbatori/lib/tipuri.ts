// Datele pe care ORDO le dă pagina de comandă (copie a tipurilor publice din ORDO)
// și calculele mici de afișare. Prețurile și totalurile reale le calculează ORDO.

export type Mod = "pickup" | "delivery";

export interface Produs {
  id: string;
  groupName: string;
  variantLabel: string;
  description: string | null;
  price: number;
  allergens: string[];
  allergensNote: string | null;
  netWeightG: number | null;
  imageUrl: string | null;
  category?: string | null;
  shortDescription?: string | null;
  packageItems: { campaign_product_id: string; qty: number }[] | null;
  remainingByDate: Record<string, number>;
}

export interface Interval {
  id: string;
  date: string;
  start: string;
  end: string;
  mode: Mod;
  zones: string[];
  remaining: number | null;
  max: number | null;
}

export interface Localitate {
  name: string;
  route: "A" | "E" | "W";
  fee: number;
  freeOver: number | null;
}

export interface Campanie {
  id: string;
  slug: string;
  name: string;
  orderDeadline: string;
  pickupAddress: string | null;
  termsUrl: string | null;
  payInStoreAvailable: boolean;
  payInStoreDays: number;
  zones: Localitate[];
  products: Produs[];
  slots: Interval[];
}

export interface DateSarbatori {
  tenantName: string;
  logoUrl: string | null;
  onlinePayment: boolean;
  closings?: Record<string, string>;
  info: { legalName: string; cui: string | null; regCom: string | null; address: string | null; phone: string | null; websiteUrl: string | null };
  campaigns: Campanie[];
}

export type RaspunsComanda =
  | { ok: true; kind: "redirect"; redirectUrl: string; sessionId: string }
  | { ok: true; kind: "reserved"; orderNumber: string; payBy: string; sessionId: string }
  | { ok: false; error: string; productId?: string; left?: number };

export interface ComandaMea {
  number: string;
  state: "due" | "paid" | "done" | "cancelled";
  firstName: string;
  campaignName: string;
  mode: Mod;
  date: string;
  start: string;
  end: string;
  where: string;
  dueAt: string | null;
  items: { qty: number; name: string; variant: string; total: number }[];
  deliveryFee: number;
  total: number;
  canPayOnline: boolean;
}

const TZ = "Europe/Bucharest";

export const lei = (n: number) => `${n.toLocaleString("ro-RO", { maximumFractionDigits: 2 })} lei`;

/** "PS-2026-0013" -> "13" */
export const nrScurt = (n: string) => String(Number(n.split("-").pop() ?? n) || n);

const ora = (t: string) => t.slice(0, 5).replace(/^0/, "").replace(/:00$/, "");
/** "10:00", "13:00" -> "10–13"; "09:00", "11:30" -> "9–11:30" */
export const interval = (start: string, end: string) => `${ora(start)}–${ora(end)}`;
/** "între 13:00 și 16:00" */
export const intre = (start: string, end: string) => `între ${start.slice(0, 5).replace(/^0/, "")} și ${end.slice(0, 5).replace(/^0/, "")}`;

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
/** "2026-12-23" -> "Miercuri, 23 dec." */
export const ziScurta = (iso: string) => {
  const d = new Date(`${iso}T12:00:00Z`);
  return `${cap(d.toLocaleDateString("ro-RO", { weekday: "long", timeZone: TZ }))}, ${d.toLocaleDateString("ro-RO", { day: "numeric", month: "short", timeZone: TZ })}`;
};
/** "2026-12-23" -> "miercuri, 23 decembrie" */
export const ziLunga = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("ro-RO", { weekday: "long", day: "numeric", month: "long", timeZone: TZ });
/** Moment ISO -> "20 decembrie" */
export const dataLunga = (iso: string) => new Date(iso).toLocaleDateString("ro-RO", { day: "numeric", month: "long", timeZone: TZ });
/** Moment ISO -> "sâmbătă, 5 decembrie, ora 22:00" */
export const termen = (iso: string) => {
  const d = new Date(iso);
  return `${d.toLocaleDateString("ro-RO", { weekday: "long", day: "numeric", month: "long", timeZone: TZ })}, ora ${d.toLocaleTimeString("ro-RO", { hour: "2-digit", minute: "2-digit", timeZone: TZ })}`;
};
export const telefonFrumos = (p: string | null | undefined) => {
  const d = String(p ?? "").replace(/\D/g, "").replace(/^40/, "0");
  return d.length === 10 ? `${d.slice(0, 4)} ${d.slice(4, 7)} ${d.slice(7)}` : String(p ?? "");
};

function oraRomaniei(date: string, time: string): Date {
  const guess = new Date(`${date}T${time}:00Z`);
  const asRo = new Date(guess.toLocaleString("en-US", { timeZone: TZ }));
  const asUtc = new Date(guess.toLocaleString("en-US", { timeZone: "UTC" }));
  return new Date(guess.getTime() - (asRo.getTime() - asUtc.getTime()));
}

/** Termenul de plată afișat înainte de trimitere (același calcul ca în ORDO, care îl stabilește oficial). */
export function termenPlata(acum: Date, zile: number, deadline: Date, inchideri: Record<string, string> = {}): Date {
  const local = new Date(acum.getTime() + zile * 86400_000).toLocaleDateString("en-CA", { timeZone: TZ });
  const laInchidere = (d: Date) => {
    const zi = d.toLocaleDateString("en-CA", { timeZone: TZ });
    const h = inchideri[zi];
    if (!h || !/^\d{2}:\d{2}$/.test(h)) return d;
    const c = oraRomaniei(zi, h);
    return c < d ? c : d;
  };
  const t = laInchidere(oraRomaniei(local, "22:00"));
  return t < deadline ? t : laInchidere(deadline);
}

export const subODi = (iso: string | null | undefined) => {
  if (!iso) return false;
  const ms = new Date(iso).getTime() - Date.now();
  return ms > 0 && ms < 24 * 3600_000;
};
