import { ordo } from "../../../sarbatori/lib/ordo";

// Comanda mea: caută comanda după număr + telefon (ORDO limitează încercările pe fiecare client).
export async function POST(request: Request) {
  let body: { number?: unknown; phone?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Date invalide." }, { status: 400 });
  }
  return ordo(request, "/comanda", { method: "POST", body: { number: String(body.number ?? "").slice(0, 12), phone: String(body.phone ?? "").slice(0, 20) } });
}
