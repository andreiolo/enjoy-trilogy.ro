import Link from "next/link";
import { playfair, wrap } from "../components/SiteChrome";
import { PROGRAM_SARBATORI, revelionDeschis, type ZiProgram } from "./pauza";

/** Cutia Trilogy cu fundă. */
function CutieCadou({ className }: { className: string }) {
  return (
    <svg viewBox="30 30 340 286" className={className} aria-hidden="true">
      <ellipse cx="200" cy="298" rx="165" ry="14" fill="#000" opacity=".2" />
      <rect x="62" y="138" width="276" height="158" rx="8" fill="#1b1714" />
      <rect x="48" y="104" width="304" height="46" rx="7" fill="#2a231d" />
      <rect x="182" y="104" width="36" height="192" fill="#d9b15f" />
      <rect x="182" y="104" width="36" height="46" fill="#e6c684" />
      <path d="M200 104C150 34 78 34 88 76c7 30 70 32 112 28Z" fill="#d9b15f" />
      <path d="M200 104C250 34 322 34 312 76c-7 30-70 32-112 28Z" fill="#d9b15f" />
      <path d="M200 104C164 66 116 58 116 76c0 16 44 26 84 28Z" fill="#a97f33" />
      <path d="M200 104c36-38 84-46 84-28 0 16-44 26-84 28Z" fill="#a97f33" />
      <rect x="183" y="86" width="34" height="28" rx="9" fill="#efd397" />
      <circle cx="200" cy="222" r="50" fill="#1b1714" stroke="#d9b15f" strokeWidth="3" />
      <svg x="154" y="176" width="92" height="92" viewBox="0 0 92 92">
        <image href="/images/logo-trilogy.png" width="92" height="92" preserveAspectRatio="xMidYMid slice" />
      </svg>
    </svg>
  );
}

/** Prima pagină: o bandă subțire, ca atenția să rămână pe Revelion. */
export function BandaPauza() {
  return (
    <section className="bg-[#8f2a1d] text-white">
      <div className={`${wrap} flex items-center gap-3 py-3 sm:gap-4`}>
        <CutieCadou className="w-10 shrink-0 sm:w-11" />
        <p className="text-[14px] leading-snug sm:text-[15.5px]">
          <b className="block sm:inline">Sărbători fericite!</b>{" "}Meniul zilei revine luni, 4&nbsp;ianuarie.
        </p>
        <Link href="/trilogy-box#program" className="ml-auto whitespace-nowrap py-2 text-[13px] font-semibold underline decoration-[#f1d08c] underline-offset-4 hover:text-[#f1d08c] sm:text-[14px]">
          Vezi programul
        </Link>
      </div>
    </section>
  );
}

function ziSaptamana(iso: string): string {
  const s = new Date(`${iso}T12:00:00Z`).toLocaleDateString("ro-RO", { timeZone: "UTC", weekday: "long" });
  return s.charAt(0).toUpperCase() + s.slice(1);
}

const COLOANA = ["lg:col-start-7", "lg:col-start-1", "lg:col-start-2", "lg:col-start-3", "lg:col-start-4", "lg:col-start-5", "lg:col-start-6"];

function culoare(z: ZiProgram): string {
  if (z.tip === "revenire") return "bg-[#8f2a1d] text-white";
  if (z.tip === "revelion") return "bg-[#f4e6c8]";
  return z.ore ? "bg-[#f7f3eb]" : "bg-[#eee9e1] text-[#1a1714]/65";
}

/** Sus pe /trilogy-box și /trilogy-box/comanda cât meniul zilei e în pauză: urarea și programul. */
export function PauzaSarbatori() {
  const revelion = revelionDeschis();
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Bucharest" }).format(new Date());
  const zile = PROGRAM_SARBATORI.filter((z) => z.ziua >= today);
  const buton = "mt-7 inline-flex items-center gap-3 whitespace-nowrap rounded-full bg-[var(--color-gold)] px-6 py-4 text-[13px] font-bold uppercase tracking-[0.08em] text-white transition hover:bg-[#b8913f] sm:px-8 sm:tracking-[0.14em]";
  return (
    <>
      <section className="text-white" style={{ background: "linear-gradient(160deg,#8f2a1d,#6d1c13)" }}>
        <div className={`${wrap} grid items-center gap-8 py-11 sm:py-14 lg:grid-cols-[1.1fr_1fr]`}>
          <div>
            <h1 className="text-[38px] font-bold leading-[1.1] sm:text-[52px]" style={{ fontFamily: playfair }}>
              Sărbători fericite!
              <span className="block italic text-[#f1d08c]">Meniul zilei revine pe 4&nbsp;ianuarie.</span>
            </h1>
            <p className="mt-4 max-w-[500px] text-[16px] leading-relaxed text-white/85 sm:text-[17px]">
              Livrarea e în pauză. Restaurantul rămâne deschis între sărbători{revelion ? ", iar pentru Revelion gătim la comandă." : "."}
            </p>
            {revelion ? (
              <Link href="/sarbatori" className={buton}>
                Comandă pentru Revelion <span aria-hidden="true" className="text-[18px] leading-none">→</span>
              </Link>
            ) : (
              <a href="tel:+40728385754" className={buton}>Rezervă o masă</a>
            )}
          </div>
          <CutieCadou className="mx-auto w-full max-w-[250px] sm:max-w-[360px]" />
        </div>
      </section>

      <section id="program" className="scroll-mt-[80px] bg-white text-[#1a1714]">
        <div className={`${wrap} py-11 sm:py-14`}>
          <h2 className="mb-5 text-[26px] font-bold sm:text-[30px]" style={{ fontFamily: playfair }}>Programul de sărbători</h2>
          <ul className="grid grid-cols-2 gap-2 lg:grid-cols-7">
            {zile.map((z, i) => (
              <li
                key={z.ziua}
                className={`flex items-center gap-2.5 rounded-xl p-3 text-[12.5px] leading-snug lg:min-h-[104px] lg:flex-col lg:items-start lg:gap-0.5 ${culoare(z)} ${i === 0 ? COLOANA[new Date(`${z.ziua}T12:00:00Z`).getUTCDay()] : ""}`}
              >
                <b className="min-w-[26px] text-[23px] leading-none" style={{ fontFamily: playfair }}>{Number(z.ziua.slice(8))}</b>
                <span>
                  <span className="block opacity-70">{ziSaptamana(z.ziua)}</span>
                  <span className="block">{z.ore ? <>Restaurant <span className="whitespace-nowrap">{z.ore}</span></> : "Închis"}</span>
                  {z.nota && <b className="block font-semibold">{z.nota}</b>}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
