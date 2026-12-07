"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import ConfirmDialog from "@/components/ConfirmDialog";
import { useToast } from "@/components/ToastProvider";

export default function EditProduct({ params }: { params: { id: string } }) {
  const router = useRouter();
  const { toast } = useToast();
  const [form, setForm] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showDelete, setShowDelete] = useState(false)

  useEffect(() => {
    fetch("/api/admin/products/" + params.id).then((r) => r.json()).then((p) => {
      setForm({
        ...p,
        date: p.date ? p.date.slice(0, 10) : "",
        size: `${p.sizeThickness}*${p.sizeWidth}`,
      });
    });
  }, [params.id]);

  if (!form) return <p className="p-8 text-slate-500">Loading...</p>;
  const set = (k: string, v: any) => setForm((f: any) => ({ ...f, [k]: v }));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const m = form.size.match(/([\\d.]+)\\s*[*xX]\\s*([\\d.]+)/);
    if (!m) { toast("error", "Invalid SIZE format. Use e.g. 0.48*100"); return; }
    const [t, w] = [parseFloat(m[1]), parseFloat(m[2])];
    setSaving(true);
    try {
      const res = await fetch("/api/admin/products/" + params.id, {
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
      const res = await fetch("/api/admin/products/" + params.id, { method: "DELETE" });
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

  const F = ({ k, label, type = "text" }: any) => (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-slate-700">{label}</span>
      <input type={type} value={form[k] ?? ""} onChange={(e) => set(k, e.target.value)} className="input-field" />
    </label>
  );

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
            <F k="batchNo" label="NO (Batch)" type="number" />
            <F k="date" label="DATE" type="date" />
            <F k="grade" label="GRADE" />
            <F k="description" label="ARTICLE / DESCRIPTION" />
            <F k="hardness" label="HARDNESS" />
            <F k="size" label="SIZE (e.g. 0.48*100)" />
            <F k="gaugeNumber" label="GAUGE (number)" type="number" />
            <F k="widthInch" label="WIDTH IN INCH" type="number" />
            <F k="gaugeText" label="GAUGE (TEXT)" />
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-700">COLOUR</span>
              <select value={form.color} onChange={(e) => set("color", e.target.value)} className="input-field">
                <option>BLUE</option><option>WHITE</option>
              </select>
            </label>
            <F k="ctn" label="CTN" type="number" />
            <F k="kgPerUnit" label="KG (per unit)" type="number" />
            <F k="totalKg" label="T KGS (total weight)" type="number" />
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-700">STATUS</span>
              <select value={form.status} onChange={(e) => set("status", e.target.value)} className="input-field">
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
