"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import ConfirmDialog from "@/components/ConfirmDialog";
import { useToast } from "@/components/ToastProvider";
import { mmToSwgGauge } from "@/lib/swg";
import { kgToFeet, mmToInch } from "@/lib/weight";

export default function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { toast } = useToast();
  const [form, setForm] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showDelete, setShowDelete] = useState(false);

  useEffect(() => {
    fetch(`/api/admin/products/${id}`).then((r) => r.json()).then((p) => {
      setForm({
        ...p,
        date: p.date ? p.date.slice(0, 10) : "",
      });
    });
  }, [id]);

  if (!form) return <p className="p-8 text-slate-500">Loading...</p>;

  const t = parseFloat(form.sizeThickness) || 0;
  const w = parseFloat(form.sizeWidth) || 0;
  const kgUnit = parseFloat(form.kgPerUnit) || 0;
  const totalKg = parseFloat(form.totalKg) || 0;

  const swgMatch = mmToSwgGauge(t);
  const autoFootUnit = kgUnit > 0 && t > 0 && w > 0 ? kgToFeet(kgUnit, w, t) : 0;
  const autoTotalFoot = totalKg > 0 && t > 0 && w > 0 ? kgToFeet(totalKg, w, t) : 0;
  const autoWidthInch = w > 0 ? mmToInch(w) : 0;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;

    setForm((prev: any) => {
      const updated = { ...prev, [name]: value };

      // Width MM -> Width Inch auto (÷ 25.4)
      if (name === "sizeWidth") {
        const wNum = parseFloat(value) || 0;
        updated.widthInch = wNum > 0 ? mmToInch(wNum) : "";
      }

      // Thickness -> SWG Gauge auto (if user wants auto-update)
      if (name === "sizeThickness") {
        const tNum = parseFloat(value) || 0;
        const { gauge } = mmToSwgGauge(tNum);
        if (gauge !== null) updated.gaugeNumber = gauge;
      }

      return updated;
    });
  };

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    const totalKgNum = Number(form.totalKg) || 0;
    const kgUnitNum = Number(form.kgPerUnit) || totalKgNum;
    const tNum = Number(form.sizeThickness) || 0;
    const wNum = Number(form.sizeWidth) || 0;
    const priceRmb = Number(form.pricePerKgRmb) || 0;
    const ratePkr = Number(form.rateInPkr) || 0;
    const expense = Number(form.expense) || 0;

    const tRmb = +(totalKgNum * priceRmb).toFixed(2);
    const tPkr = +(tRmb * ratePkr).toFixed(2);
    const totalCost = +((expense * totalKgNum) + tPkr).toFixed(2);

    const footUnit = Number(form.footPerUnit) || kgToFeet(kgUnitNum, wNum, tNum);
    const totalFoot = kgToFeet(totalKgNum, wNum, tNum);
    const autoGauge = form.gaugeNumber ? Number(form.gaugeNumber) : swgMatch.gauge;
    const widthInchVal = wNum > 0 ? mmToInch(wNum) : (form.widthInch ? Number(form.widthInch) : null);

    try {
      const res = await fetch(`/api/admin/products/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          batchNo: form.batchNo ? Number(form.batchNo) : null,
          date: form.date || null,
          container: form.container || null,
          grade: form.grade,
          description: form.description || null,
          hardness: form.hardness || null,
          edge: form.edge || null,
          sizeThickness: tNum,
          sizeWidth: wNum,
          gaugeNumber: autoGauge,
          widthInch: widthInchVal,
          gaugeText: form.gaugeText || null,
          color: form.color,
          kgPerUnit: kgUnitNum,
          totalKg: totalKgNum,
          status: form.status,
          pricePerKgRmb: priceRmb,
          rateInPkr: ratePkr,
          expense,
          totalCost,
          footPerUnit: footUnit || null,
          totalFoot: totalFoot || null,
        }),
      });
      if (res.ok) {
        toast("success", "Product updated");
        router.push("/admin/stock");
      } else {
        toast("error", "Update failed");
        setSaving(false);
      }
    } catch {
      toast("error", "Network error");
      setSaving(false);
    }
  }

  async function doDelete() {
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
      if (res.ok) {
        toast("success", "Deleted");
        router.push("/admin/stock");
      } else {
        toast("error", "Cannot delete");
        setDeleting(false);
        setShowDelete(false);
      }
    } catch {
      setDeleting(false);
      setShowDelete(false);
    }
  }

  return (
    <>
      <form onSubmit={save} className="max-w-3xl space-y-5">
        <div className="flex items-end justify-between">
          <div>
            <h1 className="font-display text-3xl font-bold text-brand-950">Edit Product</h1>
            <p className="text-sm text-slate-600">{form.grade} — {form.sizeThickness}×{form.sizeWidth} mm</p>
          </div>
          <button type="button" onClick={() => setShowDelete(true)} className="text-sm text-rose-600 hover:underline">Delete Product</button>
        </div>

        <div className="card p-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          <label className="block"><span className="mb-1 block text-sm font-medium text-slate-700">NO (Article)</span><input name="batchNo" type="number" value={form.batchNo ?? ""} onChange={handleChange} className="input-field" /></label>
          <label className="block"><span className="mb-1 block text-sm font-medium text-slate-700">DATE</span><input name="date" type="date" value={form.date ?? ""} onChange={handleChange} className="input-field" /></label>
          <label className="block"><span className="mb-1 block text-sm font-medium text-slate-700">CONTAINER</span><input name="container" type="text" value={form.container ?? ""} onChange={handleChange} className="input-field" /></label>
          <label className="block"><span className="mb-1 block text-sm font-medium text-slate-700">GRADE</span><input name="grade" type="text" value={form.grade ?? ""} onChange={handleChange} className="input-field" /></label>
          <label className="block"><span className="mb-1 block text-sm font-medium text-slate-700">DESCRIPTION</span><input name="description" type="text" value={form.description ?? ""} onChange={handleChange} className="input-field" /></label>
          <label className="block"><span className="mb-1 block text-sm font-medium text-slate-700">HARDNESS</span><input name="hardness" type="text" value={form.hardness ?? ""} onChange={handleChange} className="input-field" /></label>
          <label className="block"><span className="mb-1 block text-sm font-medium text-slate-700">EDGE</span><input name="edge" type="text" value={form.edge ?? ""} onChange={handleChange} className="input-field" /></label>
          <label className="block"><span className="mb-1 block text-sm font-medium text-slate-700">THICKNESS (mm)</span><input name="sizeThickness" type="number" step="0.01" value={form.sizeThickness ?? ""} onChange={handleChange} className="input-field" /></label>
          <label className="block"><span className="mb-1 block text-sm font-medium text-slate-700">WIDTH (mm)</span><input name="sizeWidth" type="number" value={form.sizeWidth ?? ""} onChange={handleChange} className="input-field" /></label>
          <label className="block">
            <span className="mb-1 block text-sm font-semibold text-slate-700">WIDTH (INCH AUTO ÷25.4)</span>
            <input
              name="widthInch"
              type="number"
              step="0.001"
              readOnly
              value={form.widthInch || (autoWidthInch ? autoWidthInch : "")}
              className="input-field bg-slate-100 font-semibold"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700">GAUGE (SWG Auto)</span>
            <input name="gaugeNumber" type="number" value={form.gaugeNumber ?? (swgMatch.gauge ?? "")} onChange={handleChange} className="input-field bg-blue-50/40" />
            {swgMatch.matchedMm && <span className="text-xs text-slate-500">SWG Match: {swgMatch.matchedMm} mm</span>}
          </label>
          <label className="block"><span className="mb-1 block text-sm font-medium text-slate-700">KG / UNIT</span><input name="kgPerUnit" type="number" step="0.01" value={form.kgPerUnit ?? ""} onChange={handleChange} className="input-field" /></label>
          <label className="block"><span className="mb-1 block text-sm font-medium text-slate-700">T. KGS (Total KG)</span><input name="totalKg" type="number" step="0.01" value={form.totalKg ?? ""} onChange={handleChange} className="input-field bg-blue-50/40 font-bold" /></label>
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700">FOOT (Unit Auto)</span>
            <input name="footPerUnit" type="number" step="0.01" value={form.footPerUnit ?? (autoFootUnit || "")} onChange={handleChange} className="input-field" />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-bold text-emerald-700">TOTAL FOOT (ft Auto)</span>
            <input readOnly value={autoTotalFoot || ""} className="input-field bg-emerald-50 font-bold text-emerald-900" />
          </label>
          <label className="block"><span className="mb-1 block text-sm font-medium text-slate-700">PRICE PER KG (¥)</span><input name="pricePerKgRmb" type="number" step="0.01" value={form.pricePerKgRmb ?? ""} onChange={handleChange} className="input-field" /></label>
          <label className="block"><span className="mb-1 block text-sm font-medium text-slate-700">RATE IN PKR</span><input name="rateInPkr" type="number" step="0.01" value={form.rateInPkr ?? ""} onChange={handleChange} className="input-field" /></label>
          <label className="block"><span className="mb-1 block text-sm font-medium text-slate-700">EXPENSE (PKR/kg)</span><input name="expense" type="number" step="0.01" value={form.expense ?? ""} onChange={handleChange} className="input-field" /></label>
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700">COLOUR</span>
            <select name="color" value={form.color ?? "BLUE"} onChange={handleChange} className="input-field">
              <option value="BLUE">BLUE</option>
              <option value="WHITE">WHITE</option>
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700">STATUS</span>
            <select name="status" value={form.status ?? "available"} onChange={handleChange} className="input-field">
              <option value="available">available</option>
              <option value="making">making</option>
              <option value="on_the_way">on_the_way</option>
              <option value="out_of_stock">out_of_stock</option>
            </select>
          </label>
        </div>

        <button disabled={saving} className="btn-primary">{saving ? "Saving..." : "Save Changes"}</button>
      </form>

      <ConfirmDialog open={showDelete} title="Delete this product?" message="This cannot be undone." confirmLabel="Yes, Delete" cancelLabel="Cancel" variant="danger" loading={deleting} onConfirm={doDelete} onCancel={() => setShowDelete(false)} />
    </>
  );
}