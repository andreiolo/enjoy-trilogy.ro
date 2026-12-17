import { ordo } from "../../../sarbatori/lib/ordo";

// Trimite comanda de meniul zilei la ORDO. ORDO verifică ora, prețul, comanda minimă și rezervă locul.
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Date invalide." }, { status: 400 });
  }
  return ordo(request, "/comanda", { method: "POST", body, sectiune: "meniul-zilei" });
}
