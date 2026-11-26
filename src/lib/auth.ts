import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";

export type Role = "owner" | "manager" | "foreman" | "warehouse";
export type Session = { id: number; name: string; email: string; role: Role };

const secret = () => new TextEncoder().encode(process.env.SESSION_SECRET || process.env.DATABASE_URL || process.env.POSTGRES_URL || "erp-garimpo-dev-secret-change-me");
export const COOKIE = "erp_session";

export async function createSession(s: Session) {
  const token = await new SignJWT(s).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("7d").sign(secret());
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 7 });
}

export async function getSession(): Promise<Session | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    return payload as unknown as Session;
  } catch {
    return null;
  }
}

export async function requireSession(): Promise<Session> {
  const s = await getSession();
  if (!s) redirect("/login");
  return s;
}

/** Quem pode aprovar compras e permissões de trabalho */
export const canApprove = (r: Role) => r === "owner" || r === "manager";
/** Quem pode dar baixa/entregar no almoxarifado */
export const canStock = (r: Role) => r !== "foreman";
