import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const b = await req.json();

    // Date ko ISO format mein badalne ka logic
    if (b.date) {
      b.date = new Date(b.date).toISOString();
    } else {
      b.date = null;
    }

    const p = await prisma.product.create({ data: b });
    return NextResponse.json(p);
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}