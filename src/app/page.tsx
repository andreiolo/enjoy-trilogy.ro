import HomeClient from "./HomeClient";
import { BannerSarbatori } from "./sarbatori/BannerSarbatori";
import { BannerTrilogyBox } from "./trilogy-box/BannerTrilogyBox";

// Pagina se redeseneaza la 5 minute, ca ordinea bannerelor sa se schimbe singura la data stabilita.
export const revalidate = 300;

// Revelion: sub Trilogy Box pana pe 24 decembrie, deasupra lui din 25 decembrie,
// iar dupa termenul de comanda (28 decembrie, 22:00) bannerul dispare.
const REVELION_SUS_DE_LA = new Date("2026-12-25T00:00:00+02:00");
const REVELION_PANA_LA = new Date("2026-12-28T22:00:00+02:00");

/**
 * Prima pagina. Componenta de server: bannerele sunt async (intreaba ORDO de meniul zilei si de
 * plata cu cardul), deci se deseneaza aici si ajung la partea de browser gata facute. Un component
 * async pus direct intr-un "use client" nu se poate desena in browser: React il reincearca la
 * nesfarsit si restul paginii nu mai porneste.
 */
export default function Home() {
  const acum = new Date();
  const revelion = process.env.SARBATORI_ACTIV === "true" && acum < REVELION_PANA_LA ? <BannerSarbatori key="revelion" /> : null;
  const box = <BannerTrilogyBox key="box" />;
  const bannere = revelion && acum >= REVELION_SUS_DE_LA ? [revelion, box] : [box, revelion];
  return <HomeClient banner={<>{bannere}</>} />;
}
