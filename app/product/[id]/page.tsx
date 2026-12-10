import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { remainingKg } from "@/lib/weight";
import OrderForm from "@/components/OrderForm";

export const dynamic = "force-dynamic";

export default async function ProductPage({ params }: { params: { id: string } }) {
  const p = await prisma.product.findUnique({ where: { id: params.id } });
  if (!p) notFound();
  const minOrder = parseFloat((await prisma.setting.findUnique({ where: { key: "min_order_kg" } }))?.value || "100");
  const rem = remainingKg(p.totalKg, p.soldKg);
  const soldPct = p.totalKg > 0 ? Math.min(100, (p.soldKg / p.totalKg) * 100) : 0;

  return (
    <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="mb-8 flex items-center gap-2 text-sm font-medium text-slate-500">
        <Link href="/" className="hover:text-brand-700">Home</Link>
        <span>/</span>
        <span className="text-slate-900">{p.grade}</span>
      </div>

      <div className="grid gap-12 lg:grid-cols-2">
        {/* Left: Image */}
        <div className="flex flex-col gap-4">
          <div className={`relative aspect-square w-full overflow-hidden rounded-3xl bg-slate-100 ${p.color === 'BLUE' ? 'bg-blue-950' : 'bg-slate-200'}`}>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="h-64 w-64 rounded-full border-[32px] border-white/20"></div>
            </div>
            <div className="absolute top-6 right-6 rounded-full bg-white/20 px-4 py-2 backdrop-blur-md">
              <span className="font-bold text-white">{p.color}</span>
            </div>
          </div>
        </div>

        {/* Right: Details */}
        <div className="flex flex-col">
          <div className="mb-6">
            <p className="text-sm font-bold uppercase tracking-widest text-brand-600">Article: {p.batchNo || 'N/A'}</p>
            <h1 className="mt-2 font-display text-4xl font-bold text-slate-900 sm:text-5xl">{p.grade}</h1>
            <p className="mt-4 text-lg text-slate-600">{p.description || "Premium carbon steel strip"}</p>
          </div>

          <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl bg-slate-50 p-4 border border-slate-100">
              <p className="text-sm font-medium text-slate-500">Thickness</p>
              <p className="mt-1 font-display text-xl font-bold text-slate-900">{p.sizeThickness} mm</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4 border border-slate-100">
              <p className="text-sm font-medium text-slate-500">Width</p>
              <p className="mt-1 font-display text-xl font-bold text-slate-900">{p.sizeWidth} mm</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4 border border-slate-100">
              <p className="text-sm font-medium text-slate-500">Gauge</p>
              <p className="mt-1 font-display text-xl font-bold text-slate-900">{p.gaugeNumber || 'N/A'}</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4 border border-slate-100">
              <p className="text-sm font-medium text-slate-500">Price / KG</p>
              <p className="mt-1 font-display text-xl font-bold text-brand-700">¥{p.pricePerKgRmb}</p>
            </div>
          </div>

          {/* Stock Status */}
          <div className="mb-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">Remaining Stock</p>
                <p className="mt-1 font-display text-4xl font-bold text-emerald-600">{rem.toLocaleString()} <span className="text-xl text-slate-400">kg</span></p>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium text-slate-500">Sold</p>
                <p className="mt-1 font-display text-2xl font-bold text-rose-600">{p.soldKg.toLocaleString()} kg</p>
              </div>
            </div>
            <div className="mt-6 h-3 overflow-hidden rounded-full bg-slate-100">
              <div className="h-full rounded-full bg-emerald-500" style={{ width: `${100 - soldPct}%` }} />
            </div>
          </div>

          <OrderForm productId={p.id} widthMm={p.sizeWidth} thicknessMm={p.sizeThickness} remainingKg={rem} minOrderKg={minOrder} status={p.status} />
        </div>
      </div>
    </main>
  );
}