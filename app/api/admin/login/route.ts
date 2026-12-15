import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const { username, password } = await req.json();

    const savedUsernameSetting = await prisma.setting.findUnique({ where: { key: "admin_username" } });
    const savedPasswordSetting = await prisma.setting.findUnique({ where: { key: "admin_password" } });

    const expectedUsername = savedUsernameSetting?.value || process.env.ADMIN_USERNAME || "admin";
    const expectedPassword = savedPasswordSetting?.value || process.env.ADMIN_PASSWORD || "change_me_123";

    const cleanUser = String(username || "").trim();
    const cleanPass = String(password || "");

    if (cleanUser !== expectedUsername || cleanPass !== expectedPassword) {
      return NextResponse.json({ error: "Invalid username or password" }, { status: 401 });
    }

    const res = NextResponse.json({ ok: true });
    res.cookies.set("admin_auth", "AumaanAdminAuthenticatedSession", {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });
    return res;
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Login failed" }, { status: 500 });
  }
}