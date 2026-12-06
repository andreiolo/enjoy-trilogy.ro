import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Comutatorul comenzilor de sărbători, citit și în componentele din browser (meniul site-ului).
  // Se schimbă din Vercel (SARBATORI_COMANDA_ACTIVA) și intră la următorul deploy.
  env: { SARBATORI_ACTIV: process.env.SARBATORI_COMANDA_ACTIVA === "true" ? "true" : "false" },
};

export default nextConfig;
