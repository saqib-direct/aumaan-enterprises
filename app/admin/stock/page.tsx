import Link from "next/link";
import { prisma } from "@/lib/db";
import { remainingKg } from "@/lib/weight";

export const dynamic = "force-dynamic";

export default async function StockPage() {
  const products = await prisma.product.findMany({ orderBy: { createdAt: "desc" }, take: 300 });
  return (
    <div>
      <div className="mb-6 flex items-end justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-brand-950">Stock</h1>
          <p className="text-sm text-slate-600">{products.length} products in inventory</p>
        </div>
        <Link href="/admin/stock/new" className="btn-primary text-sm">
          <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" strokeWidth="2.5" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
          Add Product
        </Link>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
                <th className="px-4 py-3">Grade</th>
                <th className="px-4 py-3">Size</th>
                <th className="px-4 py-3">Colour</th>
                <th className="px-4 py-3 text-right">Total</th>
                <th className="px-4 py-3 text-right">Sold</th>
                <th className="px-4 py-3 text-right">Remaining</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id} className="border-b border-slate-100 transition hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="font-semibold text-brand-950">{p.grade}</div>
                    {p.isSample && <span className="text-[10px] font-medium text-amber-600">SAMPLE</span>}
                  </td>
                  <td className="px-4 py-3 text-slate-700">{p.sizeThickness} × {p.sizeWidth}</td>
                  <td className="px-4 py-3"><span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium">{p.color}</span></td>
                  <td className="px-4 py-3 text-right text-slate-700">{p.totalKg.toLocaleString()}</td>
                  <td className="px-4 py-3 text-right text-slate-700">{p.soldKg.toLocaleString()}</td>
                  <td className="px-4 py-3 text-right font-bold text-brand-900">{remainingKg(p.totalKg, p.soldKg).toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                      p.status === "available" ? "bg-emerald-100 text-emerald-700" :
                      p.status === "on_the_way" ? "bg-amber-100 text-amber-700" :
                      "bg-rose-100 text-rose-700"
                    }`}>{p.status.replace(/_/g, " ")}</span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link href={`/admin/stock/${p.id}`} className="text-sm font-medium text-brand-700 hover:underline">Edit</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
