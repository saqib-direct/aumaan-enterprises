"use client";
import { useState } from "react";
import { useToast } from "@/components/ToastProvider";

export default function AdvanceOrder() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "", phone: "", email: "", article: "", qty: "", note: ""
  });

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    // API request (Humne abhi ke liye isay sirf console/success message bana rahe hain, 
    // aap chahein to isay database mein save karne ka API bana lenge baad mein)
    setTimeout(() => {
      toast("success", "Advance Order Request Sent Successfully!");
      setForm({ name: "", phone: "", email: "", article: "", qty: "", note: "" });
      setLoading(false);
    }, 1000);
  }

  return (
    <main className="min-h-screen bg-slate-50 py-16 px-4">
      <div className="mx-auto max-w-2xl bg-white p-8 rounded-2xl shadow-xl border border-slate-200">
        <div className="text-center mb-8">
          <h1 className="font-display text-3xl font-bold text-brand-950">Advance Order</h1>
          <p className="text-slate-600 mt-2">Need a specific article not in stock? Request it here.</p>
        </div>

        <form onSubmit={submit} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-sm font-medium text-slate-700">Your Name *</span>
              <input required value={form.name} onChange={(e) => set("name", e.target.value)} className="input-field mt-1" placeholder="Enter Name" />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-slate-700">Phone Number *</span>
              <input required value={form.phone} onChange={(e) => set("phone", e.target.value)} className="input-field mt-1" placeholder="+92 300 1234567" />
            </label>
          </div>

          <label className="block">
            <span className="text-sm font-medium text-slate-700">Email (Optional)</span>
            <input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} className="input-field mt-1" placeholder="name@example.com" />
          </label>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-sm font-medium text-slate-700">Article / Grade / Size *</span>
              <input required value={form.article} onChange={(e) => set("article", e.target.value)} className="input-field mt-1" placeholder="e.g. 65Mn 0.8*100" />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-slate-700">Required Quantity (kg) *</span>
              <input required type="number" value={form.qty} onChange={(e) => set("qty", e.target.value)} className="input-field mt-1" placeholder="e.g. 500" />
            </label>
          </div>

          <label className="block">
            <span className="text-sm font-medium text-slate-700">Additional Notes</span>
            <textarea value={form.note} onChange={(e) => set("note", e.target.value)} className="input-field mt-1" rows={3} placeholder="Any specific requirements..."></textarea>
          </label>

          <button type="submit" disabled={loading} className="btn-primary w-full py-3">
            {loading ? "Sending Request..." : "Submit Advance Order"}
          </button>
        </form>
      </div>
    </main>
  );
}