"use client";
// Telefon cu țară: prefixul se alege din listă (România implicit), numărul se scrie cu sau fără 0.
// Lungimea e limitată după țară. Valoarea trimisă: "07xxxxxxxx" pentru România, "+39..." pentru restul.

export interface Tara { cod: string; nume: string; prefix: string; min: number; max: number; pastreaza0?: boolean; inceput?: RegExp }

const SUS: Tara[] = [
  // România: 7 = mobil, 2 = fix Telekom, 3 = fix alți operatori. 8 și 9 (0800, 0900) nu sunt numere de client.
  { cod: "RO", nume: "România", prefix: "40", min: 9, max: 9, inceput: /^[237]/ },
  { cod: "IT", nume: "Italia", prefix: "39", min: 9, max: 11, pastreaza0: true },
  { cod: "GB", nume: "Marea Britanie", prefix: "44", min: 10, max: 10 },
  { cod: "DE", nume: "Germania", prefix: "49", min: 10, max: 11 },
  { cod: "FR", nume: "Franța", prefix: "33", min: 9, max: 9 },
  { cod: "ES", nume: "Spania", prefix: "34", min: 9, max: 9 },
];
const ALTELE: Tara[] = [
  { cod: "AT", nume: "Austria", prefix: "43", min: 10, max: 13 },
  { cod: "BE", nume: "Belgia", prefix: "32", min: 8, max: 9 },
  { cod: "BG", nume: "Bulgaria", prefix: "359", min: 8, max: 9 },
  { cod: "CZ", nume: "Cehia", prefix: "420", min: 9, max: 9 },
  { cod: "CH", nume: "Elveția", prefix: "41", min: 9, max: 9 },
  { cod: "DK", nume: "Danemarca", prefix: "45", min: 8, max: 8 },
  { cod: "IE", nume: "Irlanda", prefix: "353", min: 9, max: 9 },
  { cod: "GR", nume: "Grecia", prefix: "30", min: 10, max: 10 },
  { cod: "HU", nume: "Ungaria", prefix: "36", min: 8, max: 9 },
  { cod: "MD", nume: "Republica Moldova", prefix: "373", min: 8, max: 8 },
  { cod: "NO", nume: "Norvegia", prefix: "47", min: 8, max: 8 },
  { cod: "NL", nume: "Olanda", prefix: "31", min: 9, max: 9 },
  { cod: "PL", nume: "Polonia", prefix: "48", min: 9, max: 9 },
  { cod: "PT", nume: "Portugalia", prefix: "351", min: 9, max: 9 },
  { cod: "SE", nume: "Suedia", prefix: "46", min: 7, max: 9 },
  { cod: "US", nume: "SUA / Canada", prefix: "1", min: 10, max: 10 },
];
export const TARI = [...SUS, ...ALTELE];

export interface ValTelefon { tara: string; numar: string }
export const telefonGol: ValTelefon = { tara: "RO", numar: "" };

const tara = (cod: string) => TARI.find((t) => t.cod === cod) ?? SUS[0];
/** Cifrele numărului național, fără 0-ul din față (în afară de Italia, unde 0 face parte din număr). */
function nationale(v: ValTelefon): string {
  const t = tara(v.tara);
  let d = v.numar.replace(/\D/g, "");
  if (d.startsWith("00" + t.prefix)) d = d.slice(2 + t.prefix.length);
  if (!t.pastreaza0) d = d.replace(/^0+/, "");
  return d;
}
/** De ce nu e bun numărul (mesaj pentru client), sau null dacă e bun. */
export function telefonProblema(v: ValTelefon): string | null {
  const t = tara(v.tara); const d = nationale(v);
  if (!d) return "Scrie numărul de telefon.";
  if (t.cod === "RO") {
    if (t.inceput && !t.inceput.test(d)) return "Verifică numărul de telefon: un număr din România începe cu 07, 02 sau 03.";
    if (d.length !== t.max) return "Verifică numărul de telefon: un număr din România are 10 cifre, de exemplu 0722 123 456.";
    return null;
  }
  if (d.length < t.min || d.length > t.max) return "Verifică numărul de telefon: pare prea scurt sau prea lung pentru țara aleasă.";
  return null;
}
export function telefonValid(v: ValTelefon): boolean {
  return telefonProblema(v) === null;
}
/** Ce trimitem la ORDO. */
export function telefonDeTrimis(v: ValTelefon): string {
  const t = tara(v.tara);
  return t.cod === "RO" ? `0${nationale(v)}` : `+${t.prefix}${nationale(v)}`;
}

export function Telefon({ id, value, onChange, label = "Telefon" }: { id: string; value: ValTelefon; onChange: (v: ValTelefon) => void; label?: string }) {
  const t = tara(value.tara);
  const opt = (x: Tara) => <option key={x.cod} value={x.cod}>{x.nume} +{x.prefix}</option>;
  return (
    <div className="fld">
      <label htmlFor={id}>{label}</label>
      <div className="tel">
        <select aria-label="Țara" value={value.tara} onChange={(e) => onChange({ ...value, tara: e.target.value })}>
          <optgroup label="Cele mai folosite">{SUS.map(opt)}</optgroup>
          <optgroup label="Alte țări">{ALTELE.map(opt)}</optgroup>
        </select>
        <span className="pref" aria-hidden="true">+{t.prefix}</span>
        <input
          id={id} type="tel" inputMode="numeric" autoComplete="tel-national"
          value={value.numar}
          placeholder={t.cod === "RO" ? "0722 123 456" : "număr de telefon"}
          onChange={(e) => {
            // Doar cifre, cel mult câte are un număr din țara aleasă (+1 dacă începe cu 0).
            let d = e.target.value.replace(/\D/g, "");
            // Lipit sau completat automat cu prefixul țării (+40 722…, 0040 722…): îl scoatem.
            const plus = e.target.value.trim().startsWith("+");
            if (d.startsWith("00" + t.prefix)) d = d.slice(2 + t.prefix.length);
            else if (plus && d.length > t.prefix.length && d.startsWith(t.prefix)) d = d.slice(t.prefix.length);
            else if (plus && t.prefix.startsWith(d)) { onChange({ ...value, numar: "+" + d }); return; } // încă scrie prefixul
            const cu0 = d.startsWith("0") && !t.pastreaza0 ? 1 : 0;
            onChange({ ...value, numar: d.slice(0, t.max + cu0) });
          }}
        />
      </div>
    </div>
  );
}
