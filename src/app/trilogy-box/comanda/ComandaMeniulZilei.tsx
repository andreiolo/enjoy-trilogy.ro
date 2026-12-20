"use client";
import { useEffect, useState } from "react";
import "../../sarbatori/comanda.css";
import { StradaInput } from "../../sarbatori/StradaInput";
import { Telefon, telefonGol, telefonProblema, telefonDeTrimis, type ValTelefon } from "../../sarbatori/Telefon";
import "../../cont/cont.css";
import { api, initiala, telefonAscuns, valTelefonDin, type ContClient, type RaspunsEu } from "../../cont/contApi";

const CONTURI = process.env.CONTURI_ACTIVE === "true";
/** Coșul păstrat cât clientul intră în cont (se întoarce pe aceeași pagină). */
const COS = "mz-cos";

// Comanda meniului zilei Trilogy Box pe enjoytrilogy.ro. Datele vin din ORDO prin serverul
// site-ului (/api/meniul-zilei/...). ORDO verifică ora, prețul, comanda minimă și locul din interval.

type Produs = "meniu" | "fel1" | "fel2";
interface IntervalPublic { interval: string; libere: number; disponibil: boolean }
interface OrasPublic { oras: string; intervale: IntervalPublic[]; meniuriRamase?: number | null; nivel?: "din_timp" | "repede" | "ultimele" | "epuizat"; epuizat?: boolean; mesajEpuizat?: string | null; deschis?: boolean }
interface ZiPublica {
  ziua: string; titlu: string; deschis: boolean; mesaj: string; minuteRamase?: number | null;
  feluri: { tip: string; nume: string }[];
  preturi: Record<Produs, number>;
  orase: OrasPublic[];
}
interface DateMeniu { ok: true; comandaMinima: number; inchideLa: string; deschideCuOZiInainteLa: string; plataOnline: boolean; plataLaLivrare?: boolean; urmatoareaZiCunoscuta?: boolean; comandaActiva?: boolean; zile: ZiPublica[] }

