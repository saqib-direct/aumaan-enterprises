import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const party = await prisma.party.findUnique({
    where: { id },
    include: {
      bilties: { orderBy: { createdAt: "desc" } },
      payments: { orderBy: { date: "desc" } },
    },
  });
  if (!party) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ party, bilties: party.bilties, payments: party.payments });
}