import { NextResponse } from "next/server";
import { prisma, getSetting } from "@/lib/db";

export async function GET() {
  return NextResponse.json({ min_order_kg: await getSetting("min_order_kg", "100") });
}

export async function POST(req: Request) {
  const b = await req.json();
  await prisma.setting.upsert({
    where: { key: "min_order_kg" },
    update: { value: String(b.min_order_kg) },
    create: { key: "min_order_kg", value: String(b.min_order_kg) },
  });
  return NextResponse.json({ ok: true });
}
