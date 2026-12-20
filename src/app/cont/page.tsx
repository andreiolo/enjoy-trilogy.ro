import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Header, Footer } from "../components/SiteChrome";
import { comandaMeniulZileiActiva, conturiActive } from "../sarbatori/lib/ordo";
import { ContulMeu } from "./ContulMeu";

// Contul clientului. Ascuns până la CONTURI_CLIENTI_ACTIVE=true (Vercel).
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Clubul Trilogy · Restaurant Trilogy",
  description: "Comenzile tale, adresele salvate și datele contului.",
  robots: { index: false, follow: false },
};

export default function Pagina() {
  if (!conturiActive()) notFound();
  return (
    <>
      <Header />
      <div className="pt-[72px] lg:pt-[80px]"><ContulMeu comandaActiva={comandaMeniulZileiActiva()} /></div>
      <Footer />
    </>
  );
}
