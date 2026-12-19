"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import ConfirmDialog from "@/components/ConfirmDialog";
import { useToast } from "@/components/ToastProvider";
import Link from "next/link";

export default function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { toast } = useToast();
  const [form, setForm] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showDelete, setShowDelete] = useState(false);

  useEffect(() => {
    fetch("/api/admin/products/" + id).then((r) => r.json()).then((p) => {
      setForm({
        ...p,
        date: p.date ? p.date.slice(0, 10) : "",
        size: `${p.sizeThickness}*${p.sizeWidth}`,
      });
    });
  }, [id]);

  if (!form) return <p className="p-8 text-slate-500">Loading...</p>;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm((prev: any) => ({ ...prev, [name]: value }));
  };

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const m = form.size.match(/([\d.]+)\s*[*xX]\s*([\d.]+)/);
    if (!m) { toast("error", "Invalid SIZE format. Use e.g. 0.48*100"); return; }
    const [t, w] = [parseFloat(m[1]), parseFloat(m[2])];
    setSaving(true);
    try {
      const res = await fetch("/api/admin/products/" + id, {
        method: "PUT",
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
          totalFoot: (Number(form.ctn) * Number(form.footPerUnit)) || null,
        }),
      });
      if (res.ok) {
        toast("success", "Product updated successfully");
        router.push("/admin/stock");
      } else {
        const err = await res.json().catch(() => ({ error: "Update failed" }));
        toast("error", err.error || "Update failed");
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
      const res = await fetch("/api/admin/products/" + id, { method: "DELETE" });
      if (res.ok) {
        toast("success", "Product deleted");
        router.push("/admin/stock");
      } else {
        const err = await res.json().catch(() => ({ error: "Delete failed" }));
        toast("error", err.error || "Cannot delete (maybe has orders)");
        setDeleting(false);
        setShowDelete(false);
      }
    } catch {
      toast("error", "Network error");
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
          <button type="button" onClick={() => setShowDelete(true)} className="text-sm font-medium text-rose-600 hover:underline">
            Delete Product
          </button>
        </div>

        <div className="card p-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-700">NO (Batch)</span>
              <input name="batchNo" type="number" value={form.batchNo ?? ""} onChange={handleChange} className="input-field" />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-700">DATE</span>
              <input name="date" type="date" value={form.date ?? ""} onChange={handleChange} className="input-field" />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-700">GRADE</span>
              <input name="grade" type="text" value={form.grade ?? ""} onChange={handleChange} className="input-field" />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-700">ARTICLE / DESCRIPTION</span>
              <input name="description" type="text" value={form.description ?? ""} onChange={handleChange} className="input-field" />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-700">HARDNESS</span>
              <input name="hardness" type="text" value={form.hardness ?? ""} onChange={handleChange} className="input-field" />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-700">SIZE (e.g. 0.48*100)</span>
              <input name="size" type="text" value={form.size ?? ""} onChange={handleChange} className="input-field" />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-700">GAUGE (number)</span>
              <input name="gaugeNumber" type="number" value={form.gaugeNumber ?? ""} onChange={handleChange} className="input-field" />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-700">WIDTH IN INCH</span>
              <input name="widthInch" type="number" value={form.widthInch ?? ""} onChange={handleChange} className="input-field" />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-700">GAUGE (TEXT)</span>
              <input name="gaugeText" type="text" value={form.gaugeText ?? ""} onChange={handleChange} className="input-field" />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-700">COLOUR</span>
              <select name="color" value={form.color ?? "BLUE"} onChange={handleChange} className="input-field">
                <option value="BLUE">BLUE</option>
                <option value="WHITE">WHITE</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-700">CTN</span>
              <input name="ctn" type="number" value={form.ctn ?? ""} onChange={handleChange} className="input-field" />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-700">KG (per unit)</span>
              <input name="kgPerUnit" type="number" value={form.kgPerUnit ?? ""} onChange={handleChange} className="input-field" />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-700">T KGS (total weight)</span>
              <input name="totalKg" type="number" value={form.totalKg ?? ""} onChange={handleChange} className="input-field" />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-700">Foot (Per Unit)</span>
              <input name="footPerUnit" type="number" value={form.footPerUnit ?? ""} onChange={handleChange} className="input-field" />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-700">Price per KG (¥ RMB)</span>
              <input name="pricePerKgRmb" type="number" value={form.pricePerKgRmb ?? ""} onChange={handleChange} className="input-field" />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-700">Rate in PKR</span>
              <input name="rateInPkr" type="number" value={form.rateInPkr ?? ""} onChange={handleChange} className="input-field" />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-700">STATUS</span>
              <select name="status" value={form.status ?? "available"} onChange={handleChange} className="input-field">
                <option value="available">available</option>
                <option value="out_of_stock">out_of_stock</option>
                <option value="on_the_way">on_the_way</option>
              </select>
            </label>
          </div>
        </div>

        <button disabled={saving} className="btn-primary">
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </form>

      <ConfirmDialog
        open={showDelete}
        title="Delete this product?"
        message={`"${form.grade} — ${form.sizeThickness}×${form.sizeWidth} mm" will be permanently deleted. This action cannot be undone.`}
        confirmLabel="Yes, Delete"
        cancelLabel="Cancel"
        variant="danger"
        loading={deleting}
        onConfirm={doDelete}
        onCancel={() => setShowDelete(false)}
      />
    </>
  );
}