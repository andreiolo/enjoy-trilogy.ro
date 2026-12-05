import type { Metadata } from "next";
import Image from "next/image";
import { Header, Footer, CookiePopup, wrap, playfair } from "../components/SiteChrome";
import { produseSarbatori, livrareSarbatori } from "./date-sarbatori";
import { AnuntaForm } from "./AnuntaForm";

// Pagina de dinainte de lansare. Deocamdată nu are niciun link pe site și nu apare în motoarele de căutare.
export const metadata: Metadata = {
  title: "Bucate de sărbători · Restaurant Trilogy",
  description: "Sarmale după rețete păstrate în familie, salate și platouri pentru Crăciun și Revelion, din bucătăria noastră din Vulcan.",
  robots: { index: false, follow: false },
};

const titlu = { fontFamily: playfair };

export default function Sarbatori() {
  return (
    <>
      <Header />
      <main className="bg-[#f9f7f3] pb-20 pt-[72px] lg:pt-[80px]">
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
                <p className="mt-1 text-[14px] text-white/70">Uită-te mai jos la ce gătim și la prețuri. În ziua lansării, aici apare butonul de comandă.</p>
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
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {livrareSarbatori.map((z) => (
                <div key={z.localitati} className="grid content-start gap-1.5 rounded-2xl border border-black/[0.08] bg-white p-4">
                  <span className="text-[15px] font-semibold text-[#1a1714]">{z.localitati}</span>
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
          </div>

          <div className="mx-auto mt-4 grid max-w-5xl gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {produseSarbatori.map((p) => (
              <article key={p.nume} className="grid content-start gap-2 rounded-2xl border border-black/[0.08] bg-white p-5">
                <h3 className="text-[21px] font-bold text-[#1a1714]" style={titlu}>{p.nume}</h3>
                <p className="text-[14px] leading-[1.6] text-[#1a1714]/65">{p.descriere}</p>
                {p.variante.map((v) => (
                  <div key={v.eticheta} className="flex justify-between gap-3 border-t border-black/[0.06] pt-2 text-[15px]">
                    <span>{v.eticheta}</span>
                    <b className="whitespace-nowrap">{v.pret} lei</b>
                  </div>
                ))}
                <p className="text-[12.5px] text-[#1a1714]/55">Alergeni: {p.alergeni}</p>
              </article>
            ))}
          </div>

          <div className="mx-auto max-w-3xl">
            <p className="mt-4 text-[13px] text-[#1a1714]/55">
              În bucătăria noastră se folosesc și gluten, ouă, lapte, pește, muștar, țelină, soia și sulfiți; preparatele pot conține urme.
              Toate prețurile sunt în lei și includ TVA.
            </p>
            <div className="mt-14">
              <AnuntaForm />
            </div>
            <p className="mt-8 text-[22px] italic text-[#9c7a2e]" style={titlu}>Cu drag, de la noi, pe masa ta de sărbători.</p>
            <p className="mt-2 text-[14px] text-[#1a1714]/60">Întrebări: 0728 385 754</p>
          </div>
        </div>
      </main>
      <Footer />
      <CookiePopup />
    </>
  );
}
