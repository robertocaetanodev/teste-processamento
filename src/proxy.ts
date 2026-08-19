import { NextResponse } from "next/server";
import { auth } from "@/auth";

const WORKER_PREFIX = "/trabalhador";
const COMPANY_PREFIX = "/empresa";
const ADMIN_PREFIX = "/admin";

const roleHome: Record<string, string> = {
  WORKER: "/trabalhador/dashboard",
  COMPANY: "/empresa/dashboard",
  ADMIN: "/admin",
};

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const session = req.auth;

  const needsAuth =
    pathname.startsWith(WORKER_PREFIX) ||
    pathname.startsWith(COMPANY_PREFIX) ||
    pathname.startsWith(ADMIN_PREFIX);

  if (!needsAuth) return NextResponse.next();

  if (!session?.user) {
    const loginUrl = new URL("/login", req.nextUrl.origin);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  const role = session.user.role;

  if (pathname.startsWith(WORKER_PREFIX) && role !== "WORKER") {
    return NextResponse.redirect(
      new URL(roleHome[role] ?? "/", req.nextUrl.origin),
    );
  }

  if (pathname.startsWith(COMPANY_PREFIX) && role !== "COMPANY") {
    return NextResponse.redirect(
      new URL(roleHome[role] ?? "/", req.nextUrl.origin),
    );
  }

  if (pathname.startsWith(ADMIN_PREFIX) && role !== "ADMIN") {
    return NextResponse.redirect(
      new URL(roleHome[role] ?? "/", req.nextUrl.origin),
    );
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/trabalhador/:path*", "/empresa/:path*", "/admin/:path*"],
};
