import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") || "").trim();
  
  if (!q) {
    return NextResponse.json({ products: [] });
  }

  // Check karein ke input number hai ya text
  const qNum = parseFloat(q);
  const isNumber = !isNaN(qNum);

  const where = isNumber
    ? {
        OR: [
          { sizeThickness: { gte: qNum - 0.05, lte: qNum + 0.05 } }, // Thickness
          { gaugeNumber: qNum }, // Gauge
          { batchNo: qNum }, // Article No
        ],
      }
    : {};

  const products = await prisma.product.findMany({
    where,
    orderBy: [{ grade: "asc" }, { sizeThickness: "asc" }],
    take: 80,
  });

  return NextResponse.json({ products });
}

