import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, Sectiune } from "../components/LegalPage";
import { firma } from "../date-firma";

export const metadata: Metadata = {
  title: "Politica de confidențialitate · Restaurant Trilogy",
  description: "Cum folosește Restaurant Trilogy (Enjoy Trilogy S.R.L.) datele tale personale.",
};

export default function Confidentialitate() {
  return (
    <LegalPage
      title="Politica de confidențialitate"
      intro={
        <p>
          Îți explicăm simplu ce date colectăm când comanzi sau ne vizitezi site-ul, de ce, cât timp le păstrăm și ce
          drepturi ai, conform Regulamentului (UE) 2016/679 (GDPR).
        </p>
      }
    >
      <Sectiune titlu="1. Cine răspunde de datele tale">
        <p>
          Operatorul datelor este <strong>{firma.denumire}</strong>, CUI {firma.cui}, sediul social în {firma.sediuSocial}.
          Ne poți contacta la <a href={`mailto:${firma.email}`}>{firma.email}</a> sau la{" "}
          <a href={firma.telefonHref}>{firma.telefon}</a>.
        </p>
      </Sectiune>

      <Sectiune titlu="2. Ce date colectăm">
        <ul>
          <li><strong>La comandă:</strong> numele, telefonul, emailul, adresa de livrare (dacă alegi livrarea), produsele comandate, ziua și ora, observațiile tale.</li>
          <li>
            <strong>La plata cu cardul:</strong> datele cardului le introduci direct pe pagina securizată a procesatorului de
            plăți. Noi nu le primim și nu le stocăm; primim doar confirmarea plății și un cod al tranzacției.
          </li>
          <li>
            <strong>Când îți faci cont pe site</strong> („Clubul Trilogy”): adresa de email; dacă intri cu Google, primim de la
            Google numele, adresa de email și un identificator al contului tău Google (nu și parola). Apoi numele și
            telefonul pe care ni le dai, adresele de livrare pe care le salvezi (cel mult 5, cu observațiile pentru șofer),
            ziua și luna nașterii (doar dacă vrei să le completezi), alegerea ta privind ofertele pe email, data la care ai
            acceptat termenii și data ultimei intrări în cont.
          </li>
          <li>
            <strong>Fișa de client:</strong> când comanzi meniul zilei sau ne suni, păstrăm numele, telefonul și adresele
            tale de livrare, ca să te recunoaștem la următoarea comandă și să nu le mai dictezi de fiecare dată.
          </li>
          <li>
            <strong>Când ne suni pe numerele de comenzi:</strong> numărul de telefon de pe care suni, ora apelului și dacă am
            răspuns, ca operatorul să vadă cine sună și să te sune înapoi dacă am pierdut apelul. Nu înregistrăm convorbirile.
          </li>
          <li><strong>Când ne scrii</strong> (telefon, email, WhatsApp, Facebook): datele din mesaj, ca să-ți putem răspunde.</li>
          <li>
            <strong>Când ceri să fii anunțat</strong> (formularul „Anunță-mă” de la Sărbători): adresa de email, ce ai bifat și
            data, ca să te anunțăm o singură dată când pornesc comenzile de sărbători.
          </li>
          <li><strong>Când vizitezi site-ul:</strong> date tehnice (tipul dispozitivului și al browserului, paginile vizitate), folosite pentru statistici anonime.</li>
        </ul>
        <p>
          Dacă ne spui despre o alergie sau o intoleranță alimentară, folosim această informație doar ca să-ți pregătim
          comanda în siguranță.
        </p>
      </Sectiune>

      <Sectiune titlu="3. De ce le folosim și pe ce temei">
        <ul>
          <li><strong>Ca să pregătim și să livrăm comanda</strong>, să te anunțăm despre ea și să rezolvăm reclamațiile: executarea contractului (art. 6 alin. (1) lit. b) GDPR).</li>
          <li><strong>Ca să-ți administrăm contul</strong> (intrarea în cont, adresele salvate, comenzile tale de pe site), la cererea ta: executarea contractului (art. 6 alin. (1) lit. b) GDPR).</li>
          <li><strong>Fișa de client și evidența apelurilor</strong>, ca să preluăm comenzile repede și să nu pierdem clienți care ne-au sunat: interesul nostru legitim (art. 6 alin. (1) lit. f) GDPR).</li>
          <li><strong>Ziua de naștere</strong>, ca să-ți pregătim o surpriză: acordul tău, dat prin completarea ei (art. 6 alin. (1) lit. a) GDPR). O poți șterge oricând din cont.</li>
          <li><strong>Pentru evidența fiscală și contabilă</strong> (bonuri, facturi, plăți): obligație legală (art. 6 alin. (1) lit. c) GDPR).</li>
          <li><strong>Pentru siguranța plăților</strong> și prevenirea fraudelor, și pentru statistici despre site: interesul nostru legitim (art. 6 alin. (1) lit. f) GDPR).</li>
          <li><strong>Ca să te anunțăm când pornesc comenzile de sărbători</strong>, dacă ai cerut asta în formularul „Anunță-mă”: acordul tău (art. 6 alin. (1) lit. a) GDPR). Îți trimitem un singur email.</li>
          <li><strong>Pentru oferte și noutăți</strong> (de exemplu meniul săptămânii, cel mult un email pe săptămână), numai dacă ai fost de acord separat, prin bifa din cont; îți poți retrage acordul oricând, din cont sau scriindu-ne (art. 6 alin. (1) lit. a) GDPR).</li>
        </ul>
      </Sectiune>

      <Sectiune titlu="4. Cui le transmitem">
        <p>Nu vindem datele tale. Le transmitem doar celor care ne ajută să-ți onorăm comanda, pe baza unor contracte care le protejează:</p>
        <ul>
          <li><strong>Procesatorul de plăți cu cardul</strong> (banca sau instituția de plată cu care lucrăm), pentru plățile online.</li>
          <li><strong>ORDO 360</strong>, platforma în care gestionăm comenzile, ca persoană împuternicită.</li>
          <li><strong>Furnizorii tehnici:</strong> găzduirea site-ului (Vercel), trimiterea emailurilor de confirmare și a codurilor de intrare în cont, statistica site-ului (Vercel Analytics).</li>
          <li><strong>Google</strong>, doar dacă alegi „Continuă cu Google”: intrarea se face prin serviciul Google, care află că ai intrat pe site-ul nostru.</li>
          <li><strong>Curierii noștri</strong>, pentru livrare: numele, telefonul și adresa.</li>
          <li><strong>Autoritățile</strong>, doar când legea o cere (de exemplu, ANAF).</li>
          <li>
            Dacă ne scrii pe <strong>WhatsApp sau Facebook</strong>, mesajele trec și prin aceste servicii, care au propriile
            politici de confidențialitate. Harta de pe site este afișată prin Google Maps.
          </li>
        </ul>
        <p>
          Unii furnizori tehnici pot prelucra date în afara Spațiului Economic European (de exemplu, în SUA). În aceste cazuri,
          transferul se face numai cu garanțiile prevăzute de GDPR: decizia de adecvare UE–SUA sau clauze contractuale
          standard aprobate de Comisia Europeană.
        </p>
      </Sectiune>

      <Sectiune titlu="5. Cât timp le păstrăm">
        <ul>
          <li><strong>Documentele fiscale și contabile</strong> (bonuri, facturi, evidența plăților): 10 ani, cât cere Legea contabilității nr. 82/1991.</li>
          <li><strong>Datele comenzii</strong> (nume, telefon, email, adresă, istoricul comenzilor): 3 ani de la ultima comandă, termenul general în care pot apărea reclamații sau pretenții.</li>
          <li><strong>Contul de pe site</strong> și adresele salvate: până îl ștergi, cu butonul „Cere ștergerea datelor” din „Clubul Trilogy”.</li>
          <li><strong>Fișa de client pentru meniul zilei:</strong> dacă nu mai comanzi nimic timp de 24 de luni, ștergem numele, telefonul și adresele din fișă.</li>
          <li><strong>Evidența apelurilor:</strong> cât e nevoie ca să te sunăm înapoi și să organizăm comenzile zilei.</li>
          <li><strong>Adresa lăsată în formularul „Anunță-mă”:</strong> o ștergem după 31 decembrie 2026. Dacă ai bifat și ofertele, o păstrăm până îți retragi acordul.</li>
          <li><strong>Datele pentru oferte:</strong> până îți retragi acordul.</li>
          <li><strong>Mesajele</strong> trimise nouă: cât e nevoie ca să-ți răspundem și să rezolvăm cererea.</li>
        </ul>
      </Sectiune>

      <Sectiune titlu="6. Drepturile tale">
        <p>Ai dreptul să ceri:</p>
        <ul>
          <li>acces la datele tale și o copie a lor;</li>
          <li>corectarea datelor greșite;</li>
          <li>ștergerea datelor, când nu mai avem nevoie de ele sau când legea o permite;</li>
          <li>restricționarea folosirii lor;</li>
          <li>portabilitatea datelor, adică primirea lor într-un format ușor de transferat;</li>
          <li>să te opui folosirii lor pe baza interesului legitim;</li>
          <li>retragerea acordului pentru oferte, oricând.</li>
        </ul>
        <p>
          Dacă ai cont, multe le poți face singur din <Link href="/cont">Clubul Trilogy</Link>: vezi și corectezi datele,
          adresele și ziua de naștere, renunți la oferte și ștergi contul. La ștergere, contul, numele, telefonul, ziua de
          naștere și adresele se șterg imediat. Comenzile și bonurile rămân, fără numele tău, pentru că legea ne obligă să
          le păstrăm pentru contabilitate. Cât ai o comandă în curs, ștergerea se poate face după ce o primești.
        </p>
        <p>
          Pentru orice altă cerere, scrie-ne la <a href={`mailto:${firma.email}`}>{firma.email}</a>. Îți răspundem în cel mult o lună. Dacă nu ești
          mulțumit de răspuns, poți depune o plângere la Autoritatea Națională de Supraveghere a Prelucrării Datelor cu
          Caracter Personal (ANSPDCP),{" "}
          <a href="https://www.dataprotection.ro" target="_blank" rel="noopener">www.dataprotection.ro</a>.
        </p>
      </Sectiune>

      <Sectiune titlu="7. Cookie-uri">
        <p>
          Site-ul folosește ce e necesar ca să funcționeze. Statisticile de bază despre vizite (Vercel Analytics, fără
          cookie-uri de reclamă) pornesc doar după ce apeși „Accept” în mesajul de la prima vizită; dacă alegi „Doar
          esențiale”, nu se încarcă. Harta de pe prima pagină e o imagine (© OpenStreetMap) și nu pune cookie-uri; Google Maps
          se deschide doar dacă dai click pe ea. Alegerea ta e păstrată în browserul tău (<code>trilogy_cookie_consent</code>)
          și o poți schimba oricând din linkul „Setări
          cookie” din subsolul paginii: mesajul apare din nou și alegi iar.
        </p>
        <p>
          Când intri în cont, punem un cookie strict necesar (<code>trilogy_cont</code>) care te ține conectat cel mult 180 de
          zile sau până ieși din cont. Nu e folosit pentru reclame și nu cere acordul tău, pentru că fără el contul nu poate
          funcționa. Pe pagina „Clubul Trilogy”, butonul „Continuă cu Google” se încarcă de la Google.
        </p>
      </Sectiune>

      <Sectiune titlu="8. Siguranța datelor">
        <p>
          Accesul la datele comenzilor îl au doar oamenii din echipa noastră care au nevoie de ele pentru a-ți pregăti și
          livra comanda. Platformele pe care le folosim protejează datele prin conexiuni criptate și acces cu parolă.
        </p>
      </Sectiune>

      <Sectiune titlu="9. Modificări">
        <p>
          Putem actualiza această politică. Data ultimei actualizări este afișată sus. Restul condițiilor de comandă sunt în{" "}
          <Link href="/termeni">Termeni și condiții</Link>.
        </p>
      </Sectiune>
    </LegalPage>
  );
}
