// proxy.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const excludePaths = [
    "/login",
    "/api/login",
    "/api/me",
    "/_next/static",
    "/_next/image",
    "/favicon.ico",
  ];

  if (excludePaths.some((path) => pathname.startsWith(path))) {
    return NextResponse.next();
  }

  const sessionCookie = request.cookies.get("session");
  if (!sessionCookie) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

// The matcher config is unchanged
export const config = {
  matcher: ["/", "/dashboard/:path*", "/files/:path*", "/profile/:path*"],
};
