import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const bilties = await prisma.bilty.findMany({
      orderBy: { createdAt: "desc" },
      include: { items: true, party: true },
    });
    return NextResponse.json({ bilties });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const bilty = await prisma.$transaction(async (tx) => {
      // 1. Party find or create by name/mobile
      const cleanName = String(body.partyName || "").trim();
      if (!cleanName) throw new Error("Party name is required");

      let party = await tx.party.findFirst({
        where: { name: { equals: cleanName, mode: "insensitive" } },
      });

      if (!party) {
        party = await tx.party.create({
          data: {
            name: cleanName,
            mobile: body.mobile || null,
            city: body.city || null,
            address: body.address || null,
          },
        });
      } else {
        // Update contact if provided
        party = await tx.party.update({
          where: { id: party.id },
          data: {
            mobile: body.mobile || party.mobile,
            city: body.city || party.city,
            address: body.address || party.address,
          },
        });
      }

      // 2. Calculate totals from items
      const itemsData = (body.items || []).map((it: any) => {
        const weightKg = Number(it.weightKg) || 0;
        const ratePerTon = Number(it.ratePerTon) || 0;
        const amount = +((weightKg / 1000) * ratePerTon).toFixed(2);
        return {
          productId: it.productId || null,
          article: it.article,
          material: it.material,
          sizeDesc: it.sizeDesc,
          weightKg,
          ratePerTon,
          amount,
        };
      });

      const itemsTotalWeight = itemsData.reduce((s: number, i: any) => s + i.weightKg, 0);
      const totalAmount = +itemsData.reduce((s: number, i: any) => s + i.amount, 0).toFixed(2);

      const grossWeight = body.grossWeight ? Number(body.grossWeight) : itemsTotalWeight;
      const palletWeight = Number(body.palletWeight) || 0;
      const netWeight = +(grossWeight - palletWeight).toFixed(2);
      const discount = Number(body.discount) || 0;
      const palletDiscount = Number(body.palletDiscount) || 0;
      const finalAmount = +(totalAmount - discount - palletDiscount).toFixed(2);

      // 3. Bilty number auto if not provided
      let biltyNo = String(body.biltyNo || "").trim();
      if (!biltyNo) {
        const count = await tx.bilty.count();
        const d = new Date();
        const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
        biltyNo = `AS-${ymd}-${String(count + 1).padStart(4, "0")}`;
      }

      // 4. Create Bilty with items
      const created = await tx.bilty.create({
        data: {
          biltyNo,
          date: body.date ? new Date(body.date) : new Date(),
          partyId: party.id,
          partyName: cleanName,
          mobile: body.mobile || null,
          address: body.address || null,
          city: body.city || null,
          grossWeight,
          palletWeight,
          netWeight,
          totalAmount,
          discount,
          palletDiscount,
          finalAmount,
          remarks: body.remarks || null,
          items: { create: itemsData },
        },
        include: { items: true, party: true },
      });

      // 5. Deduct Sold Stock from Products
      for (const it of itemsData) {
        if (it.productId && it.weightKg > 0) {
          await tx.product.update({
            where: { id: it.productId },
            data: { soldKg: { increment: it.weightKg } },
          });
        }
      }

      return created;
    });

    return NextResponse.json({ ok: true, bilty });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Failed to create bilty" }, { status: 400 });
  }
}