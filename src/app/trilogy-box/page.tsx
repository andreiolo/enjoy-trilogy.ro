import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Header, Footer, CookiePopup, wrap, playfair } from "../components/SiteChrome";
import { meniuTrilogyBox, type ZiMeniu } from "./meniu-data";
import { TEXT_NIVEL, comandaMeniulZileiActiva, meniulZileiDinOrdo, type MeniulZileiOrdo } from "../sarbatori/lib/ordo";

// Meniul vine din ORDO (azi, următoarea zi de livrare, câte meniuri mai sunt pe oraș):
// pagina se reface cel mult o dată pe minut.
export const revalidate = 60;

const SITE = "https://www.enjoytrilogy.ro";
const FACEBOOK = "https://www.facebook.com/TrilogyVulcan";
const ISTORIC_ZILE = 28;

const comenzi = [
  { oras: "Vulcan", telefon: "0728382305", whatsapp: "/vulcan" },
  { oras: "Petroșani", telefon: "0728382304", whatsapp: "/petrosani" },
];

export const metadata: Metadata = {
  title: "Trilogy Box · Meniul zilei în Vulcan și Petroșani",
  description:
    "Meniul zilei Trilogy Box: ciorbă sau supă, fel principal și garnitură, gătite în fiecare dimineață și livrate calde în Vulcan și Petroșani, luni–vineri, 11:00–15:00. Comenzi pe WhatsApp sau telefonic.",
  alternates: { canonical: `${SITE}/trilogy-box` },
  openGraph: {
    title: "Trilogy Box · Meniul zilei în Vulcan și Petroșani",
    description: "Mâncare gătită zilnic, livrată caldă în Vulcan și Petroșani. Vezi meniul de azi și comandă pe WhatsApp.",
    url: `${SITE}/trilogy-box`,
    images: ["/images/box-gallery-1.jpg"],
    locale: "ro_RO",
    type: "website",
  },
};

/* ─────────────── dates (Romanian time, not the server's UTC) ─────────────── */
function azi(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Bucharest" }).format(new Date());
}

function adunaZile(iso: string, zile: number): string {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + zile);
  return d.toISOString().slice(0, 10);
}

function luniDinSaptamana(iso: string): string {
  const zi = new Date(`${iso}T12:00:00Z`).getUTCDay();
  return adunaZile(iso, -((zi + 6) % 7));
}

function formatZi(iso: string, opts: Intl.DateTimeFormatOptions): string {
  const s = new Date(`${iso}T12:00:00Z`).toLocaleDateString("ro-RO", { timeZone: "UTC", ...opts });
  return s.charAt(0).toUpperCase() + s.slice(1);
}

const ziLunga = (iso: string) => formatZi(iso, { weekday: "long", day: "numeric", month: "long" });
const ziScurta = (iso: string) => formatZi(iso, { weekday: "short", day: "numeric", month: "short" });

/* ─────────────── meniul din ORDO ─────────────── */
type ZiOrdo = MeniulZileiOrdo["zile"][number];

function feluriZi(z: ZiOrdo) {
  const de = (tipuri: string[]) => z.feluri.filter((f) => tipuri.includes(f.tip)).map((f) => f.nume);
  return {
    fel1: de(["ciorba"]).join(" · ") || z.feluri[0]?.nume || "",
    fel2: de(["fel_principal", "garnitura"]).join(", ") || z.feluri[1]?.nume || "",
    salata: de(["salata"]).join(" · "),
    desert: de(["desert"]).join(" · "),
  };
}

function eticheta(ziua: string, today: string): string {
  if (ziua === today) return "azi";
  if (ziua === adunaZile(today, 1)) return "mâine";
  return formatZi(ziua, { weekday: "long", day: "numeric", month: "long" }).toLowerCase();
}

type Stare = { text: string; ton: "ok" | "putin" | "gata" | "inchis" };

