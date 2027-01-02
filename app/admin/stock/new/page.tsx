"use client";

import { useState } from "react";
import { useToast } from "@/components/ToastProvider";
import Link from "next/link";
import { mmToSwgGauge } from "@/lib/swg";
import { kgToFeet, mmToInch } from "@/lib/weight";

type RowData = {
  batchNo: string; date: string; container: string; grade: string; description: string;
  hardness: string; edge: string; sizeThickness: string; sizeWidth: string;
  gaugeNumber: string; widthInch: string; footPerUnit: string; kgPerUnit: string;
  totalKg: string; status: string; color: string; pricePerKgRmb: string;
  rateInPkr: string; expense: string;
};

const emptyRow: RowData = {
  batchNo: "", date: "", container: "", grade: "", description: "",
  hardness: "", edge: "", sizeThickness: "", sizeWidth: "",
  gaugeNumber: "", widthInch: "", footPerUnit: "", kgPerUnit: "",
  totalKg: "", status: "available", color: "BLUE", pricePerKgRmb: "",
  rateInPkr: "", expense: "",
};

export default function BulkAddStock() {
  const { toast } = useToast();
  const [rows, setRows] = useState<RowData[]>([{ ...emptyRow }]);
  const [submitting, setSubmitting] = useState(false);

  const handleRowChange = (index: number, field: keyof RowData, value: string) => {
    const updated = [...rows];
    updated[index][field] = value;

    const t = parseFloat(updated[index].sizeThickness) || 0;
    const w = parseFloat(updated[index].sizeWidth) || 0;

    // 1. AUTO WIDTH IN INCH: Width (mm) / 25.4
    if (field === "sizeWidth") {
      updated[index].widthInch = w > 0 ? String(mmToInch(w)) : "";
    }

    // 2. AUTO SWG GAUGE from Thickness (MM)
    if (field === "sizeThickness") {
      const { gauge } = mmToSwgGauge(t);
      if (gauge !== null) updated[index].gaugeNumber = String(gauge);
    }

    // 3. Auto Total KG if KG/Unit changed and totalKg not set
    if (field === "kgPerUnit" && !updated[index].totalKg) {
      updated[index].totalKg = value;
    }

    // 4. AUTO FOOT (Unit) from KG/Unit, Thickness, Width
    if (field === "kgPerUnit" || field === "sizeThickness" || field === "sizeWidth") {
      const newKgUnit = parseFloat(updated[index].kgPerUnit) || 0;
      const newT = parseFloat(updated[index].sizeThickness) || 0;
      const newW = parseFloat(updated[index].sizeWidth) || 0;
      if (newT > 0 && newW > 0 && newKgUnit > 0) {
        updated[index].footPerUnit = String(kgToFeet(newKgUnit, newW, newT));
      }
    }

    setRows(updated);
  };

  const addRow = () => setRows([...rows, { ...emptyRow }]);
  const removeRow = (index: number) => {
    if (rows.length === 1) return;
    setRows(rows.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const formattedProducts = rows
        .filter((row) => row.grade && row.sizeThickness && row.totalKg)
        .map((row) => {
          const totalKg = parseFloat(row.totalKg) || 0;
          const kgPerUnit = parseFloat(row.kgPerUnit) || totalKg;
          const t = parseFloat(row.sizeThickness) || 0;
          const w = parseFloat(row.sizeWidth) || 0;
          const priceRmb = parseFloat(row.pricePerKgRmb) || 0;
          const ratePkr = parseFloat(row.rateInPkr) || 0;
          const expense = parseFloat(row.expense) || 0;

          const tRmb = +(totalKg * priceRmb).toFixed(2);
          const tPkr = +(tRmb * ratePkr).toFixed(2);
          const totalCost = +((expense * totalKg) + tPkr).toFixed(2);

          const footUnit = parseFloat(row.footPerUnit) || kgToFeet(kgPerUnit, w, t);
          const totalFoot = kgToFeet(totalKg, w, t);

          const { gauge } = mmToSwgGauge(t);
          const widthInchVal = row.widthInch ? Number(row.widthInch) : (w > 0 ? mmToInch(w) : null);

          return {
            batchNo: row.batchNo ? Number(row.batchNo) : null,
            date: row.date ? new Date(row.date).toISOString() : null,
            container: row.container || null,
            grade: row.grade,
            description: row.description || null,
            hardness: row.hardness || null,
            edge: row.edge || null,
            sizeThickness: t,
            sizeWidth: w,
            gaugeNumber: row.gaugeNumber ? Number(row.gaugeNumber) : gauge,
            widthInch: widthInchVal,
            footPerUnit: footUnit || null,
            totalFoot: totalFoot || null,
            color: row.color,
            kgPerUnit,
            totalKg,
            status: row.status,
            pricePerKgRmb: priceRmb,
            rateInPkr: ratePkr,
            expense,
            totalCost,
          };
        });

      if (formattedProducts.length === 0) {
        toast("error", "Kam az kam 1 row mein Grade, Thickness aur Total KG likhein.");
        setSubmitting(false);
        return;
      }

      const res = await fetch("/api/admin/stock/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ products: formattedProducts }),
      });

      if (res.ok) {
        toast("success", `${formattedProducts.length} entries saved successfully!`);
        setRows([{ ...emptyRow }]);
      } else {
        const err = await res.json();
        toast("error", err.error || "Failed to save");
      }
    } catch {
      toast("error", "Network error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-20 animate-fade-in px-4 sm:px-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-slate-900">Bulk Add Stock</h1>
          <p className="text-slate-500 mt-1">
            Thickness se <b>SWG Gauge</b>, Width (mm) se <b>Width (Inch)</b> (÷25.4), aur KG se <b>Foot / Total Foot</b> auto-calculate hote hain.
          </p>
        </div>
        <Link href="/admin/stock" className="text-sm font-semibold text-slate-600 hover:text-blue-700 bg-white border border-slate-300 px-4 py-2 rounded-xl">
          ← Back to Stock
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {rows.map((row, index) => {
          const tKg = parseFloat(row.totalKg) || 0;
          const kgUnit = parseFloat(row.kgPerUnit) || 0;
          const t = parseFloat(row.sizeThickness) || 0;
          const w = parseFloat(row.sizeWidth) || 0;

          const priceRmb = parseFloat(row.pricePerKgRmb) || 0;
          const ratePkr = parseFloat(row.rateInPkr) || 0;
          const expense = parseFloat(row.expense) || 0;

          const tRmb = tKg * priceRmb;
          const tPkr = tRmb * ratePkr;
          const tCost = (expense * tKg) + tPkr;

          const autoFootUnit = kgUnit > 0 && t > 0 && w > 0 ? kgToFeet(kgUnit, w, t) : 0;
          const autoTotalFoot = tKg > 0 && t > 0 && w > 0 ? kgToFeet(tKg, w, t) : 0;
          const autoWidthInch = w > 0 ? mmToInch(w) : 0;

          const swgMatch = mmToSwgGauge(t);

          return (
            <div key={index} className="bg-white rounded-3xl border border-slate-200 shadow-lg overflow-hidden">
              <div className="bg-slate-50 border-b border-slate-200 px-6 py-3 flex justify-between items-center">
                <div className="font-bold text-slate-700 flex items-center gap-2">
                  <span className="flex items-center justify-center w-6 h-6 rounded-full bg-blue-100 text-blue-700 text-sm">{index + 1}</span>
                  Entry #{index + 1}
                </div>
                <button type="button" onClick={() => removeRow(index)} disabled={rows.length === 1} className="text-rose-500 hover:text-rose-700 disabled:opacity-30 text-sm font-medium">
                  Remove
                </button>
              </div>

              <div className="p-6 space-y-6">
                {/* Line 1: Basic & Container */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  <label className="block">
                    <span className="block text-sm font-semibold text-slate-600 mb-1">Container</span>
                    <input type="text" value={row.container} onChange={e => handleRowChange(index, 'container', e.target.value)} className="w-full text-base p-3 border border-slate-300 rounded-xl focus:border-blue-500 focus:outline-none" placeholder="container 02 anas" />
                  </label>
                  <label className="block">
                    <span className="block text-sm font-semibold text-slate-600 mb-1">Article No</span>
                    <input type="number" value={row.batchNo} onChange={e => handleRowChange(index, 'batchNo', e.target.value)} className="w-full text-base p-3 border border-slate-300 rounded-xl focus:border-blue-500 focus:outline-none" placeholder="e.g. 1" />
                  </label>
                  <label className="block">
                    <span className="block text-sm font-semibold text-slate-600 mb-1">Date</span>
                    <input type="date" value={row.date} onChange={e => handleRowChange(index, 'date', e.target.value)} className="w-full text-base p-3 border border-slate-300 rounded-xl focus:border-blue-500 focus:outline-none" />
                  </label>
                  <label className="block">
                    <span className="block text-sm font-semibold text-slate-600 mb-1">Grade *</span>
                    <input type="text" required value={row.grade} onChange={e => handleRowChange(index, 'grade', e.target.value)} className="w-full text-base p-3 border border-slate-300 rounded-xl focus:border-blue-500 focus:outline-none uppercase" placeholder="65Mn" />
                  </label>
                  <label className="block sm:col-span-2">
                    <span className="block text-sm font-semibold text-slate-600 mb-1">Description</span>
                    <input type="text" value={row.description} onChange={e => handleRowChange(index, 'description', e.target.value)} className="w-full text-base p-3 border border-slate-300 rounded-xl focus:border-blue-500 focus:outline-none" placeholder="Kitchen knife etc." />
                  </label>
                </div>

                {/* Line 2: Specs + Gauge + Width Inch Auto */}
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                  <label className="block">
                    <span className="block text-sm font-semibold text-slate-600 mb-1">Thickness (mm) *</span>
                    <input type="number" step="0.01" required value={row.sizeThickness} onChange={e => handleRowChange(index, 'sizeThickness', e.target.value)} className="w-full text-base p-3 border border-slate-300 rounded-xl focus:border-blue-500 focus:outline-none" placeholder="0.70" />
                  </label>
                  <label className="block">
                    <span className="block text-sm font-semibold text-slate-600 mb-1">Width (mm) *</span>
                    <input type="number" required value={row.sizeWidth} onChange={e => handleRowChange(index, 'sizeWidth', e.target.value)} className="w-full text-base p-3 border border-slate-300 rounded-xl focus:border-blue-500 focus:outline-none" placeholder="100" />
                  </label>
                  <label className="block">
                    <span className="block text-sm font-semibold text-slate-600 mb-1">Width (Inch Auto ÷25.4)</span>
                    <input
                      type="number"
                      step="0.001"
                      readOnly
                      value={row.widthInch || (autoWidthInch ? autoWidthInch : "")}
                      className="w-full text-base p-3 border border-slate-300 rounded-xl bg-slate-100 text-slate-800 font-semibold focus:outline-none"
                      placeholder="Auto"
                    />
                  </label>
                  <label className="block">
                    <span className="block text-sm font-bold text-blue-700 mb-1">Gauge (SWG Auto)</span>
                    <input type="number" value={row.gaugeNumber} onChange={e => handleRowChange(index, 'gaugeNumber', e.target.value)} className="w-full text-base p-3 border border-blue-300 rounded-xl bg-blue-50/50 text-blue-900 font-bold focus:border-blue-500 focus:outline-none" placeholder={swgMatch.gauge ? `Auto: ${swgMatch.gauge}` : "Auto"} />
                    {swgMatch.matchedMm && (
                      <span className="text-[11px] text-slate-500">SWG match: {swgMatch.matchedMm} mm</span>
                    )}
                  </label>
                  <label className="block">
                    <span className="block text-sm font-semibold text-slate-600 mb-1">Hardness</span>
                    <input type="text" value={row.hardness} onChange={e => handleRowChange(index, 'hardness', e.target.value)} className="w-full text-base p-3 border border-slate-300 rounded-xl focus:border-blue-500 focus:outline-none" placeholder="46-48" />
                  </label>
                  <label className="block">
                    <span className="block text-sm font-semibold text-slate-600 mb-1">Edge</span>
                    <input type="text" value={row.edge} onChange={e => handleRowChange(index, 'edge', e.target.value)} className="w-full text-base p-3 border border-slate-300 rounded-xl focus:border-blue-500 focus:outline-none" placeholder="Round edge" />
                  </label>
                  <label className="block">
                    <span className="block text-sm font-semibold text-slate-600 mb-1">Colour</span>
                    <select value={row.color} onChange={e => handleRowChange(index, 'color', e.target.value)} className="w-full text-base p-3 border border-slate-300 rounded-xl focus:border-blue-500 focus:outline-none bg-white">
                      <option value="BLUE">Blue</option>
                      <option value="WHITE">White</option>
                    </select>
                  </label>
                  <label className="block">
                    <span className="block text-sm font-semibold text-slate-600 mb-1">Status</span>
                    <select value={row.status} onChange={e => handleRowChange(index, 'status', e.target.value)} className="w-full text-base p-3 border border-slate-300 rounded-xl focus:border-blue-500 focus:outline-none bg-white">
                      <option value="available">Available</option>
                      <option value="making">Making</option>
                      <option value="on_the_way">In Transit</option>
                      <option value="out_of_stock">Sold Out</option>
                    </select>
                  </label>
                </div>

                {/* Line 3: Quantities, Foot, Pricing, Expense */}
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-4">
                  <label className="block">
                    <span className="block text-sm font-semibold text-slate-600 mb-1">KG / Unit</span>
                    <input type="number" step="0.01" value={row.kgPerUnit} onChange={e => handleRowChange(index, 'kgPerUnit', e.target.value)} className="w-full text-base p-3 border border-slate-300 rounded-xl focus:border-blue-500 focus:outline-none" placeholder="235.35" />
                  </label>
                  <label className="block">
                    <span className="block text-sm font-bold text-blue-700 mb-1">T. KGS (Total KG) *</span>
                    <input type="number" step="0.01" required value={row.totalKg} onChange={e => handleRowChange(index, 'totalKg', e.target.value)} className="w-full text-base p-3 border border-blue-300 rounded-xl bg-blue-50/50 text-blue-900 font-bold focus:border-blue-500 focus:outline-none" placeholder="2353.5" />
                  </label>
                  <label className="block">
                    <span className="block text-sm font-bold text-slate-700 mb-1">Foot (Unit Auto)</span>
                    <input type="number" step="0.01" value={row.footPerUnit || (autoFootUnit ? autoFootUnit : "")} onChange={e => handleRowChange(index, 'footPerUnit', e.target.value)} className="w-full text-base p-3 border border-slate-300 rounded-xl bg-slate-50 font-semibold focus:border-blue-500 focus:outline-none" placeholder={autoFootUnit ? `Auto: ${autoFootUnit}` : "Auto"} />
                  </label>
                  <label className="block">
                    <span className="block text-sm font-bold text-emerald-700 mb-1">Total Foot (ft Auto)</span>
                    <input type="number" readOnly value={autoTotalFoot ? autoTotalFoot : ""} className="w-full text-base p-3 border border-emerald-300 rounded-xl bg-emerald-50 text-emerald-900 font-bold focus:outline-none" placeholder="Auto" />
                  </label>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                  <label className="block">
                    <span className="block text-sm font-semibold text-slate-600 mb-1">Price/KG (¥)</span>
                    <input type="number" step="0.01" value={row.pricePerKgRmb} onChange={e => handleRowChange(index, 'pricePerKgRmb', e.target.value)} className="w-full text-base p-3 border border-slate-300 rounded-xl focus:border-blue-500 focus:outline-none" placeholder="6.15" />
                  </label>
                  <label className="block">
                    <span className="block text-sm font-bold text-emerald-700 mb-1">T. RMB (Auto ¥)</span>
                    <input type="number" readOnly value={tRmb ? tRmb.toFixed(2) : ""} className="w-full text-base p-3 border border-emerald-300 rounded-xl bg-emerald-50/50 text-emerald-900 font-bold focus:outline-none" placeholder="Auto" />
                  </label>
                  <label className="block">
                    <span className="block text-sm font-semibold text-slate-600 mb-1">Rate in PKR</span>
                    <input type="number" step="0.01" value={row.rateInPkr} onChange={e => handleRowChange(index, 'rateInPkr', e.target.value)} className="w-full text-base p-3 border border-slate-300 rounded-xl focus:border-blue-500 focus:outline-none" placeholder="44" />
                  </label>
                  <label className="block">
                    <span className="block text-sm font-bold text-indigo-700 mb-1">T. PKR (Auto)</span>
                    <input type="number" readOnly value={tPkr ? tPkr.toFixed(2) : ""} className="w-full text-base p-3 border border-indigo-300 rounded-xl bg-indigo-50/50 text-indigo-900 font-bold focus:outline-none" placeholder="Auto" />
                  </label>
                  <label className="block">
                    <span className="block text-sm font-semibold text-slate-600 mb-1">Expense (PKR/kg)</span>
                    <input type="number" step="0.01" value={row.expense} onChange={e => handleRowChange(index, 'expense', e.target.value)} className="w-full text-base p-3 border border-slate-300 rounded-xl focus:border-blue-500 focus:outline-none" placeholder="165" />
                  </label>
                </div>

                <div className="flex justify-end">
                  <div className="px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-bold flex items-center gap-3">
                    <span className="text-slate-400">T. Cost (Auto):</span>
                    <span className="text-emerald-400 text-lg">PKR {tCost.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-200">
          <button type="button" onClick={addRow} className="w-full sm:w-auto inline-flex justify-center items-center gap-2 px-6 py-3 bg-white border-2 border-blue-600 text-blue-700 rounded-xl hover:bg-blue-50 font-bold text-lg transition-colors shadow-sm">
            + Add Another Entry
          </button>
          <button type="submit" disabled={submitting} className="w-full sm:w-auto inline-flex justify-center items-center gap-2 bg-gradient-to-r from-emerald-600 to-emerald-800 hover:from-emerald-700 hover:to-emerald-900 text-white px-10 py-3.5 rounded-xl font-bold text-lg shadow-lg transition-all disabled:opacity-50">
            {submitting ? "Saving..." : "Save All Entries"}
          </button>
        </div>
      </form>
    </div>
  );
}