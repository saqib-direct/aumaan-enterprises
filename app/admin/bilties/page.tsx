import Link from "next/link";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function BiltiesPage() {
  const bilties = await prisma.bilty.findMany({
    orderBy: { createdAt: "desc" },
    include: { items: true },
  });

  return (
    <div className="space-y-6 pb-16">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-slate-900">Sales Bilties</h1>
          <p className="text-sm text-slate-500 mt-1">All sales bills / delivery bilties & stock deductions.</p>
        </div>
        <Link href="/admin/bilties/new" className="bg-blue-700 hover:bg-blue-800 text-white px-5 py-2.5 rounded-xl font-semibold text-sm shadow">
          + Create New Bilty
        </Link>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow overflow-x-auto">
        <table className="w-full text-left text-sm whitespace-nowrap">
          <thead className="bg-slate-900 text-white text-xs uppercase">
            <tr>
              <th className="p-3">Bilty No</th>
              <th className="p-3">Date</th>
              <th className="p-3">Party Name</th>
              <th className="p-3">City</th>
              <th className="p-3 text-right">Gross (KG)</th>
              <th className="p-3 text-right">Net (KG)</th>
              <th className="p-3 text-right">Final Amount</th>
              <th className="p-3 text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {bilties.length === 0 ? (
              <tr><td colSpan={8} className="p-10 text-center text-slate-500">No bilties created yet.</td></tr>
            ) : bilties.map((b) => (
              <tr key={b.id} className="hover:bg-slate-50">
                <td className="p-3 font-mono font-bold text-blue-900">{b.biltyNo}</td>
                <td className="p-3">{new Date(b.date).toLocaleDateString("en-GB")}</td>
                <td className="p-3 font-semibold text-slate-900">{b.partyName}</td>
                <td className="p-3 text-slate-600">{b.city || "-"}</td>
                <td className="p-3 text-right">{b.grossWeight.toLocaleString()}</td>
                <td className="p-3 text-right font-bold">{b.netWeight.toLocaleString()}</td>
                <td className="p-3 text-right font-bold text-emerald-700">PKR {b.finalAmount.toLocaleString()}</td>
                <td className="p-3 text-center">
                  <Link href={`/admin/bilties/${b.id}`} className="px-3 py-1 rounded bg-blue-100 text-blue-800 font-semibold text-xs hover:bg-blue-200">
                    View / Print
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}