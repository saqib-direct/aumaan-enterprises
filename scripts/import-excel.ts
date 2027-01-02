import * as XLSX from "xlsx";
import { PrismaClient, Product } from "@prisma/client";
import path from "path";
import fs from "fs";
import { mmToSwgGauge } from "../lib/swg";
import { kgToFeet, mmToInch } from "../lib/weight";

const prisma = new PrismaClient();
type Row = Record<string, any>;

function getVal(row: Row, keys: string[]): any {
  const rowKeys = Object.keys(row);
  for (const k of keys) {
    const found = rowKeys.find((rk) => rk.trim().toLowerCase() === k.toLowerCase());
    if (found && row[found] !== undefined && row[found] !== null && String(row[found]).trim() !== "") {
      return row[found];
    }
  }
  return null;
}

function parseNum(val: any): number {
  if (val === null || val === undefined || val === "") return 0;
  if (typeof val === "number") return isNaN(val) ? 0 : val;
  let s = String(val).trim();
  if (s.startsWith("=")) return 0;
  if (/^\d+,\d{1,2}$/.test(s)) {
    s = s.replace(",", ".");
  } else {
    s = s.replace(/,/g, "");
  }
  s = s.replace(/[^\d.-]/g, "");
  const n = parseFloat(s);
  return isNaN(n) ? 0 : n;
}

function parseSize(s: string): { t: number; w: number } {
  const m = String(s || "").match(/([\d.]+)\s*[*xX×]\s*([\d.]+)/);
  if (!m) return { t: 0, w: 0 };
  return { t: parseFloat(m[1]), w: parseFloat(m[2]) };
}

function normStatus(s: any): string {
  const v = String(s || "").toLowerCase().trim();
  if (v.includes("out")) return "out_of_stock";
  if (v.includes("way") || v.includes("transit")) return "on_the_way";
  if (v.includes("making")) return "making";
  return "available";
}

function toDate(v: any): Date | null {
  if (!v) return null;
  if (v instanceof Date) return isNaN(v.getTime()) ? null : v;
  if (typeof v === "number") {
    const d = new Date(Math.round((v - 25569) * 86400 * 1000));
    return isNaN(d.getTime()) ? null : d;
  }
  const d = new Date(String(v));
  return isNaN(d.getTime()) ? null : d;
}

function makeKey(batchNo: number | null, grade: string, thickness: number, width: number, color: string) {
  return [
    batchNo ?? "NULL",
    grade.trim().toLowerCase(),
    thickness,
    width,
    color.toUpperCase(),
  ].join("|");
}

