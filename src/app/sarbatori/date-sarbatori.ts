// Produsele de sărbători, afișate pe pagina de dinainte de lansare.
// La lansare, lista va veni din ORDO; până atunci e ținută aici, cu aceleași prețuri ca în comandă.

export type VariantaSarbatori = { eticheta: string; pret: number };
export type CategorieSarbatori = "principal" | "salate" | "reci";
export type ProdusSarbatori = {
  nume: string;
  categorie: CategorieSarbatori;
  scurt: string;
  marimi: string;
  descriere: string;
  alergeni: string;
  variante: VariantaSarbatori[];
};

export const categoriiSarbatori: { id: CategorieSarbatori; titlu: string }[] = [
  { id: "principal", titlu: "Pe masa principală" },
  { id: "salate", titlu: "Salate și aperitive" },
  { id: "reci", titlu: "Piftie și murături" },
];

export const produseSarbatori: ProdusSarbatori[] = [
  {
    nume: "Sarmale",
    categorie: "principal",
    scurt: "După rețeta din familie, fierte încet, ore în șir.",
    marimi: "10 sau 20 de bucăți",
    descriere:
      "Le facem după o rețetă păstrată în familie de zeci de ani: foi de varză murată, carne de porc și orez, lăsate la cuptor ore în șir, la foc mic, până se fac fragede și se topesc în gură. Exact cum le pregăteam acasă, de sărbători.",
    alergeni: "poate conține, din afumătură: țelină, muștar, soia, sulfiți",
    variante: [{ eticheta: "Caserolă cu 10 bucăți", pret: 50 }, { eticheta: "Caserolă cu 20 de bucăți", pret: 85 }],
  },
  {
    nume: "Salată de boeuf",
    categorie: "salate",
    scurt: "Cu vită fiartă încet. Regina mesei de sărbători.",
    marimi: "500 g sau 1 kg",
    descriere:
      "Așa cum îi spune numele: cu carne de vită fiartă încet, legume tăiate mărunt, murături și maioneză. Salata pe care o așteptăm tot anul, regina mesei de sărbători.",
    alergeni: "ouă, muștar, țelină, sulfiți",
    variante: [{ eticheta: "Caserolă de 500 g", pret: 49 }, { eticheta: "Caserolă de 1 kg", pret: 95 }],
  },
  {
    nume: "Salată de boeuf cu pui",
    categorie: "salate",
    scurt: "Aceeași salată de sărbători, mai ușoară.",
    marimi: "500 g sau 1 kg",
    descriere:
      "Aceeași salată de sărbători, mai ușoară, cu carne fragedă de pui, legume fierte, murături și maioneză.",
    alergeni: "ouă, muștar, țelină, sulfiți",
    variante: [{ eticheta: "Caserolă de 500 g", pret: 41 }, { eticheta: "Caserolă de 1 kg", pret: 80 }],
  },
  {
    nume: "Piftie",
    categorie: "reci",
    scurt: "Limpede, cu usturoi din belșug, ca în dimineața de Crăciun.",
    marimi: "porție de 400 g",
    descriere:
      "Limpede ca sticla, din carne de porc fiartă ore în șir, cu usturoi din belșug. Se servește rece, cu un strop de oțet, ca în dimineața de Crăciun.",
    alergeni: "țelină",
    variante: [{ eticheta: "Porție de 400 g", pret: 35 }],
  },
  {
    nume: "Friptură mixtă la cuptor",
    categorie: "principal",
    scurt: "Ceafă și costiță rumenite încet, cu cârnăciori.",
    marimi: "1 kg",
    descriere:
      "Ceafă și costiță de porc rumenite încet la cuptor, alături de cârnăciori. O încălzești acasă și toată casa miroase a sărbătoare.",
    alergeni: "muștar; poate conține țelină, sulfiți",
    variante: [{ eticheta: "1 kg", pret: 110 }],
  },
  {
    nume: "Platou XL",
    categorie: "principal",
    scurt: "Masa pentru patru, gata pusă.",
    marimi: "pentru 4 persoane",
    descriere:
      "Masa pentru patru, gata pusă: ceafă de porc, piept de pui, 6 mici, cârnăciori și cartofi la cuptor, cu murături și muștar alături.",
    alergeni: "muștar, sulfiți; poate conține, din mici și cârnăciori: soia, lapte, gluten, țelină",
    variante: [{ eticheta: "Platou pentru 4 persoane", pret: 160 }],
  },
  {
    nume: "Murături asortate",
    categorie: "reci",
    scurt: "Crocante și acrișoare, lângă orice friptură.",
    marimi: "caserolă de 500 g",
    descriere:
      "Crocante și acrișoare, bune lângă orice friptură și lângă sarmale.",
    alergeni: "sulfiți, muștar",
    variante: [{ eticheta: "Caserolă de 500 g", pret: 20 }],
  },
  {
    nume: "Salată de vinete",
    categorie: "salate",
    scurt: "Coapte, tocate cu cuțitul, cu ceapă proaspătă.",
    marimi: "300 g sau 600 g",
    descriere:
      "Vinete coapte, tocate cu cuțitul și bătute cu ulei până devin cremoase, cu ceapă proaspătă. Simplă și bună, pe o felie de pâine caldă.",
    alergeni: "fără alergeni principali",
    variante: [{ eticheta: "Caserolă de 300 g", pret: 15 }, { eticheta: "Caserolă de 600 g", pret: 27 }],
  },
  {
    nume: "Salată de icre",
    categorie: "salate",
    scurt: "Pufoasă, din icre de crap, cu bobițe care se simt.",
    marimi: "200 g sau 400 g",
    descriere:
      "Din icre de crap, pufoasă și sărată cât trebuie, cu bobițele care se simt. Nelipsită de pe masa de Revelion.",
    alergeni: "pește; gluten, dacă se pune miez de pâine sau griș",
    variante: [{ eticheta: "Caserolă de 200 g", pret: 25 }, { eticheta: "Caserolă de 400 g", pret: 47 }],
  },
  {
    nume: "Pastă de ton",
    categorie: "salate",
    scurt: "Cu capere și ansoa, pentru aperitiv.",
    marimi: "200 g sau 400 g",
    descriere:
      "Ton cu maioneză, capere și ansoa, cu gust de Mediterană. Pe biscuiți sau pe pâine prăjită, la aperitiv.",
    alergeni: "pește, ouă, muștar, sulfiți",
    variante: [{ eticheta: "Caserolă de 200 g", pret: 25 }, { eticheta: "Caserolă de 400 g", pret: 47 }],
  },
];

export const livrareSarbatori = [
  { localitati: "În Vulcan", detalii: "", gratuitDeLa: 0, taxa: 0 },
  { localitati: "În restul Văii Jiului", detalii: "Lupeni, Uricani, Aninoasa, Petroșani, Petrila, Lonea", gratuitDeLa: 120, taxa: 25 },
];
