import { ordo, conturiActive } from "../../../sarbatori/lib/ordo";
import { puneSesiune, sesiuneDinCookie, stergeSesiune } from "../../../cont/sesiune";

// Contul clientului: browserul vorbește doar cu site-ul, iar site-ul cu ORDO.
// Tokenul de sesiune nu ajunge niciodată în pagină: îl primește site-ul de la ORDO la
// intrare și îl ține într-un cookie httpOnly.

type Ctx = { params: Promise<{ actiune: string[] }> };

async function trimite(request: Request, ctx: Ctx, method: "GET" | "POST" | "PATCH" | "DELETE") {
  if (!conturiActive()) return Response.json({ ok: false, error: "Not found" }, { status: 404 });
  const { actiune } = await ctx.params;
  const ruta = actiune.map(encodeURIComponent).join("/");
  let body: unknown;
  if (method === "POST" || method === "PATCH") {
    try {
      body = await request.json();
    } catch {
      body = {};
    }
  }
  const res = await ordo(request, `/${ruta}`, { method, body, sectiune: "cont", sesiune: await sesiuneDinCookie() });
  const data = (await res.json()) as { ok?: boolean; token?: string } & Record<string, unknown>;

  // Intrarea în cont: tokenul merge în cookie, nu în pagină.
  if ((ruta === "intrare" || ruta === "google") && data.ok && typeof data.token === "string") {
    await puneSesiune(data.token);
    delete data.token;
  }
  // Ieșirea, ștergerea contului sau o sesiune expirată: cookie-ul se șterge.
  if (ruta === "iesire" || (ruta === "stergere" && data.ok) || res.status === 401) await stergeSesiune();

  return Response.json(data, { status: res.status, headers: { "cache-control": "no-store" } });
}

export const GET = (r: Request, c: Ctx) => trimite(r, c, "GET");
export const POST = (r: Request, c: Ctx) => trimite(r, c, "POST");
export const PATCH = (r: Request, c: Ctx) => trimite(r, c, "PATCH");
export const DELETE = (r: Request, c: Ctx) => trimite(r, c, "DELETE");
