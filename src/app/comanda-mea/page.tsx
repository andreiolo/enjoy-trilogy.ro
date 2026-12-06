import type { Metadata } from "next";
import { Header, Footer } from "../components/SiteChrome";
import { ComandaMea } from "./ComandaMea";
import { comandaActiva } from "../sarbatori/lib/ordo";
import { notFound } from "next/navigation";

export const metadata: Metadata = {
  title: "Comanda mea · Restaurant Trilogy",
  description: "Vezi precomanda de sărbători după număr și telefon.",
  robots: { index: false, follow: false },
};

export default function Pagina() {
  if (!comandaActiva()) notFound();
  return (
    <>
      <Header />
      <div className="pt-[72px] lg:pt-[80px]"><ComandaMea /></div>
      <Footer />
    </>
  );
}
