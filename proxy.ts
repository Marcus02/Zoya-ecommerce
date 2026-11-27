import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const COOKIE_NAME = "zoya_session";

async function readRole(request: NextRequest) {
  const token = request.cookies.get(COOKIE_NAME)?.value;
  if (!token) return null;
  try {
    const secret = new TextEncoder().encode(process.env.JWT_SECRET || "");
    const { payload } = await jwtVerify(token, secret);
    return String(payload.role || "");
  } catch {
    return null;
  }
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const role = await readRole(request);

  if (pathname.startsWith("/admin/dashboard") || pathname.startsWith("/admin/")) {
    if (pathname === "/admin") return NextResponse.next();
    if (role !== "admin") {
      return NextResponse.redirect(new URL("/admin", request.url));
    }
  }

  if (pathname.startsWith("/seller-admin/dashboard") || pathname.match(/^\/seller-admin\/(?!signup$).+/)) {
    if (pathname === "/seller-admin" || pathname === "/seller-admin/signup") {
      return NextResponse.next();
    }
    if (role !== "seller") {
      return NextResponse.redirect(new URL("/seller-admin", request.url));
    }
  }

  if (pathname.startsWith("/account") || pathname.startsWith("/checkout") || pathname.startsWith("/wishlist")) {
    if (!role) {
      const login = new URL("/login", request.url);
      login.searchParams.set("next", `${pathname}${request.nextUrl.search}`);
      return NextResponse.redirect(login);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/seller-admin/:path*",
    "/account/:path*",
    "/checkout",
    "/wishlist",
  ],
};