async function main() {
  const candidates = [
    "container SS 02 anas.xlsx",
    "AMAN_STEEL_Stock_From_Image.xlsx",
    "hrc number list.xlsx",
  ];
  const filePath =
    candidates
      .map((name) => path.join(process.cwd(), name))
      .find((full) => fs.existsSync(full)) || path.join(process.cwd(), candidates[0]);

  console.log(`📂 Reading Excel: ${path.basename(filePath)}`);
  const wb = XLSX.readFile(filePath);

  const preferred = ["china buying", "warehouse", "Sheet2"];
  const sheetName =
    preferred.find((name) => wb.SheetNames.some((s) => s.trim().toLowerCase() === name.toLowerCase())) ||
    wb.SheetNames.find((n) => n.trim().toLowerCase() !== "sheet1") ||
    wb.SheetNames[0];

  const ws = wb.Sheets[sheetName];
  if (!ws) {
    console.error("❌ No data sheet found in Excel!");
    process.exit(1);
  }

  const rows: Row[] = XLSX.utils.sheet_to_json(ws, { defval: null });
  console.log(`📦 Sheet "${sheetName}" — ${rows.length} raw rows found`);

  // Existing products ko load karein (unreferenced delete ke liye)
  const existingProducts = await prisma.product.findMany({ where: { isSample: false } });
  const existingByKey = new Map<string, Product[]>();

  for (const p of existingProducts) {
    const k = makeKey(p.batchNo, p.grade, p.sizeThickness, p.sizeWidth, p.color);
    if (!existingByKey.has(k)) existingByKey.set(k, []);
    existingByKey.get(k)!.push(p);
  }

  const usedIds = new Set<string>();
  let created = 0;
  let updated = 0;
  let skipped = 0;

  for (const r of rows) {
    const grade = String(getVal(r, ["name", "grade"]) || "").trim();
    const sizeRaw = String(getVal(r, ["size"]) || "").trim();
    if (!grade || !sizeRaw) { skipped++; continue; }

    const { t, w } = parseSize(sizeRaw);
    if (t <= 0 || w <= 0) { skipped++; continue; }

    const totalKg = parseNum(getVal(r, ["t kgs", "total kg", "tkgs"]));
    if (totalKg <= 0) { skipped++; continue; }

    const kgPerUnit = parseNum(getVal(r, ["kg"])) || totalKg;
    const priceRmb = parseNum(getVal(r, ["price per kg"]));
    const ratePkr = parseNum(getVal(r, ["rate in pkr"]));
    const expense = parseNum(getVal(r, ["expense"]));

    const tRmb = +(totalKg * priceRmb).toFixed(2);
    const tPkr = +(tRmb * ratePkr).toFixed(2);
    const totalCost = +((expense * totalKg) + tPkr).toFixed(2);

    const excelGauge = parseNum(getVal(r, ["gauge"]));
    const { gauge: autoGauge } = mmToSwgGauge(t);
    const gaugeNumber = excelGauge > 0 ? Math.round(excelGauge) : autoGauge;

    const excelWidthInch = parseNum(getVal(r, ["width in inch"]));
    const widthInch = excelWidthInch > 0 ? excelWidthInch : mmToInch(w);

    const excelFoot = parseNum(getVal(r, ["foot"]));
    const footPerUnit = excelFoot > 0 ? excelFoot : kgToFeet(kgPerUnit, w, t);
    const totalFoot = kgToFeet(totalKg, w, t);

    const batchNoRaw = getVal(r, ["no", "sr no", "batch no"]);
    const batchNoNum = batchNoRaw ? Number(batchNoRaw) : null;
    const batchNo = batchNoNum !== null && !isNaN(batchNoNum) ? batchNoNum : null;

    const containerRaw = getVal(r, ["conater", "container"]);
    const color = String(getVal(r, ["colour", "color"]) || "").toUpperCase() === "WHITE" ? "WHITE" : "BLUE";

    const data = {
      batchNo,
      date: toDate(getVal(r, ["date"])),
      container: containerRaw ? String(containerRaw).trim() : null,
      grade,
      description: getVal(r, ["article / description", "description"])
        ? String(getVal(r, ["article / description", "description"])).trim()
        : null,
      hardness: getVal(r, ["hardness"]) ? String(getVal(r, ["hardness"])).trim() : null,
      edge: getVal(r, ["edge"]) ? String(getVal(r, ["edge"])).trim() : null,
      sizeThickness: t,
      sizeWidth: w,
      gaugeNumber,
      widthInch,
      color,
      kgPerUnit,
      totalKg,
      status: normStatus(getVal(r, ["status"])),
      pricePerKgRmb: priceRmb,
      rateInPkr: ratePkr,
      expense,
      totalCost,
      footPerUnit: footPerUnit || null,
      totalFoot: totalFoot || null,
      isSample: false,
    };

    const key = makeKey(batchNo, grade, t, w, color);
    const queue = existingByKey.get(key) || [];
    const match = queue.find((p) => !usedIds.has(p.id));

    if (match) {
      // Existing product update karein (soldKg preserve rahega, OrderItem reference safe)
      await prisma.product.update({
        where: { id: match.id },
        data,
      });
      usedIds.add(match.id);
      updated++;
    } else {
      const createdProd = await prisma.product.create({ data });
      usedIds.add(createdProd.id);
      created++;
    }
  }

  console.log(`✅ ${created} new products created, ${updated} existing updated (${skipped} empty rows skipped)`);

  // Jo purane products Excel mein nahi mile unhein delete karein — sirf agar kisi OrderItem mein reference na ho
  let deleted = 0;
  let keptReferenced = 0;

  for (const p of existingProducts) {
    if (usedIds.has(p.id)) continue;

    const orderRefCount = await prisma.orderItem.count({ where: { productId: p.id } });
    if (orderRefCount > 0) {
      keptReferenced++;
      continue; // order history safe rakhein
    }

    try {
      await prisma.product.delete({ where: { id: p.id } });
      deleted++;
    } catch {
      keptReferenced++; // agar koi aur FK (jaise BiltyItem) reference ho to chhor dein
    }
  }

  console.log(`🧹 Removed ${deleted} old unreferenced products; kept ${keptReferenced} referenced products`);

  // Samples
  const samples = [
    { grade: "SK5", color: "BLUE", t: 0.8, w: 100, kg: 500, price: 600, rate: 44, expense: 165 },
    { grade: "SK5", color: "WHITE", t: 0.8, w: 100, kg: 500, price: 600, rate: 44, expense: 165 },
    { grade: "SK85", color: "BLUE", t: 1.0, w: 100, kg: 400, price: 550, rate: 44, expense: 165 },
  ];

  await prisma.product.deleteMany({ where: { isSample: true } });
  for (const s of samples) {
    const tRmb = +(s.kg * s.price).toFixed(2);
    const tPkr = +(tRmb * s.rate).toFixed(2);
    const totalCost = +((s.expense * s.kg) + tPkr).toFixed(2);
    const { gauge } = mmToSwgGauge(s.t);

    await prisma.product.create({
      data: {
        grade: s.grade,
        description: "Sample Stock (Admin update karein)",
        sizeThickness: s.t,
        sizeWidth: s.w,
        gaugeNumber: gauge,
        widthInch: mmToInch(s.w),
        color: s.color,
        kgPerUnit: s.kg,
        totalKg: s.kg,
        soldKg: 0,
        status: "available",
        pricePerKgRmb: s.price,
        rateInPkr: s.rate,
        expense: s.expense,
        totalCost,
        footPerUnit: kgToFeet(s.kg, s.w, s.t),
        totalFoot: kgToFeet(s.kg, s.w, s.t),
        isSample: true,
      },
    });
  }
  console.log("✅ SK5 / SK85 samples refreshed");

  await prisma.setting.upsert({
    where: { key: "min_order_kg" },
    update: {},
    create: { key: "min_order_kg", value: "100" },
  });
  console.log("✅ Setting min_order_kg = 100");
}

main()
  .then(() => console.log("\n🎉 ALL DONE"))
  .catch((e) => {
    console.error("❌ Import failed:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());