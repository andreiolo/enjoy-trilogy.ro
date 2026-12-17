"use client";
import { Telefon, telefonGol, telefonDeTrimis, type ValTelefon } from "../sarbatori/Telefon";

import { useEffect, useState } from "react";
import "../sarbatori/comanda.css";
import { type ComandaMea as Comanda, interval, lei, subODi, termen, ziScurta } from "../sarbatori/lib/tipuri";

// Comanda mea: clientul își găsește precomanda după număr + telefon (din ORDO, prin serverul site-ului).

export function ComandaMea() {
  const [nr, setNr] = useState("");
  const [tel, setTel] = useState<ValTelefon>(telefonGol);
  const [c, setC] = useState<Comanda | null>(null);
  const [laCasa, setLaCasa] = useState(false);
  const [eroare, setEroare] = useState<string | null>(null);
  const [ocupat, setOcupat] = useState(false);

  useEffect(() => {
    const n = new URLSearchParams(window.location.search).get("nr");
    if (n) setNr(n.replace(/\D/g, ""));
  }, []);

  async function cauta(e: React.FormEvent) {
    e.preventDefault();
    setEroare(null);
    if (!nr.trim() || !tel.numar.trim()) { setEroare("Scrie numărul comenzii și telefonul."); return; }
    setOcupat(true);
    try {
      const r = await fetch("/api/sarbatori/comanda-mea", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ number: nr, phone: telefonDeTrimis(tel) }) });
      const d = await r.json();
      if (!d.ok) { setEroare(r.status === 404 ? "Nu am găsit comanda. Verifică numărul și telefonul sau sună-ne la 0728 385 754." : d.error); return; }
      setC(d.order); setLaCasa(false); window.scrollTo({ top: 0 });
    } catch {
      setEroare("Nu am putut căuta comanda. Verifică internetul și încearcă din nou.");
    } finally {
      setOcupat(false);
    }
  }

  async function plateste() {
    setEroare(null);
    setOcupat(true);
    try {
      const r = await fetch("/api/sarbatori/comanda-mea/plata", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ number: nr, phone: telefonDeTrimis(tel) }) });
      const d = await r.json();
      if (!d.ok || !d.redirectUrl) { setEroare(d.error ?? "Plata online nu a putut porni."); setOcupat(false); return; }
      window.location.href = d.redirectUrl;
    } catch {
      setEroare("Plata online nu a putut porni. Încearcă din nou.");
      setOcupat(false);
    }
  }

  let continut: React.ReactNode;
  if (!c) {
    continut = (
      <>
        <h1>Găsește-ți comanda</h1>
        <p className="lead">Scrie numărul comenzii și telefonul cu care ai comandat. Numărul e în e-mailul de confirmare.</p>
        <form onSubmit={cauta} noValidate style={{ marginTop: 16 }}>
          <div className="fld"><label htmlFor="f_nr">Numărul comenzii</label><input id="f_nr" inputMode="numeric" autoComplete="off" value={nr} onChange={(e) => setNr(e.target.value)} placeholder="de exemplu 13" /></div>
          <Telefon id="f_tel" label="Telefonul" value={tel} onChange={setTel} />
          {eroare && <p className="err" role="alert">{eroare}</p>}
          <button className="btn" type="submit" style={{ width: "100%" }} disabled={ocupat}>{ocupat ? "Caut…" : "Caută comanda"}</button>
        </form>
        <p className="note">Nu îți cerem niciodată datele cardului pe e-mail sau la telefon.</p>
      </>
    );
  } else if (laCasa) {
    continut = (
      <>
        <button className="back" type="button" onClick={() => setLaCasa(false)}>← Înapoi la comandă</button>
        <h1>Te așteptăm la casă</h1>
        <p className="lead">Treci pe la noi{c.dueAt ? <> până pe <b>{termen(c.dueAt)}</b></> : null} și spune numărul comenzii: <b>{c.number}</b>. Plătești cash sau cu cardul și primești bonul fiscal.</p>
        <div className="box"><div><b>Adresa:</b> Restaurant Trilogy, Str. Mihai Viteazu nr. 26, Vulcan</div><div><b>Telefon:</b> 0728 385 754</div></div>
      </>
    );
  } else {
    continut = (
      <>
        <button className="back" type="button" onClick={() => { setC(null); setEroare(null); }}>← Altă comandă</button>
        <p className="cat" style={{ margin: "6px 0 0" }}>Comanda ta · {c.campaignName}</p>
        <div className="num">nr. {c.number}</div>
        {c.state === "paid" && <p className="lead" style={{ color: "var(--ok)" }}>✓ Plătită · totul e în regulă</p>}
        {c.state === "done" && <p className="lead" style={{ color: "var(--ok)" }}>✓ {c.mode === "delivery" ? "Livrată" : "Ridicată"}. Poftă bună!</p>}
        {c.state === "due" && c.dueAt && <p className="lead"><b>De plătit până pe {termen(c.dueAt)}</b></p>}
        {c.state === "due" && subODi(c.dueAt) && <p className="warn">Atenție: ai mai puțin de o zi să plătești.</p>}
        {c.state === "cancelled" && <p className="err">Comanda a fost anulată. Dacă vrei totuși bucate de sărbători, poți face o comandă nouă sau ne poți suna la 0728 385 754.</p>}
        <div className="box">
          <div><b>{c.mode === "delivery" ? "Livrare" : "Ridicare"}:</b> {ziScurta(c.date)}, {interval(c.start, c.end)}</div>
          <div><b>{c.mode === "delivery" ? "Adresa" : "Unde"}:</b> {c.where}</div>
        </div>
        <div className="sum" style={{ marginTop: 12 }}>
          {c.items.map((i, k) => <div className="r" key={k}><span>{i.qty} × {i.name}{i.variant && <><br /><small>{i.variant}</small></>}</span><span>{lei(i.total)}</span></div>)}
          {c.mode === "delivery" && <div className="r"><span>Livrare</span><span>{c.deliveryFee ? lei(c.deliveryFee) : "gratuită"}</span></div>}
          <div className="r tt"><span>Total</span><span>{lei(c.total)}</span></div>
        </div>
        {c.state === "due" && (
          <div className="pay">
            {c.canPayOnline && (
              <div className="paycard">
                <button className="go card" type="button" disabled={ocupat} onClick={plateste}>
                  {ocupat ? "Se deschide plata…" : <>Plătește cu cardul · {lei(c.total)}</>}
                </button>
                <div className="brands" aria-label="Metode acceptate: Visa, Mastercard, Google Pay, Apple Pay">
                  <span className="b visa">VISA</span>
                  <span className="b mc"><i /><i />Mastercard</span>
                  <span className="b">Google Pay</span>
                  <span className="b">Apple Pay</span>
                </div>
                <p className="secure">
                  <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 1a5 5 0 0 0-5 5v4H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-9a2 2 0 0 0-2-2h-1V6a5 5 0 0 0-5-5Zm-3 9V6a3 3 0 1 1 6 0v4H9Z" /></svg>
                  <span>Plată securizată prin <b>Raiffeisen Bank</b> · EuPlătesc. Plătești cu cardul, Google Pay sau Apple Pay; datele cardului nu ajung la noi. Comanda e confirmată pe loc.</span>
                </p>
              </div>
            )}
            <div className="instore">
              {c.canPayOnline && <div className="or"><span>sau</span></div>}
              <button className="opt" type="button" onClick={() => setLaCasa(true)}>Plătesc la restaurant<small>Cash sau card, la casă{c.dueAt ? `, până pe ${termen(c.dueAt)}` : ""}.</small></button>
            </div>
          </div>
        )}
        {eroare && <p className="err" role="alert" style={{ marginTop: 12 }}>{eroare}</p>}
        {c.state !== "cancelled" && <p className="note">Vrei să schimbi ziua, ora sau adresa? Sună-ne la <b>0728 385 754</b>.</p>}
      </>
    );
  }

  return (
    <div className="cs">
      <div className="band"><div className="wrap"><b>Comanda mea</b><small>Bucate de sărbători · Restaurant Trilogy</small></div></div>
      <main style={{ paddingBottom: 60 }}><div className="wrap" style={{ paddingTop: 12 }}>{continut}</div></main>
    </div>
  );
}
