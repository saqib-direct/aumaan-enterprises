import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { remainingKg } from "@/lib/weight";
import CoilImage from "@/components/CoilImage";
import OrderForm from "@/components/OrderForm";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const p = await prisma.product.findUnique({ where: { id } });
  if (!p) notFound();

  const minOrderSetting = await prisma.setting.findUnique({ where: { key: "min_order_kg" } });
  const minOrder = parseFloat(minOrderSetting?.value || "100");
  const rem = remainingKg(p.totalKg, p.soldKg);
  const soldPct = p.totalKg > 0 ? Math.min(100, (p.soldKg / p.totalKg) * 100) : 0;

  return (
    <main className="animate-fade-in mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <nav className="mb-6 flex items-center gap-2 text-sm text-slate-500">
        <Link href="/" className="hover:text-brand-700">Home</Link>
        <span>/</span>
        <span className="font-medium text-slate-700">{p.grade}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-2">
        <div className="animate-slide-up rounded-2xl bg-gradient-to-br from-slate-100 via-white to-slate-100 p-8 shadow-card">
          <div className="aspect-[4/3]"><CoilImage color={p.color} /></div>
          <div className="mt-4 flex justify-center gap-2">
            <span className="rounded-full bg-brand-100 px-3 py-1 text-xs font-semibold text-brand-800">{p.grade}</span>
            <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold text-slate-700">{p.color}</span>
            <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold text-slate-700">{p.status.replace(/_/g, " ")}</span>
          </div>
        </div>

        <div className="animate-slide-up">
          <h1 className="font-display text-4xl font-bold text-brand-950">{p.grade}</h1>
          <p className="mt-2 text-slate-600">{p.description || "Premium carbon steel strip"}</p>

          <div className="mt-6 grid grid-cols-2 gap-3">
            {[
              ["Thickness", `${p.sizeThickness} mm`],
              ["Width", `${p.sizeWidth} mm`],
              ["Gauge", p.gaugeNumber ?? "—"],
              ["Colour", p.color],
              ["Width (inch)", p.widthInch ?? "—"],
              ["Hardness", p.hardness || "Standard"],
              ["Article No", p.batchNo ?? "—"],
              ["Price / KG", p.pricePerKgRmb ? `¥${p.pricePerKgRmb}` : "On request"],
            ].map(([label, value]) => (
              <div key={String(label)} className="rounded-xl border border-slate-200 bg-white p-3">
                <div className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</div>
                <div className="mt-1 font-display font-semibold text-slate-900">{value}</div>
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-slate-500">Remaining Stock</span>
              <span className="font-display text-3xl font-bold text-emerald-600">
                {rem.toLocaleString()} <span className="text-lg text-slate-400">kg</span>
              </span>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
              <div className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-emerald-600" style={{ width: `${100 - soldPct}%` }} />
            </div>
            <div className="mt-2 flex justify-between text-xs text-slate-500">
              <span>Sold: {p.soldKg.toLocaleString()} kg</span>
              <span>Total: {p.totalKg.toLocaleString()} kg</span>
            </div>
          </div>

          <OrderForm
            productId={p.id}
            widthMm={p.sizeWidth}
            thicknessMm={p.sizeThickness}
            remainingKg={rem}
            minOrderKg={minOrder}
            status={p.status}
          />
        </div>
      </div>
    </main>
  );
}