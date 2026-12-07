import * as XLSX from "xlsx";
import { PrismaClient } from "@prisma/client";
import path from "path";

const prisma = new PrismaClient();

type Row = Record<string, any>;

function parseSize(s: string): { t: number; w: number } {
  const m = String(s || "").match(/([\d.]+)\s*[*xX]\s*([\d.]+)/);
  if (!m) return { t: 0, w: 0 };
  return { t: parseFloat(m[1]), w: parseFloat(m[2]) };
}

function normStatus(s: any): string {
  const v = String(s || "").toLowerCase().trim();
  if (v === "out of stock") return "out_of_stock";
  if (v === "on the way") return "on_the_way";
  return "available";
}

function toDate(v: any): Date | null {
  if (!v) return null;
  const d = new Date(v);
  return isNaN(d.getTime()) ? null : d;
}

async function main() {
  // File ka naam bilkul waisa hi rakhein
  const file = path.join(process.cwd(), "AMAN_STEEL_Stock_From_Image.xlsx");
  const wb = XLSX.readFile(file);
  
  // Kisi bhi sheet ka naam dhoondein (Sheet1, Sheet2, ya kuch aur)
  const sheetName = wb.SheetNames.find(name => name === "Sheet2") || wb.SheetNames[0];
  const ws = wb.Sheets[sheetName];
  
  if (!ws) { 
    console.error("Koi bhi sheet nahi mili Excel mein."); 
    process.exit(1); 
  }
  
  console.log(`📦 Reading data from sheet: "${sheetName}"`);
  
  // Data read karein (Header row 1 hai)
  const rows: Row[] = XLSX.utils.sheet_to_json(ws, { defval: null });
  console.log(`📦 ${rows.length} rows found`);

  // Purana data delete (sirf non-samples)
  await prisma.product.deleteMany({ where: { isSample: false } });

  let imported = 0;
  for (const r of rows) {
    // Excel mein grade/name 'name' column mein hai
    const grade = String(r["name"] || "").trim(); 
    if (!grade) continue;

    const { t, w } = parseSize(r["SIZE"]);
    const totalKg = parseFloat(r["T KGS"]) || 0;
    const kgPerUnit = parseFloat(r["KG"]) || 0;

    // Excel formulas
    const ctn = Number(r["CTN"]) || 0;
    const foot = Number(r["foot"]) || 0;
    const totalFoot = foot * ctn; 
    
    const priceRmb = Number(r["price per kg"]) || 0;
    const ratePkr = Number(r["rate in pkr"]) || 0;

    await prisma.product.create({
      data: {
        batchNo: r["NO"] ? Number(r["NO"]) : null,
        date: toDate(r["DATE"]),
        grade,
        description: r["ARTICLE / DESCRIPTION"] || null,
        hardness: r["HARDNESS"] || null,
        sizeThickness: t,
        sizeWidth: w,
        gaugeNumber: r["GAUGE"] ? Number(r["GAUGE"]) : null,
        widthInch: r["WIDTH IN INCH"] ? parseFloat(r["WIDTH IN INCH"]) : null,
        gaugeText: r["GAUGE (TEXT)"] || null,
        color: String(r["COLOUR"] || "").toUpperCase() === "WHITE" ? "WHITE" : "BLUE",
        ctn: ctn,
        kgPerUnit: kgPerUnit,
        totalKg: totalKg,
        soldKg: 0,
        status: normStatus(r["STATUS"]),
        pricePerKgRmb: priceRmb,
        rateInPkr: ratePkr,
        footPerUnit: foot || null,
        totalFoot: totalFoot || null,
        isSample: false,
      },
    });
    imported++;
  }

  console.log(`✅ ${imported} products imported`);

  // Samples
  const samples = [
    { grade: "SK5", color: "BLUE", t: 0.8, w: 100, kg: 500, price: 600 },
    { grade: "SK85", color: "BLUE", t: 1.0, w: 100, kg: 400, price: 550 },
  ];
  await prisma.product.deleteMany({ where: { isSample: true } });
  for (const s of samples) {
    await prisma.product.create({
      data: {
        grade: s.grade,
        description: "Sample (admin update karein)",
        sizeThickness: s.t,
        sizeWidth: s.w,
        color: s.color,
        ctn: 1,
        kgPerUnit: s.kg,
        totalKg: s.kg,
        pricePerKgRmb: s.price,
        soldKg: 0,
        status: "available",
        isSample: true,
      },
    });
  }
  console.log("✅ Samples added");
}

main()
  .then(() => console.log("\n🎉 ALL DONE"))
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());