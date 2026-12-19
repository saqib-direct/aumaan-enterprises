"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import ConfirmDialog from "@/components/ConfirmDialog";
import { useToast } from "@/components/ToastProvider";
import { remainingKg } from "@/lib/weight";

type Product = {
  id: string; date: string | null; batchNo: number | null; hardness: string | null;
  description: string | null; grade: string; sizeThickness: number; sizeWidth: number;
  gaugeNumber: number | null; widthInch: number | null; footPerUnit: number | null;
  totalFoot: number | null; color: string; ctn: number; kgPerUnit: number;
  totalKg: number; soldKg: number; status: string; pricePerKgRmb: number; rateInPkr: number;
};

type GroupedProduct = Product & {
  subItems: Product[];
};

export default function StockPage() {
  const { toast } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Search & Filter States
  const [search, setSearch] = useState("");
  const [filterGrade, setFilterGrade] = useState("all");
  const [filterColor, setFilterColor] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");

  // Pagination States
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  
  // Modals States
  const [viewProduct, setViewProduct] = useState<GroupedProduct | null>(null);
  const [deleteIds, setDeleteIds] = useState<string[]>([]);
  const [deleteName, setDeleteName] = useState("");
  const [deleting, setDeleting] = useState(false);

  async function fetchProducts() {
    try {
      const res = await fetch("/api/admin/stock"); 
      const data = await res.json();
      setProducts(data.products || []);
    } catch (error) {
      toast("error", "Failed to load stock data");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchProducts();
  }, []);

  async function handleDelete() {
    if (deleteIds.length === 0) return;
    setDeleting(true);
    try {
      await Promise.all(
        deleteIds.map((id) => fetch(`/api/admin/products/${id}`, { method: "DELETE" }))
      );
      toast("success", "Product(s) deleted successfully");
      setProducts(products.filter(p => !deleteIds.includes(p.id)));
      setDeleteIds([]);
      setViewProduct(null);
    } catch {
      toast("error", "Network error while deleting");
    } finally {
      setDeleting(false);
    }
  }

  // Stats (Raw totals same rehte hain)
  const stats = useMemo(() => {
    let total = 0, sold = 0, low = 0;
    products.forEach(p => {
      total += p.totalKg;
      sold += p.soldKg;
      if (remainingKg(p.totalKg, p.soldKg) < 100) low++; 
    });
    return { total, sold, remaining: total - sold, count: products.length, low };
  }, [products]);

  // Filter Raw Products
  const filteredRaw = useMemo(() => {
    return products.filter(p => {
      const q = search.toLowerCase().trim();
      const matchSearch = !q ||
        p.grade.toLowerCase().includes(q) || 
        (p.batchNo && p.batchNo.toString().includes(q)) ||
        (p.gaugeNumber && p.gaugeNumber.toString().includes(q)) ||
        p.color.toLowerCase().includes(q) ||
        (p.description && p.description.toLowerCase().includes(q));

      const matchGrade = filterGrade === "all" || p.grade === filterGrade;
      const matchColor = filterColor === "all" || p.color === filterColor;
      const matchStatus = filterStatus === "all" || p.status === filterStatus;
      
      return matchSearch && matchGrade && matchColor && matchStatus;
    });
  }, [products, search, filterGrade, filterColor, filterStatus]);

  // Merge/Group Same Article + Grade + Size + Colour
  const groupedProducts = useMemo<GroupedProduct[]>(() => {
    const map = new Map<string, GroupedProduct>();
    for (const p of filteredRaw) {
      const key = [
        p.batchNo ?? "NO_ART",
        p.grade.trim().toLowerCase(),
        p.sizeThickness,
        p.sizeWidth,
        p.color.toUpperCase()
      ].join("|");

      if (!map.has(key)) {
        map.set(key, { ...p, subItems: [p] });
      } else {
        const existing = map.get(key)!;
        existing.totalKg = +(existing.totalKg + p.totalKg).toFixed(2);
        existing.soldKg = +(existing.soldKg + p.soldKg).toFixed(2);
        existing.ctn = existing.ctn + p.ctn;
        existing.totalFoot = (existing.totalFoot || 0) + (p.totalFoot || 0) || null;
        existing.subItems.push(p);
        // Status priority: available > on_the_way > out_of_stock
        if (p.status === "available") existing.status = "available";
        else if (p.status === "on_the_way" && existing.status === "out_of_stock") existing.status = "on_the_way";
      }
    }
    return Array.from(map.values());
  }, [filteredRaw]);

  // Pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = groupedProducts.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(groupedProducts.length / itemsPerPage) || 1;

  const uniqueGrades = Array.from(new Set(products.map(p => p.grade)));

  return (
    <div className="max-w-[95vw] xl:max-w-[1500px] mx-auto space-y-6 pb-20 animate-fade-in px-2 sm:px-6">
      
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 flex items-center gap-2">
            <svg viewBox="0 0 24 24" fill="none" className="w-8 h-8 text-blue-600" strokeWidth="2" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>
            Stock (Inventory)
          </h1>
          <p className="text-slate-500 text-sm mt-1">Same article ki entries automatically combine ho kar total show hoti hain.</p>
        </div>
      </div>

      {/* STATS CARDS */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <p className="text-xs font-semibold text-slate-500 mb-1 flex items-center gap-2">
            <span className="p-1.5 bg-blue-100 text-blue-600 rounded-lg"><svg viewBox="0 0 24 24" fill="none" className="w-4 h-4" strokeWidth="2" stroke="currentColor"><path d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg></span>
            Total Stock
          </p>
          <h3 className="font-display text-2xl font-bold text-slate-900">{stats.total.toLocaleString()} <span className="text-xs text-slate-400 font-normal">KG</span></h3>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <p className="text-xs font-semibold text-slate-500 mb-1 flex items-center gap-2">
            <span className="p-1.5 bg-emerald-100 text-emerald-600 rounded-lg"><svg viewBox="0 0 24 24" fill="none" className="w-4 h-4" strokeWidth="2" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg></span>
            Sold
          </p>
          <h3 className="font-display text-2xl font-bold text-emerald-600">{stats.sold.toLocaleString()} <span className="text-xs text-slate-400 font-normal">KG</span></h3>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <p className="text-xs font-semibold text-slate-500 mb-1 flex items-center gap-2">
            <span className="p-1.5 bg-indigo-100 text-indigo-600 rounded-lg"><svg viewBox="0 0 24 24" fill="none" className="w-4 h-4" strokeWidth="2" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3" /></svg></span>
            Remaining
          </p>
          <h3 className="font-display text-2xl font-bold text-indigo-600">{stats.remaining.toLocaleString()} <span className="text-xs text-slate-400 font-normal">KG</span></h3>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <p className="text-xs font-semibold text-slate-500 mb-1 flex items-center gap-2">
            <span className="p-1.5 bg-amber-100 text-amber-600 rounded-lg"><svg viewBox="0 0 24 24" fill="none" className="w-4 h-4" strokeWidth="2" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg></span>
            Total Articles
          </p>
          <h3 className="font-display text-2xl font-bold text-amber-600">{groupedProducts.length}</h3>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <p className="text-xs font-semibold text-slate-500 mb-1 flex items-center gap-2">
            <span className="p-1.5 bg-rose-100 text-rose-600 rounded-lg"><svg viewBox="0 0 24 24" fill="none" className="w-4 h-4" strokeWidth="2" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg></span>
            Low Stock
          </p>
          <h3 className="font-display text-2xl font-bold text-rose-600">{stats.low}</h3>
        </div>
      </div>

      {/* ACTION BUTTONS & FILTERS */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4">
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <Link href="/admin/stock/new" className="flex-1 sm:flex-none justify-center inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg font-medium shadow-sm transition-all text-sm">
            <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4" strokeWidth="2.5" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
            Add New Stock
          </Link>
          <button className="flex-1 sm:flex-none justify-center inline-flex items-center gap-2 bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 px-4 py-2 rounded-lg font-medium shadow-sm transition-all text-sm opacity-60">
            <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4" strokeWidth="2" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
            Scan Invoice
          </button>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative w-full sm:flex-1">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4 text-slate-400" strokeWidth="2" stroke="currentColor"><circle cx="11" cy="11" r="8" /><path strokeLinecap="round" d="M21 21l-4.35-4.35" /></svg>
            </div>
            <input 
              type="text" 
              value={search}
              onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
              placeholder="Search by Article / Grade / Gauge / Colour..." 
              className="w-full pl-9 pr-4 py-2 rounded-lg border border-slate-300 focus:outline-none focus:border-blue-500 text-sm"
            />
          </div>
          <div className="flex gap-2 w-full sm:w-auto">
            <select value={filterGrade} onChange={(e) => { setFilterGrade(e.target.value); setCurrentPage(1); }} className="w-full sm:w-auto px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white">
              <option value="all">All Grades</option>
              {uniqueGrades.map(g => <option key={g} value={g}>{g}</option>)}
            </select>
            <select value={filterColor} onChange={(e) => { setFilterColor(e.target.value); setCurrentPage(1); }} className="w-full sm:w-auto px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white">
              <option value="all">All Colours</option>
              <option value="BLUE">Blue</option>
              <option value="WHITE">White</option>
            </select>
            <select value={filterStatus} onChange={(e) => { setFilterStatus(e.target.value); setCurrentPage(1); }} className="w-full sm:w-auto px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white">
              <option value="all">All Status</option>
              <option value="available">Available</option>
              <option value="on_the_way">In Transit</option>
              <option value="out_of_stock">Sold Out</option>
            </select>
          </div>
        </div>
      </div>

      {/* TABLE */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-lg overflow-hidden flex flex-col">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse whitespace-nowrap">
            <thead>
              <tr className="bg-[#0f172a] text-white text-[12px] uppercase tracking-wider font-semibold">
                <th className="p-3">#</th>
                <th className="p-3">Article / Grade</th>
                <th className="p-3">Gauge (mm)</th>
                <th className="p-3">Size (W x L)</th>
                <th className="p-3">Colour</th>
                <th className="p-3 text-right">Total Qty</th>
                <th className="p-3 text-right">Sold Qty</th>
                <th className="p-3 text-right">Remaining Qty</th>
                <th className="p-3 text-center">Unit</th>
                <th className="p-3 text-center">Status</th>
                <th className="p-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading ? (
                <tr><td colSpan={11} className="p-10 text-center text-slate-500">Loading stock data...</td></tr>
              ) : currentItems.length === 0 ? (
                <tr><td colSpan={11} className="p-10 text-center text-slate-500">No products found.</td></tr>
              ) : (
                currentItems.map((p, idx) => {
                  const rem = remainingKg(p.totalKg, p.soldKg);
                  return (
                    <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                      <td className="p-3 text-slate-500">{indexOfFirstItem + idx + 1}</td>
                      <td className="p-3">
                        <div className="font-bold text-slate-900 flex items-center gap-2">
                          {p.grade}
                          {p.subItems.length > 1 && (
                            <span className="text-[10px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-bold">
                              {p.subItems.length} batches merged
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-500">Art: {p.batchNo || 'N/A'}</div>
                      </td>
                      <td className="p-3 text-slate-600">{p.sizeThickness}</td>
                      <td className="p-3 font-medium text-slate-800">{p.sizeWidth}</td>
                      <td className="p-3">
                        <div className="flex items-center gap-1.5">
                          <span className={`w-3 h-3 rounded-full border border-slate-300 ${p.color === 'BLUE' ? 'bg-blue-600' : 'bg-white'}`}></span>
                          <span className="capitalize text-slate-700">{p.color.toLowerCase()}</span>
                        </div>
                      </td>
                      <td className="p-3 text-right font-bold text-slate-900">{p.totalKg.toLocaleString()}</td>
                      <td className="p-3 text-right font-bold text-slate-900">{p.soldKg.toLocaleString()}</td>
                      <td className="p-3 text-right font-bold text-slate-900">{rem.toLocaleString()}</td>
                      <td className="p-3 text-center text-slate-600">{p.ctn > 1 ? 'Roll' : 'KG'}</td>
                      <td className="p-3 text-center">
                        <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ${
                          p.status === 'available' ? 'bg-emerald-100 text-emerald-800' :
                          p.status === 'on_the_way' ? 'bg-amber-100 text-amber-800' :
                          'bg-rose-100 text-rose-800'
                        }`}>
                          {p.status === 'out_of_stock' ? 'Sold Out' : p.status === 'on_the_way' ? 'In Transit' : 'Available'}
                        </span>
                      </td>
                      <td className="p-3">
                        <div className="flex items-center justify-center gap-2">
                          <button onClick={() => setViewProduct(p)} className="text-blue-500 hover:text-blue-700" title="View">
                            <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4" strokeWidth="2" stroke="currentColor"><path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                          </button>
                          <Link href={`/admin/stock/${p.id}`} className="text-amber-500 hover:text-amber-700" title="Edit">
                            <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4" strokeWidth="2" stroke="currentColor"><path d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                          </Link>
                          <button onClick={() => { setDeleteIds(p.subItems.map(s => s.id)); setDeleteName(`${p.grade} Art:${p.batchNo || 'N/A'} (${p.sizeThickness}mm)`); }} className="text-rose-500 hover:text-rose-700" title="Delete">
                            <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4" strokeWidth="2" stroke="currentColor"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
        <div className="p-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-50">
          <div className="flex items-center gap-2 text-sm text-slate-600">
            Show 
            <select value={itemsPerPage} onChange={(e) => { setItemsPerPage(Number(e.target.value)); setCurrentPage(1); }} className="border border-slate-300 rounded px-2 py-1">
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>
            entries
          </div>
          <div className="flex items-center gap-1">
            <button 
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))} 
              disabled={currentPage === 1}
              className="px-3 py-1 rounded border border-slate-300 bg-white text-sm disabled:opacity-50"
            >
              Previous
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
              <button 
                key={page} 
                onClick={() => setCurrentPage(page)}
                className={`px-3 py-1 rounded border text-sm ${currentPage === page ? 'bg-blue-600 text-white border-blue-600' : 'bg-white border-slate-300 hover:bg-slate-50'}`}
              >
                {page}
              </button>
            ))}
            <button 
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))} 
              disabled={currentPage === totalPages || totalPages === 0}
              className="px-3 py-1 rounded border border-slate-300 bg-white text-sm disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* VIEW MODAL */}
      {viewProduct && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl overflow-hidden animate-slide-up">
            <div className="bg-[#0f172a] px-6 py-4 flex justify-between items-center text-white">
              <div>
                <h3 className="font-display font-bold text-xl">Product Details</h3>
                <p className="text-slate-300 text-xs">Article No: {viewProduct.batchNo || 'N/A'}</p>
              </div>
              <button onClick={() => setViewProduct(null)} className="text-white/70 hover:text-white bg-white/10 p-2 rounded-full transition-colors">
                <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" strokeWidth="2.5" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            
            <div className="p-6 max-h-[75vh] overflow-y-auto">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-6">
                <div><p className="text-xs text-slate-500 mb-1">Grade</p><p className="font-bold text-lg text-slate-900">{viewProduct.grade}</p></div>
                <div><p className="text-xs text-slate-500 mb-1">Description</p><p className="font-medium text-slate-800">{viewProduct.description || 'N/A'}</p></div>
                <div><p className="text-xs text-slate-500 mb-1">Size (T x W)</p><p className="font-medium text-slate-800">{viewProduct.sizeThickness}mm × {viewProduct.sizeWidth}mm</p></div>
                <div><p className="text-xs text-slate-500 mb-1">Colour</p><p className="font-medium text-slate-800">{viewProduct.color}</p></div>
              </div>

              <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 mb-4">
                <h4 className="text-sm font-bold text-slate-800 mb-4 border-b border-slate-200 pb-2">Combined Totals</h4>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-y-4 gap-x-6 text-sm">
                  <div className="flex justify-between border-b border-slate-100 pb-1"><span className="text-slate-500">Total CTN:</span> <span className="font-medium text-slate-800">{viewProduct.ctn}</span></div>
                  <div className="flex justify-between border-b border-slate-100 pb-1"><span className="text-slate-500">Total Foot:</span> <span className="font-medium text-slate-800">{viewProduct.totalFoot || '-'}</span></div>
                  <div className="flex justify-between border-b border-slate-100 pb-1 text-blue-700"><span className="text-slate-500">Total KGS:</span> <span className="font-bold">{viewProduct.totalKg.toLocaleString()}</span></div>
                  <div className="flex justify-between border-b border-slate-100 pb-1 text-rose-600"><span className="text-slate-500">Price/KG (¥):</span> <span className="font-bold">¥{viewProduct.pricePerKgRmb}</span></div>
                  <div className="flex justify-between border-b border-slate-100 pb-1 text-indigo-700"><span className="text-slate-500">Rate PKR:</span> <span className="font-bold">{viewProduct.rateInPkr}</span></div>
                  <div className="flex justify-between border-b border-slate-100 pb-1 text-blue-800 bg-blue-50/50 px-1 rounded"><span className="text-slate-500">T. RMB (¥):</span> <span className="font-bold">¥{(viewProduct.totalKg * viewProduct.pricePerKgRmb).toLocaleString()}</span></div>
                  <div className="flex justify-between border-b border-slate-100 pb-1 text-indigo-800 bg-indigo-50/50 px-1 rounded"><span className="text-slate-500">T. PKR:</span> <span className="font-bold">{((viewProduct.totalKg * viewProduct.pricePerKgRmb) * viewProduct.rateInPkr).toLocaleString()}</span></div>
                </div>
              </div>

              {/* Sub-items breakdown if merged */}
              {viewProduct.subItems.length > 1 && (
                <div className="bg-white rounded-xl p-4 border border-slate-200">
                  <h4 className="text-sm font-bold text-slate-800 mb-3">Merged Batches ({viewProduct.subItems.length})</h4>
                  <div className="space-y-2">
                    {viewProduct.subItems.map((sub, i) => (
                      <div key={sub.id} className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-100 text-xs">
                        <div>
                          <span className="font-bold text-slate-900">Batch #{i + 1}</span>
                          <span className="text-slate-500 ml-2">CTN: {sub.ctn} · KG/Unit: {sub.kgPerUnit} · Total: {sub.totalKg} KG</span>
                        </div>
                        <Link href={`/admin/stock/${sub.id}`} className="text-blue-600 font-semibold hover:underline">
                          Edit
                        </Link>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-between items-center">
              <button onClick={() => { setDeleteIds(viewProduct.subItems.map(s => s.id)); setDeleteName(`${viewProduct.grade} (${viewProduct.sizeThickness}mm)`); }} className="text-rose-600 text-sm font-medium hover:underline">Delete all {viewProduct.subItems.length > 1 ? `(${viewProduct.subItems.length})` : ''}</button>
              <div className="flex gap-3">
                <button onClick={() => setViewProduct(null)} className="px-4 py-2 rounded-lg text-slate-600 font-medium hover:bg-slate-200 transition-colors">Close</button>
                <Link href={`/admin/stock/${viewProduct.id}`} className="px-4 py-2 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 transition-colors">Edit Product</Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DELETE MODAL */}
      <ConfirmDialog
        open={deleteIds.length > 0}
        title="Delete Product?"
        message={`Are you sure you want to permanently delete "${deleteName}"${deleteIds.length > 1 ? ` (${deleteIds.length} merged batches)` : ""}? This action cannot be undone.`}
        confirmLabel="Yes, Delete"
        cancelLabel="Cancel"
        variant="danger"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteIds([])}
      />
    </div>
  );
}