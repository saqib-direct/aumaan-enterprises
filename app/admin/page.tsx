import Link from "next/link";
import { prisma } from "@/lib/db";
import { remainingKg } from "@/lib/weight";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  // Fetch Products & Orders in parallel
  const [products, orders, orderCount, pendingOrders] = await Promise.all([
    prisma.product.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.order.findMany({
      take: 6,
      orderBy: { createdAt: "desc" },
      include: { items: true },
    }),
    prisma.order.count(),
    prisma.order.count({ where: { status: "pending" } }),
  ]);

  // Aggregate Calculations
  let totalKg = 0;
  let soldKg = 0;
  let lowStockCount = 0;
  let totalRmb = 0;
  let totalPkr = 0;

  // Grade Breakdown Map
  const gradeMap: Record<string, { total: number; remaining: number; count: number }> = {};

  for (const p of products) {
    const rem = remainingKg(p.totalKg, p.soldKg);
    totalKg += p.totalKg;
    soldKg += p.soldKg;
    if (rem < 100) lowStockCount++;

    const tRmb = p.totalKg * p.pricePerKgRmb;
    totalRmb += tRmb;
    totalPkr += tRmb * p.rateInPkr;

    if (!gradeMap[p.grade]) {
      gradeMap[p.grade] = { total: 0, remaining: 0, count: 0 };
    }
    gradeMap[p.grade].total += p.totalKg;
    gradeMap[p.grade].remaining += rem;
    gradeMap[p.grade].count += 1;
  }

  const remainingTotal = Math.max(0, totalKg - soldKg);
  const soldPercent = totalKg > 0 ? Math.round((soldKg / totalKg) * 100) : 0;

  // Low Stock Items (Remaining < 100 KG)
  const lowStockItems = products
    .filter((p) => remainingKg(p.totalKg, p.soldKg) < 100)
    .slice(0, 5);

  // Grade Breakdown Array sorted by total KG
  const gradeBreakdown = Object.entries(gradeMap)
    .map(([grade, stats]) => ({
      grade,
      ...stats,
      pctRemaining: stats.total > 0 ? Math.round((stats.remaining / stats.total) * 100) : 0,
    }))
    .sort((a, b) => b.total - a.total);

  return (
    <div className="space-y-6 pb-16 animate-fade-in">
      
      {/* 1. TOP HEADER & QUICK ACTIONS */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-blue-600 mb-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Live Inventory Overview
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Welcome back, Admin
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Here is the real-time summary of Aumaan Enterprises stock and customer orders.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/admin/stock/new"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-700 to-blue-900 hover:from-blue-800 hover:to-blue-950 text-white px-4 py-2.5 rounded-xl font-semibold text-sm shadow-md transition-all"
          >
            <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4" strokeWidth="2.5" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            Add New Stock
          </Link>
          <Link
            href="/admin/stock"
            className="inline-flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-800 px-4 py-2.5 rounded-xl font-semibold text-sm transition-colors"
          >
            Manage Stock
          </Link>
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-800 px-4 py-2.5 rounded-xl font-semibold text-sm transition-colors"
          >
            Orders ({orderCount})
          </Link>
        </div>
      </div>

      {/* 2. KPI CARDS (6 Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        
        {/* Total Stock */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Total Stock</span>
            <span className="p-2 rounded-xl bg-blue-50 text-blue-600">
              <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" strokeWidth="2" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>
            </span>
          </div>
          <div className="font-display text-2xl font-bold text-slate-900">
            {totalKg.toLocaleString()} <span className="text-xs font-normal text-slate-400">KG</span>
          </div>
          <p className="text-xs text-slate-500 mt-1">{products.length} Articles in catalog</p>
        </div>

        {/* Remaining Stock */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Remaining</span>
            <span className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
              <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" strokeWidth="2" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            </span>
          </div>
          <div className="font-display text-2xl font-bold text-emerald-600">
            {remainingTotal.toLocaleString()} <span className="text-xs font-normal text-slate-400">KG</span>
          </div>
          <p className="text-xs text-slate-500 mt-1">{100 - soldPercent}% available in warehouse</p>
        </div>

        {/* Sold Stock */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Sold Stock</span>
            <span className="p-2 rounded-xl bg-rose-50 text-rose-600">
              <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" strokeWidth="2" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
            </span>
          </div>
          <div className="font-display text-2xl font-bold text-slate-900">
            {soldKg.toLocaleString()} <span className="text-xs font-normal text-slate-400">KG</span>
          </div>
          <p className="text-xs text-slate-500 mt-1">{soldPercent}% total dispatched</p>
        </div>

        {/* Total Orders */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Total Orders</span>
            <span className="p-2 rounded-xl bg-amber-50 text-amber-600">
              <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" strokeWidth="2" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
            </span>
          </div>
          <div className="font-display text-2xl font-bold text-slate-900">
            {orderCount}
          </div>
          <p className="text-xs text-slate-500 mt-1">{pendingOrders} pending action</p>
        </div>

        {/* Total Valuation RMB */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Stock Value (¥)</span>
            <span className="p-2 rounded-xl bg-indigo-50 text-indigo-600 font-bold text-sm">¥</span>
          </div>
          <div className="font-display text-2xl font-bold text-blue-800">
            ¥{totalRmb.toLocaleString()}
          </div>
          <p className="text-xs text-slate-500 mt-1">≈ {totalPkr.toLocaleString()} PKR</p>
        </div>

        {/* Low Stock Alert */}
        <div className={`rounded-2xl border p-5 shadow-sm relative overflow-hidden ${lowStockCount > 0 ? "bg-rose-50/70 border-rose-200" : "bg-white border-slate-200"}`}>
          <div className="flex items-center justify-between mb-3">
            <span className={`text-xs font-bold uppercase tracking-wider ${lowStockCount > 0 ? "text-rose-700" : "text-slate-500"}`}>Low Stock</span>
            <span className={`p-2 rounded-xl ${lowStockCount > 0 ? "bg-rose-100 text-rose-600" : "bg-slate-100 text-slate-400"}`}>
              <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" strokeWidth="2" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
            </span>
          </div>
          <div className={`font-display text-2xl font-bold ${lowStockCount > 0 ? "text-rose-600" : "text-slate-900"}`}>
            {lowStockCount}
          </div>
          <p className={`text-xs mt-1 ${lowStockCount > 0 ? "text-rose-600 font-medium" : "text-slate-500"}`}>
            {lowStockCount > 0 ? "Items below 100 KG" : "All stock healthy"}
          </p>
        </div>

      </div>

      {/* 3. MAIN GRID: STOCK HEALTH, GRADE BREAKDOWN, LOW STOCK & RECENT ORDERS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN (8 cols): Stock Utilization + Grade Breakdown + Recent Orders */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Stock Utilization Bar */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">Inventory Utilization</h2>
                <p className="text-xs text-slate-500">Overall warehouse stock vs sold ratio</p>
              </div>
              <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold">
                {remainingTotal.toLocaleString()} KG Ready
              </span>
            </div>

            <div className="w-full h-4 rounded-full bg-slate-100 overflow-hidden flex">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-emerald-600 transition-all"
                style={{ width: `${100 - soldPercent}%` }}
                title="Remaining Stock"
              />
              <div
                className="h-full bg-gradient-to-r from-rose-500 to-rose-600 transition-all"
                style={{ width: `${soldPercent}%` }}
                title="Sold Stock"
              />
            </div>

            <div className="mt-4 grid grid-cols-3 gap-4 text-xs">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-emerald-500" />
                <span className="text-slate-600">Remaining: <b>{remainingTotal.toLocaleString()} KG</b></span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-rose-500" />
                <span className="text-slate-600">Sold: <b>{soldKg.toLocaleString()} KG</b></span>
              </div>
              <div className="flex items-center gap-2 justify-end">
                <span className="text-slate-600">Total: <b>{totalKg.toLocaleString()} KG</b></span>
              </div>
            </div>
          </div>

          {/* Grade-wise Breakdown */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">Stock by Steel Grade</h2>
                <p className="text-xs text-slate-500">Quantity distribution across all grades</p>
              </div>
              <Link href="/admin/stock" className="text-xs font-bold text-blue-600 hover:underline">
                View All Stock →
              </Link>
            </div>

            {gradeBreakdown.length === 0 ? (
              <p className="text-sm text-slate-500 py-4">No stock data available.</p>
            ) : (
              <div className="space-y-4">
                {gradeBreakdown.map((g) => (
                  <div key={g.grade}>
                    <div className="flex items-center justify-between text-sm mb-1.5">
                      <div className="flex items-center gap-2.5">
                        <span className="font-display font-bold text-slate-900">{g.grade}</span>
                        <span className="text-xs text-slate-400">({g.count} items)</span>
                      </div>
                      <div className="text-xs font-medium text-slate-600">
                        <span className="text-emerald-700 font-bold">{g.remaining.toLocaleString()} KG left</span>
                        <span className="text-slate-400"> / {g.total.toLocaleString()} KG</span>
                      </div>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-blue-600 to-indigo-600"
                        style={{ width: `${g.pctRemaining}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Orders */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">Recent Customer Orders</h2>
                <p className="text-xs text-slate-500">Latest order requests placed from website</p>
              </div>
              <Link href="/admin/orders" className="text-xs font-bold text-blue-600 hover:underline">
                View All Orders →
              </Link>
            </div>

            {orders.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">
                No orders placed yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse whitespace-nowrap">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100 text-[11px] uppercase tracking-wider text-slate-500 font-bold">
                      <th className="p-3">Order No</th>
                      <th className="p-3">Customer</th>
                      <th className="p-3">Phone</th>
                      <th className="p-3 text-right">Weight</th>
                      <th className="p-3 text-center">Status</th>
                      <th className="p-3 text-right">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {orders.map((o) => (
                      <tr key={o.id} className="hover:bg-slate-50">
                        <td className="p-3 font-mono font-bold text-blue-900">{o.orderNo}</td>
                        <td className="p-3 font-medium text-slate-900">{o.customerName}</td>
                        <td className="p-3 text-slate-600">{o.phone}</td>
                        <td className="p-3 text-right font-bold text-slate-900">{o.weightKg.toLocaleString()} KG</td>
                        <td className="p-3 text-center">
                          <span className="inline-flex rounded-full bg-amber-100 text-amber-800 px-2.5 py-0.5 text-[11px] font-bold uppercase">
                            {o.status}
                          </span>
                        </td>
                        <td className="p-3 text-right text-xs text-slate-500">
                          {new Date(o.createdAt).toLocaleDateString("en-GB")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

        </div>

        {/* RIGHT COLUMN (4 cols): Low Stock Alerts & Quick Navigation */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Low Stock Alert Box */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-rose-100 text-rose-600">
                  <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4" strokeWidth="2.5" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                </span>
                <h2 className="font-display text-base font-bold text-slate-900">Low Stock Alerts</h2>
              </div>
              <span className="text-xs font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full">
                {lowStockCount} items
              </span>
            </div>

            {lowStockItems.length === 0 ? (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-100 text-center text-xs text-emerald-800 font-medium">
                All products have sufficient stock (100+ KG).
              </div>
            ) : (
              <div className="space-y-3">
                {lowStockItems.map((p) => {
                  const rem = remainingKg(p.totalKg, p.soldKg);
                  return (
                    <div key={p.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between">
                      <div>
                        <div className="font-bold text-sm text-slate-900">{p.grade} ({p.color})</div>
                        <div className="text-xs text-slate-500">
                          {p.sizeThickness}mm × {p.sizeWidth}mm · Art: {p.batchNo || "N/A"}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-bold text-rose-600">{rem.toLocaleString()} KG</div>
                        <Link href={`/admin/stock/${p.id}`} className="text-[11px] text-blue-600 hover:underline font-medium">
                          Restock →
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Quick Management Links */}
          <div className="bg-[#0f172a] text-white rounded-2xl p-6 shadow-lg">
            <h3 className="font-display text-base font-bold mb-1">Quick Actions</h3>
            <p className="text-xs text-slate-400 mb-4">Frequently used admin tools</p>
            
            <div className="space-y-2.5">
              <Link
                href="/admin/stock/new"
                className="flex items-center justify-between p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all group"
              >
                <div className="flex items-center gap-3">
                  <span className="p-2 rounded-lg bg-blue-500/20 text-blue-300">
                    <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4" strokeWidth="2.5" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
                  </span>
                  <div>
                    <div className="text-sm font-bold">Bulk Add Stock</div>
                    <div className="text-[11px] text-slate-400">Add multiple coils with formulas</div>
                  </div>
                </div>
                <span className="text-slate-400 group-hover:translate-x-1 transition-transform">→</span>
              </Link>

              <Link
                href="/admin/stock"
                className="flex items-center justify-between p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all group"
              >
                <div className="flex items-center gap-3">
                  <span className="p-2 rounded-lg bg-emerald-500/20 text-emerald-300">
                    <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4" strokeWidth="2" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>
                  </span>
                  <div>
                    <div className="text-sm font-bold">Stock Inventory</div>
                    <div className="text-[11px] text-slate-400">Search, filter, edit & delete stock</div>
                  </div>
                </div>
                <span className="text-slate-400 group-hover:translate-x-1 transition-transform">→</span>
              </Link>

              <Link
                href="/admin/orders"
                className="flex items-center justify-between p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all group"
              >
                <div className="flex items-center gap-3">
                  <span className="p-2 rounded-lg bg-amber-500/20 text-amber-300">
                    <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4" strokeWidth="2" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
                  </span>
                  <div>
                    <div className="text-sm font-bold">Customer Orders</div>
                    <div className="text-[11px] text-slate-400">Review and manage placed orders</div>
                  </div>
                </div>
                <span className="text-slate-400 group-hover:translate-x-1 transition-transform">→</span>
              </Link>

              <Link
                href="/admin/settings"
                className="flex items-center justify-between p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all group"
              >
                <div className="flex items-center gap-3">
                  <span className="p-2 rounded-lg bg-purple-500/20 text-purple-300">
                    <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4" strokeWidth="2" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /></svg>
                  </span>
                  <div>
                    <div className="text-sm font-bold">Store Settings</div>
                    <div className="text-[11px] text-slate-400">Minimum order weight & rules</div>
                  </div>
                </div>
                <span className="text-slate-400 group-hover:translate-x-1 transition-transform">→</span>
              </Link>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}