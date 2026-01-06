// middleware.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // List route yang tidak perlu middleware
  const excludePaths = [
    "/login",
    "/api/login",
    "/api/me",
    "/_next/static",
    "/_next/image",
    "/favicon.ico",
  ];

  // Skip middleware untuk excluded paths
  if (excludePaths.some((path) => pathname.startsWith(path))) {
    return NextResponse.next();
  }

  // Cek session cookie
  const sessionCookie = request.cookies.get("session");

  // Jika tidak ada session cookie, redirect ke login
  if (!sessionCookie) {
    const loginUrl = new URL("/login", request.url);
    // Tambahkan redirect URL asal
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

// Hanya terapkan ke route tertentu saja
export const config = {
  matcher: ["/", "/dashboard/:path*", "/files/:path*", "/profile/:path*"],
};
