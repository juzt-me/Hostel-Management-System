import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

const SECRET = new TextEncoder().encode(process.env.JWT_SECRET ?? "smartstay-jwt-secret-key-2024-coimbatore");

async function verifyToken(token: string) {
  const { payload } = await jwtVerify(token, SECRET);
  return payload as { userId: string; email: string; role: string };
}

const AUTH_PATHS = ["/login", "/signup", "/forgot-password", "/reset-password"];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const token = req.cookies.get("access_token")?.value;

  // Allow asset, API, public paths
  if (
    pathname.startsWith("/api") ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/icons") ||
    pathname === "/favicon.ico" ||
    pathname === "/manifest.json" ||
    pathname === "/" ||
    pathname.startsWith("/properties")
  ) {
    return NextResponse.next();
  }

  // Logged-in users hitting auth pages → redirect to dashboard
  if (token && AUTH_PATHS.includes(pathname)) {
    try {
      const user = await verifyToken(token);
      const dest =
        user.role === "ADMIN" ? "/admin/dashboard"
        : user.role === "OWNER" ? "/owner/dashboard"
        : "/dashboard";
      return NextResponse.redirect(new URL(dest, req.url));
    } catch {
      // invalid token — let through
    }
  }

  // Protected routes
  const isProtected =
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/profile") ||
    pathname.startsWith("/cart") ||
    pathname.startsWith("/wishlist") ||
    pathname.startsWith("/bookings") ||
    pathname.startsWith("/roommate") ||
    pathname.startsWith("/owner") ||
    pathname.startsWith("/admin");

  if (isProtected) {
    if (!token) {
      return NextResponse.redirect(new URL(`/login?from=${encodeURIComponent(pathname)}`, req.url));
    }
    try {
      const user = await verifyToken(token);
      if (pathname.startsWith("/admin") && user.role !== "ADMIN") {
        return NextResponse.redirect(new URL("/", req.url));
      }
      if (pathname.startsWith("/owner") && user.role !== "OWNER") {
        return NextResponse.redirect(new URL("/", req.url));
      }
      const studentPaths = ["/dashboard", "/profile", "/cart", "/wishlist", "/bookings", "/roommate"];
      if (studentPaths.some((p) => pathname.startsWith(p)) && user.role !== "STUDENT") {
        return NextResponse.redirect(new URL(
          user.role === "ADMIN" ? "/admin/dashboard" : "/owner/dashboard",
          req.url
        ));
      }
      return NextResponse.next();
    } catch {
      const res = NextResponse.redirect(new URL("/login", req.url));
      res.cookies.delete("access_token");
      res.cookies.delete("refresh_token");
      return res;
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icons|manifest.json).*)"],
};
