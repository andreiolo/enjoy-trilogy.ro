import { ordo } from "../../../sarbatori/lib/ordo";

// Anunță-mă: adresa și cele două bife merg în ORDO (care pune textul acordului și data).
export async function POST(request: Request) {
  let body: { email?: unknown; launch?: unknown; offers?: unknown; website?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Date invalide." }, { status: 400 });
  }
  return ordo(request, "/anunta", {
    method: "POST",
    body: { email: String(body.email ?? "").slice(0, 160), launch: body.launch === true, offers: body.offers === true, website: String(body.website ?? "") },
  });
}
