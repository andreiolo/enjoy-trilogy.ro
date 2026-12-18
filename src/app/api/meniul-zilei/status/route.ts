import { ordo } from "../../../sarbatori/lib/ordo";

// Starea plății cu cardul, pentru pagina de întoarcere de la bancă.
export async function GET(request: Request) {
  const s = new URL(request.url).searchParams.get("s") ?? "";
  if (!/^[0-9a-f-]{36}$/i.test(s)) return Response.json({ ok: false, error: "Comanda nu a fost găsită." }, { status: 404 });
  return ordo(request, `/status?s=${s}`, { sectiune: "meniul-zilei" });
}
