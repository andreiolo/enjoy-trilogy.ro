import Link from "next/link";
import { playfair, wrap } from "../components/SiteChrome";

// Bannerul de pe prima pagină, doar cu comutatorul pornit (SARBATORI_COMANDA_ACTIVA).
export function BannerSarbatori() {
  return (
    <section className="bg-[#141210] text-white">
      <div className={`${wrap} flex flex-wrap items-center gap-5 py-7 sm:py-8`}>
        <div className="min-w-[240px] flex-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[var(--color-gold)]">Crăciun și Revelion</p>
          <p className="mt-2 text-[24px] font-bold leading-tight sm:text-[30px]" style={{ fontFamily: playfair }}>
            Bucate de sărbători, gata de pus pe masă
          </p>
          <p className="mt-2 text-[14px] text-white/70">Sarmale, salate, piftie și platouri. Ridicare din Vulcan sau livrare în Valea Jiului, pe 23–24 și 30–31 decembrie.</p>
        </div>
        <Link href="/sarbatori" className="rounded-full bg-[var(--color-gold)] px-7 py-3.5 text-[12px] font-bold uppercase tracking-[0.16em] text-white hover:bg-[#b8913f]">
          Comandă acum
        </Link>
      </div>
    </section>
  );
}
