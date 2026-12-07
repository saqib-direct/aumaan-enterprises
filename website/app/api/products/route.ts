import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") || "").trim();
  const qNum = parseFloat(q);
  const where = !isNaN(qNum)
    ? { sizeThickness: { gte: qNum - 0.05, lte: qNum + 0.05 } }
    : {};

  const products = await prisma.product.findMany({
    where,
    orderBy: [{ grade: "asc" }, { sizeThickness: "asc" }],
    take: 80,
  });

  return NextResponse.json({ products });
}
