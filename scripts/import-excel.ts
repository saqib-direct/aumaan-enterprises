import * as XLSX from "xlsx";
import { PrismaClient } from "@prisma/client";
import path from "path";

const prisma = new PrismaClient();
type Row = Record<string, any>;

function parseNum(val: any): number {
  if (val === null || val === undefined || val === "") return 0;
  const s = String(val).replace(/,/g, ".").replace(/[^\d.-]/g, "");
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
  if (typeof v === "number") {
    // Excel serial date
    const d = new Date(Math.round((v - 25569) * 86400 * 1000));
    return isNaN(d.getTime()) ? null : d;
  }
  const d = new Date(v);
  return isNaN(d.getTime()) ? null : d;
}

async function main() {
  const file = path.join(process.cwd(), "container SS 02 anas.xlsx");
  const wb = XLSX.readFile(file);

  // Priority: china buying -> warehouse -> Sheet2 -> first sheet
  const preferred = ["china buying", "warehouse", "Sheet2"];
  const sheetName =
    preferred.find((name) => wb.SheetNames.includes(name)) ||
    wb.SheetNames.find((n) => n !== "Sheet1") ||
    wb.SheetNames[0];

  const ws = wb.Sheets[sheetName];
  if (!ws) {
    console.error("Sheet not found!");
    process.exit(1);
  }

  const rows: Row[] = XLSX.utils.sheet_to_json(ws, { defval: null });
  console.log(`📦 Reading "${sheetName}" — ${rows.length} raw rows`);

  // Purana non-sample data clear karein
  await prisma.product.deleteMany({ where: { isSample: false } });

  let imported = 0;
  for (const r of rows) {
    // Grade column can be "name" (or "GRADE")
    const grade = String(r["name"] || r["GRADE"] || "").trim();
    const sizeRaw = String(r["SIZE"] || "").trim();
    if (!grade || !sizeRaw) continue; // Khali/formula rows skip

    const { t, w } = parseSize(sizeRaw);
    if (t === 0 || w === 0) continue;

    const totalKg = parseNum(r["T KGS"]);
    if (totalKg <= 0) continue; // Sirf formulas wali khali rows skip

    const kgPerUnit = parseNum(r["KG"]);
    const foot = parseNum(r["foot"]);
    const totalFoot = foot > 0 ? foot : null; // CTN hata diya, direct foot
    const priceRmb = parseNum(r["price per kg"]);
    const ratePkr = parseNum(r["rate in pkr"]);
    const expense = parseNum(r["expense"]);

    // Excel Formulas:
    // t.rmb = T KGS * price per kg
    // t.pkr = t.rmb * rate in pkr
    // T.cost = (expense * T KGS) + t.pkr
    const tRmb = +(totalKg * priceRmb).toFixed(2);
    const tPkr = +(tRmb * ratePkr).toFixed(2);
    const totalCost = +((expense * totalKg) + tPkr).toFixed(2);

    await prisma.product.create({
      data: {
        batchNo: r["NO"] || r["Sr No"] ? Number(r["NO"] || r["Sr No"]) : null,
        date: toDate(r["DATE"]),
        container: r["conater"] || r["container"] ? String(r["conater"] || r["container"]).trim() : null,
        grade,
        description: r["ARTICLE / DESCRIPTION"] ? String(r["ARTICLE / DESCRIPTION"]).trim() : null,
        hardness: r["HARDNESS"] ? String(r["HARDNESS"]).trim() : null,
        edge: r["Edge"] || r["edge"] ? String(r["Edge"] || r["edge"]).trim() : null,
        sizeThickness: t,
        sizeWidth: w,
        gaugeNumber: r["GAUGE"] ? Number(r["GAUGE"]) : null,
        widthInch: r["WIDTH IN INCH"] ? parseNum(r["WIDTH IN INCH"]) : null,
        color: String(r["COLOUR"] || "").toUpperCase() === "WHITE" ? "WHITE" : "BLUE",
        kgPerUnit,
        totalKg,
        soldKg: 0,
        status: normStatus(r["STATUS"]),
        pricePerKgRmb: priceRmb,
        rateInPkr: ratePkr,
        expense,
        totalCost,
        footPerUnit: foot || null,
        totalFoot,
        isSample: false,
      },
    });
    imported++;
  }

  console.log(`✅ ${imported} products imported with Expense & Cost formulas`);

  // Default setting
  await prisma.setting.upsert({
    where: { key: "min_order_kg" },
    update: {},
    create: { key: "min_order_kg", value: "100" },
  });
}

main()
  .then(() => console.log("\n🎉 ALL DONE"))
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());