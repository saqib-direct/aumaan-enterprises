import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function POST(req: Request) {
  const body = await req.json();
  const { customerName, phone, email, city, address, note, weightKg, lengthFeet, items } = body;

  if (!customerName || !phone) return NextResponse.json({ error: "Name & phone required" }, { status: 400 });
  if (!items?.length) return NextResponse.json({ error: "No items" }, { status: 400 });

  const minOrder = parseFloat((await prisma.setting.findUnique({ where: { key: "min_order_kg" } }))?.value || "100");
  if (weightKg < minOrder) return NextResponse.json({ error: `Minimum order is ${minOrder} kg` }, { status: 400 });

  for (const it of items) {
    const p = await prisma.product.findUnique({ where: { id: it.productId } });
    if (!p) return NextResponse.json({ error: "Product not found" }, { status: 404 });
    const remaining = p.totalKg - p.soldKg;
    if (p.status === "out_of_stock") return NextResponse.json({ error: `${p.grade} out of stock` }, { status: 400 });
    if (it.weightKg > remaining) return NextResponse.json({ error: `Only ${remaining} kg available for ${p.grade}` }, { status: 400 });
  }

  const orderNo = "ORD-" + Date.now().toString().slice(-8);

  const order = await prisma.$transaction(async (tx) => {
    const o = await tx.order.create({
      data: {
        orderNo, customerName, phone, email, city, address, note,
        weightKg, lengthFeet,
        items: { create: items.map((it: any) => ({ productId: it.productId, weightKg: it.weightKg })) },
      },
    });
    for (const it of items) {
      await tx.product.update({
        where: { id: it.productId },
        data: { soldKg: { increment: it.weightKg } },
      });
    }
    return o;
  });

  return NextResponse.json({ ok: true, orderNo: order.orderNo });
}
