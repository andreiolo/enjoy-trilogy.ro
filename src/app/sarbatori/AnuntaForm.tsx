"use client";

import { useState } from "react";
import Link from "next/link";

// Formularul "Anunță-mă": trimite adresa în ORDO (platforma de comenzi), care trimite
// o singură dată e-mailul de lansare. Fără NEXT_PUBLIC_ORDO_URL nu trimite nimic și spune asta clar.
const ORDO_URL = process.env.NEXT_PUBLIC_ORDO_URL?.replace(/\/$/, "");
const ORDO_SLUG = process.env.NEXT_PUBLIC_ORDO_SLUG || "trilogy";

export function AnuntaForm() {
  const [email, setEmail] = useState("");
  const [acord, setAcord] = useState(false);
  const [oferte, setOferte] = useState(false);
  const [mesaj, setMesaj] = useState<{ tip: "eroare" | "info"; text: string } | null>(null);
  const [trimis, setTrimis] = useState(false);
  const [ocupat, setOcupat] = useState(false);
  const [capcana, setCapcana] = useState("");

  async function trimite(e: React.FormEvent) {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setMesaj({ tip: "eroare", text: "Scrie o adresă de e-mail validă." });
      return;
    }
    if (!acord) {
      setMesaj({ tip: "eroare", text: "Bifează acordul ca să te putem anunța." });
      return;
    }
    if (!ORDO_URL) {
      setMesaj({ tip: "info", text: "Formularul se activează în curând. Până atunci, urmărește-ne pe Facebook sau sună-ne la 0728 385 754." });
      return;
    }
    setOcupat(true);
    setMesaj(null);
    try {
      const r = await fetch(`${ORDO_URL}/api/public/${ORDO_SLUG}/precomenzi/anunta`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), launch: acord, offers: oferte, website: capcana }),
      });
      const data = (await r.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
      if (r.ok && data?.ok) {
        setTrimis(true);
      } else {
        setMesaj({ tip: "eroare", text: data?.error || "Nu am putut salva adresa. Încearcă din nou sau sună-ne la 0728 385 754." });
      }
    } catch {
      setMesaj({ tip: "eroare", text: "Nu am putut salva adresa. Verifică internetul și încearcă din nou." });
    } finally {
      setOcupat(false);
    }
  }

  if (trimis) {
    return (
      <div id="anunta" role="status" className="mt-6 grid gap-3 rounded-2xl border-2 border-[var(--color-gold)] bg-white p-5 sm:p-7">
        <h3 className="text-[24px] font-bold text-[#1a1714]" style={{ fontFamily: "var(--font-playfair), 'Playfair Display', serif" }}>
          Gata, te anunțăm!
        </h3>
        <p className="text-[15px] leading-[1.7] text-[#1a1714]/70">
          Îți scriem o singură dată, pe {email.trim()}, în ziua în care pornesc comenzile de sărbători.
        </p>
      </div>
    );
  }

  return (
    <form
      id="anunta"
      onSubmit={trimite}
      noValidate
      className="relative mt-6 grid gap-4 rounded-2xl border-2 border-[var(--color-gold)] bg-white p-5 sm:p-7"
    >
      <h3 className="text-[24px] font-bold text-[#1a1714]" style={{ fontFamily: "var(--font-playfair), 'Playfair Display', serif" }}>
        Vrei să afli primul?
      </h3>
      <p className="text-[15px] leading-[1.7] text-[#1a1714]/70">
        Lasă-ne adresa de e-mail și îți scriem o singură dată, în ziua în care pornesc comenzile.
      </p>
      <div className="flex flex-wrap gap-3">
        <input
          id="anunta-email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="adresa ta de e-mail"
          aria-label="Adresa de e-mail"
          className="min-w-0 flex-[1_1_220px] rounded-xl border border-black/15 px-4 py-3.5 text-[15px] outline-none focus:border-[var(--color-gold)]"
        />
        <input
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          value={capcana}
          onChange={(e) => setCapcana(e.target.value)}
          className="absolute -left-[9999px] h-px w-px opacity-0"
        />
        <button
          type="submit"
          disabled={ocupat}
          className="rounded-full bg-[var(--color-gold)] px-7 py-3.5 text-[11px] font-bold uppercase tracking-[0.16em] text-white hover:bg-[#b8913f]"
        >
          {ocupat ? "Se trimite…" : "Anunță-mă"}
        </button>
      </div>
      <label className="flex items-start gap-3 text-[14px] leading-[1.55] text-[#1a1714]/70">
        <input id="anunta-acord" type="checkbox" checked={acord} onChange={(e) => setAcord(e.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-[var(--color-gold)]" />
        <span>
          Sunt de acord să primesc de la Restaurant Trilogy un e-mail când pornesc comenzile de sărbători. Adresa se șterge după
          31 decembrie 2026. <b>*</b>
        </span>
      </label>
      <label className="flex items-start gap-3 text-[14px] leading-[1.55] text-[#1a1714]/70">
        <input id="anunta-oferte" type="checkbox" checked={oferte} onChange={(e) => setOferte(e.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-[var(--color-gold)]" />
        <span>Vreau să primesc și oferte Trilogy pe e-mail, cel mult 2 pe lună. Mă pot dezabona oricând. (opțional)</span>
      </label>
      {mesaj && (
        <p
          role="status"
          className={`rounded-xl px-4 py-3 text-[14px] ${mesaj.tip === "eroare" ? "bg-red-50 text-red-800" : "bg-[#f6efe0] text-[#6b5214]"}`}
        >
          {mesaj.text}
        </p>
      )}
      <p className="text-[12.5px] text-[#1a1714]/50">
        Detalii în{" "}
        <Link href="/confidentialitate" className="underline hover:text-[var(--color-gold)]">
          Politica de confidențialitate
        </Link>
        .
      </p>
    </form>
  );
}
