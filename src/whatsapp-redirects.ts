// ============================================================================
// Redirecturi către WhatsApp pentru comenzile Trilogy Box
// ============================================================================
//
// Fiecare intrare de mai jos creează un link scurt pe site:
//   enjoytrilogy.ro/<ruta>  →  deschide WhatsApp cu mesajul deja completat
//
// Linkurile sunt folosite în postările zilnice de pe Facebook.
//
// DACĂ SE SCHIMBĂ UN NUMĂR DE TELEFON:
//   modifică doar cifrele de după "https://wa.me/" în linia "destinatie"
//   a orașului respectiv (format: 40 + numărul fără 0 din față, fără spații
//   sau "+"). Restul textului (după "?text=") este mesajul precompletat.
//
// Redirectul este temporar (302), deci browserele nu rețin destinația
// și orice modificare de aici se aplică imediat după publicarea site-ului.
// Funcționează și cu slash la final (ex. /vulcan și /vulcan/).
//
// Fișierul care aplică redirectul este src/proxy.ts. Pentru un oraș NOU
// (nu doar un număr schimbat), ruta trebuie adăugată și în lista "matcher"
// de la finalul lui src/proxy.ts.
// ============================================================================

export const whatsappRedirects = [
  {
    // Comenzi Trilogy Box pentru Vulcan
    ruta: "/vulcan",
    destinatie:
      "https://wa.me/40728382305?text=Buna%20ziua!%20As%20vrea%20si%20eu%20meniul%20de%20azi%20de%20la%20Trilogy%20Box,%20va%20rog.%0AOras:%20Vulcan%0ANume:%20%0APortii:%20%0AAdresa:%20%0AOra%20livrarii:%20",
  },
  {
    // Comenzi Trilogy Box pentru Petroșani
    ruta: "/petrosani",
    destinatie:
      "https://wa.me/40728382304?text=Buna%20ziua!%20As%20vrea%20si%20eu%20meniul%20de%20azi%20de%20la%20Trilogy%20Box,%20va%20rog.%0AOras:%20Petrosani%0ANume:%20%0APortii:%20%0AAdresa:%20%0AOra%20livrarii:%20",
  },
];
