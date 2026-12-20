import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, Sectiune } from "../components/LegalPage";
import { firma } from "../date-firma";

export const metadata: Metadata = {
  title: "Termeni și condiții · Restaurant Trilogy",
  description: "Termenii și condițiile pentru comenzile online la Restaurant Trilogy (Enjoy Trilogy S.R.L.), Vulcan.",
};

export default function Termeni() {
  return (
    <LegalPage
      title="Termeni și condiții"
      intro={
        <p>
          Acești termeni se aplică comenzilor plasate online la {firma.brand}: prin site, prin pagina de comenzi sau prin
          mesaje (de exemplu WhatsApp). Te rugăm să-i citești înainte de a comanda. Plasarea unei comenzi înseamnă că ești de
          acord cu ei.
        </p>
      }
    >
      <Sectiune titlu="1. Cine suntem">
        <p>
          <strong>{firma.denumire}</strong>, cu sediul social în {firma.sediuSocial}, CUI {firma.cui}, cod TVA{" "}
          {firma.codTva}, înregistrată la Registrul Comerțului cu nr. {firma.regCom}.
        </p>
        <p>
          Restaurantul (punct de lucru): {firma.punctDeLucru}. Telefon: <a href={firma.telefonHref}>{firma.telefon}</a>.
          Email: <a href={`mailto:${firma.email}`}>{firma.email}</a>. Program: {firma.program}.
        </p>
      </Sectiune>

      <Sectiune titlu="2. Produsele și prețurile">
        <ul>
          <li>Vindem preparate gătite în bucătăria noastră, inclusiv meniul zilei (Trilogy Box) și precomenzile de sărbători.</li>
          <li>
            Toate prețurile sunt afișate în <strong>lei (RON)</strong> și <strong>includ TVA</strong>: 11% pentru preparatele
            culinare, iar pentru celelalte produse cota legală în vigoare, înscrisă pe bonul fiscal.
          </li>
          <li>
            Costul livrării, dacă există, apare separat în sumarul comenzii, înainte de plată. La unele comenzi sau zone,
            livrarea poate fi gratuită ori inclusă în preț; și asta se vede în sumar.
          </li>
          <li>
            Fotografiile sunt cu titlu de prezentare: preparatele primite pot arăta diferit (aranjare, culoare, vase,
            garnituri decorative). Ce primești sunt ingredientele, cantitățile și alergenii afișați la fiecare produs înainte de plată.
            Informații nutriționale găsești pe pagina <Link href="/valori-nutritionale">Valori nutriționale</Link>.
          </li>
          <li>
            Unele produse, mai ales la precomenzile de sărbători, se fac în cantități limitate pe zi. Când o cantitate se
            epuizează, produsul nu mai poate fi comandat pentru ziua respectivă.
          </li>
        </ul>
      </Sectiune>

      <Sectiune titlu="3. Cum comanzi și când se încheie contractul">
        <ul>
          <li>Alegi produsele, ziua și ora de ridicare sau de livrare, apoi completezi numele, telefonul și emailul.</li>
          <li>
            Înainte de a trimite comanda vezi rezumatul: produsele, prețul total, costul livrării, ziua și ora. Poți corecta
            orice înainte de confirmare.
          </li>
          <li>
            După plasare primești pe ecran și pe email o <strong>confirmare cu numărul comenzii</strong>, ziua și intervalul de
            ridicare sau de livrare și modul de predare.
          </li>
          <li>
            Contractul se încheie în momentul în care primești confirmarea. La plata online cu cardul, comanda este confirmată
            numai după ce plata este acceptată.
          </li>
          <li>
            Ne rezervăm dreptul de a anula o comandă dacă datele de contact sunt evident greșite sau dacă, din motive
            independente de noi, nu o putem onora. În acest caz te anunțăm și îți returnăm integral banii plătiți.
          </li>
        </ul>
      </Sectiune>

      <Sectiune titlu="4. Modalități de plată / Cum plătesc?">
        <ul>
          <li>
            <strong>Online prin card bancar (Visa/Mastercard/Maestro)</strong>, acolo unde această opțiune este afișată.
            <br />
            Magazinul online ENJOYTRILOGY.RO folosește pentru tranzacțiile online serviciile Raiffeisen Bank/EuPlatesc. Se
            poate efectua plata online cu cardul personal sau al firmei dumneavoastră, în condiții de siguranță deplină.
            Cardurile acceptate la plată sunt cele emise sub siglele VISA (Classic și Electron) și MASTERCARD (inclusiv
            Maestro, dacă au cod CVV2/CVC2). Plata se bazează pe un sistem securizat de procesare a tranzacțiilor online care
            oferă confidențialitate, siguranță și simplitate în achiziția produselor și serviciilor prin Internet. Procesarea
            datelor de card se face în mod exclusiv prin intermediul băncii; magazinul nostru nu solicită și nu stochează
            niciun fel de detalii referitoare la cardul dumneavoastră.
            <br />
            <strong>Important de știut!</strong> Pentru plățile prin card bancar nu este perceput niciun comision!
          </li>
          <li>
            <strong>În restaurant</strong>, cash sau cu cardul, acolo unde această opțiune este afișată. Termenul până la care
            trebuie plătită comanda îți este comunicat la plasare. O comandă neplătită până la acest termen se anulează
            automat, fără costuri pentru tine.
          </li>
          <li>Pentru fiecare vânzare emitem documentul fiscal prevăzut de lege (bon fiscal sau factură).</li>
        </ul>
      </Sectiune>

      <Sectiune titlu="5. Ridicarea din restaurant">
        <p>
          Comanda se ridică de la restaurant, {firma.punctDeLucru}, în ziua și intervalul alese la comandă. La ridicare spui
          numărul comenzii sau numele și telefonul. Ridicarea este gratuită.
        </p>
      </Sectiune>

      <Sectiune titlu="6. Livrarea">
        <ul>
          <li>
            Livrăm în localitățile din Valea Jiului: Vulcan, Petroșani, Lupeni, Uricani, Petrila și Aninoasa. Zonele
            disponibile, taxa de livrare și intervalele orare pentru fiecare comandă sunt afișate înainte de plată și pot
            diferi în funcție de perioadă (de exemplu, la precomenzile de sărbători).
          </li>
          <li>Livrarea se face în intervalul ales la comandă, la adresa indicată de tine.</li>
          <li>
            Șoferul te sună când ajunge la adresă și te așteaptă 15 minute. Dacă nu reușim să te găsim, comanda se
            întoarce la restaurant, de unde o poți ridica în aceeași zi, până la închidere. În acest caz nu se returnează banii.
          </li>
          <li>Verifică la primire că ai primit ce ai comandat. Orice problemă ne-o poți spune imediat, la telefon.</li>
        </ul>
      </Sectiune>

      <Sectiune titlu="7. Precomenzile de sărbători">
        <ul>
          <li>
            Precomenzile au un termen-limită de comandă, afișat pe pagina de comenzi (de exemplu, 20 decembrie pentru Crăciun
            și 28 decembrie pentru Revelion).
          </li>
          <li>
            <strong>Precomenzile se plătesc integral înainte</strong>: online cu cardul, la plasarea comenzii, sau în
            restaurant, până la termenul comunicat, dar cel târziu la termenul de comandă. Gătim doar comenzile achitate.
            Nu se plătește la ridicare sau la livrare.
          </li>
          <li>
            Numărul de livrări pe fiecare interval orar este limitat. Dacă un interval e ocupat, poți alege altul sau
            ridicarea din restaurant.
          </li>
          <li>
            Anularea și rambursarea sunt descrise în <Link href="/anulare-rambursare">Politica de anulare și rambursare</Link>.
          </li>
        </ul>
      </Sectiune>

      <Sectiune titlu="8. Alergeni, păstrare și consum">
        <ul>
          <li>
            Alergenii fiecărui produs sunt afișați înainte de plată și pe eticheta caserolei. Dacă ai o alergie, întreabă-ne
            înainte de a comanda: în bucătăria noastră se lucrează cu toți cei 14 alergeni principali.
          </li>
          <li>
            Produsele se păstrează la frigider, la 0–4 °C, și se consumă până la data de pe etichetă. Preparatele calde se
            reîncălzesc bine înainte de consum.
          </li>
          <li>Nu răspundem pentru produsele păstrate sau consumate altfel decât este indicat.</li>
        </ul>
      </Sectiune>

      <Sectiune titlu="9. Dreptul de retragere">
        <p>
          Pentru alimentele preparate la comandă, care se deteriorează rapid, nu se aplică dreptul de retragere de 14 zile
          (art. 16 lit. d) și e) din OUG nr. 34/2014). Ce poți face dacă vrei să anulezi o comandă găsești în{" "}
          <Link href="/anulare-rambursare">Politica de anulare și rambursare</Link>.
        </p>
      </Sectiune>

      <Sectiune titlu="10. Reclamații">
        <p>
          Dacă ceva nu e în regulă cu comanda, sună-ne cât mai repede la <a href={firma.telefonHref}>{firma.telefon}</a>, cu
          numărul comenzii. Dacă e nevoie, îți cerem o fotografie. Dacă produsul nu corespunde comenzii, îl înlocuim sau îți
          returnăm banii. O reclamație scrisă o poți trimite și prin poștă, la sediul firmei; răspundem în cel mult 14 zile.
        </p>
      </Sectiune>

      <Sectiune titlu="11. Contul de client">
        <p>
          Poți comanda și fără cont. Dacă îți faci cont („Clubul Trilogy”), intri cu un cod primit pe email sau cu Google, fără
          parolă. Răspunzi de corectitudinea datelor din cont (nume, telefon, adrese) și de accesul la adresa ta de email.
          Contul e gratuit și îl poți șterge oricând din „Clubul Trilogy”. Putem suspenda un cont folosit abuziv (de exemplu,
          comenzi false repetate).
        </p>
      </Sectiune>

      <Sectiune titlu="12. Datele personale">
        <p>
          Cum folosim datele tale este explicat în <Link href="/confidentialitate">Politica de confidențialitate</Link>.
        </p>
      </Sectiune>

      <Sectiune titlu="13. Soluționarea litigiilor">
        <p>
          Încercăm să rezolvăm orice nemulțumire direct și amiabil. Dacă nu reușim, te poți adresa Autorității Naționale
          pentru Protecția Consumatorilor (ANPC) sau poți folosi procedura de soluționare alternativă a litigiilor (SAL):{" "}
          <a href="https://anpc.ro/ce-este-sal/" target="_blank" rel="noopener">anpc.ro/ce-este-sal</a>. Se aplică legea
          română.
        </p>
      </Sectiune>

      <Sectiune titlu="14. Modificări">
        <p>
          Putem actualiza acești termeni. Pentru fiecare comandă se aplică termenii în vigoare la data plasării ei. Data
          ultimei actualizări este afișată sus.
        </p>
      </Sectiune>
    </LegalPage>
  );
}
