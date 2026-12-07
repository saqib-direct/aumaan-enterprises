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
  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  // Auto calculate total foot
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

  const F = ({ k, label, type = "text", placeholder = "" }: any) => (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-slate-700">{label}</span>
      <input type={type} value={(form as any)[k]} onChange={(e) => set(k, e.target.value)} placeholder={placeholder} className="input-field" />
    </label>
  );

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
        {/* Basic Info */}
        <div>
          <h3 className="font-display text-lg font-bold text-brand-900 border-b pb-2 mb-4">Basic Info</h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <F k="batchNo" label="Article No (NO)" type="number" placeholder="e.g. 1" />
            <F k="date" label="DATE" type="date" />
            <F k="grade" label="GRADE (e.g. 65Mn, C50)" placeholder="e.g. 65Mn" />
            <F k="size" label="SIZE (Thickness*Width)" placeholder="e.g. 0.48*100" />
            <F k="gaugeNumber" label="GAUGE (Number)" type="number" placeholder="e.g. 25" />
            <F k="widthInch" label="WIDTH IN INCH" type="number" />
            <F k="description" label="ARTICLE / DESCRIPTION" />
            <F k="hardness" label="HARDNESS (Optional)" />
            <F k="gaugeText" label="GAUGE (TEXT)" placeholder="e.g. 7foot" />
          </div>
        </div>

        {/* Stock & Color */}
        <div>
          <h3 className="font-display text-lg font-bold text-brand-900 border-b pb-2 mb-4">Stock & Color</h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-700">COLOUR</span>
              <select value={form.color} onChange={(e) => set("color", e.target.value)} className="input-field">
                <option value="BLUE">BLUE</option>
                <option value="WHITE">WHITE</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-700">STATUS</span>
              <select value={form.status} onChange={(e) => set("status", e.target.value)} className="input-field">
                <option value="available">Available</option>
                <option value="out_of_stock">Out of Stock</option>
                <option value="on_the_way">On the Way</option>
              </select>
            </label>
            <F k="ctn" label="CTN (Cartons)" type="number" />
            <F k="kgPerUnit" label="KG (Per Unit)" type="number" />
            <F k="totalKg" label="T KGS (Total Weight)" type="number" />
            <F k="footPerUnit" label="Foot (Per Unit)" type="number" />
            <div className="block">
              <span className="mb-1 block text-sm font-medium text-slate-700">Total Foot (Auto)</span>
              <div className="input-field bg-slate-100 font-bold">{totalFoot > 0 ? totalFoot.toLocaleString() : '-'}</div>
            </div>
          </div>
        </div>

        {/* Pricing */}
        <div>
          <h3 className="font-display text-lg font-bold text-brand-900 border-b pb-2 mb-4">Pricing (RMB & PKR)</h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <F k="pricePerKgRmb" label="Price per KG (¥ RMB)" type="number" placeholder="e.g. 500" />
            <F k="rateInPkr" label="Rate in PKR (per RMB)" type="number" placeholder="e.g. 39" />
          </div>
        </div>
      </div>

      <button disabled={submitting} className="btn-primary w-full py-4 text-lg">
        {submitting ? "Saving..." : "Save Product"}
      </button>
    </form>
  );
}