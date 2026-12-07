import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const [products, orders, agg] = await Promise.all([
    prisma.product.count(),
    prisma.order.count(),
    prisma.product.aggregate({ _sum: { soldKg: true, totalKg: true } }),
  ]);
  const totalKg = agg._sum.totalKg || 0;
  const soldKg = agg._sum.soldKg || 0;
  const remaining = totalKg - soldKg;

  const stats = [
    { label: "Total Products", value: products, color: "from-blue-500 to-brand-700", icon: "M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" },
    { label: "Total Orders", value: orders, color: "from-amber-400 to-gold-600", icon: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" },
    { label: "Stock Remaining", value: `${remaining.toFixed(0)} kg`, color: "from-emerald-500 to-emerald-700", icon: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" },
  ];

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold text-brand-950">Dashboard</h1>
        <p className="text-sm text-slate-600">Overview of your stock and orders</p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className="card p-6">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-sm font-medium text-slate-500">{s.label}</div>
                <div className="mt-2 font-display text-3xl font-bold text-brand-950">{s.value}</div>
              </div>
              <div className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${s.color} shadow-md`}>
                <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6 text-white" strokeWidth="2" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d={s.icon} />
                </svg>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 card p-6">
        <div className="flex items-baseline justify-between">
          <div>
            <div className="text-sm font-medium text-slate-500">Stock Utilization</div>
            <div className="mt-1 font-display text-2xl font-bold text-brand-950">{totalKg > 0 ? ((soldKg / totalKg) * 100).toFixed(1) : 0}%</div>
          </div>
          <div className="text-right text-xs text-slate-500">
            <div>Sold: {soldKg.toLocaleString()} kg</div>
            <div>Total: {totalKg.toLocaleString()} kg</div>
          </div>
        </div>
        <div className="mt-3 h-3 overflow-hidden rounded-full bg-slate-100">
          <div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-brand-700" style={{ width: `${totalKg > 0 ? (soldKg / totalKg) * 100 : 0}%` }} />
        </div>
      </div>
    </div>
  );
}
