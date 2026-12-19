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
        // Check if same article + grade + size + colour already exists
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
          // Merge quantities into existing record
          await tx.product.update({
            where: { id: existing.id },
            data: {
              ctn: existing.ctn + (item.ctn || 0),
              totalKg: +(existing.totalKg + (item.totalKg || 0)).toFixed(2),
              totalFoot: item.totalFoot ? (existing.totalFoot || 0) + item.totalFoot : existing.totalFoot,
              // Update pricing if newly provided
              pricePerKgRmb: item.pricePerKgRmb > 0 ? item.pricePerKgRmb : existing.pricePerKgRmb,
              rateInPkr: item.rateInPkr > 0 ? item.rateInPkr : existing.rateInPkr,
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