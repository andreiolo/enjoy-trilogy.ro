"use client";
import Image from "next/image";
import { POZE_SARBATORI } from "./lib/poze";
import { StradaInput } from "./StradaInput";
import { Telefon, telefonGol, telefonProblema, telefonDeTrimis, type ValTelefon } from "./Telefon";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import "./comanda.css";
import {
  type Campanie, type DateSarbatori, type Interval, type Mod, type Produs, type RaspunsComanda,
  dataLunga, interval, lei, nrScurt, subODi, termen, termenPlata, ziLunga, ziScurta,
} from "./lib/tipuri";

// Comanda de sărbători pe enjoytrilogy.ro (macheta aprobată). Datele vin din ORDO prin
// serverul site-ului (/api/sarbatori/...). ORDO verifică totul și calculează prețul final.

const ALERGENI: Record<string, string> = {
  gluten: "gluten", oua: "ouă", ou: "ouă", lapte: "lapte", peste: "pește", mustar: "muștar", telina: "țelină",
  soia: "soia", sulfiti: "sulfiți", arahide: "arahide", nuci: "fructe cu coajă", susan: "susan", crustacee: "crustacee",
};
const COS = "trilogy-cos-sarbatori";
const cheie = (p: Produs) => `${p.groupName}|${p.variantLabel}`;

interface Client { name: string; phone: string; email: string; street: string; nr: string; notes: string }
const gol: Client = { name: "", phone: "", email: "", street: "", nr: "", notes: "" };
/** Adresa trimisă la ORDO: strada aleasă + numărul, blocul, apartamentul. */
const adresa = (c: Client) => [c.street.trim(), c.nr.trim()].filter(Boolean).join(", ");

type Pas = 1 | 2 | 3 | 4 | 5;

