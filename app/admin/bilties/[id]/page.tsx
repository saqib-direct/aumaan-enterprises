"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function BiltyViewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [bilty, setBilty] = useState<any>(null);

  useEffect(() => {
    fetch(`/api/admin/bilties/${id}`)
      .then((r) => r.json())
      .then((d) => setBilty(d));
  }, [id]);

  if (!bilty) return <p className="p-8 text-center text-slate-500">Loading Bilty...</p>;

  async function handleDelete() {
    if (!confirm("Delete this Bilty? Stock bhi wapas restore ho jayega.")) return;
    const res = await fetch(`/api/admin/bilties/${id}`, { method: "DELETE" });
    if (res.ok) router.push("/admin/bilties");
    else alert("Delete failed");
  }

  return (
    <div className="max-w-4xl mx-auto p-4">
      {/* Action bar (hidden on print) */}
      <div className="flex justify-between items-center mb-4 print:hidden">
        <Link href="/admin/bilties" className="text-sm font-medium text-slate-600 border px-3 py-2 rounded-lg bg-white">← Back</Link>
        <div className="flex gap-2">
          <button onClick={() => window.print()} className="bg-blue-700 text-white px-5 py-2 rounded-lg font-bold text-sm">Print / Save PDF</button>
          <button onClick={handleDelete} className="bg-rose-100 text-rose-700 px-4 py-2 rounded-lg font-bold text-sm">Delete Bilty</button>
        </div>
      </div>

      {/* Printable Bill */}
      <div className="bg-white p-6 sm:p-8 border-2 border-blue-900 rounded-xl shadow-lg text-slate-900">
        {/* Header */}
        <div className="flex justify-between items-center border-b-2 border-blue-900 pb-4 mb-4">
          <div>
            <h1 className="text-3xl font-extrabold text-blue-950 tracking-tight">AUMAAN STEEL</h1>
            <p className="text-xs font-bold tracking-widest text-blue-800">AUMAAN STEEL INTERNATIONAL</p>
            <p className="text-[11px] text-slate-600 mt-1">Steel Strips | High Carbon Steel | Spring Steel | Special Steel</p>
          </div>
          <div className="text-right">
            <span className="bg-blue-900 text-white px-4 py-1 rounded text-sm font-bold inline-block">SALES BILL / BILTY</span>
          </div>
        </div>

        {/* Bilty & Date */}
        <div className="flex justify-between text-sm font-bold mb-4">
          <div className="border rounded px-3 py-1.5">
            Bilty No: <span className="text-rose-700 font-mono">{bilty.biltyNo}</span>
          </div>
          <div className="border rounded px-3 py-1.5">
            Date: <span>{new Date(bilty.date).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}</span>
          </div>
        </div>

        {/* Party Box */}
        <div className="border border-blue-900 rounded-lg p-3 mb-4 grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
          <div><span className="font-bold">Customer / Party Name:</span> {bilty.partyName}</div>
          <div><span className="font-bold">Mobile:</span> {bilty.mobile || "-"}</div>
          <div><span className="font-bold">Address:</span> {bilty.address || "-"}</div>
          <div><span className="font-bold">City:</span> {bilty.city || "-"}</div>
        </div>

        {/* Items Table */}
        <table className="w-full border-collapse border border-blue-900 text-sm mb-4">
          <thead>
            <tr className="bg-blue-900 text-white text-xs uppercase">
              <th className="border border-blue-900 p-2">S. No.</th>
              <th className="border border-blue-900 p-2">Article / Material</th>
              <th className="border border-blue-900 p-2">Size / Description (Thickness × Width)</th>
              <th className="border border-blue-900 p-2 text-right">Weight (KG)</th>
              <th className="border border-blue-900 p-2 text-right">Rate (PKR / Ton)</th>
              <th className="border border-blue-900 p-2 text-right">Amount (PKR)</th>
            </tr>
          </thead>
          <tbody>
            {bilty.items.map((it: any, i: number) => (
              <tr key={it.id}>
                <td className="border border-blue-900 p-2 text-center">{i + 1}</td>
                <td className="border border-blue-900 p-2 font-bold">{it.material || it.article}</td>
                <td className="border border-blue-900 p-2">{it.sizeDesc}</td>
                <td className="border border-blue-900 p-2 text-right font-semibold">{it.weightKg.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                <td className="border border-blue-900 p-2 text-right">{it.ratePerTon.toLocaleString()}</td>
                <td className="border border-blue-900 p-2 text-right font-bold">{it.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
              </tr>
            ))}
            {/* Empty rows to fill up to 5 like image */}
            {Array.from({ length: Math.max(0, 5 - bilty.items.length) }).map((_, i) => (
              <tr key={`empty-${i}`}>
                <td className="border border-blue-900 p-2 text-center">{bilty.items.length + i + 1}</td>
                <td className="border border-blue-900 p-2">&nbsp;</td>
                <td className="border border-blue-900 p-2">&nbsp;</td>
                <td className="border border-blue-900 p-2">&nbsp;</td>
                <td className="border border-blue-900 p-2">&nbsp;</td>
                <td className="border border-blue-900 p-2">&nbsp;</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Bottom Grid: Remarks + Terms + Totals */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 text-sm">
          <div className="md:col-span-6 space-y-3">
            <div className="border border-blue-900 rounded p-2">
              <div className="font-bold text-xs">Remarks:</div>
              <div className="min-h-[40px] text-xs text-slate-700">{bilty.remarks || "-"}</div>
            </div>
            <div className="border border-blue-900 rounded p-2">
              <div className="font-bold text-xs bg-blue-900 text-white inline-block px-2 py-0.5 rounded mb-1">Terms & Conditions:</div>
              <ul className="list-disc pl-4 text-[11px] space-y-0.5 text-slate-700">
                <li>Goods once sold will not be returned.</li>
                <li>Weight is as per actual weighing (KG).</li>
                <li>Pallet weight will be deducted as per agreement.</li>
                <li>Payment as per agreed terms.</li>
                <li>Any discrepancy must be reported within 24 hours.</li>
              </ul>
            </div>
          </div>

          <div className="md:col-span-6 border border-blue-900 rounded overflow-hidden">
            <div className="flex justify-between p-2 border-b"><span className="font-bold">Gross Weight:</span><span className="font-bold">{bilty.grossWeight.toLocaleString(undefined, { minimumFractionDigits: 2 })} KG</span></div>
            <div className="flex justify-between p-2 border-b text-rose-700"><span className="font-bold">Less: Pallet Weight:</span><span className="font-bold">- {bilty.palletWeight.toLocaleString(undefined, { minimumFractionDigits: 2 })} KG</span></div>
            <div className="flex justify-between p-2 bg-blue-900 text-white font-bold"><span>Net Weight (Billable):</span><span>{bilty.netWeight.toLocaleString(undefined, { minimumFractionDigits: 2 })} KG</span></div>
            <div className="flex justify-between p-2 border-b"><span className="font-bold">Total Amount (Before Discount):</span><span className="font-bold">PKR {bilty.totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span></div>
            <div className="flex justify-between p-2 border-b text-rose-700"><span className="font-bold">Discount:</span><span className="font-bold">PKR {bilty.discount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span></div>
            <div className="flex justify-between p-2 border-b text-rose-700"><span className="font-bold">Pallet Discount:</span><span className="font-bold">PKR {bilty.palletDiscount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span></div>
            <div className="flex justify-between p-3 bg-blue-900 text-white font-extrabold text-lg"><span>Final Total Amount:</span><span>PKR {bilty.finalAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span></div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 pt-4 border-t border-blue-900 flex justify-between items-center text-xs">
          <div>
            <div>+92-342-4992044 / 0086-17280528683</div>
            <div>aumaanenterprise@gmail.com</div>
            <div>www.aumaansteel.com</div>
          </div>
          <div className="text-center">
            <div className="border-b border-slate-800 w-40 mb-1">&nbsp;</div>
            <div className="font-bold">Authorized Signature</div>
          </div>
        </div>
      </div>
    </div>
  );
}