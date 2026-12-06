import type { Metadata } from "next";
import { Header, Footer } from "../../components/SiteChrome";
import { Confirmare } from "./Confirmare";

export const metadata: Metadata = { title: "Confirmarea comenzii · Restaurant Trilogy", robots: { index: false, follow: false } };

export default function Pagina() {
  return (
    <>
      <Header />
      <div className="pt-[72px] lg:pt-[80px]"><Confirmare /></div>
      <Footer />
    </>
  );
}
