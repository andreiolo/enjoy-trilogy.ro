import type { Metadata } from "next";
import { Header, Footer } from "../../components/SiteChrome";
import { Confirmare } from "./Confirmare";

export const metadata: Metadata = { title: "Confirmare comandă · Trilogy Box", robots: { index: false, follow: false } };

export default async function ConfirmarePage({ searchParams }: { searchParams: Promise<{ s?: string }> }) {
  const { s } = await searchParams;
  return (
    <>
      <Header />
      <div className="pt-[72px] lg:pt-[80px]">
        <Confirmare sesiune={typeof s === "string" ? s : ""} />
      </div>
      <Footer />
    </>
  );
}
