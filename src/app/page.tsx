import HomeClient from "./HomeClient";
import { BannerSarbatori } from "./sarbatori/BannerSarbatori";

/**
 * Prima pagina. Componenta de server: bannerul de sarbatori e async (intreaba ORDO daca
 * plata cu cardul e pornita), deci se deseneaza aici si ajunge la partea de browser gata
 * facut. Un component async pus direct intr-un "use client" nu se poate desena in browser:
 * React il reincearca la nesfarsit si restul paginii nu mai porneste.
 */
export default function Home() {
  return <HomeClient banner={process.env.SARBATORI_ACTIV === "true" ? <BannerSarbatori /> : null} />;
}
