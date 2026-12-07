"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import CoilImage from "@/components/CoilImage";
import { remainingKg } from "@/lib/weight";

type Product = {
  id: string; grade: string; description: string | null;
  sizeThickness: number; sizeWidth: number; color: string;
  totalKg: number; soldKg: number; status: string;
  gaugeNumber: number | null; batchNo: number | null;
  pricePerKgRmb: number;
};

function StatusBadge({ status }: { status: string }) {
  if (status === "available")
    return <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 ring-1 ring-emerald-200"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />Available</span>;
  if (status === "on_the_way")
    return <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 ring-1 ring-amber-200"><span className="h-1.5 w-1.5 rounded-full bg-amber-500" />On the Way</span>;
  return <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 ring-1 ring-rose-200"><span className="h-1.5 w-1.5 rounded-full bg-rose-500" />Out of Stock</span>;
}

export default function LiveSearch({
  initialProducts, initialQ,
}: { initialProducts: Product[]; initialQ: string }) {
  const [q, setQ] = useState(initialQ || "");
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [loading, setLoading] = useState(false);
  const debounce = useRef<ReturnType<typeof setTimeout> | null>(null);
  const firstRun = useRef(true);

  useEffect(() => {
    if (firstRun.current) { firstRun.current = false; return; }
    if (q.trim() === "") {
      setProducts([]); // Search khali hai to products hide
      return;
    }
    
    if (debounce.current) clearTimeout(debounce.current);
    debounce.current = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/products?q=${encodeURIComponent(q)}`);
        const data = await res.json();
        setProducts(data.products || []);
      } catch {
        setProducts([]);
      } finally {
        setLoading(false);
      }
    }, 300);
    return () => { if (debounce.current) clearTimeout(debounce.current); };
  }, [q]);

  const grouped: Record<string, Product[]> = {};
  for (const p of products) {
    if (!grouped[p.grade]) grouped[p.grade] = [];
    grouped[p.grade].push(p);
  }

  return (
    <>
      <div className="relative mx-auto mt-8 max-w-2xl">
        <div className="flex items-stretch gap-2 rounded-2xl bg-white/95 p-2 shadow-2xl backdrop-blur ring-1 ring-white/20">
          <div className="flex flex-1 items-center gap-3 px-4">
            <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5 flex-shrink-0 text-slate-400" strokeWidth="2" stroke="currentColor">
              <circle cx="11" cy="11" r="8" /><path strokeLinecap="round" d="M21 21l-4.35-4.35" />
            </svg>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search by Gauge, Thickness, or Article No..."
              className="w-full border-0 bg-transparent py-3 text-base text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
            {q && (
              <button onClick={() => setQ("")} className="flex-shrink-0 text-slate-400 transition hover:text-slate-600">
                <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" strokeWidth="2" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
          {loading && (
            <div className="flex items-center px-6">
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-slate-300 border-t-brand-700" />
            </div>
          )}
        </div>
      </div>

      {/* Products Results */}
      <section className="mx-auto mt-8 max-w-7xl px-4 pb-16 sm:px-6">
        {/* Agar search khali hai ya result nahi hai, to kuch bhi show nahi hoga */}
        {products.length > 0 && (
          Object.entries(grouped).map(([grade, items]) => (
            <div key={grade} className="mb-12 animate-slide-up">
              <div className="mb-4 flex items-end justify-between border-b border-slate-200 pb-3">
                <div>
                  <h2 className="font-display text-2xl font-bold text-brand-950">{grade}</h2>
                  <p className="text-sm text-slate-500">{items.length} variants available</p>
                </div>
                <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-800">{grade}</span>
              </div>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((p) => {
                  const rem = remainingKg(p.totalKg, p.soldKg);
                  return (
                    <Link key={p.id} href={`/product/${p.id}`} className="card group overflow-hidden">
                      <div className="relative h-44 overflow-hidden bg-gradient-to-br from-slate-50 to-slate-100">
                        <CoilImage color={p.color} />
                        <div className="absolute right-3 top-3"><StatusBadge status={p.status} /></div>
                        <div className="absolute bottom-3 left-3 rounded-md bg-white/90 px-2 py-1 text-xs font-semibold text-slate-700 backdrop-blur">
                          {p.color}
                        </div>
                      </div>
                      <div className="p-5">
                        <div className="flex items-baseline justify-between">
                          <h3 className="font-display text-lg font-semibold text-brand-950 group-hover:text-brand-700">{p.grade}</h3>
                          <span className="text-xs font-medium text-slate-500">Art: {p.batchNo || 'N/A'}</span>
                        </div>
                        <p className="mt-1 text-sm text-slate-600">{p.sizeThickness} mm × {p.sizeWidth} mm</p>
                        {p.description && <p className="mt-1 truncate text-xs text-slate-400">{p.description}</p>}
                        
                        <div className="mt-2 text-sm font-bold text-brand-700">
                          {p.pricePerKgRmb > 0 ? `¥${p.pricePerKgRmb} / kg` : 'Price on request'}
                        </div>

                        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
                          <div>
                            <span className="text-[10px] uppercase tracking-wider text-slate-500">Remaining</span>
                            <div className="font-display font-bold text-brand-900">{rem.toLocaleString()} kg</div>
                          </div>
                          <div className="text-right">
                            <span className="text-[10px] uppercase tracking-wider text-slate-500">Sold</span>
                            <div className="font-display font-bold text-rose-600">{p.soldKg.toLocaleString()} kg</div>
                          </div>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </section>
    </>
  );
}