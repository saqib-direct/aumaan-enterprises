import Link from "next/link";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function PartiesPage() {
  const parties = await prisma.party.findMany({
    include: { bilties: true, payments: true },
    orderBy: { name: "asc" },
  });

  return (
    <div className="space-y-6 pb-16">
      <div>
        <h1 className="font-display text-3xl font-bold text-slate-900">Party Ledger Accounts</h1>
        <p className="text-sm text-slate-500 mt-1">Har customer/party ka alag hisab-kitab.</p>
      </div>

      <div className="bg-white rounded-2xl border shadow overflow-x-auto">
        <table className="w-full text-left text-sm whitespace-nowrap">
          <thead className="bg-slate-900 text-white text-xs uppercase">
            <tr>
              <th className="p-3">Party Name</th>
              <th className="p-3">Mobile</th>
              <th className="p-3">City</th>
              <th className="p-3 text-right">Total Bilties</th>
              <th className="p-3 text-right">Total Billed (PKR)</th>
              <th className="p-3 text-right">Total Paid (PKR)</th>
              <th className="p-3 text-right">Balance (PKR)</th>
              <th className="p-3 text-center">Ledger</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {parties.length === 0 ? (
              <tr><td colSpan={8} className="p-10 text-center text-slate-500">No parties yet. Create a Bilty to add a party.</td></tr>
            ) : parties.map((p) => {
              const totalBilled = p.bilties.reduce((s, b) => s + b.finalAmount, 0);
              const totalPaid = p.payments.reduce((s, pay) => s + pay.amount, 0);
              const balance = totalBilled - totalPaid;
              return (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="p-3 font-bold text-slate-900">{p.name}</td>
                  <td className="p-3">{p.mobile || "-"}</td>
                  <td className="p-3">{p.city || "-"}</td>
                  <td className="p-3 text-right">{p.bilties.length}</td>
                  <td className="p-3 text-right">{totalBilled.toLocaleString()}</td>
                  <td className="p-3 text-right text-emerald-700">{totalPaid.toLocaleString()}</td>
                  <td className={`p-3 text-right font-bold ${balance > 0 ? "text-rose-600" : "text-emerald-600"}`}>
                    {balance.toLocaleString()}
                  </td>
                  <td className="p-3 text-center">
                    <Link href={`/admin/parties/${p.id}`} className="px-3 py-1 bg-blue-100 text-blue-800 rounded text-xs font-semibold">
                      Open Ledger
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}