const lei = (n: number) => `${Number.isInteger(n) ? n : n.toFixed(2).replace(".", ",")} lei`;
const intervalAfisat = (i: string) => i.replace("-", "–");
const TELEFON_ORAS: Record<string, string> = { Vulcan: "0728 382 305", "Petroșani": "0728 382 304" };
const aziRo = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Bucharest" }).format(new Date());
function etichetaZi(ziua: string): string {
  const azi = aziRo();
  const d = new Date(`${azi}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  if (ziua === azi) return "Azi";
  if (ziua === d.toISOString().slice(0, 10)) return "Mâine";
  const z = new Date(`${ziua}T12:00:00Z`).toLocaleDateString("ro-RO", { timeZone: "UTC", weekday: "long" });
  return z.charAt(0).toUpperCase() + z.slice(1);
}

function descrieri(z: ZiPublica): Record<Produs, string> {
  const nume = (tipuri: string[]) => z.feluri.filter((f) => tipuri.includes(f.tip)).map((f) => f.nume).join(" · ");
  const fel1 = nume(["ciorba"]) || z.feluri[0]?.nume || "";
  const fel2 = nume(["fel_principal", "garnitura"]) || z.feluri[1]?.nume || "";
  const salata = nume(["salata"]);
  const desert = nume(["desert"]);
  // Salata si desertul se anunta dimineata: pana atunci, "ale zilei". Painea de casa e la meniul complet.
  const garnituri = salata || desert ? [salata || "salata zilei", desert || "desertul zilei"] : ["salata și desertul zilei"];
  return { meniu: [fel1, fel2, ...garnituri, "pâine de casă"].filter(Boolean).join(" + "), fel1, fel2 };
}

type Pas = 1 | 2 | 3 | 4;

export function ComandaMeniulZilei() {
  const [data, setData] = useState<DateMeniu | null>(null);
  const [eroareIncarcare, setEroareIncarcare] = useState<string | null>(null);
  const [pas, setPas] = useState<Pas>(1);
  const [ziua, setZiua] = useState<string | null>(null);
  const [oras, setOras] = useState<string | null>(null);
  const [cant, setCant] = useState<Record<Produs, number>>({ meniu: 0, fel1: 0, fel2: 0 });
  const [slot, setSlot] = useState<string | null>(null);
  const [nume, setNume] = useState("");
  const [tel, setTel] = useState<ValTelefon>(telefonGol);
  const [email, setEmail] = useState("");
  const [strada, setStrada] = useState("");
  const [nr, setNr] = useState("");
  const [obs, setObs] = useState("");
  const [termeni, setTermeni] = useState(false);
  const [restDin, setRestDin] = useState("");
  const [eroare, setEroare] = useState<string | null>(null);
  const [ocupat, setOcupat] = useState(false);
  const [gata, setGata] = useState<{ numar: string; total: number } | null>(null);
  // Contul clientului (dacă e intrat): numele, telefonul și adresele salvate.
  const [cont, setCont] = useState<ContClient | null>(null);
  // "" = prima adresă salvată din oraș (implicit), "alta" = adresă nouă, altfel id-ul adresei.
  const [adresaAleasa, setAdresaAleasa] = useState<string>("");
  const [salveazaAdresa, setSalveazaAdresa] = useState(true);
  const [eticheta, setEticheta] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const r = await fetch("/api/meniul-zilei/meniu", { cache: "no-store" });
        const d = await r.json();
        if (!r.ok || !d?.ok) { setEroareIncarcare(d?.error ?? "Comenzile online nu sunt deschise acum. Sună-ne."); return; }
        const dm = d as DateMeniu;
        if (dm.comandaActiva === false) { setEroareIncarcare("Comenzile online nu sunt deschise acum. Sună-ne la numărul orașului tău."); return; }
        setData(dm);
        const prima = dm.zile.find((z) => z.deschis) ?? dm.zile[0];
        setZiua(prima?.ziua ?? null);
        // Întors după intrarea în cont: coșul de dinainte.
        try {
          const salvat = JSON.parse(sessionStorage.getItem(COS) ?? "null") as { ziua: string; oras: string | null; cant: Record<Produs, number>; slot: string | null } | null;
          sessionStorage.removeItem(COS);
          if (salvat && dm.zile.some((z) => z.ziua === salvat.ziua && z.deschis)) {
            setZiua(salvat.ziua);
            setOras(salvat.oras);
            setCant(salvat.cant);
            setSlot(salvat.slot);
            if (salvat.slot) setPas(3);
          }
        } catch {
          /* coș vechi stricat: îl ignorăm */
        }
      } catch {
        setEroareIncarcare("Nu am putut încărca meniul. Încearcă din nou sau sună-ne.");
      }
    })();
  }, []);

  useEffect(() => {
    if (!CONTURI) return;
    void api<RaspunsEu>("eu").then((r) => {
      if (!r.ok || r.cont.deCompletat) return;
      setCont(r.cont);
      setNume((v) => v || r.cont.nume || "");
      setTel((v) => (v.numar ? v : valTelefonDin(r.cont.telefon)));
      setEmail((v) => v || r.cont.email || "");
    });
  }, []);

  function intraInCont() {
    sessionStorage.setItem(COS, JSON.stringify({ ziua, oras, cant, slot }));
    window.location.assign("/cont?inapoi=/trilogy-box/comanda");
  }

  const zi = data?.zile.find((z) => z.ziua === ziua) ?? null;
  const adreseOras = cont?.adrese.filter((a) => a.oras === oras) ?? [];
  const salvata = adresaAleasa === "alta" ? null : adreseOras.find((a) => a.id === adresaAleasa) ?? (adresaAleasa === "" ? adreseOras[0] ?? null : null);
  const descr = zi ? descrieri(zi) : null;
  const total = zi ? (["meniu", "fel1", "fel2"] as Produs[]).reduce((s, k) => s + cant[k] * zi.preturi[k], 0) : 0;
  const minim = data?.comandaMinima ?? 0;
  const lipsa = Math.max(0, minim - total);
  const intervale = zi?.orase.find((o) => o.oras === oras)?.intervale ?? [];
  // Orasul ales nu primeste comenzi in ziua asta: s-au terminat meniurile sau nu s-a deschis inca.
  const orasZi = zi?.orase.find((o) => o.oras === oras) ?? null;
  const orasEpuizat = orasZi && (orasZi.epuizat || orasZi.deschis === false) ? orasZi : null;
  // Ziua urmatoare in care orasul ales primeste deja comenzi (de ex. cand azi s-a epuizat).
  const ziAlternativa = oras ? data?.zile.find((z) => z.ziua !== ziua && z.orase.some((o) => o.oras === oras && o.deschis !== false && !o.epuizat)) ?? null : null;
  const adresa = salvata ? salvata.adresa : [strada.trim(), nr.trim()].filter(Boolean).join(", ");
  const problemaDate =
    nume.trim().length < 2 ? "Scrie-ți numele." :
    telefonProblema(tel) ? telefonProblema(tel) :
    !salvata && strada.trim().length < 3 ? "Alege strada." :
    !salvata && nr.trim().length < 1 ? "Scrie numărul (și blocul, scara, apartamentul)." :
    email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? "Adresa de e-mail nu pare corectă." :
    !termeni && !cont ? "Bifează acordul cu termenii." : null;

  const schimba = (k: Produs, d: number) => setCant((c) => ({ ...c, [k]: Math.max(0, Math.min(20, c[k] + d)) }));

  async function trimite(plata: "card" | "la_livrare") {
    if (!zi || !oras || !slot) return;
    if (plata === "card" && !email) { setEroare("Pentru plata cu cardul scrie adresa de e-mail: acolo primești confirmarea."); return; }
    setEroare(null);
    setOcupat(true);
    try {
      const r = await fetch("/api/meniul-zilei/comanda", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          ziua: zi.ziua, oras, interval: slot, cantitati: cant,
          nume: nume.trim(), telefon: telefonDeTrimis(tel), email: email.trim(), adresa, observatii: obs.trim(),
          plata, restDin: plata === "la_livrare" && Number(restDin) > total ? Number(restDin) : undefined,
          // Clientul cu cont a acceptat termenii la crearea contului.
          termeni: termeni || Boolean(cont),
          salveazaAdresa: Boolean(cont) && !salvata && salveazaAdresa && (cont?.adrese.length ?? 0) < 5,
          etichetaAdresa: eticheta.trim() || undefined,
        }),
      });
      const d = await r.json();
      if (!r.ok || !d?.ok) { setEroare(d?.error ?? "Comanda nu a putut fi trimisă. Încearcă din nou."); setOcupat(false); return; }
      if (d.redirectUrl) { window.location.assign(d.redirectUrl); return; }
      setGata({ numar: d.numar, total: d.total });
      window.scrollTo(0, 0);
    } catch {
      setEroare("Nu am putut trimite comanda. Verifică internetul și încearcă din nou.");
    }
    setOcupat(false);
  }

  if (eroareIncarcare) return <div className="cs"><main className="wrap"><p className="loading">{eroareIncarcare}</p></main></div>;
  if (!data) return <div className="cs"><main className="wrap"><p className="loading">Se încarcă meniul…</p></main></div>;

  if (gata && zi) {
    return (
      <div className="cs">
        <main className="wrap done">
          <div className="ok">✓</div>
          <h1>Am primit comanda!</h1>
          <p className="lead">Numărul comenzii</p>
          <p className="num">{gata.numar.split("-").pop()?.replace(/^0+/, "")}</p>
          <div className="box">
            <div><b>{zi.titlu}</b>, între {intervalAfisat(slot ?? "")}</div>
            <div>{adresa}, {oras}</div>
            <div>De plată la livrare: <b>{lei(gata.total)}</b>, cash sau card la șofer.</div>
          </div>
          <p className="note">Pentru orice întrebare despre comandă, sună la {TELEFON_ORAS[oras ?? ""] ?? "0728 382 305"}.</p>
          <p className="sig">Poftă bună!</p>
        </main>
      </div>
    );
  }

  return (
    <div className="cs">
      <div className="band"><div className="wrap"><b>Meniul zilei · Trilogy Box</b><small>Livrare caldă în Vulcan și Petroșani, luni–vineri</small></div></div>
      <main className="wrap">
        <div className="steps" aria-hidden>{[1, 2, 3, 4].map((n) => <span key={n} className={n <= pas ? "on" : ""} />)}</div>

        {pas === 1 && (
          <>
            <h1>Ce mâncăm?</h1>
            {data.zile.length > 1 && (
              <div className="days" role="group" aria-label="Ziua">
                {data.zile.map((z) => (
                  <button key={z.ziua} className="opt" aria-pressed={z.ziua === ziua} disabled={!z.deschis} onClick={() => { setZiua(z.ziua); setSlot(null); }}>
                    <b>{etichetaZi(z.ziua)}</b>
                    <small>{z.titlu}</small>
                  </button>
                ))}
              </div>
            )}
            {zi && <p className={zi.deschis ? "note" : "warn"}>{zi.mesaj}</p>}
            {zi?.deschis && zi.minuteRamase ? <p className="warn">Mai ai {zi.minuteRamase} {zi.minuteRamase === 1 ? "minut" : "minute"} să comanzi pentru azi.</p> : null}

            <p className="lbl">Unde livrăm?</p>
            <div className="towns">
              {(zi?.orase ?? []).map((o) => (
                <button key={o.oras} className="opt" aria-pressed={o.oras === oras} onClick={() => { setOras(o.oras); setSlot(null); setStrada(""); }}>
                  <b>{o.oras}</b>
                  {o.epuizat ? <small>Epuizat</small> : o.deschis === false ? <small>Încă nu</small> : o.nivel === "ultimele" ? <small>Ultimele porții de azi</small> : o.nivel === "repede" ? <small>Se vinde repede</small> : <small>Comandă din timp</small>}
                </button>
              ))}
            </div>
            {orasEpuizat && (
              <div className="warn">
                <p style={{ margin: 0 }}>
                  {orasEpuizat.epuizat ? orasEpuizat.mesajEpuizat ?? "Meniurile s-au terminat aici." : zi?.mesaj}
                  {ziAlternativa
                    ? ` Poți comanda deja pentru ${ziAlternativa.titlu.toLowerCase()}.`
                    : orasEpuizat.epuizat && data.urmatoareaZiCunoscuta === false
                      ? " Următorul meniu îl anunțăm în curând, aici și pe Facebook."
                      : ""}
                </p>
                {ziAlternativa && (
                  <button className="opt" style={{ marginTop: 10 }} onClick={() => { setZiua(ziAlternativa.ziua); setSlot(null); }}>
                    <b>Comandă pentru {etichetaZi(ziAlternativa.ziua).toLowerCase()}</b>
                    <small>{ziAlternativa.titlu}</small>
                  </button>
                )}
              </div>
            )}

            {zi && descr && zi.deschis && !orasEpuizat && (
              <>
                <p className="lbl">{zi.titlu}</p>
                {(["meniu", "fel1", "fel2"] as Produs[]).filter((k) => zi.preturi[k] > 0).map((k) => (
                  <div className="card" key={k}>
                    <div className="nm">
                      <h3>{k === "meniu" ? "Meniul complet" : k === "fel1" ? "Doar felul 1" : "Doar felul 2"}</h3>
                      <p>{descr[k]}</p>
                    </div>
                    <div className="v">
                      <div className="l"><b>{lei(zi.preturi[k])}</b></div>
                      {cant[k] === 0 ? (
                        <button className="add" onClick={() => schimba(k, 1)}>ADAUGĂ</button>
                      ) : (
                        <div className="st">
                          <button aria-label="Mai puțin" onClick={() => schimba(k, -1)}>−</button>
                          <output>{cant[k]}</output>
                          <button aria-label="Mai mult" onClick={() => schimba(k, 1)}>+</button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                <p className="note">Livrarea e gratuită. Comanda minimă: {lei(minim)}.</p>
              </>
            )}
          </>
        )}

        {pas === 2 && zi && (
          <>
            <button className="back" onClick={() => setPas(1)}>← Înapoi</button>
            <h1>La ce oră?</h1>
            <p className="lead">{zi.titlu}, în {oras}. Alege intervalul în care vrei să ajungă șoferul.</p>
            <div className="big2" style={{ marginTop: 14 }}>
              {intervale.map((i) => (
                <button key={i.interval} className="opt" aria-pressed={i.interval === slot} disabled={!i.disponibil} onClick={() => setSlot(i.interval)}>
                  <b>{intervalAfisat(i.interval)}</b>
                  <small>{!i.disponibil ? (i.libere === 0 ? "Plin" : "A trecut") : i.libere <= 2 ? `Încă ${i.libere} ${i.libere === 1 ? "loc" : "locuri"}` : "Liber"}</small>
                </button>
              ))}
            </div>
            {intervale.every((i) => !i.disponibil) && <p className="warn">Nu mai avem ore libere în {oras} pentru ziua asta. Sună-ne la {TELEFON_ORAS[oras ?? ""] ?? "0728 382 305"}.</p>}
          </>
        )}

        {pas === 3 && (
          <>
            <button className="back" onClick={() => setPas(2)}>← Înapoi</button>
            <h1>Unde și cui?</h1>
            {cont ? (
              <div className="who">
                <i>{initiala(cont.nume)}</i>
                <span><b>{cont.nume}</b><small>{telefonAscuns(cont.telefon)} · <a href="/cont" style={{ color: "var(--gold)" }}>Clubul Trilogy</a></small></span>
              </div>
            ) : (
              CONTURI && (
                <div className="acct">
                  <b>Ai mai comandat de la noi?</b>
                  <span className="muted">Intră în cont și completăm noi numele, telefonul și adresa. Coșul rămâne.</span>
                  <div className="two-b"><button className="acc-g" onClick={intraInCont}>Intră în cont (Google sau cod pe e-mail)</button></div>
                </div>
              )
            )}
            {!cont && (
              <>
                {CONTURI && <div className="or">sau comandă fără cont</div>}
                <div className="fld"><label htmlFor="mz-nume">Nume</label><input id="mz-nume" autoComplete="name" value={nume} onChange={(e) => setNume(e.target.value)} /></div>
                <div className="fld"><Telefon id="mz-tel" value={tel} onChange={setTel} /></div>
              </>
            )}
            {cont && adreseOras.length > 0 && (
              <>
                <div className="lbl">Adresele tale din {oras}</div>
                <div className="adr">
                  {adreseOras.map((a) => (
                    <button key={a.id} className="opt" aria-pressed={salvata?.id === a.id} onClick={() => { setAdresaAleasa(a.id); setObs(a.observatii ?? ""); }}>
                      <b>{a.eticheta || a.adresa}</b>{a.eticheta && <small>{a.adresa}</small>}
                    </button>
                  ))}
                  <button className="opt" aria-pressed={!salvata} onClick={() => setAdresaAleasa("alta")}>
                    <b>+ Altă adresă</b><small>O poți salva în cont</small>
                  </button>
                </div>
              </>
            )}
            {!salvata && (
              <>
                <div className="fld" style={{ marginTop: cont && adreseOras.length ? 14 : 0 }}>
                  <label htmlFor="mz-strada">Strada, în {oras}</label>
                  <StradaInput id="mz-strada" localitate={oras} value={strada} onChange={setStrada} urmatorul="mz-nr" />
                </div>
                <div className="fld"><label htmlFor="mz-nr">Număr, bloc, scară, apartament</label><input id="mz-nr" value={nr} onChange={(e) => setNr(e.target.value)} placeholder="ex. nr. 8, bl. O22, sc. 1, ap. 14" /></div>
              </>
            )}
            <div className="fld" style={{ marginTop: salvata ? 14 : 0 }}><label htmlFor="mz-obs">Ceva pentru șofer? (opțional)</label><textarea id="mz-obs" rows={2} value={obs} onChange={(e) => setObs(e.target.value)} placeholder="ex. sunați înainte, interfon 3302" /></div>
            {cont && !salvata && cont.adrese.length < 5 && (
              <>
                <label className="ck">
                  <input type="checkbox" checked={salveazaAdresa} onChange={(e) => setSalveazaAdresa(e.target.checked)} />
                  <span>Salvează adresa în Clubul Trilogy</span>
                </label>
                {salveazaAdresa && <div className="fld"><label htmlFor="mz-et">Nume scurt pentru adresă (opțional)</label><input id="mz-et" value={eticheta} onChange={(e) => setEticheta(e.target.value)} placeholder="ex. Acasă, Birou" /></div>}
              </>
            )}
            {!cont && (
              <>
                <div className="fld">
                  <label htmlFor="mz-email">E-mail (pentru confirmare; obligatoriu la plata cu cardul)</label>
                  <input id="mz-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                <label className="ck">
                  <input type="checkbox" checked={termeni} onChange={(e) => setTermeni(e.target.checked)} />
                  <span>Sunt de acord cu <a href="/termeni" target="_blank">termenii și condițiile</a> și cu <a href="/confidentialitate" target="_blank">prelucrarea datelor</a> pentru livrarea comenzii.</span>
                </label>
                {CONTURI && <p className="muted">Fără cont, adresa o folosim doar pentru comanda asta.</p>}
              </>
            )}
          </>
        )}

        {pas === 4 && zi && (
          <>
            <button className="back" onClick={() => setPas(3)}>← Înapoi</button>
            <h1>Verifică și plătește</h1>
            <div className="sum">
              {(["meniu", "fel1", "fel2"] as Produs[]).filter((k) => cant[k] > 0).map((k) => (
                <div className="r" key={k}><span>{cant[k]}× {k === "meniu" ? "Meniul complet" : k === "fel1" ? "Felul 1" : "Felul 2"}</span><span>{lei(cant[k] * zi.preturi[k])}</span></div>
              ))}
              <div className="r"><small>Livrare</small><small>gratuită</small></div>
              <div className="r tt"><span>Total</span><span>{lei(total)}</span></div>
            </div>
            <div className="box">
              <div><b>{zi.titlu}</b>, între {intervalAfisat(slot ?? "")}</div>
              <div>{nume} · {telefonDeTrimis(tel)}</div>
              <div>{adresa}, {oras}</div>
              {obs && <div><small>{obs}</small></div>}
            </div>
            {eroare && <p className="err" style={{ marginTop: 12 }}>{eroare}</p>}

            {data.plataOnline && (
              <div className="paycard">
                <button className="go card" disabled={ocupat} onClick={() => trimite("card")}>
                  {ocupat ? "Se trimite…" : `Plătește cu cardul · ${lei(total)}`}
                </button>
                <div className="brands" aria-label="Carduri acceptate">
                  <span className="b visa">VISA</span>
                  <span className="b mc"><i /><i />mastercard</span>
                  <span className="b">G Pay</span>
                  <span className="b"> Pay</span>
                </div>
                <p className="secure">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>
                  <span>Plată securizată prin <b>Raiffeisen Bank</b> · EuPlătesc. Nu vedem și nu păstrăm datele cardului.</span>
                </p>
              </div>
            )}
            {data.plataLaLivrare !== false && <>
            <div className="or">{data.plataOnline ? "sau" : "plata"}</div>
            <div className="instore">
              <div className="fld" style={{ marginBottom: 8 }}>
                <label htmlFor="mz-rest">Plătești cash? Cu ce bancnotă? (opțional, ca șoferul să aibă rest)</label>
                <input id="mz-rest" inputMode="numeric" value={restDin} onChange={(e) => setRestDin(e.target.value.replace(/\D/g, "").slice(0, 4))} placeholder="ex. 100" />
              </div>
              <button className="opt" disabled={ocupat} onClick={() => trimite("la_livrare")}>
                Plătesc la livrare
                <small>Cash sau card, la șofer · {lei(total)}</small>
              </button>
            </div>
            </>}
            {data.plataLaLivrare === false && !data.plataOnline && <p className="warn">Plata cu cardul nu e disponibilă acum. Sună-ne pentru comandă.</p>}
          </>
        )}
      </main>

      {pas < 4 && (
        <div className="bar">
          <div className="wrap">
            {pas === 1 && total > 0 && lipsa > 0 && <p className="hint" style={{ color: "#8a5a00" }}>Comanda minimă e {lei(minim)}. Mai adaugă {lei(lipsa)}.</p>}
            {pas === 3 && problemaDate && (nume || strada || tel.numar) && <p className="hint" style={{ color: "#8a5a00" }}>{problemaDate}</p>}
            <div className="row">
              <div className="t"><small>Total</small><b>{lei(total)}</b></div>
              <button
                className="go"
                disabled={
                  pas === 1 ? !zi?.deschis || !oras || !!orasEpuizat || total === 0 || lipsa > 0 :
                  pas === 2 ? !slot :
                  Boolean(problemaDate)
                }
                onClick={() => { setPas((p) => (p + 1) as Pas); window.scrollTo(0, 0); }}
              >
                {pas === 1 ? "ALEGE ORA" : pas === 2 ? "CONTINUĂ" : "LA PLATĂ"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
