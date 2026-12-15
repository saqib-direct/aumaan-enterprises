import { NextResponse, type NextRequest } from "next/server";

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isProtected = pathname.startsWith("/admin") && pathname !== "/admin/login";
  if (!isProtected) return NextResponse.next();

  const c = req.cookies.get("admin_auth");
  if (!c || c.value !== "AumaanAdminAuthenticatedSession") {
    const url = req.nextUrl.clone();
    url.pathname = "/admin/login";
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};