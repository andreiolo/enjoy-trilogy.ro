import Image from "next/image";
import Link from "next/link";
import { playfair, wrap } from "../components/SiteChrome";
import { plataOnlineActiva } from "./lib/ordo";

// Bannerul de Revelion de pe prima pagină, doar cu comutatorul pornit (SARBATORI_ACTIV).
// Unde stă pe pagină (sus sau sub Trilogy Box) se decide în app/page.tsx.
const POZE = [
  { src: "/images/sarbatori/sarmale.jpg", alt: "Sarmale" },
  { src: "/images/sarbatori/platou.jpg", alt: "Platou XL" },
  { src: "/images/sarbatori/boeuf.jpg", alt: "Salată de boeuf" },
];
const LOC = [
  { width: "62%", left: "0%", top: "8%", zIndex: 2 },
  { width: "52%", right: "0%", top: "0%", zIndex: 1 },
  { width: "44%", right: "8%", bottom: "0%", zIndex: 3 },
];

export async function BannerSarbatori() {
  const card = await plataOnlineActiva();
  return (
    <section className="relative overflow-hidden bg-[#141210] text-white">
      {/* lumină caldă + steluțe aurii */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(60% 70% at 80% 40%, rgba(201,160,80,.28), transparent 70%), radial-gradient(40% 50% at 10% 90%, rgba(155,44,28,.25), transparent 70%)" }} />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-60" style={{ backgroundImage: "radial-gradient(1.5px 1.5px at 20% 30%, #e8c97a, transparent), radial-gradient(1px 1px at 70% 15%, #e8c97a, transparent), radial-gradient(1.5px 1.5px at 90% 70%, #e8c97a, transparent), radial-gradient(1px 1px at 40% 85%, #e8c97a, transparent), radial-gradient(1px 1px at 55% 45%, #e8c97a, transparent)" }} />

      <div className={`${wrap} relative grid items-center gap-8 py-12 sm:py-16 lg:grid-cols-[1.1fr_1fr]`}>
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-[var(--color-gold)]/50 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--color-gold)]">
            ✦ Revelion
          </p>
          <h2 className="mt-4 text-[34px] font-bold leading-[1.08] sm:text-[48px]" style={{ fontFamily: playfair }}>
            Masa de Revelion,<br /><span className="italic text-[var(--color-gold)]">gătită de noi.</span>
          </h2>
          <p className="mt-4 max-w-[480px] text-[16px] leading-relaxed text-white/75">
            Sarmale, salată de boeuf, piftie și platouri, ca acasă. Tu doar pui masa și aștepți miezul nopții.
          </p>
          <div className="mt-5 flex flex-wrap gap-2 text-[13px] font-medium">
            <span className="rounded-full bg-white/10 px-3.5 py-1.5">🥂 Ridicare sau livrare pe 30–31 decembrie</span>
            <span className="rounded-full bg-white/10 px-3.5 py-1.5">Comenzi până pe 28 decembrie</span>
            <span className="rounded-full bg-white/10 px-3.5 py-1.5">În toată Valea Jiului</span>
          </div>
          <Link
            href="/sarbatori"
            className="mt-7 inline-flex items-center gap-3 rounded-full bg-[var(--color-gold)] px-8 py-4 text-[13px] font-bold uppercase tracking-[0.16em] text-white shadow-[0_10px_30px_rgba(201,160,80,.35)] transition hover:bg-[#b8913f]"
          >
            Comandă acum <span aria-hidden="true" className="text-[18px] leading-none">→</span>
          </Link>
          <p className="mt-3 text-[14px] text-white/75">
            Ai comandat deja?{" "}
            <Link href="/comanda-mea" className="font-semibold text-white underline decoration-[var(--color-gold)] underline-offset-4 hover:text-[var(--color-gold)]">
              Comanda mea: vezi sau plătește cu cardul
            </Link>
          </p>
          {card && (
            <p className="mt-4 inline-flex flex-wrap items-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-3.5 py-2 text-[13.5px] text-white/85">
              <span className="rounded-full bg-[var(--color-gold)] px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-white">Nou</span>
              Plătești cu cardul direct pe site · card, Google Pay, Apple Pay
            </p>
          )}
          <p className="mt-3 text-[13px] text-white/55">Locuri limitate pe fiecare zi.</p>
        </div>

        <div aria-hidden="true" className="relative mx-auto h-[250px] w-[300px] sm:h-[330px] sm:w-[400px]">
          {POZE.map((p, i) => (
            <div
              key={p.src}
              className="absolute aspect-square overflow-hidden rounded-full border-4 border-[#141210] shadow-[0_0_0_2px_rgba(201,160,80,.7),0_20px_40px_rgba(0,0,0,.5)]"
              style={LOC[i]}
            >
              <Image src={p.src} alt="" fill sizes="(min-width: 640px) 250px, 190px" className="object-cover" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
