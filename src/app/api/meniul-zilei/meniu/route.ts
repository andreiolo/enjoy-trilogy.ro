import { ordo } from "../../../sarbatori/lib/ordo";

// Meniul zilei (azi / mâine), prețurile și orele libere pe oraș, din ORDO. Mereu proaspăt.
export async function GET(request: Request) {
  return ordo(request, "", { sectiune: "meniul-zilei" });
}
