import Link from "next/link";
import { Header, Footer, CookiePopup, wrap, playfair } from "./SiteChrome";
import { actualizatLegal } from "../date-firma";

// Cadrul comun pentru paginile legale: titlu, data actualizării, text lizibil.
export function LegalPage({
  eyebrow = "Informații legale",
  title,
  intro,
  children,
}: {
  eyebrow?: string;
  title: string;
  intro?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <>
      <Header />
      <main className="pt-[110px] lg:pt-[130px] pb-20 md:pb-28 bg-white min-h-screen">
        <div className={wrap}>
          <div className="max-w-3xl mx-auto">
            <p className="text-[10px] tracking-[0.28em] uppercase text-[var(--color-gold)] font-semibold mb-4">{eyebrow}</p>
            <h1
              className="text-[28px] sm:text-[36px] md:text-[42px] font-bold text-[#1a1714] tracking-[0.01em] leading-tight mb-4"
              style={{ fontFamily: playfair }}
            >
              {title}
            </h1>
            <div className="w-10 h-[2px] bg-[var(--color-gold)] mb-6" />
            <p className="text-[12px] text-[#1a1714]/45 mb-8">Ultima actualizare: {actualizatLegal}</p>
            {intro && <div className="text-[15px] text-[#1a1714]/70 leading-[1.8] mb-10">{intro}</div>}
            <div className="legal-text">{children}</div>
            <div className="mt-14 pt-6 border-t border-black/[0.06] flex flex-wrap gap-x-6 gap-y-2 text-[13px]">
              <Link href="/termeni" className="text-[var(--color-gold)] hover:underline">Termeni și condiții</Link>
              <Link href="/anulare-rambursare" className="text-[var(--color-gold)] hover:underline">Anulare și rambursare</Link>
              <Link href="/confidentialitate" className="text-[var(--color-gold)] hover:underline">Confidențialitate</Link>
              <Link href="/contact" className="text-[var(--color-gold)] hover:underline">Contact și date firmă</Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
      <CookiePopup />
    </>
  );
}

// Secțiune numerotată din textul legal.
export function Sectiune({ id, titlu, children }: { id?: string; titlu: string; children: React.ReactNode }) {
  return (
    <section id={id} className="mb-10 scroll-mt-28">
      <h2 className="text-[19px] sm:text-[21px] font-bold text-[#1a1714] mb-3" style={{ fontFamily: playfair }}>
        {titlu}
      </h2>
      <div className="space-y-3 text-[14.5px] sm:text-[15px] text-[#1a1714]/75 leading-[1.8] [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1.5 [&_a]:text-[var(--color-gold)] [&_a]:underline [&_strong]:text-[#1a1714] [&_strong]:font-semibold">
        {children}
      </div>
    </section>
  );
}
