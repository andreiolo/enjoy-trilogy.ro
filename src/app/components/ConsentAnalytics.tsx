"use client";

import { Analytics } from "@vercel/analytics/next";
import { useCookieConsent } from "./SiteChrome";

/* Vercel Analytics doar după "Accept" în bannerul de cookie-uri. */
export default function ConsentAnalytics() {
  const acord = useCookieConsent();
  return acord === "all" ? <Analytics /> : null;
}
