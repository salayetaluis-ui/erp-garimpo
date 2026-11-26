import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";

const secret = () => new TextEncoder().encode(process.env.SESSION_SECRET || process.env.DATABASE_URL || process.env.POSTGRES_URL || "erp-garimpo-dev-secret-change-me");

export async function middleware(req: NextRequest) {
  const token = req.cookies.get("erp_session")?.value;
  let ok = false;
  if (token) {
    try {
      await jwtVerify(token, secret());
      ok = true;
    } catch {}
  }
  const isLogin = req.nextUrl.pathname.startsWith("/login");
  if (!ok && !isLogin) return NextResponse.redirect(new URL("/login", req.url));
  if (ok && isLogin) return NextResponse.redirect(new URL("/", req.url));
  return NextResponse.next();
}

export const config = { matcher: ["/((?!_next|img|favicon.ico|api/health).*)"] };
