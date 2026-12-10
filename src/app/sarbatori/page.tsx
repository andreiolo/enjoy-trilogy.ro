import type { Metadata } from "next";
import Image from "next/image";
import { Header, Footer, CookiePopup, wrap, playfair } from "../components/SiteChrome";
import { produseSarbatori, livrareSarbatori, categoriiSarbatori } from "./date-sarbatori";
import { AnuntaForm } from "./AnuntaForm";
import { ComandaApp } from "./ComandaApp";
import { comandaActiva } from "./lib/ordo";

// Comutatorul SARBATORI_COMANDA_ACTIVA (Vercel): oprit = pagina de dinainte de lansare (ascunsă,
// fără link, noindex); pornit = comanda de sărbători, vizibilă în meniu și în motoarele de căutare.
// Previzualizarea linkului (Facebook, WhatsApp, Messenger) pentru fiecare postare: Facebook ține
// minte o poză pe adresă, așa că fiecare vizual are adresa lui, de ex. /sarbatori?p=livrare.
// Pagina e aceeași. Un vizual nou: imaginea 1200×630 în public/images/sarbatori/ + o linie aici.
const PREVIZUALIZARI: Record<string, { image: string; title: string; description: string }> = {
  livrare: {
    image: "og-livrare.jpg",
    title: "Ți le aducem acasă, în toată Valea Jiului · Restaurant Trilogy",
    description: "Bucate de sărbători livrate pe 23 și 24 decembrie. Gratuit în Vulcan, iar în restul Văii Jiului de la 120 lei. Comenzi până pe 20 decembrie.",
  },
};
const IMPLICIT = {
  image: "og-sarbatori.jpg",
  title: "Bucate de sărbători, gata făcute de noi · Restaurant Trilogy",
  description: "Sarmale, salate, piftie, friptură și Platoul XL. Comenzi până pe 20 decembrie, ridicare din Vulcan sau livrare în Valea Jiului.",
};

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }): Promise<Metadata> {
  const activ = comandaActiva();
  const p = (await searchParams).p;
  const cheie = typeof p === "string" && Object.hasOwn(PREVIZUALIZARI, p) ? p : null;
  const v = cheie ? PREVIZUALIZARI[cheie] : IMPLICIT;
  return {
    title: activ ? "Comandă bucate de sărbători · Restaurant Trilogy" : "Bucate de sărbători · Restaurant Trilogy",
    description: "Sarmale după rețete păstrate în familie, salate și platouri pentru Crăciun și Revelion, din bucătăria noastră din Vulcan. Ridicare sau livrare în Valea Jiului.",
    robots: activ ? { index: true, follow: true } : { index: false, follow: false },
    // Adresa de bază rămâne cea oficială pentru Google; og:url păstrează varianta, ca Facebook să nu o înlocuiască.
    alternates: { canonical: "https://www.enjoytrilogy.ro/sarbatori" },
    // Metadata se îmbină superficial: openGraph de aici îl înlocuiește complet pe cel din layout.
    openGraph: {
      title: v.title,
      description: v.description,
      url: `https://www.enjoytrilogy.ro/sarbatori${cheie ? `?p=${cheie}` : ""}`,
      siteName: "Restaurant Trilogy",
      images: [{ url: `https://www.enjoytrilogy.ro/images/sarbatori/${v.image}`, width: 1200, height: 630, alt: v.title }],
      locale: "ro_RO",
      type: "website",
    },
  };
}

const titlu = { fontFamily: playfair };

export default function Sarbatori() {
  if (comandaActiva()) {
    return (
      <>
        <Header />
        <div className="pt-[72px] lg:pt-[80px]">
          <ComandaApp />
        </div>
        <Footer />
        <CookiePopup />
      </>
    );
  }
  return <Teaser />;
}

