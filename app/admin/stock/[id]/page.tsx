"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import ConfirmDialog from "@/components/ConfirmDialog";
import { useToast } from "@/components/ToastProvider";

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
    const m = form.size.match(/([\d.]+)\s*[*xX×]\s*([\d.]+)/);
    if (!m) { toast("error", "Invalid SIZE format. Use e.g. 0.48*100"); return; }
    const [t, w] = [parseFloat(m[1]), parseFloat(m[2])];
    setSaving(true);

    const totalKg = Number(form.totalKg) || 0;
    const priceRmb = Number(form.pricePerKgRmb) || 0;
    const ratePkr = Number(form.rateInPkr) || 0;
    const expense = Number(form.expense) || 0;
    const tRmb = +(totalKg * priceRmb).toFixed(2);
    const tPkr = +(tRmb * ratePkr).toFixed(2);
    const totalCost = +((expense * totalKg) + tPkr).toFixed(2);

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
          sizeThickness: t, sizeWidth: w,
          gaugeNumber: form.gaugeNumber ? Number(form.gaugeNumber) : null,
          widthInch: form.widthInch ? Number(form.widthInch) : null,
          gaugeText: form.gaugeText || null,
          color: form.color,
          kgPerUnit: Number(form.kgPerUnit),
          totalKg,
          status: form.status,
          pricePerKgRmb: priceRmb,
          rateInPkr: ratePkr,
          expense,
          totalCost,
          footPerUnit: Number(form.footPerUnit) || null,
          totalFoot: Number(form.footPerUnit) || null,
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
          {[
            ["batchNo", "NO (Article)", "number"],
            ["date", "DATE", "date"],
            ["container", "CONTAINER", "text"],
            ["grade", "GRADE", "text"],
            ["description", "DESCRIPTION", "text"],
            ["hardness", "HARDNESS", "text"],
            ["edge", "EDGE", "text"],
            ["size", "SIZE (0.48*100)", "text"],
            ["gaugeNumber", "GAUGE", "number"],
            ["widthInch", "WIDTH IN INCH", "number"],
            ["footPerUnit", "FOOT", "number"],
            ["kgPerUnit", "KG / UNIT", "number"],
            ["totalKg", "T. KGS (Total KG)", "number"],
            ["pricePerKgRmb", "PRICE PER KG (¥)", "number"],
            ["rateInPkr", "RATE IN PKR", "number"],
            ["expense", "EXPENSE (PKR/kg)", "number"],
          ].map(([name, label, type]) => (
            <label key={name} className="block">
              <span className="mb-1 block text-sm font-medium text-slate-700">{label}</span>
              <input name={name} type={type} value={form[name] ?? ""} onChange={handleChange} className="input-field" />
            </label>
          ))}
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