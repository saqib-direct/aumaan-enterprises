import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function OrdersPage() {
  const orders = await prisma.order.findMany({
    include: { items: { include: { product: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold text-brand-950">Orders</h1>
        <p className="text-sm text-slate-600">{orders.length} total orders</p>
      </div>

      {orders.length === 0 ? (
        <div className="card p-16 text-center">
          <svg viewBox="0 0 24 24" fill="none" className="mx-auto h-12 w-12 text-slate-300" strokeWidth="1.5" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
          <h3 className="mt-4 font-display text-lg font-semibold text-slate-700">No orders yet</h3>
          <p className="text-sm text-slate-500">Orders will appear here once customers place them</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((o) => (
            <div key={o.id} className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-display font-bold text-brand-950">{o.orderNo}</span>
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700">{o.status}</span>
                  </div>
                  <div className="mt-1 text-sm text-slate-600">{o.customerName} · {o.phone}{o.city ? ` · ${o.city}` : ""}</div>
                </div>
                <div className="text-right">
                  <div className="font-display text-lg font-bold text-brand-900">{o.weightKg.toLocaleString()} kg</div>
                  {o.lengthFeet && <div className="text-xs text-slate-500">{o.lengthFeet.toLocaleString()} ft</div>}
                </div>
              </div>
              <div className="mt-3 rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
                {o.items.map((it) => (
                  <div key={it.id} className="flex justify-between">
                    <span>{it.product.grade} — {it.product.sizeThickness}×{it.product.sizeWidth} ({it.product.color})</span>
                    <span className="font-medium">{it.weightKg.toLocaleString()} kg</span>
                  </div>
                ))}
              </div>
              <div className="mt-2 text-xs text-slate-400">{new Date(o.createdAt).toLocaleString()}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
