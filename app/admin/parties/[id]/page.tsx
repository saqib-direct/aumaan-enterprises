"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function PartyLedgerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [payAmount, setPayAmount] = useState("");
  const [payMethod, setPayMethod] = useState("Cash");
  const [payNote, setPayNote] = useState("");
  const [saving, setSaving] = useState(false);

  async function load() {
    // We can fetch from /api/admin/bilties and /api/admin/parties/[id]/payments or add GET party API; simpler: call dedicated route
    const res = await fetch(`/api/admin/parties/${id}`);
    if (res.ok) setData(await res.json());
  }

  useEffect(() => { load(); }, [id]);

  if (!data) return <p className="p-8 text-center">Loading Party Ledger...</p>;

  const totalBilled = data.bilties.reduce((s: number, b: any) => s + b.finalAmount, 0);
  const totalPaid = data.payments.reduce((s: number, p: any) => s + p.amount, 0);
  const balance = totalBilled - totalPaid;

  async function addPayment(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const res = await fetch(`/api/admin/parties/${id}/payments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount: Number(payAmount), method: payMethod, note: payNote }),
    });
    setSaving(false);
    if (res.ok) {
      setPayAmount("");
      setPayNote("");
      load();
    } else {
      alert("Failed to add payment");
    }
  }

  return (
    <div className="space-y-6 pb-16 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-slate-900">{data.party.name}</h1>
          <p className="text-sm text-slate-500">{data.party.mobile || ""} {data.party.city ? `• ${data.party.city}` : ""}</p>
        </div>
        <Link href="/admin/parties" className="text-sm border px-4 py-2 rounded-xl bg-white">← All Parties</Link>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border"><div className="text-xs text-slate-500">Total Billed</div><div className="text-2xl font-bold">PKR {totalBilled.toLocaleString()}</div></div>
        <div className="bg-white p-5 rounded-2xl border"><div className="text-xs text-slate-500">Total Paid</div><div className="text-2xl font-bold text-emerald-600">PKR {totalPaid.toLocaleString()}</div></div>
        <div className={`p-5 rounded-2xl border ${balance > 0 ? "bg-rose-50 border-rose-200" : "bg-emerald-50 border-emerald-200"}`}>
          <div className="text-xs font-bold uppercase text-slate-600">Remaining Balance</div>
          <div className={`text-2xl font-extrabold ${balance > 0 ? "text-rose-700" : "text-emerald-700"}`}>PKR {balance.toLocaleString()}</div>
        </div>
      </div>

      {/* Bilties list */}
      <div className="bg-white rounded-2xl border p-6">
        <h2 className="font-bold text-lg mb-3">Sales Bilties</h2>
        <table className="w-full text-sm text-left">
          <thead className="border-b text-xs uppercase text-slate-500">
            <tr><th className="p-2">Bilty No</th><th className="p-2">Date</th><th className="p-2 text-right">Net Weight</th><th className="p-2 text-right">Final Amount</th><th className="p-2"></th></tr>
          </thead>
          <tbody>
            {data.bilties.map((b: any) => (
              <tr key={b.id} className="border-b">
                <td className="p-2 font-mono font-bold text-blue-900">{b.biltyNo}</td>
                <td className="p-2">{new Date(b.date).toLocaleDateString("en-GB")}</td>
                <td className="p-2 text-right">{b.netWeight.toLocaleString()} KG</td>
                <td className="p-2 text-right font-bold">PKR {b.finalAmount.toLocaleString()}</td>
                <td className="p-2 text-right"><Link href={`/admin/bilties/${b.id}`} className="text-blue-600 underline text-xs">View</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Payments History & Add Payment */}
      <div className="bg-white rounded-2xl border p-6 space-y-4">
        <h2 className="font-bold text-lg">Payments Received</h2>
        <form onSubmit={addPayment} className="flex flex-wrap gap-3 items-end">
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Amount (PKR)</label>
            <input required type="number" value={payAmount} onChange={(e) => setPayAmount(e.target.value)} className="p-2.5 border rounded-lg text-sm w-36" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Method</label>
            <select value={payMethod} onChange={(e) => setPayMethod(e.target.value)} className="p-2.5 border rounded-lg text-sm bg-white">
              <option>Cash</option><option>Bank</option><option>Cheque</option><option>Online</option>
            </select>
          </div>
          <div className="flex-1 min-w-[180px]">
            <label className="block text-xs font-bold text-slate-600 mb-1">Note</label>
            <input value={payNote} onChange={(e) => setPayNote(e.target.value)} placeholder="Reference / cheque no." className="p-2.5 border rounded-lg text-sm w-full" />
          </div>
          <button disabled={saving} className="bg-emerald-600 text-white px-5 py-2.5 rounded-lg font-bold text-sm">
            {saving ? "Saving..." : "+ Add Payment"}
          </button>
        </form>

        <div className="divide-y text-sm">
          {data.payments.map((p: any) => (
            <div key={p.id} className="py-2 flex justify-between">
              <div>
                <span className="font-bold text-emerald-700">PKR {p.amount.toLocaleString()}</span>
                <span className="text-slate-500 text-xs ml-2">({p.method}) {p.note ? `— ${p.note}` : ""}</span>
              </div>
              <span className="text-xs text-slate-400">{new Date(p.date).toLocaleDateString("en-GB")}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}