"use client";

import { useEffect, useState } from "react";
import "../comanda.css";
import { nrScurt } from "../lib/tipuri";

// După plata cu cardul, banca trimite clientul aici. Așteptăm confirmarea băncii prin ORDO.

export function Confirmare() {
  const [stare, setStare] = useState<{ status: string; orderNumber: string | null } | null>(null);
  const [renunt, setRenunt] = useState(false);
  useEffect(() => {
    const s = new URLSearchParams(window.location.search).get("s") ?? "";
    let incercari = 0;
    let t: ReturnType<typeof setTimeout>;
    const verifica = async () => {
      incercari++;
      try {
        const r = await fetch(`/api/sarbatori/status?s=${encodeURIComponent(s)}`, { cache: "no-store" });
        if (r.ok) {
          const d = await r.json();
          setStare(d);
          if (d.orderNumber) { try { localStorage.removeItem("trilogy-cos-sarbatori"); } catch { /* */ } return; }
          if (["failed", "expired", "cancelled"].includes(d.status)) return;
        }
      } catch { /* reîncercăm */ }
      if (incercari < 30) t = setTimeout(verifica, 2000); else setRenunt(true);
    };
    verifica();
    return () => clearTimeout(t);
  }, []);
  const esuat = stare && ["failed", "expired", "cancelled"].includes(stare.status) && !stare.orderNumber;
  return (
    <div className="cs">
      <div className="band"><div className="wrap"><b>Bucate de sărbători</b><small>Restaurant Trilogy · Vulcan</small></div></div>
      <main style={{ paddingBottom: 60 }}><div className="wrap"><div className="done">
        {stare?.orderNumber ? (
          <>
            <div className="ok" aria-hidden="true">✓</div>
            <p className="cat" style={{ margin: 0 }}>Comandă plătită</p>
            <h1 style={{ margin: "6px 0" }}>Mulțumim!</h1>
            <div className="num">nr. {nrScurt(stare.orderNumber)}</div>
            <p className="lead">Plata a fost confirmată. Ți-am trimis detaliile pe e-mail. La restaurant spune doar numărul comenzii.</p>
            <p className="sig">Cu drag, de la noi, pe masa ta de sărbători.</p>
          </>
        ) : esuat ? (
          <>
            <h1>Plata nu a reușit</h1>
            <p className="lead">Nu s-a luat niciun ban, iar produsele nu au rămas rezervate.</p>
            <p><a className="btn" href="/sarbatori">Înapoi la comandă</a></p>
          </>
        ) : renunt ? (
          <>
            <h1>Încă așteptăm confirmarea băncii</h1>
            <p className="lead">Dacă ți s-au luat banii, comanda apare în câteva minute și primești e-mail. Întrebări: 0728 385 754.</p>
          </>
        ) : (
          <><h1>Verificăm plata…</h1><p className="lead">Durează câteva secunde.</p></>
        )}
      </div></div></main>
    </div>
  );
}
