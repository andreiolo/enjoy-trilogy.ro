import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Header, Footer, CookiePopup, wrap, playfair } from "../components/SiteChrome";
import { meniuTrilogyBox, type ZiMeniu } from "./meniu-data";
import { comandaMeniulZileiActiva } from "../sarbatori/lib/ordo";

// The menu only changes on deploy, but "today" moves: re-render hourly so the
// page always highlights the right day.
export const revalidate = 3600;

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

/* ─────────────── page ─────────────── */
export default function TrilogyBoxPage() {
  const today = azi();
  const meniu = [...meniuTrilogyBox].sort((a, b) => a.data.localeCompare(b.data));
  const deAzi = meniu.find((z) => z.data === today);
  const urmatoarele = meniu.filter((z) => z.data > today).slice(0, 6);
  const dinUrma = meniu.filter((z) => z.data < today && z.data >= adunaZile(today, -ISTORIC_ZILE)).reverse();

  const saptamani = new Map<string, ZiMeniu[]>();
  for (const z of dinUrma) {
    const luni = luniDinSaptamana(z.data);
    saptamani.set(luni, [...(saptamani.get(luni) ?? []), z]);
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Menu",
    name: "Meniul zilei Trilogy Box",
    url: `${SITE}/trilogy-box`,
    inLanguage: "ro",
    hasMenuSection: [deAzi, ...urmatoarele].filter(Boolean).map((z) => ({
      "@type": "MenuSection",
      name: `Meniul zilei, ${ziLunga(z!.data)}`,
      hasMenuItem: [z!.fel1, z!.garnitura ? `${z!.fel2}, ${z!.garnitura}` : z!.fel2].map((name) => ({
        "@type": "MenuItem",
        name,
      })),
    })),
  };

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

        {/* HERO */}
        <section className="relative bg-[#0e0e0e] text-white overflow-hidden">
          <Image src="/images/box-gallery-1.jpg" alt="" fill priority sizes="100vw" className="object-cover opacity-30" />
          <div className={`${wrap} relative py-14 sm:py-20 max-w-3xl`}>
            <p className="text-[10px] tracking-[0.28em] uppercase text-[var(--color-gold)] font-semibold mb-4">Trilogy Box · Meniul zilei</p>
            <h1 className="text-[30px] sm:text-[40px] md:text-[48px] font-bold leading-[1.1] mb-4" style={{ fontFamily: playfair }}>
              Meniul zilei în Vulcan și Petroșani
            </h1>
            <p className="text-[14px] sm:text-[16px] text-white/70 leading-relaxed max-w-xl">
              Gătim în fiecare dimineață, porționăm și ambalăm în caserolele Trilogy. Când comanzi, mâncarea e deja gata și pleacă
              spre tine caldă. Livrăm luni–vineri, între 11:00 și 15:00.
            </p>
          </div>
        </section>

        {/* TODAY + ORDER */}
        <section className="bg-[#f9f7f3] py-12 sm:py-16">
          <div className={`${wrap} grid lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] gap-8 lg:gap-12 items-start`}>
            <div className="rounded-2xl border border-[var(--color-gold)]/50 bg-white p-6 sm:p-8">
              <p className="text-[10px] tracking-[0.22em] uppercase text-[var(--color-gold)] font-semibold mb-1">Azi</p>
              <h2 className="text-[22px] sm:text-[26px] font-bold mb-5" style={{ fontFamily: playfair }}>{ziLunga(today)}</h2>
              {deAzi ? (
                <MeniuZi zi={deAzi} />
              ) : (
                <div className="text-[14px] text-[#1a1714]/65 leading-relaxed">
                  {urmatoarele[0] ? (
                    <>
                      <p className="mb-4">Azi nu livrăm. Următorul meniu este pentru <strong className="text-[#1a1714]">{ziLunga(urmatoarele[0].data)}</strong>:</p>
                      <MeniuZi zi={urmatoarele[0]} />
                    </>
                  ) : (
                    <p>
                      Meniul zilei îl postăm în fiecare dimineață pe{" "}
                      <a href={FACEBOOK} target="_blank" rel="noopener noreferrer" className="text-[var(--color-gold)] font-semibold hover:underline">pagina noastră de Facebook</a>.
                      Ne poți scrie și pe WhatsApp să afli ce gătim azi.
                    </p>
                  )}
                </div>
              )}
            </div>

            <div>
              {comandaMeniulZileiActiva() && (
                <div className="mb-8 rounded-2xl border-2 border-[var(--color-gold)] bg-white p-5">
                  <h2 className="text-[20px] sm:text-[22px] font-bold mb-1" style={{ fontFamily: playfair }}>Comandă online</h2>
                  <p className="text-[13px] text-[#1a1714]/60 leading-relaxed mb-4">
                    Alegi ziua, ora și plătești cu cardul pe site sau la livrare. De azi pentru mâine, din seara de dinainte.
                  </p>
                  <Link
                    href="/trilogy-box/comanda"
                    className="flex w-full items-center justify-center rounded-full bg-[#141210] px-6 py-3.5 text-[14px] font-semibold tracking-wide text-white hover:bg-black transition-colors"
                  >
                    Comandă meniul zilei
                  </Link>
                  <p className="mt-3 text-center text-[11px] text-[#1a1714]/50">Visa · Mastercard · Google Pay · Apple Pay · plată securizată prin Raiffeisen Bank</p>
                </div>
              )}
              <h2 className="text-[20px] sm:text-[22px] font-bold mb-2" style={{ fontFamily: playfair }}>{comandaMeniulZileiActiva() ? "Sau pe WhatsApp" : "Comandă pe WhatsApp"}</h2>
              <p className="text-[13px] text-[#1a1714]/60 leading-relaxed mb-5">
                Alege orașul: se deschide WhatsApp cu mesajul gata completat. Scrii doar numele, numărul de porții, adresa și ora la
                care vrei livrarea.
              </p>
              <div className="space-y-3">
                {comenzi.map((c) => (
                  <div key={c.oras} className="flex items-center gap-3 rounded-xl border border-black/[0.08] bg-white px-4 py-3">
                    <div className="min-w-0">
                      <div className="text-[10px] uppercase tracking-wide text-[#1a1714]/45">{c.oras}</div>
                      <a href={`tel:+40${c.telefon.slice(1)}`} className="text-[15px] font-bold hover:text-[var(--color-gold)] transition-colors">
                        {c.telefon.replace(/(\d{4})(\d{3})(\d{3})/, "$1 $2 $3")}
                      </a>
                    </div>
                    <a
                      href={c.whatsapp}
                      className="ml-auto shrink-0 inline-flex items-center gap-2 rounded-full bg-[#25d366] hover:bg-[#1fb857] text-white text-[12px] font-semibold px-4 py-2.5 transition-colors"
                    >
                      <WhatsAppIcon /> Comandă
                    </a>
                  </div>
                ))}
              </div>
              <ul className="mt-6 space-y-2 text-[13px] text-[#1a1714]/60">
                <li>Preluăm comenzile de la 09:30.</li>
                <li>Livrăm luni–vineri, între 11:00 și 15:00, în Vulcan și Petroșani.</li>
              </ul>
            </div>
          </div>
        </section>

        {/* UPCOMING */}
        {urmatoarele.length > 0 && (
          <section className="py-12 sm:py-16">
            <div className={`${wrap} max-w-3xl`}>
              <p className="text-[10px] tracking-[0.22em] uppercase text-[var(--color-gold)] font-semibold mb-1">Planificat</p>
              <h2 className="text-[24px] sm:text-[30px] font-bold mb-6" style={{ fontFamily: playfair }}>Următoarele zile</h2>
              <div className="divide-y divide-black/[0.07] border-y border-black/[0.07]">
                {urmatoarele.map((z) => (
                  <RandZi key={z.data} zi={z} />
                ))}
              </div>
              <p className="mt-3 text-[12px] text-[#1a1714]/45">Se pot face mici modificări în funcție de ce găsim proaspăt la furnizori.</p>
            </div>
          </section>
        )}

        {/* HISTORY */}
        {saptamani.size > 0 && (
          <section className={`py-12 sm:py-16 ${urmatoarele.length > 0 ? "bg-[#f9f7f3]" : ""}`}>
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
                <dd className="text-[#1a1714]/65">Un fel 1 (ciorbă sau supă) și un fel 2 cu garnitură, gătite în aceeași dimineață în bucătăria Restaurant Trilogy din Vulcan.</dd>
              </div>
              <div>
                <dt className="font-semibold mb-1">Cum comand?</dt>
                <dd className="text-[#1a1714]/65">Pe WhatsApp, cu butoanele de mai sus, sau telefonic la numărul orașului tău. Preluăm comenzile de la 09:30.</dd>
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
