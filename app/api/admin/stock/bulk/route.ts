import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const products = body.products;

    if (!products || products.length === 0) {
      return NextResponse.json({ error: "No products provided" }, { status: 400 });
    }

    await prisma.$transaction(async (tx) => {
      for (const item of products) {
        const existing = await tx.product.findFirst({
          where: {
            batchNo: item.batchNo ?? null,
            grade: { equals: item.grade, mode: "insensitive" },
            sizeThickness: item.sizeThickness,
            sizeWidth: item.sizeWidth,
            color: { equals: item.color, mode: "insensitive" },
            isSample: false,
          },
        });

        if (existing) {
          const newTotalKg = +(existing.totalKg + (item.totalKg || 0)).toFixed(2);
          const price = item.pricePerKgRmb > 0 ? item.pricePerKgRmb : existing.pricePerKgRmb;
          const rate = item.rateInPkr > 0 ? item.rateInPkr : existing.rateInPkr;
          const expense = item.expense > 0 ? item.expense : existing.expense;

          const tRmb = +(newTotalKg * price).toFixed(2);
          const tPkr = +(tRmb * rate).toFixed(2);
          const totalCost = +((expense * newTotalKg) + tPkr).toFixed(2);

          await tx.product.update({
            where: { id: existing.id },
            data: {
              totalKg: newTotalKg,
              totalFoot: item.totalFoot ? (existing.totalFoot || 0) + item.totalFoot : existing.totalFoot,
              pricePerKgRmb: price,
              rateInPkr: rate,
              expense,
              totalCost,
              container: item.container || existing.container,
              hardness: item.hardness || existing.hardness,
              edge: item.edge || existing.edge,
              description: item.description || existing.description,
              status: item.status === "available" ? "available" : existing.status,
            },
          });
        } else {
          await tx.product.create({ data: item });
        }
      }
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}