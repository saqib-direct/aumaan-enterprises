import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const bilty = await prisma.bilty.findUnique({
    where: { id },
    include: { items: true, party: true },
  });
  if (!bilty) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(bilty);
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await prisma.$transaction(async (tx) => {
      const bilty = await tx.bilty.findUnique({ where: { id }, include: { items: true } });
      if (!bilty) throw new Error("Bilty not found");

      // Restore stock soldKg
      for (const it of bilty.items) {
        if (it.productId && it.weightKg > 0) {
          await tx.product.update({
            where: { id: it.productId },
            data: { soldKg: { decrement: it.weightKg } },
          });
        }
      }
      await tx.bilty.delete({ where: { id } });
    });
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}