function stareOras(o: ZiOrdo["orase"][number], zi: ZiOrdo, m: MeniulZileiOrdo, today: string): Stare {
  if (o.epuizat) {
    const alta = m.zile.find((z) => z.ziua !== zi.ziua && z.orase.some((x) => x.oras === o.oras && x.deschis !== false && !x.epuizat));
    return { text: alta ? `Epuizat azi · comandă pentru ${eticheta(alta.ziua, today)}` : "Epuizat azi", ton: "gata" };
  }
  if (o.deschis === false) return { text: zi.ziua === today ? "Comenzile s-au închis" : `Comenzi de la ${m.deschideCuOZiInainteLa}`, ton: "inchis" };
  // Fara cifre pentru clienti: doar o stare, mereu adevarata.
  const nivel = o.nivel && o.nivel !== "epuizat" ? o.nivel : "din_timp";
  const minute = zi.ziua === today && zi.minuteRamase ? ` · mai ai ${zi.minuteRamase} min` : "";
  return { text: TEXT_NIVEL[nivel] + minute, ton: nivel === "din_timp" && !minute ? "ok" : "putin" };
}

const TON: Record<Stare["ton"], string> = {
  ok: "text-[#4f6a1f]",
  putin: "text-[#9a5a00]",
  gata: "text-[#b5403a]",
  inchis: "text-[#1a1714]/50",
};

