"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ToastProvider";
import Link from "next/link";

type RowData = {
  batchNo: string; date: string; grade: string; description: string;
  sizeThickness: string; sizeWidth: string; gaugeNumber: string; widthInch: string;
  footPerUnit: string; ctn: string; kgPerUnit: string; totalKg: string;
  status: string; color: string; pricePerKgRmb: string; rateInPkr: string;
};

const emptyRow: RowData = {
  batchNo: "", date: "", grade: "", description: "", sizeThickness: "", sizeWidth: "",
  gaugeNumber: "", widthInch: "", footPerUnit: "", ctn: "1", kgPerUnit: "", totalKg: "",
  status: "available", color: "BLUE", pricePerKgRmb: "", rateInPkr: "",
};

export default function BulkAddStock() {
  const router = useRouter();
  const { toast } = useToast();
  const [rows, setRows] = useState<RowData[]>([{ ...emptyRow }]);
  const [submitting, setSubmitting] = useState(false);

  const handleRowChange = (index: number, field: keyof RowData, value: string) => {
    const updatedRows = [...rows];
    updatedRows[index][field] = value;

    // EXCEL FORMULA 1: Total KG = KG/Unit * CTN (T KGS = KG * CTN)
    if (field === "kgPerUnit" || field === "ctn") {
      const kg = parseFloat(updatedRows[index].kgPerUnit) || 0;
      const ctn = parseFloat(updatedRows[index].ctn) || 0;
      updatedRows[index].totalKg = (kg * ctn).toFixed(2);
    }

    setRows(updatedRows);
  };

  const addRow = () => {
    setRows([...rows, { ...emptyRow }]);
  };

  const removeRow = (index: number) => {
    if (rows.length === 1) return;
    const updatedRows = rows.filter((_, i) => i !== index);
    setRows(updatedRows);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const formattedProducts = rows
        .filter(row => row.grade && row.sizeThickness) // Sirf zaroori fields check ki hain
        .map(row => ({
          batchNo: row.batchNo ? Number(row.batchNo) : null,
          date: row.date ? new Date(row.date).toISOString() : null,
          grade: row.grade,
          description: row.description || null,
          sizeThickness: Number(row.sizeThickness),
          sizeWidth: Number(row.sizeWidth) || 0,
          gaugeNumber: row.gaugeNumber ? Number(row.gaugeNumber) : null,
          widthInch: row.widthInch ? Number(row.widthInch) : null,
          footPerUnit: row.footPerUnit ? Number(row.footPerUnit) : null,
          totalFoot: (Number(row.footPerUnit) * Number(row.ctn)) || null, // Formula: Foot * CTN
          color: row.color,
          ctn: Number(row.ctn) || 0,
          kgPerUnit: Number(row.kgPerUnit) || 0,
          totalKg: Number(row.totalKg) || 0,
          status: row.status,
          pricePerKgRmb: Number(row.pricePerKgRmb) || 0,
          rateInPkr: Number(row.rateInPkr) || 0,
        }));

      if (formattedProducts.length === 0) {
        toast("error", "Please fill at least Grade and Thickness.");
        setSubmitting(false);
        return;
      }

      const res = await fetch("/api/admin/stock/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ products: formattedProducts }),
      });

      if (res.ok) {
        toast("success", `${formattedProducts.length} products added successfully!`);
        router.push("/admin/stock");
      } else {
        const err = await res.json();
        toast("error", err.error || "Failed to save");
      }
    } catch (error) {
      toast("error", "Network error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-20 animate-fade-in px-4 sm:px-6">
      
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-slate-900 flex items-center gap-2">
            <svg viewBox="0 0 24 24" fill="none" className="w-8 h-8 text-blue-600" strokeWidth="2" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
            Bulk Add Stock
          </h1>
          <p className="text-slate-500 mt-1">Add multiple products easily. Formulas are auto-calculated.</p>
        </div>
        <Link href="/admin/stock" className="text-sm font-semibold text-slate-600 hover:text-blue-700 bg-white border border-slate-300 px-4 py-2 rounded-xl">
          ← Back to Stock
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        
        {rows.map((row, index) => {
          // Live Calculations for display in UI
          const tKg = parseFloat(row.totalKg) || 0;
          const priceRmb = parseFloat(row.pricePerKgRmb) || 0;
          const ratePkr = parseFloat(row.rateInPkr) || 0;
          
          // EXCEL FORMULA 2: t.rmb = T KGS * price per kg
          const tRmb = tKg * priceRmb;
          // EXCEL FORMULA 3: t.pkr = t.rmb * rate in pkr
          const tPkr = tRmb * ratePkr;

          return (
            <div key={index} className="bg-white rounded-3xl border border-slate-200 shadow-lg relative overflow-hidden transition-all hover:border-blue-300">
              
              <div className="bg-slate-50 border-b border-slate-200 px-6 py-3 flex justify-between items-center">
                <div className="font-bold text-slate-700 flex items-center gap-2">
                  <span className="flex items-center justify-center w-6 h-6 rounded-full bg-blue-100 text-blue-700 text-sm">{index + 1}</span>
                  Entry #{index + 1}
                </div>
                <button type="button" onClick={() => removeRow(index)} disabled={rows.length === 1} className="text-rose-500 hover:text-rose-700 disabled:opacity-30 flex items-center gap-1 text-sm font-medium">
                  <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" strokeWidth="2" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                  Remove
                </button>
              </div>

              <div className="p-6 space-y-6">
                
                {/* Line 1: Basic Info */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                  <label className="block">
                    <span className="block text-sm font-semibold text-slate-600 mb-1">Article No (NO)</span>
                    <input type="number" value={row.batchNo} onChange={e => handleRowChange(index, 'batchNo', e.target.value)} className="w-full text-lg p-3 border border-slate-300 rounded-xl focus:border-blue-500 focus:outline-none" placeholder="e.g. 1" />
                  </label>
                  <label className="block">
                    <span className="block text-sm font-semibold text-slate-600 mb-1">Date</span>
                    <input type="date" value={row.date} onChange={e => handleRowChange(index, 'date', e.target.value)} className="w-full text-lg p-3 border border-slate-300 rounded-xl focus:border-blue-500 focus:outline-none" />
                  </label>
                  <label className="block">
                    <span className="block text-sm font-semibold text-slate-600 mb-1">Grade *</span>
                    <input type="text" required value={row.grade} onChange={e => handleRowChange(index, 'grade', e.target.value)} className="w-full text-lg p-3 border border-slate-300 rounded-xl focus:border-blue-500 focus:outline-none uppercase" placeholder="65Mn" />
                  </label>
                  <label className="block sm:col-span-2">
                    <span className="block text-sm font-semibold text-slate-600 mb-1">Description</span>
                    <input type="text" value={row.description} onChange={e => handleRowChange(index, 'description', e.target.value)} className="w-full text-lg p-3 border border-slate-300 rounded-xl focus:border-blue-500 focus:outline-none" placeholder="Kitchen knife etc." />
                  </label>
                </div>

                {/* Line 2: Specs */}
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                  <label className="block">
                    <span className="block text-sm font-semibold text-slate-600 mb-1">Thickness *</span>
                    <input type="number" step="0.01" required value={row.sizeThickness} onChange={e => handleRowChange(index, 'sizeThickness', e.target.value)} className="w-full text-lg p-3 border border-slate-300 rounded-xl focus:border-blue-500 focus:outline-none" placeholder="0.48" />
                  </label>
                  <label className="block">
                    <span className="block text-sm font-semibold text-slate-600 mb-1">Width (mm)</span>
                    <input type="number" value={row.sizeWidth} onChange={e => handleRowChange(index, 'sizeWidth', e.target.value)} className="w-full text-lg p-3 border border-slate-300 rounded-xl focus:border-blue-500 focus:outline-none" placeholder="100" />
                  </label>
                  <label className="block">
                    <span className="block text-sm font-semibold text-slate-600 mb-1">Gauge</span>
                    <input type="number" value={row.gaugeNumber} onChange={e => handleRowChange(index, 'gaugeNumber', e.target.value)} className="w-full text-lg p-3 border border-slate-300 rounded-xl focus:border-blue-500 focus:outline-none" placeholder="25" />
                  </label>
                  <label className="block">
                    <span className="block text-sm font-semibold text-slate-600 mb-1">Width (Inch)</span>
                    <input type="number" step="0.01" value={row.widthInch} onChange={e => handleRowChange(index, 'widthInch', e.target.value)} className="w-full text-lg p-3 border border-slate-300 rounded-xl focus:border-blue-500 focus:outline-none" placeholder="3.9" />
                  </label>
                  <label className="block">
                    <span className="block text-sm font-semibold text-slate-600 mb-1">Foot</span>
                    <input type="number" step="0.01" value={row.footPerUnit} onChange={e => handleRowChange(index, 'footPerUnit', e.target.value)} className="w-full text-lg p-3 border border-slate-300 rounded-xl focus:border-blue-500 focus:outline-none" placeholder="25" />
                  </label>
                  <label className="block">
                    <span className="block text-sm font-semibold text-slate-600 mb-1">Colour</span>
                    <select value={row.color} onChange={e => handleRowChange(index, 'color', e.target.value)} className="w-full text-lg p-3 border border-slate-300 rounded-xl focus:border-blue-500 focus:outline-none bg-white">
                      <option value="BLUE">Blue</option>
                      <option value="WHITE">White</option>
                    </select>
                  </label>
                </div>

                {/* Line 3: Quantities & Formulas */}
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-4">
                  <label className="block">
                    <span className="block text-sm font-semibold text-slate-600 mb-1">CTN</span>
                    <input type="number" required value={row.ctn} onChange={e => handleRowChange(index, 'ctn', e.target.value)} className="w-full text-lg p-3 border border-slate-300 rounded-xl focus:border-blue-500 focus:outline-none text-center" />
                  </label>
                  <label className="block">
                    <span className="block text-sm font-semibold text-slate-600 mb-1">KG / Unit</span>
                    <input type="number" step="0.01" required value={row.kgPerUnit} onChange={e => handleRowChange(index, 'kgPerUnit', e.target.value)} className="w-full text-lg p-3 border border-slate-300 rounded-xl focus:border-blue-500 focus:outline-none" placeholder="174.3" />
                  </label>
                  <label className="block">
                    <span className="block text-sm font-bold text-blue-700 mb-1">T. KGS (Auto)</span>
                    <input type="number" readOnly value={row.totalKg} className="w-full text-lg p-3 border border-blue-300 rounded-xl bg-blue-100/50 text-blue-900 font-bold focus:outline-none" placeholder="Auto" />
                  </label>
                  <label className="block">
                    <span className="block text-sm font-semibold text-slate-600 mb-1">Price/KG (¥)</span>
                    <input type="number" step="0.01" value={row.pricePerKgRmb} onChange={e => handleRowChange(index, 'pricePerKgRmb', e.target.value)} className="w-full text-lg p-3 border border-slate-300 rounded-xl focus:border-blue-500 focus:outline-none" placeholder="500" />
                  </label>
                  
                  {/* T. RMB Field */}
                  <label className="block">
                    <span className="block text-sm font-bold text-emerald-700 mb-1">T. RMB (Auto)</span>
                    <input type="number" readOnly value={tRmb.toFixed(2)} className="w-full text-lg p-3 border border-emerald-300 rounded-xl bg-emerald-100/50 text-emerald-900 font-bold focus:outline-none" placeholder="Auto" />
                  </label>

                  <label className="block">
                    <span className="block text-sm font-semibold text-slate-600 mb-1">Rate in PKR</span>
                    <input type="number" step="0.01" value={row.rateInPkr} onChange={e => handleRowChange(index, 'rateInPkr', e.target.value)} className="w-full text-lg p-3 border border-slate-300 rounded-xl focus:border-blue-500 focus:outline-none" placeholder="39" />
                  </label>

                  {/* T. PKR Field */}
                  <label className="block">
                    <span className="block text-sm font-bold text-indigo-700 mb-1">T. PKR (Auto)</span>
                    <input type="number" readOnly value={tPkr.toFixed(2)} className="w-full text-lg p-3 border border-indigo-300 rounded-xl bg-indigo-100/50 text-indigo-900 font-bold focus:outline-none" placeholder="Auto" />
                  </label>
                </div>

              </div>
            </div>
          );
        })}

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-200">
          <button type="button" onClick={addRow} className="w-full sm:w-auto inline-flex justify-center items-center gap-2 px-6 py-3 bg-white border-2 border-blue-600 text-blue-700 rounded-xl hover:bg-blue-50 font-bold text-lg transition-colors shadow-sm">
            <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" strokeWidth="2.5" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
            Add Another Entry
          </button>
          
          <button type="submit" disabled={submitting} className="w-full sm:w-auto inline-flex justify-center items-center gap-2 bg-gradient-to-r from-emerald-600 to-emerald-800 hover:from-emerald-700 hover:to-emerald-900 text-white px-10 py-3.5 rounded-xl font-bold text-lg shadow-lg transition-all disabled:opacity-50">
            {submitting ? "Saving..." : "Save All Entries"}
            <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" strokeWidth="2.5" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
          </button>
        </div>

      </form>
    </div>
  );
}