import Image from "next/image";
import Link from "next/link";
import { playfair, wrap } from "../components/SiteChrome";
import { comandaMeniulZileiActiva, meniulZileiDinOrdo, type MeniulZileiOrdo } from "../sarbatori/lib/ordo";

// Bannerul Trilogy Box de pe prima pagină: meniul zilei (azi sau următoarea zi de livrare) din ORDO
// și butonul de comandă. Fără ORDO rămâne doar textul și linkul spre /trilogy-box.
const POZE = [
  { src: "/images/box-gallery-1.jpg", cls: "left-0 top-[6%] w-[60%] rotate-[-4deg] z-[2]" },
  { src: "/images/box-gallery-2.jpg", cls: "right-0 top-0 w-[50%] rotate-[5deg] z-[1]" },
  { src: "/images/box-gallery-3.jpg", cls: "right-[10%] bottom-0 w-[46%] rotate-[-2deg] z-[3]" },
];

type ZiOrdo = MeniulZileiOrdo["zile"][number];

function azi(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Bucharest" }).format(new Date());
}

function maine(iso: string): string {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

function eticheta(ziua: string, today: string): string {
  if (ziua === today) return "Azi";
  if (ziua === maine(today)) return "Mâine";
  const s = new Date(`${ziua}T12:00:00Z`).toLocaleDateString("ro-RO", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long" });
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function feluri(z: ZiOrdo) {
  const de = (tipuri: string[]) => z.feluri.filter((f) => tipuri.includes(f.tip)).map((f) => f.nume);
  return {
    fel1: de(["ciorba"]).join(" · ") || z.feluri[0]?.nume || "",
    fel2: de(["fel_principal", "garnitura"]).join(", ") || z.feluri[1]?.nume || "",
  };
}

export async function BannerTrilogyBox() {
  const today = azi();
  const m = await meniulZileiDinOrdo();
  const ziAzi = m?.zile.find((z) => z.ziua === today && z.feluri.length > 0) ?? null;
  const ziUrm = m?.zile.find((z) => z.ziua > today && z.feluri.length > 0) ?? null;
  // Ca pe /trilogy-box: azi cât se mai poate comanda, apoi următoarea zi de livrare.
  const zi = ziAzi && (ziAzi.deschis || !ziUrm) ? ziAzi : ziUrm ?? ziAzi;
  const f = zi ? feluri(zi) : null;
  const online = Boolean(m?.comandaActiva && comandaMeniulZileiActiva());
  const poateComanda = online && Boolean(m?.zile.some((z) => z.deschis));

  return (
    <section className="relative overflow-hidden bg-[#f7f3eb] text-[#1a1714]">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(55% 70% at 85% 35%, rgba(201,160,80,.22), transparent 70%), radial-gradient(40% 50% at 5% 95%, rgba(79,107,31,.12), transparent 70%)" }} />

      <div className={`${wrap} relative grid items-center gap-8 py-12 sm:py-16 lg:grid-cols-[1.1fr_1fr]`}>
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-[#8a6a25]/40 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.28em] text-[#8a6a25]">
            ✦ Trilogy Box · meniul zilei
          </p>
          <h2 className="mt-4 text-[34px] font-bold leading-[1.08] sm:text-[48px]" style={{ fontFamily: playfair }}>
            Prânz cald, gătit azi,<br /><span className="italic text-[#9c7a2e]">adus la tine.</span>
          </h2>
          <p className="mt-4 max-w-[500px] text-[16px] leading-relaxed text-[#1a1714]/70">
            Ciorbă, fel principal, salată, desert și pâine de casă, gătite în fiecare dimineață în bucătăria noastră.
          </p>

          {zi && f && (
            <div className="mt-6 max-w-[500px] rounded-2xl border border-black/[0.08] bg-white p-4 shadow-[0_8px_24px_rgba(0,0,0,.05)] sm:p-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8a6a25]">{eticheta(zi.ziua, today)} în meniu</p>
              <ul className="mt-2 space-y-1.5 text-[15px]">
                <li><span className="text-[#1a1714]/45">1 ·</span> {f.fel1}</li>
                <li><span className="text-[#1a1714]/45">2 ·</span> {f.fel2}</li>
              </ul>
              {zi.preturi.meniu > 0 && (
                <p className="mt-3 text-[14px] text-[#1a1714]/70">
                  Meniu complet <b className="text-[18px] text-[#1a1714]" style={{ fontFamily: playfair }}>{zi.preturi.meniu} lei</b>
                </p>
              )}
            </div>
          )}

          <div className="mt-5 flex flex-wrap gap-2 text-[13px] font-medium">
            <span className="rounded-full bg-black/[0.06] px-3.5 py-1.5">Luni–vineri, 11:00–15:00</span>
            <span className="rounded-full bg-black/[0.06] px-3.5 py-1.5">Vulcan și Petroșani</span>
            {online && <span className="rounded-full bg-black/[0.06] px-3.5 py-1.5">Livrare gratuită</span>}
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              href={poateComanda ? "/trilogy-box/comanda" : "/trilogy-box"}
              className="inline-flex items-center gap-3 rounded-full bg-[var(--color-gold)] px-8 py-4 text-[13px] font-bold uppercase tracking-[0.16em] text-white shadow-[0_10px_30px_rgba(201,160,80,.35)] transition hover:bg-[#b8913f]"
            >
              {poateComanda ? "Comandă online" : "Vezi meniul zilei"} <span aria-hidden="true" className="text-[18px] leading-none">→</span>
            </Link>
            {poateComanda && (
              <Link href="/trilogy-box" className="text-[14px] font-semibold underline decoration-[var(--color-gold)] underline-offset-4 hover:text-[#9c7a2e]">
                Vezi meniul săptămânii
              </Link>
            )}
          </div>
          {online && <p className="mt-3 text-[13px] text-[#1a1714]/55">Plătești cu cardul pe site · card, Google Pay, Apple Pay</p>}
        </div>

        <div aria-hidden="true" className="relative mx-auto h-[250px] w-[300px] sm:h-[330px] sm:w-[400px]">
          {POZE.map((p) => (
            <div key={p.src} className={`absolute aspect-square overflow-hidden rounded-[22px] border-4 border-white shadow-[0_18px_40px_rgba(0,0,0,.18)] ${p.cls}`}>
              <Image src={p.src} alt="" fill sizes="(min-width: 640px) 250px, 190px" className="object-cover" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
