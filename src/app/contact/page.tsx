import type { Metadata } from "next";
import { LegalPage, Sectiune } from "../components/LegalPage";
import { firma } from "../date-firma";

export const metadata: Metadata = {
  title: "Contact și date firmă · Restaurant Trilogy",
  description: "Datele de contact și datele de identificare ale Enjoy Trilogy S.R.L., Restaurant Trilogy, Vulcan.",
};

export default function Contact() {
  return (
    <LegalPage eyebrow="Contact" title="Contact și date firmă">
      <Sectiune titlu="Restaurantul">
        <ul>
          <li><strong>{firma.brand}</strong></li>
          <li>Adresa: {firma.punctDeLucru}</li>
          <li>Telefon: <a href={firma.telefonHref}>{firma.telefon}</a></li>
          <li>Email: <a href={`mailto:${firma.email}`}>{firma.email}</a></li>
          <li>Program: {firma.program}</li>
        </ul>
      </Sectiune>

      <Sectiune titlu="Datele firmei">
        <ul>
          <li>Denumire: <strong>{firma.denumire}</strong></li>
          <li>CUI: {firma.cui}</li>
          <li>Cod de TVA: {firma.codTva}</li>
          <li>Nr. Registrul Comerțului: {firma.regCom}</li>
          <li>Sediul social: {firma.sediuSocial}</li>
        </ul>
      </Sectiune>

      <Sectiune titlu="Reclamații și protecția consumatorilor">
        <p>
          Pentru orice problemă cu o comandă, scrie-ne sau sună-ne mai întâi; încercăm să rezolvăm repede. Te poți adresa și
          Autorității Naționale pentru Protecția Consumatorilor:{" "}
          <a href="https://anpc.ro" target="_blank" rel="noopener">anpc.ro</a>, sau procedurii de soluționare alternativă a
          litigiilor: <a href="https://anpc.ro/ce-este-sal/" target="_blank" rel="noopener">anpc.ro/ce-este-sal</a>.
        </p>
      </Sectiune>
    </LegalPage>
  );
}
