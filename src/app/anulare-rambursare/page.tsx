import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, Sectiune } from "../components/LegalPage";
import { firma } from "../date-firma";

export const metadata: Metadata = {
  title: "Anulare și rambursare · Restaurant Trilogy",
  description: "Cum anulezi o comandă la Restaurant Trilogy și cum se returnează banii.",
};

export default function AnulareRambursare() {
  return (
    <LegalPage
      title="Politica de anulare și rambursare"
      intro={
        <p>
          Gătim fiecare comandă pentru tine, cu ingrediente proaspete. De aceea regulile de anulare sunt diferite de cele
          pentru produsele obișnuite cumpărate online. Mai jos găsești, pe scurt, ce poți face și când îți returnăm banii.
        </p>
      }
    >
      <Sectiune titlu="1. De ce nu se aplică retragerea de 14 zile">
        <p>
          Produsele noastre sunt alimente preparate la comandă, care se deteriorează rapid. Pentru astfel de produse legea nu
          prevede dreptul de retragere de 14 zile (art. 16 lit. d) și e) din OUG nr. 34/2014). În schimb, îți oferim
          regulile de mai jos.
        </p>
      </Sectiune>

      <Sectiune titlu="2. Precomenzile de sărbători">
        <ul>
          <li>
            <strong>Până o plătești</strong>, poți renunța oricând, fără niciun cost: fie nu o plătești și se anulează
            automat la termenul de plată, fie ne suni și o anulăm noi.
          </li>
          <li>
            <strong>După ce ai plătit-o</strong>, precomanda nu se mai anulează cu banii înapoi: pentru fiecare comandă plătită
            cumpărăm ingredientele și o pregătim special pentru tine.
          </li>
          <li>
            Și după plată poți schimba ziua sau ora (ridicare sau livrare), dacă mai avem loc în intervalul dorit. Poți trimite
            și pe altcineva să o ridice, cu numărul comenzii. Sună-ne și verificăm.
          </li>
        </ul>
      </Sectiune>

      <Sectiune titlu="3. Comenzile obișnuite și meniul zilei">
        <p>
          O comandă obișnuită poate fi anulată cu rambursare integrală până când începem să o pregătim. Pentru că pregătirea
          începe de obicei imediat, te rugăm să ne suni cât mai repede la <a href={firma.telefonHref}>{firma.telefon}</a>.
        </p>
      </Sectiune>

      <Sectiune titlu="4. Cum anulezi">
        <p>
          Sună-ne la <a href={firma.telefonHref}>{firma.telefon}</a>, în timpul programului, cu numărul comenzii și numele
          tău. Îți confirmăm anularea pe loc, la telefon.
        </p>
      </Sectiune>

      <Sectiune titlu="5. Comenzile cu plată în restaurant">
        <p>
          O comandă rezervată cu plata în restaurant și neplătită până la termenul comunicat se anulează automat, fără niciun
          cost pentru tine. Te anunțăm pe email.
        </p>
      </Sectiune>

      <Sectiune titlu="6. Când anulăm noi">
        <p>
          Dacă, din motive independente de noi, nu putem onora o comandă (de exemplu, o problemă tehnică în bucătărie), te
          anunțăm imediat și îți returnăm integral banii plătiți.
        </p>
      </Sectiune>

      <Sectiune titlu="7. Produse neconforme">
        <p>
          Dacă ai primit alt produs decât cel comandat, un produs lipsă sau un produs care nu e în regulă, anunță-ne în ziua
          primirii, la telefon, cu numărul comenzii. Dacă e nevoie, îți cerem o fotografie. Îl înlocuim sau îți returnăm
          banii pentru produsul respectiv.
        </p>
      </Sectiune>

      <Sectiune titlu="8. Cum se returnează banii">
        <ul>
          <li>
            La plata online cu cardul, banii se returnează <strong>pe același card</strong>, în cel mult 14 zile de la
            anulare. De obicei îi vezi în cont în câteva zile lucrătoare; durata exactă depinde de banca ta.
          </li>
          <li>La plata cash sau cu cardul în restaurant, banii se returnează la restaurant sau prin transfer bancar, cum preferi.</li>
          <li>Nu percepem nicio taxă pentru rambursare.</li>
        </ul>
      </Sectiune>

      <Sectiune titlu="9. Întrebări">
        <p>
          Pentru orice întrebare, sună-ne la <a href={firma.telefonHref}>{firma.telefon}</a>. Restul condițiilor sunt în{" "}
          <Link href="/termeni">Termeni și condiții</Link>.
        </p>
      </Sectiune>
    </LegalPage>
  );
}
