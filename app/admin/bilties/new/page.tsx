"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ToastProvider";
import { remainingKg } from "@/lib/weight";
import Link from "next/link";

type StockProduct = {
  id: string;
  batchNo: number | null;
  grade: string;
  description: string | null;
  sizeThickness: number;
  sizeWidth: number;
  totalKg: number;
  soldKg: number;
  color: string;
};

type BiltyRow = {
  productId: string;
  article: string;
  material: string;
  sizeDesc: string;
  currentStock: number;
  weightKg: string;
  ratePerTon: string;
};

const emptyItem: BiltyRow = {
  productId: "",
  article: "",
  material: "",
  sizeDesc: "",
  currentStock: 0,
  weightKg: "",
  ratePerTon: "",
};

export default function NewBiltyPage() {
  const router = useRouter();
  const { toast } = useToast();

  const [stock, setStock] = useState<StockProduct[]>([]);
  const [partyName, setPartyName] = useState("");
  const [mobile, setMobile] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [biltyNo, setBiltyNo] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [items, setItems] = useState<BiltyRow[]>([{ ...emptyItem }]);
  const [palletWeight, setPalletWeight] = useState("0");
  const [discount, setDiscount] = useState("0");
  const [palletDiscount, setPalletDiscount] = useState("0");
  const [remarks, setRemarks] = useState("");
  const [saving, setSaving] = useState(false);

  // Active suggestion index
  const [activeSuggestIdx, setActiveSuggestIdx] = useState<number | null>(null);

  useEffect(() => {
    fetch("/api/admin/stock")
      .then((r) => r.json())
      .then((d) => setStock(d.products || []));
  }, []);

  const updateItem = (idx: number, field: keyof BiltyRow, val: any) => {
    const copy = [...items];
    (copy[idx] as any)[field] = val;
    setItems(copy);
  };

  const selectProduct = (idx: number, p: StockProduct) => {
    const copy = [...items];
    const rem = remainingKg(p.totalKg, p.soldKg);
    copy[idx] = {
      ...copy[idx],
      productId: p.id,
      article: `${p.batchNo ? `Art:${p.batchNo} | ` : ""}${p.grade}`,
      material: p.grade,
      sizeDesc: `${p.sizeThickness} × ${p.sizeWidth} mm (Steel Strip)`,
      currentStock: rem,
    };
    setItems(copy);
    setActiveSuggestIdx(null);
  };

  // Calculations
  const totalGrossFromItems = items.reduce((s, it) => s + (parseFloat(it.weightKg) || 0), 0);
  const grossWeight = totalGrossFromItems;
  const netWeight = Math.max(0, grossWeight - (parseFloat(palletWeight) || 0));

  const totalAmount = items.reduce((sum, it) => {
    const w = parseFloat(it.weightKg) || 0;
    const rate = parseFloat(it.ratePerTon) || 0;
    return sum + (w / 1000) * rate;
  }, 0);

  const disc = parseFloat(discount) || 0;
  const pDisc = parseFloat(palletDiscount) || 0;
  const finalAmount = totalAmount - disc - pDisc;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!partyName.trim()) {
      toast("error", "Customer / Party Name zaroori hai");
      return;
    }

    const validItems = items.filter((it) => it.article && (parseFloat(it.weightKg) || 0) > 0);
    if (validItems.length === 0) {
      toast("error", "Kam az kam 1 item Article aur Weight ke sath add karein");
      return;
    }

    // Check stock limit
    for (const it of validItems) {
      const w = parseFloat(it.weightKg) || 0;
      if (w > it.currentStock && it.productId) {
        toast("error", `${it.article} ka stock sirf ${it.currentStock} KG bacha hai!`);
        return;
      }
    }

    setSaving(true);
    try {
      const res = await fetch("/api/admin/bilties", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          biltyNo: biltyNo.trim() || undefined,
          date,
          partyName,
          mobile,
          city,
          address,
          grossWeight,
          palletWeight: parseFloat(palletWeight) || 0,
          discount: disc,
          palletDiscount: pDisc,
          remarks,
          items: validItems.map((it) => ({
            productId: it.productId || null,
            article: it.article,
            material: it.material,
            sizeDesc: it.sizeDesc,
            weightKg: parseFloat(it.weightKg) || 0,
            ratePerTon: parseFloat(it.ratePerTon) || 0,
          })),
        }),
      });
      const data = await res.json();
      if (res.ok && data.bilty) {
        toast("success", `Bilty ${data.bilty.biltyNo} created & stock updated!`);
        router.push(`/admin/bilties/${data.bilty.id}`);
      } else {
        toast("error", data.error || "Failed to save bilty");
        setSaving(false);
      }
    } catch {
      toast("error", "Network error");
      setSaving(false);
    }
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-20">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-slate-900">Create Sales Bilty</h1>
          <p className="text-sm text-slate-500">Stock se sold entries automatically minus hongi.</p>
        </div>
        <Link href="/admin/bilties" className="text-sm text-slate-600 border px-4 py-2 rounded-xl bg-white">← Back to Bilties</Link>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Party + Bilty Info */}
        <div className="bg-white rounded-2xl border p-6 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Bilty No (Optional)</label>
            <input value={biltyNo} onChange={(e) => setBiltyNo(e.target.value)} placeholder="Auto e.g. AS-20261231-0001" className="w-full p-3 border rounded-xl text-sm font-mono" />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Date</label>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full p-3 border rounded-xl text-sm" />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Customer / Party Name *</label>
            <input required value={partyName} onChange={(e) => setPartyName(e.target.value)} placeholder="e.g. Al-Madina Steel Traders" className="w-full p-3 border rounded-xl text-sm font-semibold" />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Mobile</label>
            <input value={mobile} onChange={(e) => setMobile(e.target.value)} placeholder="03XX XXXXXXX" className="w-full p-3 border rounded-xl text-sm" />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">City</label>
            <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="Lahore" className="w-full p-3 border rounded-xl text-sm" />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Address</label>
            <input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Full address" className="w-full p-3 border rounded-xl text-sm" />
          </div>
        </div>

        {/* Items Table */}
        <div className="bg-white rounded-2xl border shadow-sm overflow-visible">
          <div className="p-4 border-b flex items-center justify-between">
            <h2 className="font-bold text-slate-900">Items (Article Stock Suggest)</h2>
            <button type="button" onClick={() => setItems([...items, { ...emptyItem }])} className="px-4 py-2 bg-blue-50 text-blue-700 rounded-lg font-semibold text-sm hover:bg-blue-100">
              + Add Row
            </button>
          </div>

          <div className="p-4 space-y-4">
            {items.map((it, idx) => {
              const q = it.article.toLowerCase();
              const suggestions = q.length > 0 && activeSuggestIdx === idx
                ? stock.filter((p) =>
                    p.grade.toLowerCase().includes(q) ||
                    (p.batchNo && String(p.batchNo).includes(q))
                  ).slice(0, 6)
                : [];

              const amount = ((parseFloat(it.weightKg) || 0) / 1000) * (parseFloat(it.ratePerTon) || 0);

              return (
                <div key={idx} className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 grid grid-cols-1 md:grid-cols-12 gap-3 items-end relative">
                  {/* Article Input + Suggestions */}
                  <div className="md:col-span-3 relative">
                    <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Article No / Grade *</label>
                    <input
                      value={it.article}
                      onFocus={() => setActiveSuggestIdx(idx)}
                      onChange={(e) => {
                        updateItem(idx, "article", e.target.value);
                        setActiveSuggestIdx(idx);
                        updateItem(idx, "productId", "");
                      }}
                      placeholder="Type Article No or 65Mn..."
                      className="w-full p-2.5 border rounded-lg text-sm bg-white"
                    />
                    {suggestions.length > 0 && (
                      <div className="absolute left-0 right-0 top-full mt-1 bg-white border rounded-xl shadow-xl z-30 max-h-56 overflow-y-auto">
                        {suggestions.map((p) => {
                          const rem = remainingKg(p.totalKg, p.soldKg);
                          return (
                            <button
                              type="button"
                              key={p.id}
                              onClick={() => selectProduct(idx, p)}
                              className="w-full text-left px-3 py-2 hover:bg-blue-50 border-b last:border-0 text-xs flex justify-between items-center"
                            >
                              <div>
                                <div className="font-bold text-slate-900">
                                  {p.batchNo ? `Art #${p.batchNo} — ` : ""}{p.grade} ({p.color})
                                </div>
                                <div className="text-slate-500">{p.sizeThickness} × {p.sizeWidth} mm</div>
                              </div>
                              <span className="font-bold text-emerald-600">{rem.toLocaleString()} KG</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Size auto */}
                  <div className="md:col-span-2">
                    <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Size / Description</label>
                    <input readOnly value={it.sizeDesc} placeholder="Auto" className="w-full p-2.5 border rounded-lg text-xs bg-slate-100 text-slate-700" />
                  </div>

                  {/* Current Stock */}
                  <div className="md:col-span-1">
                    <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Stock</label>
                    <input readOnly value={it.currentStock ? `${it.currentStock} KG` : "-"} className="w-full p-2.5 border rounded-lg text-xs bg-emerald-50 text-emerald-800 font-bold" />
                  </div>

                  {/* Sold Weight */}
                  <div className="md:col-span-1">
                    <label className="block text-[11px] font-bold uppercase text-blue-700 mb-1">Weight KG *</label>
                    <input
                      type="number"
                      step="0.01"
                      value={it.weightKg}
                      onChange={(e) => updateItem(idx, "weightKg", e.target.value)}
                      placeholder="1000"
                      className="w-full p-2.5 border border-blue-300 rounded-lg text-sm font-bold"
                    />
                  </div>

                  {/* Rate per Ton */}
                  <div className="md:col-span-2">
                    <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Rate (PKR / Ton)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={it.ratePerTon}
                      onChange={(e) => updateItem(idx, "ratePerTon", e.target.value)}
                      placeholder="350000"
                      className="w-full p-2.5 border rounded-lg text-sm"
                    />
                  </div>

                  {/* Amount */}
                  <div className="md:col-span-2">
                    <label className="block text-[11px] font-bold uppercase text-emerald-700 mb-1">Amount (PKR)</label>
                    <input readOnly value={amount ? amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "0.00"} className="w-full p-2.5 border rounded-lg text-sm bg-emerald-50 font-bold text-emerald-900" />
                  </div>

                  {/* Remove btn */}
                  <div className="md:col-span-1 text-right">
                    <button type="button" disabled={items.length === 1} onClick={() => setItems(items.filter((_, i) => i !== idx))} className="text-rose-600 text-xs font-bold disabled:opacity-30">
                      Remove
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Totals & Discounts */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border p-6 space-y-3">
            <h3 className="font-bold text-slate-900">Remarks</h3>
            <textarea rows={4} value={remarks} onChange={(e) => setRemarks(e.target.value)} placeholder="Any note / remarks..." className="w-full p-3 border rounded-xl text-sm" />
          </div>

          <div className="bg-white rounded-2xl border p-6 space-y-3 text-sm">
            <div className="flex justify-between"><span className="text-slate-500">Gross Weight:</span><b>{grossWeight.toFixed(2)} KG</b></div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500">Less: Pallet Weight (KG):</span>
              <input type="number" step="0.01" value={palletWeight} onChange={(e) => setPalletWeight(e.target.value)} className="w-28 p-1.5 border rounded text-right font-bold" />
            </div>
            <div className="flex justify-between border-t pt-2"><span className="font-bold text-slate-900">Net Weight (Billable):</span><b className="text-blue-800">{netWeight.toFixed(2)} KG</b></div>
            <hr />
            <div className="flex justify-between"><span className="text-slate-500">Total Amount (Before Discount):</span><b>PKR {totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</b></div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500">Discount (PKR):</span>
              <input type="number" step="0.01" value={discount} onChange={(e) => setDiscount(e.target.value)} className="w-28 p-1.5 border rounded text-right font-bold text-rose-600" />
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500">Pallet Discount (PKR):</span>
              <input type="number" step="0.01" value={palletDiscount} onChange={(e) => setPalletDiscount(e.target.value)} className="w-28 p-1.5 border rounded text-right font-bold text-rose-600" />
            </div>
            <div className="flex justify-between bg-blue-900 text-white p-3 rounded-xl mt-2">
              <span className="font-bold">Final Total Amount:</span>
              <span className="font-bold text-lg">PKR {finalAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
            </div>
          </div>
        </div>

        <button type="submit" disabled={saving} className="w-full py-4 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-800 text-white font-bold text-lg shadow-lg disabled:opacity-50">
          {saving ? "Saving Bilty..." : "Save Bilty & Deduct Stock"}
        </button>
      </form>
    </div>
  );
}