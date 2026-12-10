"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { remainingKg } from "@/lib/weight";

type Product = {
  id: string; grade: string; description: string | null;
  sizeThickness: number; sizeWidth: number; color: string;
  totalKg: number; soldKg: number; status: string;
  gaugeNumber: number | null; batchNo: number | null;
  pricePerKgRmb: number;
};

export default function LiveSearch({ initialProducts, initialQ }: { initialProducts: Product[]; initialQ: string }) {
  const [q, setQ] = useState(initialQ || "");
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(initialQ.length > 0);
  const debounce = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (q.trim() === "") {
      setProducts([]);
      setHasSearched(false);
      return;
    }
    
    if (debounce.current) clearTimeout(debounce.current);
    debounce.current = setTimeout(async () => {
      setLoading(true);
      setHasSearched(true);
      try {
        const res = await fetch(`/api/products?q=${encodeURIComponent(q)}`);
        const data = await res.json();
        setProducts(data.products || []);
      } catch {
        setProducts([]);
      } finally {
        setLoading(false);
      }
    }, 400);
    return () => { if (debounce.current) clearTimeout(debounce.current); };
  }, [q]);

  return (
    <div className="w-full">
      {/* Search Bar (Large & Clean) */}
      <div className="relative mx-auto max-w-2xl">
        <div className="flex items-center rounded-full border border-slate-200 bg-white px-6 py-4 shadow-sm transition-all focus-within:border-brand-500 focus-within:ring-4 focus-within:ring-brand-500/10 hover:shadow-md">
          <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6 text-slate-400" strokeWidth="2" stroke="currentColor">
            <circle cx="11" cy="11" r="8" /><path strokeLinecap="round" d="M21 21l-4.35-4.35" />
          </svg>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by Gauge, Thickness, or Article No..."
            className="ml-4 w-full bg-transparent text-lg text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          {loading && (
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-slate-200 border-t-brand-600" />
          )}
        </div>
      </div>

      {/* Grid Area */}
      <div className="mx-auto mt-16 max-w-7xl">
        {hasSearched && products.length === 0 && !loading && (
          <div className="text-center text-slate-500 py-10">
            No products found for "{q}". Try a different Article No. or Gauge.
          </div>
        )}

        {products.length > 0 && (
          <div className="grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((p) => {
              const rem = remainingKg(p.totalKg, p.soldKg);
              
              return (
                <Link key={p.id} href={`/product/${p.id}`} className="group flex flex-col">
                  
                  {/* Image Area (Light Grey Background, like Industrial X) */}
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-[#F5F5F7]">
                    {/* Price Badge (Top Right) */}
                    <div className="absolute right-4 top-4 z-10 rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white">
                      ¥{p.pricePerKgRmb} / kg
                    </div>

                    {/* Coil Placeholder Graphic */}
                    <div className="flex h-full w-full items-center justify-center transition-transform duration-500 group-hover:scale-105">
                       <div className={`h-32 w-32 rounded-full border-[16px] ${p.color === 'BLUE' ? 'border-blue-900/20 bg-blue-900' : 'border-slate-300 bg-slate-400'} shadow-inner`}>
                         <div className="flex h-full w-full items-center justify-center rounded-full border-4 border-white/20">
                            <div className="h-4 w-4 rounded-full bg-white/50"></div>
                         </div>
                       </div>
                    </div>
                  </div>

                  {/* Text Area (No borders, just clean text) */}
                  <div className="mt-6 flex flex-col">
                    <h3 className="font-sans text-xl font-medium text-slate-900 group-hover:text-brand-600 transition-colors">
                      {p.grade} Steel Strip
                    </h3>
                    <p className="mt-2 text-sm text-slate-500">
                      Article {p.batchNo || 'N/A'} • {p.sizeThickness}mm × {p.sizeWidth}mm • {p.color}
                    </p>
                    
                    <div className="mt-4 flex items-center justify-between">
                      <span className="text-sm font-medium text-slate-900">
                        {rem.toLocaleString()} kg left
                      </span>
                      <span className="flex items-center gap-1 text-sm font-medium text-slate-900 group-hover:underline">
                        View details <span aria-hidden="true">&rarr;</span>
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}