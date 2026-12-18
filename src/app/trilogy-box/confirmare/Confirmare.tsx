"use client";
import { useEffect, useState } from "react";
import "../../sarbatori/comanda.css";

// Întoarcerea de la bancă după plata meniului zilei. Confirmarea vine de la bancă direct la ORDO,
// uneori cu câteva secunde întârziere, așa că pagina mai întreabă de câteva ori.
interface Stare { ok: boolean; stare?: "platita" | "in_curs" | "nereusita"; numar?: string | null; ziua?: string | null; interval?: string | null; total?: number | null; error?: string }

const ziLunga = (iso: string) => {
  const s = new Date(`${iso}T12:00:00Z`).toLocaleDateString("ro-RO", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long" });
  return s.charAt(0).toUpperCase() + s.slice(1);
};

export function Confirmare({ sesiune }: { sesiune: string }) {
  const [st, setSt] = useState<Stare | null>(null);
  useEffect(() => {
    let incercari = 0;
    let t: ReturnType<typeof setTimeout> | undefined;
    const verifica = async () => {
      try {
        const r = await fetch(`/api/meniul-zilei/status?s=${encodeURIComponent(sesiune)}`, { cache: "no-store" });
        const d = (await r.json()) as Stare;
        setSt(d);
        if (d.ok && d.stare === "in_curs" && ++incercari < 10) t = setTimeout(verifica, 3000);
      } catch {
        setSt({ ok: false, error: "Nu am putut verifica plata. Sună-ne și îți confirmăm comanda." });
      }
    };
    verifica();
    return () => clearTimeout(t);
  }, [sesiune]);

  const nr = st?.numar?.split("-").pop()?.replace(/^0+/, "");
  return (
    <div className="cs">
      <main className="wrap done">
        {!st && <p className="loading">Verificăm plata…</p>}
        {st && !st.ok && <p className="err">{st.error ?? "Comanda nu a fost găsită."}</p>}
        {st?.ok && st.stare === "platita" && (
          <>
            <div className="ok">✓</div>
            <h1>Plătit. Mulțumim!</h1>
            <p className="lead">Numărul comenzii</p>
            <p className="num">{nr}</p>
            <div className="box">
              {st.ziua && <div><b>{ziLunga(st.ziua)}</b>{st.interval ? `, între ${st.interval.replace("-", "–")}` : ""}</div>}
              <div>Plătit cu cardul: <b>{st.total} lei</b>. Șoferul nu mai încasează nimic.</div>
            </div>
            <p className="sig">Poftă bună!</p>
          </>
        )}
        {st?.ok && st.stare === "in_curs" && (
          <>
            <h1>Așteptăm confirmarea băncii…</h1>
            <p className="lead">Durează de obicei câteva secunde. Nu plăti a doua oară.</p>
          </>
        )}
        {st?.ok && st.stare === "nereusita" && (
          <>
            <h1>Plata nu a reușit</h1>
            <p className="lead">Nu s-a luat niciun ban. Poți încerca din nou sau alege plata la livrare.</p>
            <a className="btn" href="/trilogy-box/comanda">Încearcă din nou</a>
          </>
        )}
      </main>
    </div>
  );
}
