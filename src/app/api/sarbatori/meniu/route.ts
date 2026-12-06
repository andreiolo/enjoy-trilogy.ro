import { ordo } from "../../../sarbatori/lib/ordo";

// Meniul, localitățile și intervalele, din ORDO (mereu proaspete: locurile se schimbă).
export async function GET(request: Request) {
  return ordo(request, "");
}
