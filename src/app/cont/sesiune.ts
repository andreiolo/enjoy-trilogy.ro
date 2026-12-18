import { cookies } from "next/headers";

// Sesiunea contului clientului: un token aleator dat de ORDO, ținut doar într-un cookie
// httpOnly (JavaScript-ul din pagină nu îl vede). ORDO păstrează doar hash-ul lui.
export const COOKIE_CONT = "trilogy_cont";
const ZILE = 180;

export async function sesiuneDinCookie(): Promise<string | null> {
  return (await cookies()).get(COOKIE_CONT)?.value ?? null;
}

export async function puneSesiune(token: string): Promise<void> {
  (await cookies()).set(COOKIE_CONT, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: ZILE * 86_400,
  });
}

export async function stergeSesiune(): Promise<void> {
  (await cookies()).delete(COOKIE_CONT);
}
