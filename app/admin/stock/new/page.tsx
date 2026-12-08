"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useToast } from "@/components/ToastProvider";
import Link from "next/link";

export default function NewProduct() {
  const router = useRouter();
  const { toast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  
  const [form, setForm] = useState({
    batchNo: "", date: "", grade: "", description: "", hardness: "",
    size: "", gaugeNumber: "", widthInch: "", gaugeText: "",
    color: "BLUE", ctn: "0", kgPerUnit: "0", totalKg: "0", status: "available",
    pricePerKgRmb: "0", rateInPkr: "0", footPerUnit: "", 
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const ctnNum = Number(form.ctn) || 0;
  const footNum = Number(form.footPerUnit) || 0;
  const totalFoot = ctnNum * footNum;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);

    const m = form.size.match(/([\d.]+)\s*[*xX]\s*([\d.]+)/);
    if (!m) {
      toast("error", "Invalid SIZE format. Use e.g. 0.48*100");
      setSubmitting(false);
      return;
    }
    if (!form.grade.trim()) {
      toast("error", "Grade is required");
      setSubmitting(false);
      return;
    }

    const [t, w] = [parseFloat(m[1]), parseFloat(m[2])];

    try {
      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          batchNo: form.batchNo ? Number(form.batchNo) : null,
          date: form.date || null,
          grade: form.grade,
          description: form.description || null,
          hardness: form.hardness || null,
          sizeThickness: t, sizeWidth: w,
          gaugeNumber: form.gaugeNumber ? Number(form.gaugeNumber) : null,
          widthInch: form.widthInch ? Number(form.widthInch) : null,
          gaugeText: form.gaugeText || null,
          color: form.color,
          ctn: Number(form.ctn),
          kgPerUnit: Number(form.kgPerUnit),
          totalKg: Number(form.totalKg),
          status: form.status,
          pricePerKgRmb: Number(form.pricePerKgRmb),
          rateInPkr: Number(form.rateInPkr),
          footPerUnit: Number(form.footPerUnit) || null,
          totalFoot: totalFoot || null,
        }),
      });
      
      if (res.ok) {
        toast("success", "Product added successfully!");
        router.push("/admin/stock");
      } else {
        const err = await res.json().catch(() => ({ error: "Unknown error" }));
        toast("error", err.error || "Failed to add product");
        setSubmitting(false);
      }
    } catch {
      toast("error", "Network error. Please try again.");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={submit} className="max-w-4xl space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-brand-950">Add New Product</h1>
          <p className="text-sm text-slate-600">Enter stock details and pricing</p>
        </div>
        <Link href="/admin/stock" className="text-sm font-medium text-slate-500 hover:text-brand-700">← Back to Stock</Link>
      </div>

      <div className="card p-6 space-y-6">
        <div>
          <h3 className="font-display text-lg font-bold text-brand-900 border-b pb-2 mb-4">Basic Info</h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-700">Article No (NO)</span>
              <input name="batchNo" type="number" value={form.batchNo} onChange={handleChange} className="input-field" placeholder="e.g. 1" />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-700">DATE</span>
              <input name="date" type="date" value={form.date} onChange={handleChange} className="input-field" />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-700">GRADE</span>
              <input name="grade" type="text" value={form.grade} onChange={handleChange} className="input-field" placeholder="e.g. 65Mn" />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-700">SIZE</span>
              <input name="size" type="text" value={form.size} onChange={handleChange} className="input-field" placeholder="e.g. 0.48*100" />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-700">GAUGE (Number)</span>
              <input name="gaugeNumber" type="number" value={form.gaugeNumber} onChange={handleChange} className="input-field" />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-700">WIDTH IN INCH</span>
              <input name="widthInch" type="number" value={form.widthInch} onChange={handleChange} className="input-field" />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-700">ARTICLE / DESCRIPTION</span>
              <input name="description" type="text" value={form.description} onChange={handleChange} className="input-field" />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-700">HARDNESS</span>
              <input name="hardness" type="text" value={form.hardness} onChange={handleChange} className="input-field" />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-700">GAUGE (TEXT)</span>
              <input name="gaugeText" type="text" value={form.gaugeText} onChange={handleChange} className="input-field" />
            </label>
          </div>
        </div>

        <div>
          <h3 className="font-display text-lg font-bold text-brand-900 border-b pb-2 mb-4">Stock & Color</h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
             <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-700">COLOUR</span>
              <select name="color" value={form.color} onChange={handleChange} className="input-field">
                <option value="BLUE">BLUE</option>
                <option value="WHITE">WHITE</option>
              </select>
            </label>
             <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-700">STATUS</span>
              <select name="status" value={form.status} onChange={handleChange} className="input-field">
                <option value="available">Available</option>
                <option value="out_of_stock">Out of Stock</option>
                <option value="on_the_way">On the Way</option>
              </select>
            </label>
             <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-700">CTN</span>
              <input name="ctn" type="number" value={form.ctn} onChange={handleChange} className="input-field" />
            </label>
             <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-700">KG (Per Unit)</span>
              <input name="kgPerUnit" type="number" value={form.kgPerUnit} onChange={handleChange} className="input-field" />
            </label>
             <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-700">T KGS (Total Weight)</span>
              <input name="totalKg" type="number" value={form.totalKg} onChange={handleChange} className="input-field" />
            </label>
             <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-700">Foot (Per Unit)</span>
              <input name="footPerUnit" type="number" value={form.footPerUnit} onChange={handleChange} className="input-field" />
            </label>
             <div className="block">
              <span className="mb-1 block text-sm font-medium text-slate-700">Total Foot (Auto)</span>
              <div className="input-field bg-slate-100 font-bold">{totalFoot > 0 ? totalFoot.toLocaleString() : '-'}</div>
            </div>
          </div>
        </div>

        <div>
          <h3 className="font-display text-lg font-bold text-brand-900 border-b pb-2 mb-4">Pricing</h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
             <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-700">Price per KG (¥ RMB)</span>
              <input name="pricePerKgRmb" type="number" value={form.pricePerKgRmb} onChange={handleChange} className="input-field" />
            </label>
             <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-700">Rate in PKR</span>
              <input name="rateInPkr" type="number" value={form.rateInPkr} onChange={handleChange} className="input-field" />
            </label>
          </div>
        </div>
      </div>

      <button disabled={submitting} className="btn-primary w-full py-4 text-lg">
        {submitting ? "Saving..." : "Save Product"}
      </button>
    </form>
  );
}