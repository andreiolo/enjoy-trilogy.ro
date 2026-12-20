"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { firma } from "../date-firma";

export const playfair = "var(--font-playfair), 'Playfair Display', serif";
export const wrap = "wrap";

/* ─────────────── FADE-IN ON SCROLL ─────────────── */
function useFadeIn() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { el.classList.add("is-visible"); obs.unobserve(el); } },
      { threshold: 0.08 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return ref;
}

export function FadeIn({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useFadeIn();
  return <div ref={ref} className={`fade-section ${className}`}>{children}</div>;
}

/* ─────────────── HEADER ─────────────── */
export function Header() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [scrolledState, setScrolledState] = useState(false);
  const [open, setOpen] = useState(false);
  const scrolled = isHome ? scrolledState : true;

  useEffect(() => {
    if (!isHome) return;
    const fn = () => setScrolledState(window.scrollY > 60);
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, [isHome]);

  const sarbatori = process.env.SARBATORI_ACTIV === "true";
  const conturi = process.env.CONTURI_ACTIVE === "true";
  // Bara de pe laptop: doar ce cauta lumea des. Acasa = logo-ul; Povesti din Vale si Contact sunt in subsol.
  const links = [
    ...(sarbatori ? [["/sarbatori", "Sărbători"]] : []),
    ["/#restaurant", "Restaurant"],
    ["/#menu", "Meniu"],
    ["/trilogy-box", "Trilogy Box"],
    ["/#events", "Evenimente"],
  ];
  // Butonul din dreapta: Clubul Trilogy (contul clientului), doar cand conturile sunt pornite.
  // "Comanda mea" de la sarbatori ramane pe prima pagina, langa butonul de comanda.
  const cont = conturi ? { href: "/cont", label: "Clubul Trilogy" } : null;
  // Pe telefon e loc pentru toate.
  const linksTelefon = [
    ...links,
    ...(sarbatori ? [["/comanda-mea", "Comanda mea"]] : []),
    ...(conturi ? [["/cont", "Clubul Trilogy"]] : []),
    ["/povesti-din-vale", "Povești din Vale"],
    ["/#contact", "Contact"],
  ];

  return (
    <header
      className={`fixed top-0 w-full z-50 transition-all duration-500 ${
        scrolled
          ? "bg-white/95 backdrop-blur-xl shadow-[0_1px_0_rgba(0,0,0,0.06)]"
          : "bg-transparent"
      }`}
    >
      <div className={`${wrap} flex items-center justify-between h-[72px] lg:h-[80px]`}>
        <Link href="/#home" onClick={() => setOpen(false)} className="flex items-center gap-3 group shrink-0">
          <div className="w-[44px] h-[44px] lg:w-[48px] lg:h-[48px] rounded-full overflow-hidden border border-black/8 group-hover:border-[var(--color-gold)] transition-colors shrink-0">
            <Image src="/images/logo-trilogy.png" alt="Trilogy" width={48} height={48} className="w-full h-full object-cover scale-[1.15]" />
          </div>
          <div className="hidden sm:block">
            <div className={`text-[15px] font-semibold tracking-wide leading-tight transition-colors ${scrolled ? "text-[#1a1714]" : "text-white"}`}>Trilogy</div>
            <div className={`text-[9px] tracking-[0.18em] uppercase transition-colors ${scrolled ? "text-[#1a1714]/40" : "text-white/50"}`}>Restaurant & Events</div>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-7 xl:gap-9">
          {links.map(([href, label]) => (
            <a
              key={href}
              href={href}
              className={`text-[11px] tracking-[0.14em] uppercase font-medium transition-colors duration-300 whitespace-nowrap ${
                scrolled ? "text-[#1a1714]/50 hover:text-[var(--color-gold)]" : "text-white/60 hover:text-white"
              }`}
            >
              {label}
            </a>
          ))}
          {cont && (
            <a
              href={cont.href}
              className={`px-5 py-2 text-[10px] font-bold tracking-[0.16em] uppercase rounded-full border transition-colors duration-300 ${
                scrolled ? "border-black/10 text-[#1a1714]/60 hover:text-[var(--color-gold)] hover:border-[var(--color-gold)]" : "border-white/25 text-white/70 hover:text-white hover:border-white/60"
              }`}
            >
              {cont.label}
            </a>
          )}
          <a
            href="tel:+40728385754"
            className="ml-1 px-7 py-2.5 bg-[var(--color-gold)] text-white text-[10px] font-bold tracking-[0.16em] uppercase rounded-full hover:bg-[#b8913f] transition-all duration-300 shadow-[0_2px_12px_rgba(201,160,80,0.25)]"
          >
            Rezervă
          </a>
        </nav>

        <button className="lg:hidden w-10 h-10 flex items-center justify-center" onClick={() => setOpen(!open)} aria-label="Menu">
          <div className="space-y-[5px]">
            <span className={`block w-[22px] h-[1.5px] transition-all duration-300 origin-center ${scrolled ? "bg-[#1a1714]" : "bg-white"} ${open ? "rotate-45 translate-y-[6.5px]" : ""}`} />
            <span className={`block w-[22px] h-[1.5px] transition-all duration-300 ${scrolled ? "bg-[#1a1714]" : "bg-white"} ${open ? "opacity-0" : ""}`} />
            <span className={`block w-[22px] h-[1.5px] transition-all duration-300 origin-center ${scrolled ? "bg-[#1a1714]" : "bg-white"} ${open ? "-rotate-45 -translate-y-[6.5px]" : ""}`} />
          </div>
        </button>
      </div>

      <div className={`lg:hidden transition-all duration-400 overflow-hidden ${open ? "max-h-[640px]" : "max-h-0"}`}>
        <nav className="bg-white/98 backdrop-blur-xl px-5 sm:px-8 pb-6 pt-2 border-t border-black/[0.04] shadow-lg">
          {linksTelefon.map(([href, label]) => (
            <a key={href} href={href} onClick={() => setOpen(false)} className="block py-3.5 text-[14px] tracking-[0.04em] text-[#1a1714]/60 hover:text-[var(--color-gold)] border-b border-black/[0.04] last:border-0 transition-colors">
              {label}
            </a>
          ))}
          <a href="tel:+40728385754" onClick={() => setOpen(false)} className="mt-4 block text-center py-3 bg-[var(--color-gold)] text-white text-[11px] font-bold tracking-[0.14em] uppercase rounded-full">
            Rezervă
          </a>
        </nav>
      </div>
    </header>
  );
}

/* ─────────────── FOOTER ─────────────── */
// Plata cu cardul prin Raiffeisen Bank / EuPlătesc. Contractul cere, pe prima pagină:
// bannerul Raiffeisen e-commerce (cu link spre pagina băncii, în pagină nouă), siglele
// Visa Secure și Mastercard și un link spre ANPC. Imaginile sunt cele trimise de EuPlătesc,
// nemodificate. Sigla Mastercard: puneți fișierul în public/images/ și scrieți aici calea.
const BANNER_RAIFFEISEN = "/images/raiffeisen-ecommerce.png";
const LINK_RAIFFEISEN = "https://www.raiffeisen.ro/corporatii/produse-si-servicii/acceptare-carduri/acceptare-carduri-prin-internet-e-commerce/";
const LOGO_VISA_SECURE = "/images/visa-secure.png";
const LOGO_MASTERCARD: string | null = "/images/mastercard-securecode.png";

export function Footer() {
  const [year, setYear] = useState(2026);
  useEffect(() => setYear(new Date().getFullYear()), []);

  const footerLinks = [
    ["/#home", "Acasă"], ["/#restaurant", "Restaurant"], ["/#menu", "Meniu"],
    ["/trilogy-box", "Trilogy Box"], ["/#events", "Evenimente"], ["/povesti-din-vale", "Povești din Vale"], ["/#contact", "Contact"],
    ...(process.env.SARBATORI_ACTIV === "true" ? [["/comanda-mea", "Comanda mea"]] : []),
  ];

  return (
    <footer className="bg-[#1a1714] text-white">
      <div className={wrap}>
        <div className="py-12 md:py-16 grid sm:grid-cols-2 md:grid-cols-3 gap-10 md:gap-8">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-full overflow-hidden border border-white/12">
                <Image src="/images/logo-trilogy.png" alt="Trilogy" width={36} height={36} className="w-full h-full object-cover scale-[1.15]" />
              </div>
              <span className="text-[14px] font-semibold tracking-wide">Trilogy</span>
            </div>
            <p className="text-[12px] text-white/25 leading-relaxed max-w-[240px]">Restaurant, livrări și evenimente în Vulcan, Valea Jiului. Din 2019.</p>
          </div>

          <div>
            <p className="text-[9px] tracking-[0.25em] uppercase text-white/20 mb-4 font-semibold">Navigare</p>
            <div className="space-y-2">
              {footerLinks.map(([href, label]) => (
                <a key={href} href={href} className="block text-[12px] text-white/25 hover:text-[var(--color-gold)] transition-colors">{label}</a>
              ))}
            </div>
          </div>

          <div>
            <p className="text-[9px] tracking-[0.25em] uppercase text-white/20 mb-4 font-semibold">Contact</p>
            <div className="space-y-2 text-[12px] text-white/25">
              <p>Mihai Viteazu nr. 26, Vulcan</p>
              <a href="tel:+40728385754" className="block hover:text-[var(--color-gold)] transition-colors">+40 728 385 754</a>
              <a href="mailto:enjoy.trilogy@gmail.com" className="block hover:text-[var(--color-gold)] transition-colors">enjoy.trilogy@gmail.com</a>
              <p className="pt-1">Zilnic: 09:30 – 22:00</p>
            </div>
          </div>
        </div>

        <div className="py-6 border-t border-white/[0.05] grid gap-4 text-[11px] text-white/35 leading-relaxed">
          <p>
            {firma.denumire} · CUI {firma.cui} · Reg. Com. {firma.regCom} · Sediu social: {firma.sediuSocial} · Restaurant:{" "}
            {firma.punctDeLucru} · Tel. {firma.telefon}
          </p>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            <Link href="/termeni" className="hover:text-[var(--color-gold)] transition-colors">Termeni și condiții</Link>
            <Link href="/anulare-rambursare" className="hover:text-[var(--color-gold)] transition-colors">Anulare și rambursare</Link>
            <Link href="/confidentialitate" className="hover:text-[var(--color-gold)] transition-colors">Confidențialitate</Link>
            <Link href="/contact" className="hover:text-[var(--color-gold)] transition-colors">Contact și date firmă</Link>
            <CookieSettingsButton className="hover:text-[var(--color-gold)] transition-colors cursor-pointer text-left" />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <a href="https://anpc.ro/ce-este-sal/" target="_blank" rel="noopener nofollow" className="block rounded-[3px] overflow-hidden bg-white hover:opacity-90 transition-opacity">
              <Image src="/images/anpc-sal.png" alt="ANPC – Soluționarea alternativă a litigiilor" width={201} height={50} className="block w-[201px] h-[50px]" unoptimized />
            </a>
            <a href="http://www.anpc.gov.ro/" target="_blank" rel="noopener nofollow" className="text-[11px] text-white/35 hover:text-[var(--color-gold)] transition-colors">
              ANPC
            </a>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <a href={LINK_RAIFFEISEN} target="_blank" rel="noopener" className="block rounded-[3px] overflow-hidden bg-white px-2 py-1 hover:opacity-90 transition-opacity">
              <Image src={BANNER_RAIFFEISEN} alt="Raiffeisen Bank – plăți online cu cardul" width={1202} height={283} className="block h-[50px] w-auto" unoptimized />
            </a>
            <Image src={LOGO_VISA_SECURE} alt="Visa Secure" width={198} height={198} className="block h-[50px] w-auto rounded-[3px]" unoptimized />
            {LOGO_MASTERCARD && (
              <Image src={LOGO_MASTERCARD} alt="Mastercard SecureCode" width={520} height={300} className="block h-[50px] w-auto rounded-[3px]" unoptimized />
            )}
          </div>
        </div>

        <div className="py-5 border-t border-white/[0.05] flex flex-col sm:flex-row justify-between items-center gap-3 text-[10px] text-white/15 tracking-wide">
          <span>&copy; {year} Enjoy Trilogy S.R.L.</span>
          <div className="flex items-center gap-4">
            <span>Restaurant</span>
            <span className="w-[3px] h-[3px] rounded-full bg-white/8" />
            <span>Trilogy Box</span>
            <span className="w-[3px] h-[3px] rounded-full bg-white/8" />
            <span>Events</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

/* ─────────────── COOKIE ─────────────── */
const COOKIE_KEY = "trilogy_cookie_consent";
const COOKIE_SETTINGS_EVENT = "trilogy:cookie-settings";
const COOKIE_CHANGED_EVENT = "trilogy:cookie-changed";

export type CookieConsent = "all" | "essential" | null;

function citesteAcord(): CookieConsent {
  try {
    const v = localStorage.getItem(COOKIE_KEY);
    return v === "all" || v === "essential" ? v : null;
  } catch { return null; }
}

/* Alegerea curentă despre cookie-uri. Statisticile și harta Google pornesc doar la "all"
   (Legea 506/2004 art. 4 alin. 5: tot ce nu e strict necesar cere acord înainte). */
export function useCookieConsent(): CookieConsent {
  const [acord, setAcord] = useState<CookieConsent>(null);
  useEffect(() => {
    setAcord(citesteAcord());
    const sync = () => setAcord(citesteAcord());
    window.addEventListener(COOKIE_CHANGED_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(COOKIE_CHANGED_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  return acord;
}

/* Salvează alegerea și anunță componentele care depind de ea. */
export function setCookieConsent(v: "all" | "essential" | null) {
  try {
    if (v) localStorage.setItem(COOKIE_KEY, v); else localStorage.removeItem(COOKIE_KEY);
  } catch {}
  window.dispatchEvent(new Event(COOKIE_CHANGED_EVENT));
}

/* Șterge alegerea salvată și redeschide mesajul despre cookie-uri. */
export function CookieSettingsButton({ className = "" }: { className?: string }) {
  const reopen = () => {
    setCookieConsent(null);
    window.dispatchEvent(new Event(COOKIE_SETTINGS_EVENT));
  };
  return <button type="button" onClick={reopen} className={className}>Setări cookie</button>;
}

export function CookiePopup() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    try { if (!localStorage.getItem(COOKIE_KEY)) setShow(true); } catch {}
    const open = () => setShow(true);
    window.addEventListener(COOKIE_SETTINGS_EVENT, open);
    return () => window.removeEventListener(COOKIE_SETTINGS_EVENT, open);
  }, []);
  const accept = (v: "all" | "essential") => { setCookieConsent(v); setShow(false); };
  if (!show) return null;

  return (
    <div className="fixed bottom-0 inset-x-0 z-[100] p-4 md:p-6">
      <div className="max-w-sm mx-auto bg-white rounded-2xl p-5 border border-black/[0.06] shadow-[0_-6px_30px_rgba(0,0,0,0.1)]">
        <p className="text-[13px] font-semibold text-[#1a1714] mb-1">Folosim cookie-uri</p>
        <p className="text-[12px] text-[#1a1714]/50 mb-4 leading-relaxed">Folosim cookie-uri esențiale, fără de care site-ul nu merge. Statisticile de vizite și harta Google pornesc doar dacă apeși „Accept”. Nu vindem datele tale.{" "}<Link href="/confidentialitate" className="underline hover:text-[#1a1714]">Detalii</Link></p>
        <div className="flex justify-end gap-2">
          <button onClick={() => accept("essential")} className="px-4 py-2 text-[10px] tracking-wider uppercase border border-black/8 rounded-full text-[#1a1714]/35 hover:text-[#1a1714] hover:border-black/15 transition-all cursor-pointer">Doar esențiale</button>
          <button onClick={() => accept("all")} className="px-4 py-2 text-[10px] tracking-wider uppercase bg-[var(--color-gold)] text-white font-bold rounded-full hover:bg-[#b8913f] transition-all cursor-pointer">Accept</button>
        </div>
      </div>
    </div>
  );
}
