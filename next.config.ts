import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Comutatorul comenzilor de sărbători, citit și în componentele din browser (meniul site-ului).
  // Se schimbă din Vercel (SARBATORI_COMANDA_ACTIVA) și intră la următorul deploy.
  env: {
    SARBATORI_ACTIV: process.env.SARBATORI_COMANDA_ACTIVA === "true" ? "true" : "false",
    // „Contul meu” în meniul site-ului (CONTURI_CLIENTI_ACTIVE pe Vercel).
    CONTURI_ACTIVE: process.env.CONTURI_CLIENTI_ACTIVE === "true" ? "true" : "false",
    // Butonul „Continuă cu Google” apare doar dacă e setat ID-ul aplicației Google.
    GOOGLE_CLIENT_ID_PUBLIC: process.env.GOOGLE_CLIENT_ID ?? "",
  },
};

export default nextConfig;
