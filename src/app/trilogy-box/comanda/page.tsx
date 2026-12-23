import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Header, Footer, CookiePopup, wrap } from "../../components/SiteChrome";
import { comandaMeniulZileiActiva, meniulZileiDinOrdo } from "../../sarbatori/lib/ordo";
import { PauzaSarbatori } from "../PauzaSarbatori";
import { ePauzaSarbatori } from "../pauza";
import { ComandaMeniulZilei } from "./ComandaMeniulZilei";

// Comanda online a meniului zilei. Ascunsă până la MENIUL_ZILEI_COMANDA_ACTIVA=true (Vercel).
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Comandă meniul zilei · Trilogy Box",
  description: "Comandă meniul zilei Trilogy Box online: alegi ziua, ora și plătești cu cardul sau la livrare. Vulcan și Petroșani.",
  robots: { index: false, follow: false },
};

export default async function ComandaMeniulZileiPage() {
  if (!comandaMeniulZileiActiva()) notFound();
  const pauza = ePauzaSarbatori(await meniulZileiDinOrdo());
  return (
    <>
      <Header />
      <div className="pt-[72px] lg:pt-[80px]">
        {pauza ? (
          <main className="bg-white">
            <PauzaSarbatori />
            <div className={`${wrap} pb-14`}>
              <Link href="/trilogy-box" className="text-[15px] font-semibold underline decoration-[var(--color-gold)] underline-offset-4 hover:text-[#9c7a2e]">
                Vezi ce am gătit recent la Trilogy Box
              </Link>
            </div>
          </main>
        ) : (
          <ComandaMeniulZilei />
        )}
      </div>
      <Footer />
      <CookiePopup />
    </>
  );
}