function Teaser() {
  return (
    <>
      <Header />
      <main className="bg-[#f9f7f3] pb-28 pt-[72px] md:pb-20 lg:pt-[80px]">
        {/* Antet cu poza din restaurant */}
        <section className="relative overflow-hidden bg-[#0e0e0e]">
          <Image src="/images/trilogy-3.jpg" alt="" fill priority sizes="100vw" className="object-cover opacity-45" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/20 to-black/80" />
          <div className={`${wrap} relative z-10 py-16 sm:py-24 text-center text-white`}>
            <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.3em] text-[var(--color-gold)]">Crăciun și Revelion</p>
            <h1 className="mx-auto max-w-2xl text-[34px] font-bold leading-[1.12] sm:text-[48px]" style={titlu}>
              Anul acesta, <i className="font-semibold text-[#e3c47e]">meriți o pauză de sărbători.</i>
            </h1>
            <div className="mx-auto my-6 h-[2px] w-10 bg-[var(--color-gold)]" />
            <p className="text-[12px] uppercase tracking-[0.3em] text-white/70">Restaurant Trilogy · Vulcan · din 2019</p>
          </div>
        </section>
        <div className="bg-[#f3ede1] py-2.5 text-center text-[13px] text-[#1a1714]/70">
          <b className="font-semibold text-[#9c7a2e]">Gătit în bucătăria noastră din Vulcan</b>, din 2019
        </div>

        <div className={`${wrap} pt-12`}>
          <div className="mx-auto max-w-3xl">
            <h2 className="text-[28px] font-bold leading-tight text-[#1a1714] sm:text-[34px]" style={titlu}>
              Cu drag, de la noi, pe masa ta de sărbători
            </h2>
            <p className="mt-4 text-[16px] leading-[1.8] text-[#1a1714]/70">
              Cumpărăturile din aglomerație, cozile, zilele întregi în bucătărie… Anul acesta, <b className="text-[#1a1714]">meriți o pauză de sărbători</b>.
              Lasă-ne pe noi la cratiță. Comanzi în câteva minute, plătești online sau la noi în restaurant, iar pe 23 sau 24 decembrie
              le iei de la noi ori ți le aducem acasă. Tu ai grijă doar de cei dragi.
            </p>
            <p className="mt-4 text-[16px] leading-[1.8] text-[#1a1714]/70">
              La noi, <b className="text-[#1a1714]">sarmalele se fac după o rețetă păstrată în familie de zeci de ani</b>: aceeași varză murată, aceeași carne de
              porc cu orez, același foc mic, ore în șir, ca acasă, în ajun de Crăciun. Alături le-am pus salatele și platourile de care are nevoie o
              masă de sărbători.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4 rounded-2xl bg-[#141210] p-5 text-white sm:p-6">
              <div className="min-w-[220px] flex-1">
                <p className="text-[18px] font-semibold">Comenzile pornesc în curând</p>
                <p className="mt-1 text-[14px] text-white/70">Uită-te mai jos la ce gătim. Prețurile și butonul de comandă apar aici în ziua lansării.</p>
              </div>
              <a href="#anunta" className="rounded-full bg-[var(--color-gold)] px-7 py-3.5 text-[11px] font-bold uppercase tracking-[0.16em] text-white hover:bg-[#b8913f]">
                Anunță-mă
              </a>
            </div>

            <h2 className="mt-14 text-[26px] font-bold text-[#1a1714]" style={titlu}>Termene și zile</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {[
                ["Crăciun", "Comenzi până pe 20 decembrie", "Ridicare sau livrare pe 23 și 24 decembrie"],
                ["Revelion", "Comenzi până pe 28 decembrie", "Ridicare sau livrare pe 30 și 31 decembrie"],
              ].map(([s, t, d]) => (
                <div key={s} className="grid gap-1 rounded-2xl border border-black/[0.08] bg-white p-4">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9c7a2e]">{s}</span>
                  <b className="text-[16px] text-[#1a1714]">{t}</b>
                  <span className="text-[13px] text-[#1a1714]/60">{d}</span>
                </div>
              ))}
            </div>
            <p className="mt-3 text-[13.5px] text-[#1a1714]/60">
              Gătim doar comenzile plătite dinainte: online cu cardul sau la noi în restaurant, cash ori card. Nu se plătește la livrare.
            </p>

            <h2 className="mt-14 text-[26px] font-bold text-[#1a1714]" style={titlu}>Livrare în Valea Jiului</h2>
            <p className="mt-2 text-[15px] leading-[1.7] text-[#1a1714]/70">Ți le aducem acasă, oriunde în Valea Jiului.</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {livrareSarbatori.map((z) => (
                <div key={z.localitati} className="grid content-start gap-1.5 rounded-2xl border border-black/[0.08] bg-white p-4">
                  <span className="text-[15px] font-semibold text-[#1a1714]">
                    {z.localitati}
                    {z.detalii && <span className="block text-[12.5px] font-normal text-[#1a1714]/50">{z.detalii}</span>}
                  </span>
                  {z.gratuitDeLa === 0 ? (
                    <b className="text-[20px] text-[#2f6b3a]">Livrare gratuită</b>
                  ) : (
                    <>
                      <b className="text-[20px] leading-tight text-[#2f6b3a]">Gratuită de la {z.gratuitDeLa} lei</b>
                      <span className="text-[13.5px] text-[#1a1714]/65">Sub {z.gratuitDeLa} lei, livrarea costă {z.taxa} lei.</span>
                    </>
                  )}
                </div>
              ))}
            </div>
            <p className="mt-3 text-[13.5px] text-[#1a1714]/60">
              Sau le iei de la noi, gratuit: Restaurant Trilogy, Str. Mihai Viteazu nr. 26, Vulcan.
            </p>

            <h2 className="mt-14 text-[26px] font-bold text-[#1a1714]" style={titlu}>Ce gătim</h2>
            <p className="mt-2 text-[14.5px] text-[#1a1714]/60">Apasă pe un preparat ca să afli mai multe.</p>

            {categoriiSarbatori.map((c) => (
              <section key={c.id} className="mt-8">
                <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#9c7a2e]">{c.titlu}</p>
                <div className="grid gap-3 md:grid-cols-2">
                  {produseSarbatori
                    .filter((p) => p.categorie === c.id)
                    .map((p) => (
                      <details
                        key={p.nume}
                        className="group rounded-2xl border border-black/[0.07] bg-white shadow-[0_1px_2px_rgba(26,23,20,0.04)] open:shadow-[0_6px_24px_rgba(26,23,20,0.08)]"
                      >
                        <summary className="flex cursor-pointer list-none items-center gap-4 p-4 [&::-webkit-details-marker]:hidden">
                          <span
                            aria-hidden="true"
                            className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#f6ecd6] to-[#e9d6ab] text-[26px] italic text-[#8a6a22]"
                            style={titlu}
                          >
                            {p.nume.charAt(0)}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-[18px] font-bold leading-tight text-[#1a1714]" style={titlu}>
                              {p.nume}
                            </span>
                            <span className="mt-1 block text-[14px] leading-snug text-[#1a1714]/65">{p.scurt}</span>
                            <span className="mt-1.5 block text-[12.5px] font-medium text-[#9c7a2e]">{p.marimi}</span>
                          </span>
                          <span
                            aria-hidden="true"
                            className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-black/10 text-[18px] leading-none text-[#1a1714]/50 transition-transform group-open:rotate-45"
                          >
                            +
                          </span>
                        </summary>
                        <p className="px-4 pb-4 text-[14.5px] leading-[1.7] text-[#1a1714]/70 sm:pl-[88px]">{p.descriere}</p>
                      </details>
                    ))}
                </div>
              </section>
            ))}
          </div>

          <div className="mx-auto max-w-3xl">
            <p className="mt-4 text-[13px] text-[#1a1714]/55">
              Prețurile, gramajele și alergenii pentru fiecare preparat apar pe pagina de comandă, în ziua lansării.
            </p>
            <div className="mt-14">
              <AnuntaForm />
            </div>
            <p className="mt-8 text-[22px] italic text-[#9c7a2e]" style={titlu}>Cu drag, de la noi, pe masa ta de sărbători.</p>
            <p className="mt-2 text-[14px] text-[#1a1714]/60">Întrebări: 0728 385 754</p>
          </div>
        </div>
      </main>
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-black/[0.06] bg-white/95 backdrop-blur md:hidden" style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}>
        <div className="flex items-center gap-3 px-4 py-3">
          <div className="min-w-0 flex-1">
            <p className="text-[14px] font-semibold text-[#1a1714]">Comenzile pornesc în curând</p>
            <p className="text-[12px] text-[#1a1714]/55">Crăciun: până pe 20 dec. · Revelion: până pe 28 dec.</p>
          </div>
          <a href="#anunta" className="shrink-0 rounded-full bg-[var(--color-gold)] px-5 py-3 text-[11px] font-bold uppercase tracking-[0.14em] text-white">
            Anunță-mă
          </a>
        </div>
      </div>
      <Footer />
      <CookiePopup />
    </>
  );
}
