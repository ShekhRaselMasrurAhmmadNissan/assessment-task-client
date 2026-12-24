import { NextResponse, type NextRequest } from "next/server";

// Route protection (Next 16 proxy convention, formerly middleware.ts):
// without the mirror cookie, private pages bounce to
// /signin?redirect=<intended page>. This is only a UX guard — real
// security is the JWT verified by the backend on every private API.
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const token = req.cookies.get("auth_token")?.value;
  const isPrivate = pathname.startsWith("/dashboard") || pathname.startsWith("/checkout");
  if (isPrivate && !token) {
    const url = req.nextUrl.clone();
    url.pathname = "/signin";
    url.searchParams.set("redirect", `${pathname}${req.nextUrl.search}`);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/checkout/:path*"],
};