export function ComandaApp() {
  const [data, setData] = useState<DateSarbatori | null>(null);
  const [eroareIncarcare, setEroareIncarcare] = useState<string | null>(null);
  const [pas, setPas] = useState<Pas>(1);
  const [cos, setCos] = useState<Record<string, number>>({});
  const [vedeCos, setVedeCos] = useState(false);
  const [deschis, setDeschis] = useState<Record<string, boolean>>({});
  const [mod, setMod] = useState<Mod | null>(null);
  const [loc, setLoc] = useState<string | null>(null);
  const [zi, setZi] = useState<string | null>(null);
  const [slotId, setSlotId] = useState<string | null>(null);
  const [client, setClient] = useState<Client>(gol);
  const [tel, setTel] = useState<ValTelefon>(telefonGol);
  const [sarb, setSarb] = useState<string | null>(null);
  const [termeni, setTermeni] = useState(false);
  const [oferte, setOferte] = useState(false);
  const [eroare, setEroare] = useState<string | null>(null);
  const [ocupat, setOcupat] = useState(false);
  const [gata, setGata] = useState<{ nr: string; payBy: string; total: number; campanie: string } | null>(null);
  const [doar, setDoar] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastT = useRef<ReturnType<typeof setTimeout> | null>(null);
  const restaurat = useRef(false);

  const incarca = useCallback(async () => {
    try {
      const r = await fetch("/api/sarbatori/meniu", { cache: "no-store" });
      const d = await r.json();
      if (!r.ok || !d?.campaigns) { setEroareIncarcare(d?.error ?? "Comenzile nu sunt deschise acum. Sună-ne la 0728 385 754."); return; }
      setData(d as DateSarbatori);
      setEroareIncarcare(null);
    } catch {
      setEroareIncarcare("Nu am putut încărca meniul. Verifică internetul și reîncarcă pagina.");
    }
  }, []);
  useEffect(() => { incarca(); }, [incarca]);

  const arata = (t: string) => {
    setToast(t);
    if (toastT.current) clearTimeout(toastT.current);
    toastT.current = setTimeout(() => setToast(null), 1800);
  };

  const campanii = useMemo(() => (data?.campaigns ?? []).filter((c) => !doar || c.id === doar), [data, doar]);

  // Produsele, pe categorii și pe grupe (o grupă = un card cu mai multe caserole).
  const catalog = useMemo(() => {
    const dupaCheie = new Map<string, Produs>();
    for (const c of campanii) for (const p of c.products) if (!dupaCheie.has(cheie(p))) dupaCheie.set(cheie(p), p);
    const grupe = new Map<string, Produs[]>();
    for (const p of dupaCheie.values()) grupe.set(p.groupName, [...(grupe.get(p.groupName) ?? []), p]);
    const categorii = new Map<string, string[]>();
    for (const [g, ps] of grupe) {
      const cat = ps.find((p) => p.category)?.category ?? "Alte preparate";
      categorii.set(cat, [...(categorii.get(cat) ?? []), g]);
    }
    return { dupaCheie, grupe, categorii: [...categorii.entries()] };
  }, [campanii]);

  // Coșul se ține în telefon 24 de ore (doar produsele).
  useEffect(() => {
    if (restaurat.current || !data) return;
    restaurat.current = true;
    try {
      const raw = localStorage.getItem(COS);
      if (!raw) return;
      const s = JSON.parse(raw) as { at: number; cos: Record<string, number> };
      if (!s?.cos || Date.now() - s.at > 24 * 3600_000) { localStorage.removeItem(COS); return; }
      const stiute = new Set(data.campaigns.flatMap((c) => c.products.map(cheie)));
      const pastrate = Object.fromEntries(Object.entries(s.cos).filter(([k, q]) => stiute.has(k) && Number.isInteger(q) && q > 0 && q <= 50));
      if (Object.keys(pastrate).length) setCos(pastrate);
    } catch { /* fără stocare */ }
  }, [data]);
  useEffect(() => {
    if (!restaurat.current) return;
    try {
      const plin = Object.fromEntries(Object.entries(cos).filter(([, q]) => q > 0));
      if (Object.keys(plin).length) localStorage.setItem(COS, JSON.stringify({ at: Date.now(), cos: plin }));
      else localStorage.removeItem(COS);
    } catch { /* fără stocare */ }
  }, [cos]);

  const linii = Object.entries(cos).filter(([, q]) => q > 0).map(([k, q]) => ({ k, q, p: catalog.dupaCheie.get(k)! })).filter((l) => l.p);
  const nrProduse = linii.reduce((a, l) => a + l.q, 0);
  const subtotal = linii.reduce((a, l) => a + l.q * l.p.price, 0);
  const localitati = campanii.find((c) => c.zones.length)?.zones ?? [];
  const locRand = localitati.find((z) => z.name === loc) ?? null;
  const taxa = mod === "delivery" && locRand && !(locRand.freeOver != null && subtotal >= locRand.freeOver) ? locRand.fee : 0;
  const campanieZi = (d: string | null): Campanie | null => (d ? campanii.find((c) => c.slots.some((s) => s.date === d)) ?? null : null);
  const campanie = campanieZi(zi);
  const gratuitLocuri = localitati.filter((z) => z.fee === 0).map((z) => z.name);
  const prag = Math.min(...localitati.filter((z) => z.fee > 0 && z.freeOver != null).map((z) => z.freeOver!));

  const potrivite = (c: Campanie, d: string): Interval[] =>
    c.slots.filter((s) => s.date === d && s.mode === mod && (mod === "pickup" || (loc && (!s.zones.length || s.zones.includes(loc)))));
  const lipsa = (c: Campanie): string | null => {
    const chei = new Set(c.products.map(cheie));
    const l = linii.find((x) => !chei.has(x.k));
    return l ? `${l.p.groupName} nu e în meniul de ${c.name}` : null;
  };

  const adauga = (k: string, d: number) => {
    setCos((c) => ({ ...c, [k]: Math.max(0, Math.min(50, (c[k] ?? 0) + d)) }));
    if (d > 0 && !(cos[k] ?? 0)) arata("Adăugat în coș");
  };
  // Produse care acoperă ce lipsește până la livrarea gratuită: întâi cele care ajung singure, cele mai ieftine.
  const sugestii = (lipsaLei: number): Produs[] => {
    const toate = [...catalog.dupaCheie.values()].filter((p) => !(cos[cheie(p)] ?? 0));
    const ajung = toate.filter((p) => p.price >= lipsaLei).sort((a, b) => a.price - b.price);
    const unaPeGrupa = (l: Produs[]) => l.filter((p, i) => l.findIndex((x) => x.groupName === p.groupName) === i);
    return unaPeGrupa(ajung.length ? ajung : toate.sort((a, b) => b.price - a.price)).slice(0, 3);
  };
  // Urcă sus după ce apare pasul nou ("instant", altfel derularea lină a site-ului se oprește la jumătate).
  useEffect(() => { window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior }); }, [pas]);
  const mergi = (p: Pas) => { setPas(p); setEroare(null); setVedeCos(false); };

  async function trimite(plata: "card" | "in_store") {
    if (!campanie || !slotId || ocupat) return;
    const items: { productId: string; qty: number }[] = [];
    for (const l of linii) {
      const p = campanie.products.find((x) => cheie(x) === l.k);
      if (!p) { setEroare(`${l.p.groupName} nu e în meniul de ${campanie.name}.`); return; }
      items.push({ productId: p.id, qty: l.q });
    }
    setOcupat(true);
    setEroare(null);
    try {
      const r = await fetch("/api/sarbatori/comanda", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          campaignId: campanie.id,
          slotId,
          items,
          payment: plata,
          customer: {
            name: client.name.trim(),
            phone: telefonDeTrimis(tel),
            email: client.email.trim(),
            ...(mod === "delivery" ? { address: adresa(client), zone: loc ?? undefined } : {}),
            ...(client.notes.trim() ? { notes: client.notes.trim() } : {}),
          },
          termsAccepted: termeni,
          offersConsent: oferte,
        }),
      });
      const d = (await r.json()) as RaspunsComanda;
      if (!d.ok) { setEroare(d.error); incarca(); window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior }); return; }
      if (d.kind === "redirect") { window.location.href = d.redirectUrl; return; }
      setGata({ nr: nrScurt(d.orderNumber), payBy: d.payBy, total: subtotal + taxa, campanie: campanie.id });
      setCos({});
      mergi(5);
    } catch {
      setEroare("Nu am putut trimite comanda. Verifică internetul și încearcă din nou.");
    } finally {
      setOcupat(false);
    }
  }

  function continua() {
    if (pas === 3) {
      let m = "";
      if (!client.name.trim()) m = "Scrie numele.";
      else if (!/\p{L}.*\p{L}/u.test(client.name)) m = "Scrie numele și prenumele, cu litere.";
      else if (telefonProblema(tel)) m = telefonProblema(tel)!;
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(client.email.trim())) m = "Scrie o adresă de e-mail validă: acolo îți trimitem confirmarea.";
      else if (mod === "delivery" && !client.street.trim()) m = "Scrie strada pentru livrare.";
      else if (mod === "delivery" && !client.nr.trim()) m = "Scrie numărul (și blocul, scara, apartamentul, dacă e cazul).";
      else if (!termeni) m = "Bifează că ai citit Termenii și condițiile.";
      if (m) { setEroare(m); window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior }); return; }
    }
    mergi((pas + 1) as Pas);
  }
  const poateContinua = pas === 1 ? nrProduse > 0 : pas === 2 ? Boolean(mod && zi && slotId && (mod === "pickup" || loc)) : pas === 3;

  function comandaPentru(id: string) {
    setGata(null); setZi(null); setSlotId(null); setSarb(null); setTermeni(false); setDoar(id); mergi(1);
  }

  // ------------------------------------------------------------------ randare

  if (eroareIncarcare) return <Cadru><div className="loading">{eroareIncarcare}</div></Cadru>;
  if (!data) return <Cadru><div className="loading">Se încarcă meniul…</div></Cadru>;
  if (!campanii.length) return <Cadru><div className="loading">Comenzile de sărbători s-au închis. Pentru întrebări, sună-ne la 0728 385 754.</div></Cadru>;

  let continut: React.ReactNode = null;

  if (pas === 1) {
    continut = (
      <>
        <h1>Ce pui pe masa de sărbători?</h1>
        <p className="lead">Apasă „Adaugă” la ce îți dorești. Ziua și ora le alegi la pasul următor.</p>
        <p className="lead" style={{ marginTop: 4 }}>Ai comandat deja? <a href="/comanda-mea" style={{ fontWeight: 600, textDecoration: "underline" }}>Comanda mea: vezi sau plătește cu cardul</a></p>
        {data.onlinePayment && (
          <p className="nou"><b>Nou</b> Poți plăti cu cardul direct pe site: card, Google Pay sau Apple Pay, prin Raiffeisen Bank. Comanda e confirmată pe loc.</p>
        )}
        <p className="note" style={{ marginTop: -6 }}>Imaginile sunt cu titlu de prezentare; preparatele pot arăta diferit.</p>
        <nav className="cats" aria-label="Categorii">
          {catalog.categorii.map(([cat], i) => <a key={cat} href={`#cat-${i}`}>{cat}</a>)}
        </nav>
        {catalog.categorii.map(([cat, grupe], i) => (
          <section key={cat}>
            <p className="cat" id={`cat-${i}`}>{cat}</p>
            {grupe.map((g) => {
              const ps = catalog.grupe.get(g)!;
              const poza = ps.find((p) => p.imageUrl)?.imageUrl ?? POZE_SARBATORI[g] ?? null;
              const scurt = ps.find((p) => p.shortDescription)?.shortDescription ?? "";
              const lung = ps.find((p) => p.description)?.description ?? scurt;
              const ref = ps.find((p) => p.allergensNote || p.allergens.length) ?? ps[0];
              const alergeni = ref.allergensNote || (ref.allergens.length ? ref.allergens.map((a) => ALERGENI[a] ?? a).join(", ") : "fără alergeni principali");
              return (
                <article className="card" key={g}>
                  <div className="top">
                    <div className="ph">{poza ? (poza.startsWith("/") ? <Image src={poza} alt={g} width={92} height={92} sizes="92px" /> : <img src={poza} alt={g} loading="lazy" />) : <span aria-hidden="true">{g.charAt(0)}</span>}</div>
                    <div className="nm"><h3>{g}</h3>{scurt && <p>{scurt}</p>}</div>
                  </div>
                  {ps.map((p) => {
                    const q = cos[cheie(p)] ?? 0;
                    return (
                      <div className="v" key={p.id}>
                        <div className="l">{p.variantLabel}<b>{lei(p.price)}</b></div>
                        {q ? (
                          <div className="st">
                            <button type="button" aria-label={`Scade ${g}, ${p.variantLabel}`} onClick={() => adauga(cheie(p), -1)}>−</button>
                            <output>{q}</output>
                            <button type="button" aria-label={`Adaugă încă una: ${g}, ${p.variantLabel}`} onClick={() => adauga(cheie(p), 1)}>+</button>
                          </div>
                        ) : (
                          <button className="add" type="button" aria-label={`Adaugă ${g}, ${p.variantLabel}`} onClick={() => adauga(cheie(p), 1)}>Adaugă</button>
                        )}
                      </div>
                    );
                  })}
                  <button className="more" type="button" aria-expanded={Boolean(deschis[g])} onClick={() => setDeschis({ ...deschis, [g]: !deschis[g] })}>
                    {deschis[g] ? "Ascunde detaliile" : "Vezi detalii și alergeni"}
                  </button>
                  {deschis[g] && <p className="det">{lung}<small>Alergeni: {alergeni}</small></p>}
                </article>
              );
            })}
          </section>
        ))}
        <p className="note">Imaginile sunt cu titlu de prezentare. În bucătăria noastră se folosesc și gluten, ouă, lapte, pește, muștar, țelină, soia și sulfiți; preparatele pot conține urme. Prețurile includ TVA.</p>
      </>
    );
  }

  if (pas === 2) {
    const areLivrare = campanii.some((c) => c.slots.some((s) => s.mode === "delivery"));
    continut = (
      <>
        <button className="back" type="button" onClick={() => mergi(1)}>← Înapoi la produse</button>
        <h1>Cum ajung la tine?</h1>
        <div className="big2">
          <button className="opt" type="button" aria-pressed={mod === "pickup"} onClick={() => { setMod("pickup"); setLoc(null); setSlotId(null); }}>
            Ridicare<small>de la restaurant, din Vulcan</small>
          </button>
          {areLivrare && (
            <button className="opt" type="button" aria-pressed={mod === "delivery"} onClick={() => { setMod("delivery"); setSlotId(null); }}>
              Livrare<small>acasă, în Valea Jiului</small>
            </button>
          )}
        </div>
        {mod === "delivery" && (
          <>
            <p className="lbl">Unde le aducem?</p>
            <div className="towns">
              {localitati.map((z) => (
                <button key={z.name} className="opt" type="button" aria-pressed={loc === z.name} onClick={() => { setLoc(z.name); setSlotId(null); }}>{z.name}</button>
              ))}
            </div>
            {!locRand && <p className="note" style={{ marginTop: 10 }}>Alege localitatea: vezi doar orele la care ajungem acolo.</p>}
            {locRand && taxa === 0 && (
              <p className="gift">{locRand.fee === 0 ? `Cu drag, livrarea în ${locRand.name} e din partea noastră.` : `Cu drag, pentru comanda ta livrarea în ${locRand.name} e din partea noastră.`}</p>
            )}
            {locRand && taxa > 0 && locRand.freeOver != null && (
              <div className="sug">
                <p>Mai adaugă ceva de <b>{lei(locRand.freeOver - subtotal)}</b> și îți aducem comanda <b>gratuit</b> în {locRand.name}. Altfel, livrarea costă {lei(locRand.fee)}.</p>
                {sugestii(locRand.freeOver - subtotal).map((p) => (
                  <div className="v" key={cheie(p)}>
                    <div className="l"><b>{p.groupName}</b>{p.variantLabel} · {lei(p.price)}</div>
                    <button className="add" type="button" onClick={() => adauga(cheie(p), 1)} aria-label={`Adaugă ${p.groupName}, ${p.variantLabel}`}>Adaugă</button>
                  </div>
                ))}
              </div>
            )}
            {locRand && taxa > 0 && locRand.freeOver == null && <p className="note" style={{ marginTop: 10 }}>În {locRand.name}, livrarea costă {lei(locRand.fee)}.</p>}
          </>
        )}
        {mod && (mod === "pickup" || loc) && (
          <>
            {(() => {
              const cuZile = campanii
                .map((c) => ({ c, zile: [...new Set(c.slots.filter((x) => x.mode === mod && (mod === "pickup" || !x.zones.length || x.zones.includes(loc!))).map((x) => x.date))].sort() }))
                .filter((x) => x.zile.length);
              const ales = cuZile.find((x) => x.c.id === sarb) ?? (cuZile.length === 1 ? cuZile[0] : null);
              return (
                <>
                  {cuZile.length > 1 && (
                    <>
                      <p className="lbl">Pentru ce masă?</p>
                      <div className="big2">
                        {cuZile.map(({ c }) => {
                          const motiv = lipsa(c);
                          return (
                            <button key={c.id} className="opt" type="button" aria-pressed={ales?.c.id === c.id} disabled={Boolean(motiv)} onClick={() => { setSarb(c.id); setZi(null); setSlotId(null); }}>
                              <b>{c.name}</b><small>{motiv ?? `comenzi până pe ${dataLunga(c.orderDeadline)}`}</small>
                            </button>
                          );
                        })}
                      </div>
                    </>
                  )}
                  {ales && (
                    <>
                      <p className="lbl">În ce zi?</p>
                      {cuZile.length === 1 && <p className="hol">{ales.c.name} <small>· comenzi până pe {dataLunga(ales.c.orderDeadline)}</small></p>}
                      <div className="days">
                        {ales.zile.map((d) => (
                          <button key={d} className="opt" type="button" aria-pressed={zi === d} disabled={Boolean(lipsa(ales.c))} onClick={() => { setZi(d); setSlotId(null); }}>
                            <b>{ziScurta(d)}</b>
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </>
              );
            })()}
          </>
        )}
        {zi && campanie && (() => {
          const ore = potrivite(campanie, zi);
          const toatePline = ore.length > 0 && ore.every((s) => s.remaining === 0);
          return (
            <>
              <p className="lbl">{mod === "delivery" ? "La ce oră să venim?" : "La ce oră treci?"}</p>
              <div className="big2">
                {ore.map((s) => (
                  <button key={s.id} className="opt" type="button" aria-pressed={slotId === s.id} disabled={s.remaining === 0} onClick={() => setSlotId(s.id)}>
                    <b>{interval(s.start, s.end)}</b>{s.remaining === 0 && <small>ocupat</small>}
                  </button>
                ))}
              </div>
              {toatePline && <p className="err" style={{ marginTop: 10 }}>În ziua asta nu mai avem locuri{mod === "delivery" ? ` la livrare spre ${loc}` : ""}. Alege altă zi{mod === "delivery" ? " sau ridicarea de la restaurant" : ""}.</p>}
            </>
          );
        })()}
      </>
    );
  }

  if (pas === 3) {
    const camp = (k: keyof Client, label: string, tip: string, ph?: string, ac?: string) => (
      <div className="fld">
        <label htmlFor={`f_${k}`}>{label}</label>
        <input id={`f_${k}`} type={tip} value={client[k]} placeholder={ph} autoComplete={ac} onChange={(e) => setClient({ ...client, [k]: e.target.value })} />
      </div>
    );
    continut = (
      <>
        <button className="back" type="button" onClick={() => mergi(2)}>← Înapoi</button>
        <h1>Datele tale</h1>
        <p className="lead">Ca să te putem anunța și să găsim comanda.</p>
        {eroare && <p className="err" role="alert">{eroare}</p>}
        {camp("name", "Nume și prenume", "text", undefined, "name")}
        <Telefon id="f_phone" value={tel} onChange={setTel} />
        {camp("email", "E-mail (aici primești confirmarea)", "email", undefined, "email")}
        {mod === "delivery" && (
          <>
            <div className="fld">
              <label htmlFor="f_street">Strada din {loc}</label>
              <StradaInput id="f_street" urmatorul="f_nr" localitate={loc} value={client.street} onChange={(v) => setClient((c) => ({ ...c, street: v }))} />
            </div>
            {camp("nr", "Număr, bloc, scară, apartament", "text", "ex. nr. 26 sau bl. 3, sc. A, ap. 12")}
          </>
        )}
        <div className="fld">
          <label htmlFor="f_notes">Observații (opțional)</label>
          <textarea id="f_notes" rows={2} value={client.notes} onChange={(e) => setClient({ ...client, notes: e.target.value })} />
        </div>
        <label className="ck">
          <input type="checkbox" checked={termeni} onChange={(e) => setTermeni(e.target.checked)} />
          <span>Am citit <a href="/termeni" target="_blank" rel="noopener">Termenii și condițiile</a>. Înțeleg că pentru mâncarea gătită nu se aplică dreptul de retragere de 14 zile. Până la plată pot renunța oricând; după plată, precomanda nu se mai anulează cu banii înapoi (se pot schimba ziua sau ora, dacă mai sunt locuri).</span>
        </label>
        <label className="ck">
          <input type="checkbox" checked={oferte} onChange={(e) => setOferte(e.target.checked)} />
          <span>Vreau să primesc oferte Trilogy pe e-mail, cel mult 2 pe lună. (opțional)</span>
        </label>
      </>
    );
  }

  if (pas === 4 && campanie && slotId) {
    const s = campanie.slots.find((x) => x.id === slotId)!;
    const scadent = termenPlata(new Date(), campanie.payInStoreDays, new Date(campanie.orderDeadline), data.closings ?? {});
    continut = (
      <>
        <button className="back" type="button" onClick={() => mergi(3)}>← Înapoi</button>
        <h1>Verifică și trimite</h1>
        {eroare && <p className="err" role="alert">{eroare}</p>}
        {campanie.payInStoreAvailable && !data.onlinePayment && (
          <div className="info">
            <b>Cum plătești: la restaurant, cash sau card</b>
            Te rugăm să treci pe la noi până pe <b style={{ display: "inline", fontSize: "inherit", margin: 0 }}>{termen(scadent.toISOString())}</b>.
            <ol>
              <li>Trimiți comanda de aici și primești un număr de comandă (și pe e-mail).</li>
              <li>La casă spui doar numărul și plătești.</li>
              <li>Noi gătim cu drag și ți-o {mod === "delivery" ? "aducem" : "pregătim"} pe {ziLunga(s.date)}, {interval(s.start, s.end)}.</li>
            </ol>
            <p style={{ margin: "8px 0 0", fontSize: 14 }}>Gătim doar comenzile plătite dinainte, de aceea nu se plătește la {mod === "delivery" ? "livrare" : "ridicare"}. Mulțumim pentru înțelegere!</p>
          </div>
        )}
        {campanie.payInStoreAvailable && !data.onlinePayment && subODi(scadent.toISOString()) && <p className="warn" style={{ margin: "0 0 14px" }}>Atenție: ai mai puțin de o zi să plătești la restaurant.</p>}
        <div className="sum">
          {linii.map((l) => (
            <div className="r" key={l.k}><span>{l.q} × {l.p.groupName}<br /><small>{l.p.variantLabel}</small></span><span>{lei(l.q * l.p.price)}</span></div>
          ))}
          {mod === "delivery" && <div className="r"><span>Livrare {loc}</span><span>{taxa ? lei(taxa) : "gratuită"}</span></div>}
          <div className="r tt"><span>Total</span><span>{lei(subtotal + taxa)}</span></div>
          <div className="r"><small>{mod === "delivery" ? "Livrare" : "Ridicare"}: {ziScurta(s.date)}, {interval(s.start, s.end)}</small></div>
        </div>
        {data.onlinePayment && (
          <div className="paycard">
            <button className="go card" type="button" disabled={ocupat} onClick={() => trimite("card")}>
              {ocupat ? "Se deschide plata…" : <>Plătește cu cardul · {lei(subtotal + taxa)}</>}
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
        {campanie.payInStoreAvailable && data.onlinePayment && (
          <div className="instore">
            <div className="or"><span>sau</span></div>
            <button className="opt" type="button" disabled={ocupat} onClick={() => trimite("in_store")}>
              Plătesc la restaurant (cash sau card)
              <small>Trimiți comanda acum și treci pe la noi să plătești până pe {termen(scadent.toISOString())}. Gătim doar comenzile plătite dinainte, nu se plătește la {mod === "delivery" ? "livrare" : "ridicare"}.</small>
            </button>
            {subODi(scadent.toISOString()) && <p className="warn">Atenție: ai mai puțin de o zi să plătești la restaurant.</p>}
          </div>
        )}
        {campanie.payInStoreAvailable && !data.onlinePayment && (
          <button className="go send" type="button" disabled={ocupat} onClick={() => trimite("in_store")}>
            {ocupat ? "Se trimite…" : "Trimite comanda"}
          </button>
        )}
        {!campanie.payInStoreAvailable && !data.onlinePayment && <p className="err">Comenzile nu se mai pot plăti în restaurant. Sună-ne la 0728 385 754.</p>}
      </>
    );
  }

  if (pas === 5 && gata) {
    const c = data.campaigns.find((x) => x.id === gata.campanie);
    const s = c?.slots.find((x) => x.id === slotId);
    const urmatoare = data.campaigns.find((x) => c && x.id !== c.id && new Date(x.orderDeadline) > new Date(c.orderDeadline) && new Date(x.orderDeadline) > new Date());
    continut = (
      <div className="done">
        <div className="ok" aria-hidden="true">✓</div>
        <p className="cat" style={{ margin: 0 }}>Comandă rezervată</p>
        <h1 style={{ margin: "6px 0" }}>Mulțumim, {client.name.trim().split(/\s+/)[0]}!</h1>
        <div className="num">nr. {gata.nr}</div>
        <p className="lead">La restaurant spune doar numărul comenzii. Ți l-am trimis și pe e-mail.</p>
        <div className="box">
          {s && <div><b>{mod === "delivery" ? "Livrare" : "Ridicare"}:</b> {ziLunga(s.date)}, {interval(s.start, s.end)}</div>}
          <div><b>{mod === "delivery" ? "Adresa" : "Unde"}:</b> {mod === "delivery" ? `${adresa(client)}, ${loc}` : c?.pickupAddress ?? "Restaurant Trilogy, Vulcan"}</div>
          <div><b>Total:</b> {lei(gata.total)} · de plătit la restaurant</div>
          <div><b>Plătește până pe:</b> {termen(gata.payBy)}</div>
        </div>
        {subODi(gata.payBy) && <p className="warn">Atenție: ai mai puțin de o zi să plătești la restaurant.</p>}
        <p className="note">Cu o zi înainte de termen îți trimitem o reamintire pe e-mail. Întrebări sau anulare: 0728 385 754, cu numărul comenzii.</p>
        <p className="sig">Cu drag, de la noi, pe masa ta de sărbători.</p>
        {urmatoare && (
          <p style={{ marginTop: 18 }}>
            <button className="btn" type="button" onClick={() => comandaPentru(urmatoare.id)}>Comandă și pentru {urmatoare.name}</button>
          </p>
        )}
        <p><a className="back" href="/comanda-mea">Vezi comanda mea</a></p>
      </div>
    );
  }

  const zileAlese = zi ? ` · ${ziScurta(zi)}` : "";
  const indemn = pas !== 1 || !Number.isFinite(prag)
    ? ""
    : !nrProduse
      ? `Livrare gratuită ${gratuitLocuri.length ? `în ${gratuitLocuri.join(", ")}` : ""}. În restul Văii Jiului, gratuită de la ${lei(prag)}.`
      : subtotal < prag
        ? `Mai adaugă ${lei(prag - subtotal)} și livrarea e gratuită în toată Valea Jiului.`
        : "Livrarea e gratuită oriunde în Valea Jiului.";

  return (
    <Cadru pas={pas}>
      {continut}
      {pas <= 3 && (
        <div className="bar">
          <div className="wrap">
            {vedeCos && nrProduse > 0 && (
              <div className="cosl">
                <div className="cosh"><b>Coșul tău</b><button type="button" onClick={() => setVedeCos(false)} aria-label="Închide coșul">✕</button></div>
                {linii.map((l) => (
                  <div className="v" key={l.k}>
                    <div className="l"><b>{l.p.groupName}</b>{l.p.variantLabel}<br />{lei(l.q * l.p.price)}</div>
                    <div className="st">
                      <button type="button" aria-label={`Scade ${l.p.groupName}`} onClick={() => adauga(l.k, -1)}>−</button>
                      <output>{l.q}</output>
                      <button type="button" aria-label={`Adaugă ${l.p.groupName}`} onClick={() => adauga(l.k, 1)}>+</button>
                    </div>
                  </div>
                ))}
                {taxa > 0 && <div className="cosr"><span>Livrare</span><span>{lei(taxa)}</span></div>}
              </div>
            )}
            {indemn && <p className="hint">{indemn}</p>}
            <div className="row">
              {nrProduse ? (
                <button type="button" className="t tcos" aria-expanded={vedeCos} onClick={() => setVedeCos((v) => !v)}>
                  <small>{`${nrProduse} ${nrProduse === 1 ? "produs" : "produse"}${pas > 1 ? zileAlese : ""}`}</small>
                  <b>{lei(subtotal + taxa)}</b>
                  <u>{vedeCos ? "Ascunde coșul" : "Vezi coșul"}</u>
                </button>
              ) : (
                <div className="t"><small>Coșul e gol</small><b>{lei(0)}</b></div>
              )}
              <button className="go" type="button" disabled={!poateContinua} onClick={continua}>{pas === 3 ? "Mergi la plată" : "Continuă"}</button>
            </div>
          </div>
        </div>
      )}
      {toast && <div className="toast" role="status">{toast}</div>}
    </Cadru>
  );
}

function Cadru({ children, pas }: { children: React.ReactNode; pas?: Pas }) {
  return (
    <div className="cs">
      <div className="band"><div className="wrap"><b>Bucate de sărbători</b><small>Restaurant Trilogy · Vulcan · Crăciun și Revelion</small></div></div>
      <main>
        <div className="wrap">
          {pas && pas <= 4 && <div className="steps" aria-hidden="true">{[1, 2, 3, 4].map((i) => <span key={i} className={i <= pas ? "on" : ""} />)}</div>}
          {children}
        </div>
      </main>
    </div>
  );
}

