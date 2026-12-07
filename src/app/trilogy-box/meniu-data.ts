// ============================================================================
// Meniul zilei Trilogy Box, afișat pe enjoytrilogy.ro/trilogy-box
// ============================================================================
//
// Câte o intrare pentru fiecare zi de livrare, în orice ordine. Data se scrie
// "AAAA-LL-ZZ" (ex. "2026-12-08"). Garnitura și nota sunt opționale.
//
// Pagina alege singură ce afișează, după data de azi (ora României):
//   - "Azi": intrarea cu data de azi
//   - "Următoarele zile": intrările de după azi
//   - "Ce am gătit recent": intrările din ultimele 4 săptămâni
//
// Intrările mai vechi de 4 săptămâni nu mai apar pe pagină și pot fi șterse.
// O modificare de ultim moment: se schimbă textul zilei respective și se
// publică site-ul din nou.
// ============================================================================

export type ZiMeniu = {
  data: string;
  fel1: string;
  fel2: string;
  garnitura?: string;
  nota?: string;
};

export const meniuTrilogyBox: ZiMeniu[] = [
  { data: "2026-11-10", fel1: "Ciorbă de burtă", fel2: "Ceafă de porc la cuptor cu cartofi cu mujdei" },
  { data: "2026-11-11", fel1: "Ciorbă de perișoare de porc", fel2: "Piept de pui cu legume în sos cu orez sârbesc" },
  { data: "2026-11-12", fel1: "Ciorbă de fasole cu afumătură", fel2: "Pui crispy cu cartofi prăjiți" },
  { data: "2026-11-13", fel1: "Ciorbă rădăuțeană de pui", fel2: "Cotoletă alla bolognese cu cartofi wedges" },
  { data: "2026-11-16", fel1: "Supă cremă de ciuperci", fel2: "Șnițel de porc cu piure de cartofi" },
  { data: "2026-11-17", fel1: "Ciorbă de porc a la grec", fel2: "Ostropel din piept de pui cu orez" },
  { data: "2026-11-18", fel1: "Ciorbă de văcuță", fel2: "Pomana porcului cu mămăliguță" },
  { data: "2026-11-19", fel1: "Ciorbă țărănească de porc", fel2: "Piept de pui cu sos gorgonzola cu orez sârbesc" },
  { data: "2026-11-20", fel1: "Ciorbă de burtă", fel2: "Chiftele marinate cu piure de cartofi" },
  { data: "2026-11-23", fel1: "Ciorbă de cartofi cu afumătură", fel2: "Penne alla bolognese" },
  { data: "2026-11-24", fel1: "Ciorbă de perișoare de porc", fel2: "Piept de pui cu legume în sos cu orez sârbesc" },
  { data: "2026-11-25", fel1: "Ciorbă de pui a la grec", fel2: "Tochitură de porc cu mămăliguță" },
  { data: "2026-11-26", fel1: "Ciorbă de fasole cu afumătură", fel2: "Pui crispy cu cartofi prăjiți" },
  { data: "2026-11-27", fel1: "Borș de perișoare de curcan", fel2: "Șnițel de porc cu cartofi wedges" },
  { data: "2026-11-30", fel1: "Ciorbă rădăuțeană de pui", fel2: "Ciolan cu iahnie de fasole" },
  { data: "2026-12-01", fel1: "Supă cremă de broccoli", fel2: "Sarmale cu mămăliguță" },
  { data: "2026-12-02", fel1: "Ciorbă de văcuță", fel2: "Șnițel de pui cu piure de cartofi" },
  { data: "2026-12-03", fel1: "Ciorbă de burtă", fel2: "Ceafă haiducească cu cartofi țărănești" },
  { data: "2026-12-04", fel1: "Ciorbă țărănească de porc", fel2: "Piept de pui cu sos gorgonzola cu orez sârbesc" },
  { data: "2026-12-07", fel1: "Ciorbă de pui a la grec", fel2: "Penne carbonara" },
  { data: "2026-12-08", fel1: "Supă cremă de dovleac", fel2: "Cotoletă alla bolognese cu cartofi wedges" },
  { data: "2026-12-09", fel1: "Ciorbă de cartofi cu afumătură", fel2: "Piept de pui cu legume în sos cu orez" },
  { data: "2026-12-10", fel1: "Ciorbă rădăuțeană de pui", fel2: "Ceafă de porc la cuptor cu cartofi cu mujdei" },
  { data: "2026-12-11", fel1: "Ciorbă de fasole cu afumătură", fel2: "Pui crispy cu cartofi prăjiți" },
  { data: "2026-12-14", fel1: "Ciorbă de văcuță", fel2: "Pomana porcului cu mămăliguță" },
];