/* ─────────────── page ─────────────── */
export default async function TrilogyBoxPage() {
  const today = azi();
  const meniu = [...meniuTrilogyBox].sort((a, b) => a.data.localeCompare(b.data));
  const m = await meniulZileiDinOrdo();

  // "Ce am gătit recent": din ORDO; lista din meniu-data.ts completează doar zilele pe care ORDO nu le are.
  const recent = new Map<string, ZiMeniu>();
  for (const z of meniu) if (z.data < today && z.data >= adunaZile(today, -ISTORIC_ZILE)) recent.set(z.data, z);
  for (const z of m?.istoric ?? []) {
    if (z.ziua < today && z.ziua >= adunaZile(today, -ISTORIC_ZILE) && z.fel1 && z.fel2) recent.set(z.ziua, { data: z.ziua, fel1: z.fel1, fel2: z.fel2 });
  }
  const dinUrma = [...recent.values()].sort((a, b) => b.data.localeCompare(a.data));
  const saptamani = new Map<string, ZiMeniu[]>();
  for (const z of dinUrma) {
    const luni = luniDinSaptamana(z.data);
    saptamani.set(luni, [...(saptamani.get(luni) ?? []), z]);
  }
  const ziAzi = m?.zile.find((z) => z.ziua === today && z.feluri.length > 0) ?? null;
  const ziUrm = m?.zile.find((z) => z.ziua > today && z.feluri.length > 0) ?? null;
  // Ziua din fața paginii: azi cât se mai poate comanda, apoi următoarea zi de livrare.
  const zi = ziAzi && (ziAzi.deschis || !ziUrm) ? ziAzi : ziUrm ?? ziAzi;
  const comandaOnline = Boolean(m?.comandaActiva && comandaMeniulZileiActiva());
  const poateComanda = comandaOnline && Boolean(m?.zile.some((z) => z.deschis));
  // Fără ORDO (sau fără meniu publicat) rămâne meniul scris în meniu-data.ts.
  const deAziStatic = meniu.find((z) => z.data === today) ?? null;
  const saptamana = m?.saptamana ?? [];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Menu",
    name: "Meniul zilei Trilogy Box",
    url: `${SITE}/trilogy-box`,
    inLanguage: "ro",
    hasMenuSection: saptamana
      .filter((z) => z.feluri.length > 0 && z.ziua >= today)
      .map((z) => ({
        "@type": "MenuSection",
        name: `Meniul zilei, ${ziLunga(z.ziua)}`,
        hasMenuItem: z.feluri.map((name) => ({ "@type": "MenuItem", name })),
      })),
  };

  const f = zi ? feluriZi(zi) : null;
  const ePeAzi = zi?.ziua === today;

  return (
    <>
      <Header />
      <main className="pt-[72px] lg:pt-[80px] bg-white min-h-screen text-[#1a1714]">
        {jsonLd.hasMenuSection.length > 0 && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
          />
        )}

        {/* MENIUL DE AZI */}
        <section className="bg-[#f7f3eb]">
          <div className={`${wrap} grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] gap-8 lg:gap-12 py-10 sm:py-14 items-center`}>
            <div>
              <p className="text-[10px] tracking-[0.28em] uppercase text-[#a8822f] font-semibold mb-2">
                Trilogy Box · {zi ? (ePeAzi ? "Meniul de azi" : `Meniul de ${eticheta(zi.ziua, today)}`) : "Meniul zilei"}
              </p>
              <h1 className="text-[30px] sm:text-[40px] font-bold leading-[1.08] mb-5" style={{ fontFamily: playfair }}>
                {zi ? zi.titlu : ziLunga(today)}
              </h1>

              {zi && f ? (
                <div className="rounded-2xl border border-black/[0.08] bg-white p-5 sm:p-6">
                  <dl className="divide-y divide-black/[0.07]">
                    {([
                      ["Felul 1", f.fel1],
                      ["Felul 2", f.fel2],
                      ["Salată", f.salata],
                      ["Desert", f.desert],
                    ] as [string, string][]).map(([et, val]) => (
                      <div key={et} className="flex gap-4 py-2.5">
                        <dt className="w-[70px] shrink-0 pt-0.5 text-[11px] uppercase tracking-[0.08em] text-[#1a1714]/45">{et}</dt>
                        <dd className={`text-[15px] sm:text-[17px] ${val ? "font-semibold" : "italic text-[#1a1714]/45"}`}>{val || "se anunță dimineața"}</dd>
                      </div>
                    ))}
                  </dl>
                  {zi.preturi.meniu > 0 && (
                    <div className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <b className="text-[28px] font-bold" style={{ fontFamily: playfair }}>{zi.preturi.meniu} lei</b>
                      <span className="text-[12.5px] text-[#1a1714]/55">
                        meniul complet{zi.preturi.fel1 > 0 ? ` · felul 1 singur ${zi.preturi.fel1} lei` : ""}{zi.preturi.fel2 > 0 ? ` · felul 2 singur ${zi.preturi.fel2} lei` : ""}
                      </span>
                    </div>
                  )}
                </div>
              ) : deAziStatic ? (
                <div className="rounded-2xl border border-black/[0.08] bg-white p-5 sm:p-6"><MeniuZi zi={deAziStatic} /></div>
              ) : (
                <p className="text-[15px] text-[#1a1714]/65 leading-relaxed max-w-xl">
                  Următorul meniu îl anunțăm în curând, aici și pe{" "}
                  <a href={FACEBOOK} target="_blank" rel="noopener noreferrer" className="text-[#a8822f] font-semibold hover:underline">pagina noastră de Facebook</a>.
                </p>
              )}

              {zi && comandaOnline && m && (
                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  {zi.orase.map((o) => {
                    const st = stareOras(o, zi, m, today);
                    return (
                      <div key={o.oras} className={`rounded-xl border px-3.5 py-2.5 ${st.ton === "gata" ? "border-[#ecc9c6] bg-[#faf3f2]" : "border-black/[0.1] bg-white"}`}>
                        <b className="block text-[14px]">{o.oras}</b>
                        <small className={`text-[12px] ${TON[st.ton]}`}>● {st.text}</small>
                      </div>
                    );
                  })}
                </div>
              )}

              {poateComanda ? (
                <Link
                  href="/trilogy-box/comanda"
                  className="mt-5 flex w-full items-center justify-center rounded-full bg-[var(--color-gold)] hover:bg-[#b8913f] px-6 py-4 text-[15px] font-semibold text-white transition-colors"
                >
                  {zi && !ePeAzi ? `Comandă pentru ${eticheta(zi.ziua, today)}` : "Comandă acum"} · plată cu cardul
                </Link>
              ) : zi && comandaOnline ? (
                <p className="mt-4 text-[13.5px] text-[#1a1714]/65">{zi.mesaj}</p>
              ) : null}
              {!comandaOnline && (
                <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {comenzi.map((c) => (
                    <a
                      key={c.oras}
                      href={c.whatsapp}
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-[#25d366] hover:bg-[#1fb857] text-white text-[14px] font-semibold px-5 py-3.5 transition-colors"
                    >
                      <WhatsAppIcon /> Comandă pe WhatsApp · {c.oras}
                    </a>
                  ))}
                </div>
              )}
              {comandaOnline && m && !m.urmatoareaZiCunoscuta && !ziAzi && (
                <p className="mt-3 text-[13px] text-[#1a1714]/55">Următorul meniu îl anunțăm în curând, aici și pe Facebook.</p>
              )}
              <p className="mt-4 text-[12.5px] text-[#1a1714]/55">
                Livrăm luni–vineri, 11:00–15:00, în Vulcan și Petroșani.{" "}
                {comandaOnline ? "Preferi la telefon? " : "Comenzi la telefon: "}
                {comenzi.map((c, i) => (
                  <span key={c.oras}>
                    {i > 0 && " · "}
                    {c.oras}{" "}
                    <a href={`tel:+40${c.telefon.slice(1)}`} className="font-semibold text-[#1a1714] hover:text-[#a8822f]">
                      {c.telefon.replace(/(\d{4})(\d{3})(\d{3})/, "$1 $2 $3")}
                    </a>
                  </span>
                ))}
              </p>
            </div>
            {/* Fără poză de mâncare: preparatele diferă în fiecare zi. Poza zilei e pe Facebook. */}
            <div className="relative flex aspect-[4/3] w-full flex-col items-center justify-center overflow-hidden rounded-2xl bg-[#17130f] px-8 text-center text-white">
              <div className="absolute inset-0 opacity-[0.07] [background-image:radial-gradient(circle_at_1px_1px,#c9a050_1px,transparent_0)] [background-size:22px_22px]" aria-hidden />
              <div className="relative h-20 w-20 overflow-hidden rounded-full border border-[var(--color-gold)]/40 bg-white">
                <Image src="/images/logo-trilogy.png" alt="Trilogy" width={80} height={80} className="h-full w-full object-cover scale-[1.15]" />
              </div>
              <p className="relative mt-5 text-[10px] font-semibold uppercase tracking-[0.32em] text-[var(--color-gold)]">Meniul zilei</p>
              <p className="relative mt-1 text-[38px] sm:text-[46px] font-bold leading-none" style={{ fontFamily: playfair }}>Trilogy Box</p>
              <div className="relative mt-6 grid w-full max-w-sm grid-cols-3 gap-3 text-[12px] leading-snug text-white/75">
                <span><b className="block text-[15px] text-white">Gătit</b>în dimineața livrării</span>
                <span><b className="block text-[15px] text-white">Livrat cald</b>11:00–15:00</span>
                <span><b className="block text-[15px] text-white">Vulcan</b>și Petroșani</span>
              </div>
              <a href={FACEBOOK} target="_blank" rel="noopener noreferrer" className="relative mt-7 text-[12px] font-semibold text-[var(--color-gold)] hover:underline">
                Poza zilei o găsești pe Facebook →
              </a>
            </div>
          </div>
        </section>

        {/* CUM COMANZI */}
        {comandaOnline && (
          <section className="border-b border-black/[0.07]">
            <div className={`${wrap} grid sm:grid-cols-3 gap-5 py-7`}>
              {[
                ["Alegi orașul și ora", "Intervale de 30 de minute, între 11:00 și 15:00."],
                ["Plătești cu cardul", "Visa, Mastercard, Google Pay, Apple Pay, prin Raiffeisen Bank."],
                ["Primești confirmarea", "Pe e-mail, iar șoferul vine la ora aleasă."],
              ].map(([t, d], i) => (
                <div key={t} className="flex gap-3 text-[13px] leading-snug">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#f5f1e8] font-semibold text-[#a8822f]">{i + 1}</span>
                  <span><b className="block text-[14px]">{t}</b><span className="text-[#1a1714]/60">{d}</span></span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* SĂPTĂMÂNA */}
        {saptamana.some((z) => z.feluri.length > 0) && (
          <section className="py-12 sm:py-14">
            <div className={wrap}>
              <h2 className="text-[24px] sm:text-[30px] font-bold mb-5" style={{ fontFamily: playfair }}>
                {saptamana[0] && saptamana[0].ziua > today ? "Săptămâna viitoare" : "Săptămâna asta"}
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                {saptamana.map((z) => (
                  <div
                    key={z.ziua}
                    className={`rounded-xl border p-3.5 text-[13px] leading-snug ${
                      z.ziua === today ? "border-[var(--color-gold)] bg-[#fffaf0]" : z.inchisa ? "border-black/[0.06] bg-[#f4f1ec] text-[#1a1714]/55" : "border-black/[0.08] bg-white"
                    } ${z.ziua < today ? "opacity-60" : ""}`}
                  >
                    <b className="block mb-1 text-[11.5px] text-[#a8822f]">
                      {formatZi(z.ziua, { weekday: "long", day: "numeric" })}{z.ziua === today ? " · azi" : ""}
                    </b>
                    {z.inchisa ? "Nu livrăm" : z.feluri.length ? z.feluri.filter((n, i) => i < 2).map((n) => <div key={n}>{n}</div>) : <span className="italic text-[#1a1714]/45">Se anunță</span>}
                  </div>
                ))}
              </div>
              <p className="mt-3 text-[12px] text-[#1a1714]/45">Salata și desertul se anunță în dimineața fiecărei zile.</p>
            </div>
          </section>
        )}

        {/* HISTORY */}
        {saptamani.size > 0 && (
          <section className="py-12 sm:py-16 bg-[#f9f7f3]">
            <div className={`${wrap} max-w-3xl`}>
              <p className="text-[10px] tracking-[0.22em] uppercase text-[var(--color-gold)] font-semibold mb-1">Ultimele 4 săptămâni</p>
              <h2 className="text-[24px] sm:text-[30px] font-bold mb-2" style={{ fontFamily: playfair }}>Ce am gătit recent</h2>
              <p className="text-[13px] text-[#1a1714]/55 mb-6">Ca să-ți faci o idee despre ce intră de obicei în meniul zilei.</p>
              <div className="space-y-8">
                {[...saptamani.entries()].map(([luni, zile]) => (
                  <div key={luni}>
                    <h3 className="text-[13px] font-semibold uppercase tracking-[0.08em] text-[#1a1714]/50 mb-2">
                      Săptămâna {formatZi(luni, { day: "numeric", month: "long" })} – {formatZi(adunaZile(luni, 4), { day: "numeric", month: "long" })}
                    </h3>
                    <div className="divide-y divide-black/[0.07] border-y border-black/[0.07]">
                      {[...zile].reverse().map((z) => (
                        <RandZi key={z.data} zi={z} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* FACEBOOK + INFO */}
        <section className="py-12 sm:py-16">
          <div className={`${wrap} max-w-3xl`}>
            <div className="rounded-2xl bg-[#1a1714] text-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center gap-5">
              <div className="flex-1">
                <h2 className="text-[20px] sm:text-[22px] font-bold mb-1" style={{ fontFamily: playfair }}>Meniul zilei, în fiecare dimineață pe Facebook</h2>
                <p className="text-[13px] text-white/65 leading-relaxed">
                  Postăm zilnic meniul cu poze din bucătărie. Urmărește pagina ca să-l vezi primul.
                </p>
              </div>
              <a
                href={FACEBOOK}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 inline-flex items-center justify-center gap-2 rounded-full bg-[var(--color-gold)] hover:bg-[#b8913f] px-6 py-3 text-[12px] font-bold uppercase tracking-[0.12em] transition-colors"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" /></svg>
                Urmărește-ne
              </a>
            </div>

            <h2 className="text-[24px] sm:text-[30px] font-bold mt-14 mb-6" style={{ fontFamily: playfair }}>Cum funcționează Trilogy Box</h2>
            <dl className="space-y-6 text-[14px] leading-relaxed">
              <div>
                <dt className="font-semibold mb-1">Ce primesc într-un meniu?</dt>
                <dd className="text-[#1a1714]/65">Un fel 1 (ciorbă sau supă), un fel 2 cu garnitură, salată și desert, gătite în aceeași dimineață în bucătăria Restaurant Trilogy din Vulcan.</dd>
              </div>
              <div>
                <dt className="font-semibold mb-1">Cum comand?</dt>
                <dd className="text-[#1a1714]/65">{comandaOnline ? "Pe site, cu plata cu cardul, sau telefonic la numărul orașului tău." : "Telefonic la numărul orașului tău sau pe WhatsApp."} Comenzile pentru ziua următoare se deschid din seara de dinainte, iar când se termină meniurile de azi le poți face imediat.</dd>
              </div>
              <div>
                <dt className="font-semibold mb-1">Când și unde livrați?</dt>
                <dd className="text-[#1a1714]/65">Luni–vineri, între 11:00 și 15:00, în Vulcan și Petroșani.</dd>
              </div>
              <div>
                <dt className="font-semibold mb-1">De unde aflu meniul zilei?</dt>
                <dd className="text-[#1a1714]/65">
                  De pe această pagină și de pe{" "}
                  <a href={FACEBOOK} target="_blank" rel="noopener noreferrer" className="text-[var(--color-gold)] hover:underline">Facebook</a>, unde îl postăm în fiecare dimineață.
                </dd>
              </div>
            </dl>

            <p className="mt-12 text-[12px] text-[#1a1714]/45">
              Vrei să mănânci la restaurant? Vezi <Link href="/#menu" className="text-[var(--color-gold)] hover:underline">meniul Restaurant Trilogy</Link>.
            </p>
          </div>
        </section>
      </main>
      <Footer />
      <CookiePopup />
    </>
  );
}

function MeniuZi({ zi }: { zi: ZiMeniu }) {
  const randuri: [string, string][] = [
    ["Fel 1", zi.fel1],
    ["Fel 2", zi.fel2],
    ...(zi.garnitura ? [["Garnitură", zi.garnitura] as [string, string]] : []),
  ];
  return (
    <div>
      <dl className="divide-y divide-black/[0.07]">
        {randuri.map(([eticheta, fel]) => (
          <div key={eticheta} className="flex justify-between gap-4 py-3">
            <dt className="text-[12px] uppercase tracking-[0.08em] text-[#1a1714]/45 pt-0.5 shrink-0">{eticheta}</dt>
            <dd className="text-[16px] sm:text-[17px] font-semibold text-right">{fel}</dd>
          </div>
        ))}
      </dl>
      {zi.nota && <p className="mt-3 text-[13px] text-[#1a1714]/55">{zi.nota}</p>}
    </div>
  );
}

function RandZi({ zi }: { zi: ZiMeniu }) {
  return (
    <div className="flex gap-4 py-3 text-[14px]">
      <div className="w-[92px] shrink-0 font-semibold">{ziScurta(zi.data)}</div>
      <div className="min-w-0">
        <div>{zi.fel1}</div>
        <div className="text-[#1a1714]/55">{zi.garnitura ? `${zi.fel2}, ${zi.garnitura}` : zi.fel2}</div>
      </div>
    </div>
  );
}

function WhatsAppIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2a10 10 0 0 0-8.6 15L2 22l5.1-1.3A10 10 0 1 0 12 2zm5.8 14.2c-.3.7-1.4 1.3-2 1.4-.5.1-1.1.1-1.8-.1-.4-.1-1-.3-1.7-.6-3-1.3-4.9-4.3-5-4.5-.1-.2-1.2-1.6-1.2-3s.7-2.1 1-2.4c.3-.3.6-.4.8-.4h.6c.2 0 .4 0 .6.5.2.5.7 1.8.8 1.9.1.1.1.3 0 .5-.1.2-.1.3-.3.5l-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.4 2.4 1.5.3.1.5.1.6-.1l.6-.7c.2-.3.4-.2.6-.1l1.7.8c.2.1.3.2.4.3.1.2.1.9-.2 1.6z" />
    </svg>
  );
}
