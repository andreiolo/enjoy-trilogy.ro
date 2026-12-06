import { ordo } from "../../../sarbatori/lib/ordo";

// Starea unei plăți cu cardul (pagina de confirmare).
export async function GET(request: Request) {
  const s = new URL(request.url).searchParams.get("s") ?? "";
  if (!/^[0-9a-f-]{36}$/i.test(s)) return Response.json({ ok: false, error: "Date invalide." }, { status: 400 });
  return ordo(request, `/status?s=${encodeURIComponent(s)}`);
}
