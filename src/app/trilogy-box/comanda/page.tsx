import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Header, Footer, CookiePopup } from "../../components/SiteChrome";
import { comandaMeniulZileiActiva } from "../../sarbatori/lib/ordo";
import { ComandaMeniulZilei } from "./ComandaMeniulZilei";

// Comanda online a meniului zilei. Ascunsă până la MENIUL_ZILEI_COMANDA_ACTIVA=true (Vercel).
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Comandă meniul zilei · Trilogy Box",
  description: "Comandă meniul zilei Trilogy Box online: alegi ziua, ora și plătești cu cardul sau la livrare. Vulcan și Petroșani.",
  robots: { index: false, follow: false },
};

export default function ComandaMeniulZileiPage() {
  if (!comandaMeniulZileiActiva()) notFound();
  return (
    <>
      <Header />
      <div className="pt-[72px] lg:pt-[80px]">
        <ComandaMeniulZilei />
      </div>
      <Footer />
      <CookiePopup />
    </>
  );
}
