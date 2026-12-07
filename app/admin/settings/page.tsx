"use client";
import { useEffect, useState } from "react";

export default function Settings() {
  const [val, setVal] = useState("");
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    fetch("/api/admin/settings").then((r) => r.json()).then((d) => setVal(d.min_order_kg || "100"));
  }, []);
  async function save() {
    await fetch("/api/admin/settings", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ min_order_kg: val }),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }
  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold text-brand-950">Settings</h1>
        <p className="text-sm text-slate-600">Configure your store preferences</p>
      </div>

      <div className="max-w-lg card p-6">
        <label className="block">
          <div className="text-sm font-medium text-slate-700">Minimum Order (kg)</div>
          <p className="text-xs text-slate-500">Customers cannot place orders below this weight</p>
          <input value={val} onChange={(e) => setVal(e.target.value)} type="number" className="input-field mt-2" />
        </label>
        <button onClick={save} className="btn-primary mt-4 text-sm">Save Changes</button>
        {saved && <div className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700 ring-1 ring-emerald-200">Settings saved!</div>}
      </div>
    </div>
  );
}
