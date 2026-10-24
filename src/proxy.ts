import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { whatsappRedirects } from "./whatsapp-redirects";

// Sends the Trilogy Box short links to WhatsApp. The destination URLs live in
// whatsapp-redirects.ts. NextResponse.redirect is used instead of
// next.config redirects() because the latter decodes the %0A line breaks in
// the WhatsApp text into raw newlines, which are invalid in a Location header.
export function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname.replace(/\/$/, "");
  const match = whatsappRedirects.find((r) => r.ruta === path);
  if (!match) return NextResponse.next();
  return NextResponse.redirect(match.destinatie, 302);
}

// Must be a static literal; keep in sync with the routes in whatsapp-redirects.ts
export const config = {
  matcher: ["/vulcan", "/petrosani"],
};
