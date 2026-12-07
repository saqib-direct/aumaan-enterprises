"use client";
import { useState } from "react";
import { feetToKg, kgToFeet } from "@/lib/weight";

export default function OrderForm({
  productId, widthMm, thicknessMm, remainingKg, minOrderKg, status,
}: {
  productId: string; widthMm: number; thicknessMm: number;
  remainingKg: number; minOrderKg: number; status: string;
}) {
  const [mode, setMode] = useState<"kg" | "feet">("kg");
  const [kg, setKg] = useState("");
  const [feet, setFeet] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [loading, setLoading] = useState(false);

  const effectiveKg = mode === "kg" ? parseFloat(kg || "0") : feetToKg(parseFloat(feet || "0"), widthMm, thicknessMm);
  const tooSmall = effectiveKg > 0 && effectiveKg < minOrderKg;
  const tooBig = effectiveKg > remainingKg;
  const disabled = status === "out_of_stock";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    if (!name.trim() || !phone.trim()) { setMsg({ type: "err", text: "Name and phone are required" }); return; }
    if (effectiveKg < minOrderKg) { setMsg({ type: "err", text: `Minimum order is ${minOrderKg} kg` }); return; }
    if (effectiveKg > remainingKg) { setMsg({ type: "err", text: `Only ${remainingKg} kg available` }); return; }
    setLoading(true);
    const res = await fetch("/api/orders", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerName: name, phone, email, city, address, note,
        weightKg: effectiveKg,
        lengthFeet: mode === "feet" ? parseFloat(feet) : null,
        items: [{ productId, weightKg: effectiveKg }],
      }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) { setMsg({ type: "err", text: data.error || "Failed" }); return; }
    setMsg({ type: "ok", text: `Order placed! Order No: ${data.orderNo}` });
    setKg(""); setFeet(""); setName(""); setPhone(""); setEmail(""); setCity(""); setAddress(""); setNote("");
  }

  return (
    <form onSubmit={submit} className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
      <h3 className="font-display text-lg font-bold text-brand-950">Place Order</h3>
      <p className="text-xs text-slate-500">Minimum order: {minOrderKg} kg</p>

      <div className="mt-4 grid grid-cols-2 gap-2 rounded-lg bg-slate-100 p-1">
        <button type="button" onClick={() => setMode("kg")}
          className={`rounded-md px-3 py-2 text-sm font-medium transition ${mode === "kg" ? "bg-white text-brand-900 shadow-sm" : "text-slate-600"}`}>
          By Weight (kg)
        </button>
        <button type="button" onClick={() => setMode("feet")}
          className={`rounded-md px-3 py-2 text-sm font-medium transition ${mode === "feet" ? "bg-white text-brand-900 shadow-sm" : "text-slate-600"}`}>
          By Length (ft)
        </button>
      </div>

      <div className="mt-4 space-y-3">
        {mode === "kg" ? (
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Weight (kg)</label>
            <input type="number" value={kg} onChange={(e) => setKg(e.target.value)}
              placeholder={`Minimum ${minOrderKg} kg`}
              className={`input-field ${(tooSmall || tooBig) ? "border-rose-400 ring-rose-500/20" : ""}`} />
          </div>
        ) : (
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Length (feet)</label>
            <input type="number" value={feet} onChange={(e) => setFeet(e.target.value)}
              placeholder="e.g. 500"
              className={`input-field ${tooSmall ? "border-rose-400 ring-rose-500/20" : ""}`} />
            <p className="mt-1 text-xs text-slate-500">≈ {effectiveKg.toFixed(1)} kg</p>
          </div>
        )}

        {(tooSmall || tooBig) && (
          <div className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 ring-1 ring-rose-200">
            {tooSmall ? `Minimum order is ${minOrderKg} kg (≈ ${kgToFeet(minOrderKg, widthMm, thicknessMm)} ft)` : `Only ${remainingKg} kg available`}
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your Name" className="input-field" />
          <input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone" className="input-field" />
          <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email (optional)" className="input-field" />
          <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="City" className="input-field" />
        </div>
        <input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Address" className="input-field" />
        <textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Note (optional)" rows={2} className="input-field" />
      </div>

      <button disabled={disabled || loading || tooSmall || tooBig} className="btn-gold mt-4 w-full">
        {disabled ? "Out of Stock" : loading ? "Placing..." : "Place Order"}
      </button>
      {msg && (
        <div className={`mt-3 rounded-lg px-3 py-2 text-sm ${msg.type === "ok" ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200" : "bg-rose-50 text-rose-700 ring-1 ring-rose-200"}`}>
          {msg.text}
        </div>
      )}
    </form>
  );
}
