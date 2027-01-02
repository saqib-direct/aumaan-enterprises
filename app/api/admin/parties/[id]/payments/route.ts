import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const payment = await prisma.partyPayment.create({
      data: {
        partyId: id,
        amount: Number(body.amount) || 0,
        method: body.method || "Cash",
        note: body.note || null,
        date: body.date ? new Date(body.date) : new Date(),
      },
    });
    return NextResponse.json({ ok: true, payment });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}