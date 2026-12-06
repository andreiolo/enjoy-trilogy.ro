import { ordo } from "../../../sarbatori/lib/ordo";

// Trimite comanda la ORDO. ORDO verifică totul, calculează prețul și rezervă locul.
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Date invalide." }, { status: 400 });
  }
  return ordo(request, "/checkout", { method: "POST", body });
}
