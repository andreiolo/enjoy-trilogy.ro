"use client";
// Adresa de livrare: strada cu sugestii din lista localității (după 3 litere) + număr/bloc/apartament.
// Lista vine din OpenStreetMap (lib/strazi.json). Clientul poate scrie și o stradă care nu e în listă.
import { useEffect, useMemo, useState } from "react";

type Strazi = { localitati: Record<string, string[]> };

const fara = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
  .replace(/^(strada|str\.?|aleea|al\.?|bulevardul|bd\.?|b-dul|calea|piata|piața)\s+/, "").trim();

export function Adresa({ localitate, strada, nr, onStrada, onNr }: {
  localitate: string; strada: string; nr: string; onStrada: (v: string) => void; onNr: (v: string) => void;
}) {
  const [date, setDate] = useState<Strazi | null>(null);
  const [deschis, setDeschis] = useState(false);
  useEffect(() => { import("./lib/strazi.json").then((m) => setDate((m.default ?? m) as Strazi)).catch(() => setDate(null)); }, []);

  const lista = useMemo(() => date?.localitati?.[localitate] ?? [], [date, localitate]);
  const cautare = fara(strada);
  const sugestii = useMemo(() => {
    if (cautare.length < 3) return [];
    const inceput: string[] = []; const inMijloc: string[] = [];
    for (const s of lista) {
      const f = fara(s);
      if (f.startsWith(cautare) || f.split(/\s+/).some((w) => w.startsWith(cautare))) inceput.push(s);
      else if (f.includes(cautare)) inMijloc.push(s);
    }
    return [...inceput, ...inMijloc].filter((s) => s !== strada).slice(0, 6);
  }, [lista, cautare, strada]);

  return (
    <>
      <div className="fld ac">
        <label htmlFor="f_street">Strada, în {localitate}</label>
        <input
          id="f_street" type="text" autoComplete="off" value={strada} placeholder="scrie primele litere"
          role="combobox" aria-expanded={deschis && sugestii.length > 0} aria-controls="lista-strazi" aria-autocomplete="list"
          onChange={(e) => { onStrada(e.target.value); setDeschis(true); }}
          onFocus={() => setDeschis(true)}
          onBlur={() => setTimeout(() => setDeschis(false), 150)}
        />
        {deschis && sugestii.length > 0 && (
          <ul id="lista-strazi" role="listbox" className="acl">
            {sugestii.map((s) => (
              <li key={s} role="option" aria-selected={false}>
                <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => { onStrada(s); setDeschis(false); document.getElementById("f_nr")?.focus(); }}>{s}</button>
              </li>
            ))}
          </ul>
        )}
        {cautare.length >= 3 && lista.length > 0 && !sugestii.length && strada && !lista.includes(strada) && (
          <small className="ach">Nu o găsim în listă, dar e în regulă: scrie-o întreagă.</small>
        )}
      </div>
      <div className="fld">
        <label htmlFor="f_nr">Număr, bloc, scară, apartament</label>
        <input id="f_nr" type="text" autoComplete="off" value={nr} placeholder="ex. nr. 12 sau bl. 3, sc. B, ap. 14" onChange={(e) => onNr(e.target.value)} />
      </div>
    </>
  );
}
