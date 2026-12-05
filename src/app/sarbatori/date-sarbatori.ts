// Produsele de sărbători, afișate pe pagina de dinainte de lansare.
// La lansare, lista va veni din ORDO; până atunci e ținută aici, cu aceleași prețuri ca în comandă.

export type VariantaSarbatori = { eticheta: string; pret: number };
export type ProdusSarbatori = { nume: string; descriere: string; alergeni: string; variante: VariantaSarbatori[] };

export const produseSarbatori: ProdusSarbatori[] = [
  {
    nume: "Sarmale",
    descriere:
      "Le facem după o rețetă păstrată în familie de zeci de ani: foi de varză murată, carne de porc și orez, lăsate la cuptor ore în șir, la foc mic, până se fac fragede și se topesc în gură. Exact cum le pregăteam acasă, de sărbători.",
    alergeni: "poate conține, din afumătură: țelină, muștar, soia, sulfiți",
    variante: [{ eticheta: "Caserolă cu 10 bucăți", pret: 50 }, { eticheta: "Caserolă cu 20 de bucăți", pret: 85 }],
  },
  {
    nume: "Salată de boeuf",
    descriere:
      "Așa cum îi spune numele: cu carne de vită fiartă încet, legume tăiate mărunt, murături și maioneză. Salata pe care o așteptăm tot anul, regina mesei de sărbători.",
    alergeni: "ouă, muștar, țelină, sulfiți",
    variante: [{ eticheta: "Caserolă de 500 g", pret: 49 }, { eticheta: "Caserolă de 1 kg", pret: 95 }],
  },
  {
    nume: "Salată de boeuf cu pui",
    descriere:
      "Aceeași salată de sărbători, mai ușoară, cu carne fragedă de pui, legume fierte, murături și maioneză.",
    alergeni: "ouă, muștar, țelină, sulfiți",
    variante: [{ eticheta: "Caserolă de 500 g", pret: 41 }, { eticheta: "Caserolă de 1 kg", pret: 80 }],
  },
  {
    nume: "Piftie",
    descriere:
      "Limpede ca sticla, din carne de porc fiartă ore în șir, cu usturoi din belșug. Se servește rece, cu un strop de oțet, ca în dimineața de Crăciun.",
    alergeni: "țelină",
    variante: [{ eticheta: "Porție de 400 g", pret: 35 }],
  },
  {
    nume: "Friptură mixtă la cuptor",
    descriere:
      "Ceafă și costiță de porc rumenite încet la cuptor, alături de cârnăciori. O încălzești acasă și toată casa miroase a sărbătoare.",
    alergeni: "muștar; poate conține țelină, sulfiți",
    variante: [{ eticheta: "1 kg", pret: 110 }],
  },
  {
    nume: "Platou XL",
    descriere:
      "Masa pentru patru, gata pusă: ceafă de porc, piept de pui, 6 mici, cârnăciori și cartofi la cuptor, cu murături și muștar alături.",
    alergeni: "muștar, sulfiți; poate conține, din mici și cârnăciori: soia, lapte, gluten, țelină",
    variante: [{ eticheta: "Platou pentru 4 persoane", pret: 160 }],
  },
  {
    nume: "Murături asortate",
    descriere:
      "Crocante și acrișoare, bune lângă orice friptură și lângă sarmale.",
    alergeni: "sulfiți, muștar",
    variante: [{ eticheta: "Caserolă de 500 g", pret: 20 }],
  },
  {
    nume: "Salată de vinete",
    descriere:
      "Vinete coapte, tocate cu cuțitul și bătute cu ulei până devin cremoase, cu ceapă proaspătă. Simplă și bună, pe o felie de pâine caldă.",
    alergeni: "fără alergeni principali",
    variante: [{ eticheta: "Caserolă de 300 g", pret: 15 }, { eticheta: "Caserolă de 600 g", pret: 27 }],
  },
  {
    nume: "Salată de icre",
    descriere:
      "Din icre de crap, pufoasă și sărată cât trebuie, cu bobițele care se simt. Nelipsită de pe masa de Revelion.",
    alergeni: "pește; gluten, dacă se pune miez de pâine sau griș",
    variante: [{ eticheta: "Caserolă de 200 g", pret: 25 }, { eticheta: "Caserolă de 400 g", pret: 47 }],
  },
  {
    nume: "Pastă de ton",
    descriere:
      "Ton cu maioneză, capere și ansoa, cu gust de Mediterană. Pe biscuiți sau pe pâine prăjită, la aperitiv.",
    alergeni: "pește, ouă, muștar, sulfiți",
    variante: [{ eticheta: "Caserolă de 200 g", pret: 25 }, { eticheta: "Caserolă de 400 g", pret: 47 }],
  },
];

export const livrareSarbatori = [
  { localitati: "Vulcan", gratuitDeLa: 0, taxa: 0 },
  { localitati: "Lupeni, Aninoasa, Petroșani", gratuitDeLa: 100, taxa: 20 },
  { localitati: "Petrila, Uricani", gratuitDeLa: 150, taxa: 30 },
];
