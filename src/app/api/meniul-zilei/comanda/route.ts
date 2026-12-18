import { ordo, conturiActive } from "../../../sarbatori/lib/ordo";
import { sesiuneDinCookie } from "../../../cont/sesiune";

// Trimite comanda de meniul zilei la ORDO. ORDO verifică ora, prețul, comanda minimă și rezervă locul.
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Date invalide." }, { status: 400 });
  }
  // Clientul intrat în cont: comanda apare la „Comenzile mele”.
  const sesiune = conturiActive() ? await sesiuneDinCookie() : null;
  return ordo(request, "/comanda", { method: "POST", body, sectiune: "meniul-zilei", sesiune });
}
