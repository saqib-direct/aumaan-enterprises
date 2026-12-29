"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import ConfirmDialog from "@/components/ConfirmDialog";
import { useToast } from "@/components/ToastProvider";
import { remainingKg } from "@/lib/weight";

type Product = {
  id: string; date: string | null; batchNo: number | null; container: string | null;
  hardness: string | null; edge: string | null; description: string | null;
  grade: string; sizeThickness: number; sizeWidth: number;
  gaugeNumber: number | null; widthInch: number | null; footPerUnit: number | null;
  totalFoot: number | null; color: string; kgPerUnit: number;
  totalKg: number; soldKg: number; status: string;
  pricePerKgRmb: number; rateInPkr: number; expense: number; totalCost: number;
};

type GroupedProduct = Product & { subItems: Product[] };

export default function StockPage() {
  const { toast } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterGrade, setFilterGrade] = useState("all");
  const [filterColor, setFilterColor] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [viewProduct, setViewProduct] = useState<GroupedProduct | null>(null);
  const [deleteIds, setDeleteIds] = useState<string[]>([]);
  const [deleteName, setDeleteName] = useState("");
  const [deleting, setDeleting] = useState(false);

  async function fetchProducts() {
    try {
      const res = await fetch("/api/admin/stock");
      const data = await res.json();
      setProducts(data.products || []);
    } catch {
      toast("error", "Failed to load stock data");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchProducts(); }, []);

  async function handleDelete() {
    if (deleteIds.length === 0) return;
    setDeleting(true);
    try {
      await Promise.all(deleteIds.map((id) => fetch(`/api/admin/products/${id}`, { method: "DELETE" })));
      toast("success", "Product(s) deleted");
      setProducts(products.filter((p) => !deleteIds.includes(p.id)));
      setDeleteIds([]);
      setViewProduct(null);
    } catch {
      toast("error", "Delete failed");
    } finally {
      setDeleting(false);
    }
  }

  const stats = useMemo(() => {
    let total = 0, sold = 0, low = 0, totalCost = 0;
    products.forEach((p) => {
      total += p.totalKg;
      sold += p.soldKg;
      totalCost += p.totalCost || 0;
      if (remainingKg(p.totalKg, p.soldKg) < 100) low++;
    });
    return { total, sold, remaining: total - sold, count: products.length, low, totalCost };
  }, [products]);

  const filteredRaw = useMemo(() => {
    return products.filter((p) => {
      const q = search.toLowerCase().trim();
      const matchSearch = !q ||
        p.grade.toLowerCase().includes(q) ||
        (p.batchNo && p.batchNo.toString().includes(q)) ||
        (p.gaugeNumber && p.gaugeNumber.toString().includes(q)) ||
        p.color.toLowerCase().includes(q) ||
        (p.container && p.container.toLowerCase().includes(q));
      const matchGrade = filterGrade === "all" || p.grade === filterGrade;
      const matchColor = filterColor === "all" || p.color === filterColor;
      const matchStatus = filterStatus === "all" || p.status === filterStatus;
      return matchSearch && matchGrade && matchColor && matchStatus;
    });
  }, [products, search, filterGrade, filterColor, filterStatus]);

  const groupedProducts = useMemo<GroupedProduct[]>(() => {
    const map = new Map<string, GroupedProduct>();
    for (const p of filteredRaw) {
      const key = [p.batchNo ?? "NO_ART", p.grade.trim().toLowerCase(), p.sizeThickness, p.sizeWidth, p.color.toUpperCase()].join("|");
      if (!map.has(key)) {
        map.set(key, { ...p, subItems: [p] });
      } else {
        const ex = map.get(key)!;
        ex.totalKg = +(ex.totalKg + p.totalKg).toFixed(2);
        ex.soldKg = +(ex.soldKg + p.soldKg).toFixed(2);
        ex.totalFoot = (ex.totalFoot || 0) + (p.totalFoot || 0) || null;
        ex.totalCost = +(ex.totalCost + (p.totalCost || 0)).toFixed(2);
        ex.subItems.push(p);
      }
    }
    return Array.from(map.values());
  }, [filteredRaw]);

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = groupedProducts.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(groupedProducts.length / itemsPerPage) || 1;
  const uniqueGrades = Array.from(new Set(products.map((p) => p.grade)));

  return (
    <div className="max-w-[95vw] xl:max-w-[1500px] mx-auto space-y-6 pb-20 animate-fade-in px-2 sm:px-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">Stock (Inventory)</h1>
          <p className="text-slate-500 text-sm mt-1">CTN column removed. Expense & Total Cost tracked.</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <div className="bg-white rounded-xl border p-4"><p className="text-xs font-semibold text-slate-500">Total Stock</p><h3 className="text-2xl font-bold">{stats.total.toLocaleString()} <span className="text-xs text-slate-400">KG</span></h3></div>
        <div className="bg-white rounded-xl border p-4"><p className="text-xs font-semibold text-slate-500">Sold</p><h3 className="text-2xl font-bold text-emerald-600">{stats.sold.toLocaleString()} <span className="text-xs text-slate-400">KG</span></h3></div>
        <div className="bg-white rounded-xl border p-4"><p className="text-xs font-semibold text-slate-500">Remaining</p><h3 className="text-2xl font-bold text-indigo-600">{stats.remaining.toLocaleString()} <span className="text-xs text-slate-400">KG</span></h3></div>
        <div className="bg-white rounded-xl border p-4"><p className="text-xs font-semibold text-slate-500">Total Articles</p><h3 className="text-2xl font-bold text-amber-600">{groupedProducts.length}</h3></div>
        <div className="bg-white rounded-xl border p-4"><p className="text-xs font-semibold text-slate-500">Total Cost (PKR)</p><h3 className="text-xl font-bold text-rose-700">PKR {stats.totalCost.toLocaleString()}</h3></div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border p-4">
        <div className="flex flex-wrap gap-3 mb-4">
          <Link href="/admin/stock/new" className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium">+ Add New Stock</Link>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by Article / Grade / Container / Gauge..." className="flex-1 px-4 py-2 rounded-lg border text-sm" />
          <select value={filterGrade} onChange={(e) => setFilterGrade(e.target.value)} className="px-3 py-2 rounded-lg border text-sm bg-white">
            <option value="all">All Grades</option>
            {uniqueGrades.map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
          <select value={filterColor} onChange={(e) => setFilterColor(e.target.value)} className="px-3 py-2 rounded-lg border text-sm bg-white">
            <option value="all">All Colours</option>
            <option value="BLUE">Blue</option>
            <option value="WHITE">White</option>
          </select>
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="px-3 py-2 rounded-lg border text-sm bg-white">
            <option value="all">All Status</option>
            <option value="available">Available</option>
            <option value="making">Making</option>
            <option value="on_the_way">In Transit</option>
            <option value="out_of_stock">Sold Out</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse whitespace-nowrap">
            <thead>
              <tr className="bg-[#0f172a] text-white text-xs uppercase font-semibold">
                <th className="p-3">#</th>
                <th className="p-3">Article / Grade</th>
                <th className="p-3">Container</th>
                <th className="p-3">Gauge</th>
                <th className="p-3">Size (T × W)</th>
                <th className="p-3">Colour</th>
                <th className="p-3 text-right">Total KG</th>
                <th className="p-3 text-right">Sold</th>
                <th className="p-3 text-right">Remaining</th>
                <th className="p-3 text-center">Status</th>
                <th className="p-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading ? (
                <tr><td colSpan={11} className="p-10 text-center">Loading...</td></tr>
              ) : currentItems.length === 0 ? (
                <tr><td colSpan={11} className="p-10 text-center">No products found.</td></tr>
              ) : currentItems.map((p, idx) => {
                const rem = remainingKg(p.totalKg, p.soldKg);
                return (
                  <tr key={p.id} className="hover:bg-slate-50">
                    <td className="p-3 text-slate-500">{indexOfFirstItem + idx + 1}</td>
                    <td className="p-3">
                      <div className="font-bold text-slate-900">{p.grade} {p.subItems.length > 1 && <span className="text-[10px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">{p.subItems.length} merged</span>}</div>
                      <div className="text-xs text-slate-500">Art: {p.batchNo || "N/A"}</div>
                    </td>
                    <td className="p-3 text-xs text-slate-600">{p.container || "-"}</td>
                    <td className="p-3">{p.sizeThickness}</td>
                    <td className="p-3">{p.sizeWidth}</td>
                    <td className="p-3">{p.color}</td>
                    <td className="p-3 text-right font-bold">{p.totalKg.toLocaleString()}</td>
                    <td className="p-3 text-right font-bold">{p.soldKg.toLocaleString()}</td>
                    <td className="p-3 text-right font-bold">{rem.toLocaleString()}</td>
                    <td className="p-3 text-center">
                      <span className={`px-2 py-1 rounded-full text-[11px] font-bold ${
                        p.status === "available" ? "bg-emerald-100 text-emerald-800" :
                        p.status === "making" ? "bg-purple-100 text-purple-800" :
                        p.status === "on_the_way" ? "bg-amber-100 text-amber-800" : "bg-rose-100 text-rose-800"
                      }`}>{p.status.replace(/_/g, " ")}</span>
                    </td>
                    <td className="p-3">
                      <div className="flex items-center justify-center gap-2">
                        <button onClick={() => setViewProduct(p)} className="text-blue-600" title="View">👁</button>
                        <Link href={`/admin/stock/${p.id}`} className="text-amber-600" title="Edit">✏️</Link>
                        <button onClick={() => { setDeleteIds(p.subItems.map((s) => s.id)); setDeleteName(p.grade); }} className="text-rose-600" title="Delete">🗑</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* VIEW MODAL with Expense & Total Cost */}
      {viewProduct && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl overflow-hidden">
            <div className="bg-[#0f172a] px-6 py-4 flex justify-between text-white">
              <div><h3 className="font-bold text-xl">Product Details</h3><p className="text-xs text-slate-300">{viewProduct.container || "No Container"}</p></div>
              <button onClick={() => setViewProduct(null)} className="text-white/80">✕</button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div><span className="text-slate-500">Grade:</span> <b>{viewProduct.grade}</b></div>
                <div><span className="text-slate-500">Size:</span> <b>{viewProduct.sizeThickness}×{viewProduct.sizeWidth}mm</b></div>
                <div><span className="text-slate-500">Edge:</span> <b>{viewProduct.edge || "-"}</b></div>
                <div><span className="text-slate-500">Hardness:</span> <b>{viewProduct.hardness || "-"}</b></div>
              </div>
              <div className="bg-slate-50 rounded-xl p-4 grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                <div><span className="text-slate-500">Total KG:</span> <b>{viewProduct.totalKg.toLocaleString()}</b></div>
                <div><span className="text-slate-500">Price/KG (¥):</span> <b>¥{viewProduct.pricePerKgRmb}</b></div>
                <div><span className="text-slate-500">T. RMB (¥):</span> <b>¥{(viewProduct.totalKg * viewProduct.pricePerKgRmb).toLocaleString()}</b></div>
                <div><span className="text-slate-500">Rate PKR:</span> <b>{viewProduct.rateInPkr}</b></div>
                <div><span className="text-slate-500">T. PKR:</span> <b>{((viewProduct.totalKg * viewProduct.pricePerKgRmb) * viewProduct.rateInPkr).toLocaleString()}</b></div>
                <div><span className="text-slate-500">Expense (PKR/kg):</span> <b>{viewProduct.expense}</b></div>
                <div className="col-span-2 md:col-span-3 text-rose-700 font-bold">
                  T. Cost (PKR): PKR {viewProduct.totalCost.toLocaleString()}
                </div>
              </div>
            </div>
            <div className="px-6 py-4 bg-slate-50 border-t flex justify-between">
              <button onClick={() => { setDeleteIds(viewProduct.subItems.map((s) => s.id)); setDeleteName(viewProduct.grade); }} className="text-rose-600 text-sm">Delete</button>
              <div className="flex gap-2">
                <button onClick={() => setViewProduct(null)} className="px-4 py-2 rounded-lg bg-slate-200">Close</button>
                <Link href={`/admin/stock/${viewProduct.id}`} className="px-4 py-2 rounded-lg bg-blue-600 text-white">Edit</Link>
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog open={deleteIds.length > 0} title="Delete Product?" message={`Delete "${deleteName}"?`} confirmLabel="Yes, Delete" cancelLabel="Cancel" variant="danger" loading={deleting} onConfirm={handleDelete} onCancel={() => setDeleteIds([])} />
    </div>
  );
}