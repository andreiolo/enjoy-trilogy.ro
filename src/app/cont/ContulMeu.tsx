"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import "../sarbatori/comanda.css";
import "./cont.css";
import { StradaInput, strazi as strazileLocalitatii } from "../sarbatori/StradaInput";
import { Telefon, telefonGol, telefonProblema, telefonDeTrimis, type ValTelefon } from "../sarbatori/Telefon";
import { api, LUNI, telefonAscuns, valTelefonDin, type AdresaCont, type ContClient, type RaspunsEu } from "./contApi";

// Clubul Trilogy (contul clientului) pe enjoytrilogy.ro: intrare cu Google sau cu cod pe e-mail (fără parolă),
// prima completare (nume, telefon), comenzile de pe site, adresele salvate, datele și ștergerea.

const lei = (n: number) => `${Number.isInteger(n) ? n : n.toFixed(2).replace(".", ",")} lei`;
const ziLunga = (iso: string) =>
  new Intl.DateTimeFormat("ro-RO", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${iso}T12:00:00Z`));
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

declare global {
  interface Window {
    google?: { accounts: { id: { initialize: (o: object) => void; renderButton: (el: HTMLElement, o: object) => void } } };
  }
}

/** Unde se întoarce clientul după intrare (doar pagini de pe site). */
function inapoi(): string | null {
  if (typeof window === "undefined") return null;
  const u = new URLSearchParams(window.location.search).get("inapoi");
  return u && u.startsWith("/") && !u.startsWith("//") ? u : null;
}

/** comandaActiva: butonul spre comanda meniului zilei apare doar cand comanda online e pornita. */
export function ContulMeu({ comandaActiva = false }: { comandaActiva?: boolean }) {
  const [stare, setStare] = useState<"incarc" | "intrare" | "cont">("incarc");
  const [cont, setCont] = useState<ContClient | null>(null);
  const [orase, setOrase] = useState<string[]>([]);
  const [google, setGoogle] = useState(false);
  const [sters, setSters] = useState(false);

  const aplica = useCallback((r: Awaited<ReturnType<typeof api<RaspunsEu>>>) => {
    if (r.ok) {
      setCont(r.cont);
      setOrase(r.orase);
      setStare("cont");
      const dupa = inapoi();
      if (dupa && !r.cont.deCompletat) window.location.assign(dupa);
    } else {
      setCont(null);
      setStare("intrare");
    }
  }, []);
  const incarca = useCallback(async () => aplica(await api<RaspunsEu>("eu")), [aplica]);

  useEffect(() => {
    void api<RaspunsEu>("eu").then(aplica);
    void api<{ google: boolean }>("config").then((r) => setGoogle(r.ok && r.google && Boolean(process.env.GOOGLE_CLIENT_ID_PUBLIC)));
  }, [aplica]);

  // Ecran nou (intrare, prima completare, cont, șters): pagina pornește de sus.
  const ecran = sters ? "sters" : stare === "cont" && cont?.deCompletat ? "profil" : stare;
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [ecran]);

  if (sters) {
    return (
      <div className="cs">
        <main className="wrap done">
          <div className="ok">✓</div>
          <h1>Contul tău a fost șters</h1>
          <p className="lead">Ți-am trimis și pe e-mail confirmarea. Mulțumim că ai comandat de la noi!</p>
          <div className="box"><b>Ce a rămas</b>Doar comenzile și bonurile, fără numele tău, cât ne obligă legea.</div>
          <a className="btn" href="/trilogy-box" style={{ marginTop: 20 }}>Înapoi la meniu</a>
        </main>
      </div>
    );
  }
  if (stare === "incarc") return <div className="cs"><main className="wrap"><p className="loading">Se încarcă…</p></main></div>;
  if (stare === "intrare" || !cont) return <Intrare google={google} laIntrare={incarca} />;
  if (cont.deCompletat) return <Profil cont={cont} prima laSalvare={incarca} />;
  return <Cont cont={cont} orase={orase} comandaActiva={comandaActiva} reincarca={incarca} laStergere={() => setSters(true)} />;
}

// ------------------------------------------------------------------ intrarea

function Intrare({ google, laIntrare }: { google: boolean; laIntrare: () => Promise<void> }) {
  const [email, setEmail] = useState("");
  const [trimis, setTrimis] = useState(false);
  const [cod, setCod] = useState("");
  const [eroare, setEroare] = useState<string | null>(null);
  const [ocupat, setOcupat] = useState(false);
  const [asteapta, setAsteapta] = useState(0);
  const gRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (asteapta <= 0) return;
    const t = setTimeout(() => setAsteapta((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [asteapta]);

  // Butonul Google (Google Identity Services): Google dă un token, site-ul îl trimite la ORDO, care îl verifică.
  useEffect(() => {
    const clientId = process.env.GOOGLE_CLIENT_ID_PUBLIC;
    if (!google || !clientId || trimis) return;
    const porneste = () => {
      if (!window.google || !gRef.current) return;
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: async (r: { credential?: string }) => {
          if (!r.credential) return;
          setOcupat(true);
          const x = await api("google", "POST", { idToken: r.credential });
          setOcupat(false);
          if (!x.ok) { setEroare(x.error); return; }
          await laIntrare();
        },
      });
      window.google.accounts.id.renderButton(gRef.current, { theme: "outline", size: "large", shape: "pill", text: "continue_with", locale: "ro", width: Math.min(360, gRef.current.offsetWidth || 320) });
    };
    if (window.google) { porneste(); return; }
    const s = document.createElement("script");
    s.src = "https://accounts.google.com/gsi/client";
    s.async = true;
    s.onload = porneste;
    document.head.appendChild(s);
  }, [google, trimis, laIntrare]);

  async function cereCod() {
    setEroare(null);
    setOcupat(true);
    const r = await api("cod", "POST", { email: email.trim() });
    setOcupat(false);
    if (!r.ok) { setEroare(r.error); return; }
    setTrimis(true);
    setCod("");
    setAsteapta(60);
  }

  async function intra(c: string) {
    setEroare(null);
    setOcupat(true);
    const r = await api("intrare", "POST", { email: email.trim(), cod: c });
    setOcupat(false);
    if (!r.ok) { setEroare(r.error); return; }
    await laIntrare();
  }

  if (trimis) {
    return (
      <div className="cs">
        <main className="wrap">
          <button className="back" onClick={() => { setTrimis(false); setEroare(null); }}>← Alt e-mail</button>
          <h1>Scrie codul primit</h1>
          <p className="lead">L-am trimis la <b>{email.trim()}</b>. E valabil 10 minute.</p>
          <input
            className="codin"
            inputMode="numeric"
            autoComplete="one-time-code"
            aria-label="Codul de 6 cifre"
            maxLength={6}
            value={cod}
            autoFocus
            onChange={(e) => {
              const v = e.target.value.replace(/\D/g, "").slice(0, 6);
              setCod(v);
              if (v.length === 6 && !ocupat) void intra(v);
            }}
          />
          {eroare && <p className="err">{eroare}</p>}
          <button className="acc-e" disabled={cod.length !== 6 || ocupat} onClick={() => intra(cod)}>{ocupat ? "Se verifică…" : "Intră în cont"}</button>
          <p className="muted" style={{ marginTop: 14, textAlign: "center" }}>
            Nu a venit? Uită-te și în Spam.<br />
            <button className="lk" disabled={asteapta > 0 || ocupat} onClick={cereCod}>
              {asteapta > 0 ? `Trimite din nou (peste 0:${String(asteapta).padStart(2, "0")})` : "Trimite din nou"}
            </button>
          </p>
        </main>
      </div>
    );
  }

  return (
    <div className="cs">
      <main className="wrap">
        <h1 style={{ marginTop: 22 }}>Intră în Clubul Trilogy</h1>
        <p className="lead">Îți păstrăm adresele și comenzile, ca data viitoare să comanzi în câteva secunde. Nu ai nevoie de parolă.</p>
        <div style={{ display: "grid", gap: 10, marginTop: 18 }}>
          {google && (
            <>
              <div className="gbtn" ref={gRef} />
              <div className="or">sau</div>
            </>
          )}
          <form onSubmit={(e) => { e.preventDefault(); void cereCod(); }} style={{ display: "grid", gap: 10 }}>
            <div className="fld" style={{ marginBottom: 4 }}>
              <label htmlFor="cont-email">Adresa de e-mail</label>
              <input id="cont-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            {eroare && <p className="err">{eroare}</p>}
            <button className="acc-e" type="submit" disabled={ocupat || !email.includes("@")}>{ocupat ? "Se trimite…" : "Trimite-mi un cod pe e-mail"}</button>
          </form>
        </div>
        <p className="muted" style={{ marginTop: 16 }}>
          Intrând în cont ești de acord cu <a href="/termeni" target="_blank">Termenii</a> și cu <a href="/confidentialitate" target="_blank">Politica de confidențialitate</a>. Poți comanda și fără cont.
        </p>
      </main>
    </div>
  );
}

// ------------------------------------------------------------------ profilul

function Profil({ cont, prima = false, laSalvare, renunta }: { cont: ContClient; prima?: boolean; laSalvare: () => Promise<void>; renunta?: () => void }) {
  const [nume, setNume] = useState(cont.nume ?? "");
  const [tel, setTel] = useState<ValTelefon>(cont.telefon ? valTelefonDin(cont.telefon) : telefonGol);
  const [zi, setZi] = useState(cont.ziNastere ? String(cont.ziNastere.zi) : "");
  const [luna, setLuna] = useState(cont.ziNastere ? String(cont.ziNastere.luna) : "");
  const [oferte, setOferte] = useState(cont.oferte);
  const [termeni, setTermeni] = useState(false);
  const [eroare, setEroare] = useState<string | null>(null);
  const [ocupat, setOcupat] = useState(false);

  async function salveaza() {
    const pt = telefonProblema(tel);
    if (nume.trim().length < 2) { setEroare("Scrie-ți numele."); return; }
    if (pt) { setEroare(pt); return; }
    if ((zi && !luna) || (!zi && luna)) { setEroare("Alege și ziua, și luna (sau lasă-le pe amândouă goale)."); return; }
    if (prima && !termeni) { setEroare("Bifează acordul cu termenii și politica de confidențialitate."); return; }
    setEroare(null);
    setOcupat(true);
    const r = await api("eu", "PATCH", {
      nume: nume.trim(),
      telefon: telefonDeTrimis(tel),
      ziNastere: zi && luna ? { zi: Number(zi), luna: Number(luna) } : null,
      oferte,
      termeni: prima ? termeni : undefined,
    });
    setOcupat(false);
    if (!r.ok) { setEroare(r.error); return; }
    await laSalvare();
  }

  return (
    <div className="cs">
      <main className="wrap">
        {renunta && <button className="back" onClick={renunta}>← Înapoi</button>}
        <h1 style={{ marginTop: renunta ? 0 : 22 }}>{prima ? "Bine ai venit!" : "Datele mele"}</h1>
        {prima && <p className="lead">Mai avem nevoie de numele și telefonul tău, pentru livrări. Le completezi o singură dată.</p>}
        <div className="fld" style={{ marginTop: 16 }}><label htmlFor="p-nume">Numele</label><input id="p-nume" autoComplete="name" value={nume} onChange={(e) => setNume(e.target.value)} /></div>
        <div className="fld">
          <Telefon id="p-tel" value={tel} onChange={setTel} label="Telefonul" />
          <span className="muted" style={{ fontSize: 13.5 }}>Șoferul te sună la livrare. Nu îl folosim pentru reclame.</span>
        </div>
        <div className="fld">
          <label htmlFor="p-zi">Ziua de naștere <span style={{ fontWeight: 400, color: "var(--ink2)" }}>(opțional)</span></label>
          <div className="zl">
            <select id="p-zi" value={zi} onChange={(e) => setZi(e.target.value)} aria-label="Ziua">
              <option value="">Ziua</option>
              {Array.from({ length: 31 }, (_, i) => <option key={i + 1} value={i + 1}>{i + 1}</option>)}
            </select>
            <select value={luna} onChange={(e) => setLuna(e.target.value)} aria-label="Luna">
              <option value="">Luna</option>
              {LUNI.map((l, i) => <option key={l} value={i + 1}>{l}</option>)}
            </select>
          </div>
          <span className="muted" style={{ fontSize: 13.5 }}>Doar ziua și luna: îți pregătim o surpriză.</span>
        </div>
        <label className="ck">
          <input type="checkbox" checked={oferte} onChange={(e) => setOferte(e.target.checked)} />
          <span>Vreau să primesc pe e-mail meniul săptămânii și oferte (cel mult o dată pe săptămână). Poți renunța oricând.</span>
        </label>
        {prima && (
          <label className="ck">
            <input type="checkbox" checked={termeni} onChange={(e) => setTermeni(e.target.checked)} />
            <span>Sunt de acord cu <a href="/termeni" target="_blank">termenii și condițiile</a> și cu <a href="/confidentialitate" target="_blank">politica de confidențialitate</a>.</span>
          </label>
        )}
        {eroare && <p className="err">{eroare}</p>}
        <button className="go" style={{ width: "100%" }} disabled={ocupat} onClick={salveaza}>{ocupat ? "Se salvează…" : "Salvează"}</button>
      </main>
    </div>
  );
}

// ------------------------------------------------------------------ contul

function Cont({ cont, orase, comandaActiva, reincarca, laStergere }: { cont: ContClient; orase: string[]; comandaActiva: boolean; reincarca: () => Promise<void>; laStergere: () => void }) {
  const [editProfil, setEditProfil] = useState(false);
  const [adresa, setAdresa] = useState<AdresaCont | "noua" | null>(null);
  const [stergere, setStergere] = useState(false);
  const [mesaj, setMesaj] = useState<string | null>(null);

  if (editProfil) return <Profil cont={cont} laSalvare={async () => { setEditProfil(false); await reincarca(); }} renunta={() => setEditProfil(false)} />;

  async function oferte(v: boolean) {
    const r = await api("eu", "PATCH", { oferte: v });
    if (!r.ok) { setMesaj(r.error); return; }
    await reincarca();
  }
  async function iesi() {
    await api("iesire", "POST", {});
    window.location.assign("/cont");
  }

  return (
    <div className="cs">
      <main className="wrap">
        <h1 style={{ marginTop: 22 }}>Salut, {(cont.nume ?? "").split(" ")[0]}!</h1>
        <p className="lead">{cont.email}</p>
        {comandaActiva && (
          <a className="go" href="/trilogy-box/comanda" style={{ display: "flex", alignItems: "center", justifyContent: "center", textDecoration: "none", marginTop: 8 }}>COMANDĂ MENIUL ZILEI</a>
        )}

        <div className="sec">
          <h2>Comenzile mele <small>de pe site</small></h2>
          {cont.comenzi.length === 0 && <p className="muted" style={{ margin: 0 }}>Încă nu ai comenzi aici. Vezi aici doar comenzile făcute pe site cât ești intrat în cont; cele date la telefon sau pe WhatsApp nu apar.</p>}
          {cont.comenzi.map((o) => (
            <div className="it" key={o.numar}>
              <div className="tx">
                <b>{o.produse || `Comanda ${o.numar}`}</b>
                <small>
                  {o.ziua ? cap(ziLunga(o.ziua)) : ""}{o.interval ? ` · ${o.interval.replace("-", "–")}` : ""}{o.ridicare ? " · ridicare" : o.oras ? ` · ${o.oras}` : ""}
                </small><br />
                <span className={`tag ${o.stare === "Livrată" ? "tok" : o.stare === "Anulată" ? "tno" : "tgd"}`}>{o.stare}</span>{" "}
                {o.platita && o.stare !== "Anulată" && <span className="tag tgd">{o.plataCard ? "Plătită cu cardul" : "Plătită"}</span>}
              </div>
              <div style={{ textAlign: "right" }}><b>{lei(o.total)}</b></div>
            </div>
          ))}
        </div>

        <div className="sec">
          <h2>Adresele mele <small>{cont.adrese.length} din 5</small></h2>
          {cont.adrese.map((a) => (
            <div className="it" key={a.id}>
              <div className="tx">
                {a.eticheta && <b>{a.eticheta}</b>}
                {a.adresa}<br />
                <small>{a.oras}{a.observatii ? ` · „${a.observatii}”` : ""}</small>
              </div>
              <button className="lk" onClick={() => setAdresa(a)}>Modifică</button>
            </div>
          ))}
          {cont.adrese.length < 5 && <button className="add2" onClick={() => setAdresa("noua")}>+ Adaugă o adresă</button>}
        </div>

        <div className="sec">
          <h2>Datele mele</h2>
          <div className="sw"><span>{cont.nume}<br /><small className="muted">{telefonAscuns(cont.telefon)}</small></span><button className="lk" onClick={() => setEditProfil(true)}>Modifică</button></div>
          <div className="sw">
            <span>Ziua de naștere<br /><small className="muted">{cont.ziNastere ? `${cont.ziNastere.zi} ${LUNI[cont.ziNastere.luna - 1]}` : "necompletată"}</small></span>
            <button className="lk" onClick={() => setEditProfil(true)}>Modifică</button>
          </div>
          <div className="sw">
            <span id="sw-oferte">Meniul săptămânii și oferte pe e-mail</span>
            <button className="tg" role="switch" aria-checked={cont.oferte} aria-labelledby="sw-oferte" onClick={() => oferte(!cont.oferte)} />
          </div>
        </div>
        {mesaj && <p className="err" style={{ marginTop: 12 }}>{mesaj}</p>}

        <div className="foot">
          <button className="lk" onClick={iesi}>Ieși din cont</button>
          <button className="lk del" onClick={() => setStergere(true)}>Cere ștergerea datelor</button>
        </div>
      </main>

      {adresa && <FormAdresa adresa={adresa === "noua" ? null : adresa} orase={orase} inchide={() => setAdresa(null)} laSalvare={async () => { setAdresa(null); await reincarca(); }} />}
      {stergere && <Stergere email={cont.email ?? ""} inchide={() => setStergere(false)} laStergere={laStergere} />}
    </div>
  );
}

function FormAdresa({ adresa, orase, inchide, laSalvare }: { adresa: AdresaCont | null; orase: string[]; inchide: () => void; laSalvare: () => Promise<void> }) {
  const [eticheta, setEticheta] = useState(adresa?.eticheta ?? "");
  // Adresa noua: intai localitatea (fara implicita, daca sunt mai multe), apoi strada din lista ei.
  const [oras, setOras] = useState(adresa?.oras ?? (orase.length === 1 ? orase[0] : ""));
  // Strada (cu sugestii din lista orasului) + numar/bloc; adresa salvata = "Strada, numar".
  const virgula = (adresa?.adresa ?? "").indexOf(",");
  const [strada, setStrada] = useState(virgula >= 0 ? (adresa?.adresa ?? "").slice(0, virgula).trim() : adresa?.adresa ?? "");
  const [nr, setNr] = useState(virgula >= 0 ? (adresa?.adresa ?? "").slice(virgula + 1).trim() : "");
  const text = [strada.trim(), nr.trim()].filter(Boolean).join(", ");
  const [obs, setObs] = useState(adresa?.observatii ?? "");
  const [eroare, setEroare] = useState<string | null>(null);
  const [ocupat, setOcupat] = useState(false);

  // Schimbarea localitatii goleste strada daca nu exista in lista noii localitati.
  function alegeOras(o: string) {
    if (o === oras) return;
    const lista = strazileLocalitatii(o);
    if (strada && lista.length && !lista.includes(strada)) setStrada("");
    setOras(o);
  }

  async function salveaza() {
    if (!oras) { setEroare("Alege localitatea."); return; }
    setOcupat(true);
    const corp = { eticheta, oras, adresa: text, observatii: obs };
    const r = adresa ? await api(`adrese/${adresa.id}`, "PATCH", corp) : await api("adrese", "POST", corp);
    setOcupat(false);
    if (!r.ok) { setEroare(r.error); return; }
    await laSalvare();
  }
  async function sterge() {
    if (!adresa) return;
    setOcupat(true);
    const r = await api(`adrese/${adresa.id}`, "DELETE");
    setOcupat(false);
    if (!r.ok) { setEroare(r.error); return; }
    await laSalvare();
  }

  return (
    <div className="ov" onClick={inchide}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={adresa ? "Modifică adresa" : "Adresă nouă"} onClick={(e) => e.stopPropagation()}>
        <h2>{adresa ? "Modifică adresa" : "Adresă nouă"}</h2>
        <div className="fld" style={{ marginTop: 12 }}><label htmlFor="a-et">Nume scurt (opțional)</label><input id="a-et" value={eticheta} onChange={(e) => setEticheta(e.target.value)} placeholder="ex. Acasă, Birou" /></div>
        <div className="lbl" style={{ marginTop: 4 }}>Localitatea</div>
        <div className="towns">
          {orase.map((o) => <button key={o} className="opt" aria-pressed={oras === o} onClick={() => alegeOras(o)}>{o}</button>)}
        </div>
        {!oras ? (
          <p className="muted" style={{ margin: "10px 0 4px" }}>Alege întâi localitatea, apoi scrii strada.</p>
        ) : (
          <>
            <div className="fld" style={{ marginTop: 14 }}><label htmlFor="a-str">Strada din {oras}</label><StradaInput id="a-str" localitate={oras} value={strada} onChange={setStrada} urmatorul="a-nr" /></div>
            <div className="fld"><label htmlFor="a-nr">Număr, bloc, scară, apartament</label><input id="a-nr" value={nr} onChange={(e) => setNr(e.target.value)} placeholder="ex. nr. 26 sau bl. 3, sc. A, ap. 12" /></div>
          </>
        )}
        <div className="fld"><label htmlFor="a-obs">Observații pentru șofer (opțional)</label><input id="a-obs" value={obs} onChange={(e) => setObs(e.target.value)} placeholder="ex. interfon 3#, sună înainte" /></div>
        {eroare && <p className="err">{eroare}</p>}
        <button className="go" style={{ width: "100%" }} disabled={ocupat} onClick={salveaza}>Salvează adresa</button>
        {adresa && <button className="ghost2" disabled={ocupat} onClick={sterge} style={{ color: "var(--red)" }}>Șterge adresa</button>}
        <button className="ghost2" onClick={inchide}>Renunț</button>
      </div>
    </div>
  );
}

function Stergere({ email, inchide, laStergere }: { email: string; inchide: () => void; laStergere: () => void }) {
  const [cerut, setCerut] = useState(false);
  const [cod, setCod] = useState("");
  const [eroare, setEroare] = useState<string | null>(null);
  const [ocupat, setOcupat] = useState(false);

  async function cereCod() {
    setEroare(null);
    setOcupat(true);
    const r = await api("stergere/cod", "POST", {});
    setOcupat(false);
    if (!r.ok) { setEroare(r.error); return; }
    setCerut(true);
  }
  async function confirma() {
    setEroare(null);
    setOcupat(true);
    const r = await api("stergere", "POST", { cod });
    setOcupat(false);
    if (!r.ok) { setEroare(r.error); return; }
    laStergere();
  }

  return (
    <div className="ov" onClick={inchide}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label="Ștergerea contului" onClick={(e) => e.stopPropagation()}>
        <h2>Ștergi contul și datele?</h2>
        <p className="muted" style={{ margin: 0 }}>Nu se poate anula. Dacă vrei să comanzi din nou, îți faci alt cont.</p>
        <div className="two">
          <div className="box2"><b>Se șterg acum</b><ul><li>contul și intrarea cu Google sau e-mail</li><li>numele, telefonul și ziua de naștere</li><li>toate adresele salvate</li><li>abonarea la meniul săptămânii</li></ul></div>
          <div className="box2"><b>Rămân, fără numele tău</b>Comenzile și bonurile fiscale, pentru că legea ne obligă să le păstrăm (contabilitate). Nu mai sunt legate de tine.</div>
        </div>
        {!cerut ? (
          <>
            <p className="muted">Ca să fim siguri că ești tu, îți trimitem un cod pe <b>{email}</b>.</p>
            {eroare && <p className="err">{eroare}</p>}
            <button className="red" disabled={ocupat} onClick={cereCod}>{ocupat ? "Se trimite…" : "Trimite codul pentru ștergere"}</button>
          </>
        ) : (
          <>
            <p className="muted">Scrie codul primit pe <b>{email}</b>:</p>
            <input className="codin" inputMode="numeric" autoComplete="one-time-code" aria-label="Codul de 6 cifre" maxLength={6} value={cod} onChange={(e) => setCod(e.target.value.replace(/\D/g, "").slice(0, 6))} />
            {eroare && <p className="err">{eroare}</p>}
            <button className="red" disabled={ocupat || cod.length !== 6} onClick={confirma}>{ocupat ? "Se șterge…" : "Șterge contul definitiv"}</button>
          </>
        )}
        <button className="ghost2" onClick={inchide}>Renunț</button>
      </div>
    </div>
  );
}
