"use client";
import { useId, useMemo, useState } from "react";
import STRAZI from "./lib/strazi.json";

// Câmpul de stradă cu sugestii din lista OpenStreetMap a localității alese.
// Clientul poate scrie și o stradă care nu e în listă: sugestiile doar ajută.

const PREFIX = /^(strada|str|bulevardul|bulevard|bd|b-dul|aleea|al|calea|piata|pta|intrarea|soseaua|sos|drumul|ulita|fundatura|splaiul)\b\.?\s*/;

export function normal(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[şș]/g, "s")
    .replace(/[ţț]/g, "t")
    .replace(/[^a-z0-9 ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
const faraPrefix = (s: string) => s.replace(PREFIX, "");

const LISTE: Record<string, string[]> = STRAZI.localitati;
const dupaNume = new Map(Object.keys(LISTE).map((k) => [normal(k), k]));

/** Străzile localității (după numele din ORDO, fără să conteze diacriticele). */
export function strazi(localitate: string | null): string[] {
  if (!localitate) return [];
  const k = dupaNume.get(normal(localitate));
  return k ? LISTE[k] : [];
}

function cauta(lista: string[], text: string): string[] {
  const q = faraPrefix(normal(text));
  if (q.length < 2) return [];
  const cuvinte = q.split(" ");
  const rez: { s: string; scor: number }[] = [];
  for (const s of lista) {
    const n = faraPrefix(normal(s));
    if (!cuvinte.every((c) => n.includes(c))) continue;
    const scor = n.startsWith(q) ? 0 : n.split(" ").some((w) => w.startsWith(cuvinte[0])) ? 1 : 2;
    rez.push({ s, scor });
  }
  return rez.sort((a, b) => a.scor - b.scor || a.s.localeCompare(b.s, "ro")).slice(0, 8).map((r) => r.s);
}

export function StradaInput({ id, localitate, value, onChange, urmatorul }: {
  id: string;
  localitate: string | null;
  value: string;
  onChange: (v: string) => void;
  /** id-ul câmpului în care trece cursorul după ce alege o stradă din listă (ex. numărul). */
  urmatorul?: string;
}) {
  const lista = useMemo(() => strazi(localitate), [localitate]);
  const [deschis, setDeschis] = useState(false);
  const [activ, setActiv] = useState(-1);
  const listaId = useId();
  const sugestii = useMemo(() => {
    const r = cauta(lista, value);
    return r.length === 1 && r[0] === value ? [] : r;
  }, [lista, value]);
  const arata = deschis && sugestii.length > 0;
  const negasita = lista.length > 0 && faraPrefix(normal(value)).length >= 3 && !sugestii.length && !lista.includes(value);

  const alege = (s: string) => {
    onChange(s);
    setDeschis(false);
    setActiv(-1);
    if (urmatorul) document.getElementById(urmatorul)?.focus();
  };

  return (
    <div className="strada">
      <input
        id={id}
        type="text"
        value={value}
        placeholder={lista.length ? "începe să scrii, ex. Mihai Viteazu" : "numele străzii"}
        autoComplete="off"
        role="combobox"
        aria-expanded={arata}
        aria-controls={listaId}
        aria-autocomplete="list"
        aria-activedescendant={arata && activ >= 0 ? `${listaId}-${activ}` : undefined}
        onChange={(e) => { onChange(e.target.value); setDeschis(true); setActiv(-1); }}
        onFocus={(e) => {
          setDeschis(true);
          // Pe telefon, lista de sugestii ar ajunge sub tastatură și sub bara de jos:
          // urcăm câmpul spre partea de sus a ecranului.
          const el = e.currentTarget;
          if (window.innerHeight < 900) {
            setTimeout(() => window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top - 110, behavior: "smooth" }), 250);
          }
        }}
        onBlur={() => setTimeout(() => setDeschis(false), 150)}
        onKeyDown={(e) => {
          if (!arata) return;
          if (e.key === "ArrowDown") { e.preventDefault(); setActiv((a) => (a + 1) % sugestii.length); }
          else if (e.key === "ArrowUp") { e.preventDefault(); setActiv((a) => (a <= 0 ? sugestii.length - 1 : a - 1)); }
          else if (e.key === "Enter" && activ >= 0) { e.preventDefault(); alege(sugestii[activ]); }
          else if (e.key === "Escape") setDeschis(false);
        }}
      />
      {arata && (
        <ul id={listaId} role="listbox" className="strada-lista">
          {sugestii.map((s, i) => (
            <li
              key={s}
              id={`${listaId}-${i}`}
              role="option"
              aria-selected={i === activ}
              onMouseDown={(e) => { e.preventDefault(); alege(s); }}
            >
              {s}
            </li>
          ))}
        </ul>
      )}
      {negasita && <small className="strada-nu">Nu o găsim în listă, dar e în regulă: scrie-o întreagă.</small>}
    </div>
  );
}
