"use client";

import { useState } from "react";

export default function AdvanceOrder() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [form, setForm] = useState({
    name: "", phone: "", company: "", article: "", thickness: "", width: "", qty: "", note: ""
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);

    // 👇 YAHAN CLIENT KA EMAIL DAALEIN (Abhi testing ke liye saqib.direct hai)
    const targetEmail = "saqib.direct@gmail.com"; 

    try {
      const response = await fetch(`https://formsubmit.co/ajax/${targetEmail}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify({
          _subject: `🔔 New Advance Order Request - Aumaan Website`,
          _template: "table", // Email ko table format mein bhejega
          _captcha: "false",  // Captcha hatane ke liye
          
          // Customer ki details (Table mein rows banengi)
          "Customer Name": form.name,
          "Phone / WhatsApp": form.phone,
          "Company Name": form.company || "N/A",
          "Required Article / Grade": form.article,
          "Thickness / Gauge": form.thickness,
          "Width (mm/inch)": form.width,
          "Required Quantity": form.qty,
          "Special Requirements": form.note || "N/A"
        })
      });

      if (response.ok) {
        setSuccess(true);
        setForm({ name: "", phone: "", company: "", article: "", thickness: "", width: "", qty: "", note: "" });
      } else {
        alert("Something went wrong. Please try again.");
      }
    } catch (error) {
      alert("Network error. Please check your internet connection.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-white font-sans text-slate-900 selection:bg-blue-600 selection:text-white">
      
      {/* Background Pattern */}
      <div className="absolute inset-x-0 top-0 h-[500px] pointer-events-none -z-10 opacity-30" style={{ backgroundImage: 'linear-gradient(to right, #e2e8f0 1px, transparent 1px), linear-gradient(to bottom, #e2e8f0 1px, transparent 1px)', backgroundSize: '64px 64px', maskImage: 'radial-gradient(ellipse 70% 60% at 50% 0%, #000 30%, transparent 100%)', WebkitMaskImage: 'radial-gradient(ellipse 70% 60% at 50% 0%, #000 30%, transparent 100%)' }} />

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-start">
          
          {/* Left Side: Value Proposition */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <span className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-blue-700 mb-6">
              Custom Sourcing
            </span>
            <h1 className="font-display text-4xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-slate-900 via-blue-900 to-slate-900 sm:text-5xl lg:text-6xl leading-[1.1]">
              Need a specific<br />steel strip?
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-slate-500">
              Not finding the exact grade, gauge, or width in our live inventory? Place an advance order and our team will source it directly from the mill for you.
            </p>

            <div className="mt-10 space-y-6">
              {[
                { title: "Custom Slit Widths", desc: "We can slit coils to your exact millimeter requirements.", icon: "M14 10l-2 1m0 0l-2-1m2 1v2.5M20 7l-2 1m2-1l-2-1m2 1v2.5M14 4l-2-1-2 1M4 7l2-1M4 7l2 1M4 7v2.5M12 21l-2-1m2 1l2-1m-2 1v-2.5M6 18l-2-1v-2.5M18 18l2-1v-2.5" },
                { title: "Mill-Direct Pricing", desc: "Get wholesale rates even for non-standard grades.", icon: "M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" },
                { title: "Priority Dispatch", desc: "Advance orders are prioritized once the shipment arrives.", icon: "M13 10V3L4 14h7v7l9-11h-7z" }
              ].map((feature, i) => (
                <div key={i} className="flex gap-4">
                  <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" strokeWidth="2" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d={feature.icon} /></svg>
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">{feature.title}</h3>
                    <p className="mt-1 text-sm text-slate-500">{feature.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Side: Professional Form */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl bg-white border border-slate-200 shadow-2xl shadow-slate-900/5 p-8 sm:p-10 relative overflow-hidden">
              
              <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-blue-600 via-blue-400 to-blue-600"></div>

              <div className="mb-8">
                <h2 className="font-display text-2xl font-bold text-slate-900">Request Advance Order</h2>
                <p className="text-sm text-slate-500 mt-1">Please provide precise details so we can process your request accurately.</p>
              </div>

              {/* Success Message (Customer ko yahi dikhega) */}
              {success ? (
                <div className="p-10 rounded-2xl bg-emerald-50 border border-emerald-200 text-center animate-fade-in">
                  <div className="mx-auto w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-6">
                    <svg viewBox="0 0 24 24" fill="none" className="w-10 h-10" strokeWidth="2.5" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                  </div>
                  <h3 className="text-2xl font-bold text-emerald-900 mb-3">Order Request Received!</h3>
                  <p className="text-emerald-700 text-base mb-8">Thank you, <b>{form.name || "Customer"}</b>. Our sales team has received your requirements and will contact you within 24 hours.</p>
                  <button onClick={() => setSuccess(false)} className="px-8 py-3 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-colors">
                    Submit Another Request
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Contact Info */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-2">Your Name *</label>
                      <input required name="name" value={form.name} onChange={handleChange} placeholder="John Doe" className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 focus:outline-none transition-all" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-2">WhatsApp / Phone *</label>
                      <input required name="phone" value={form.phone} onChange={handleChange} placeholder="+92 300 1234567" className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 focus:outline-none transition-all" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-2">Company Name (Optional)</label>
                    <input name="company" value={form.company} onChange={handleChange} placeholder="Your Company" className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 focus:outline-none transition-all" />
                  </div>

                  {/* Product Details */}
                  <div className="pt-4 border-t border-slate-100">
                    <h3 className="text-sm font-bold text-slate-900 mb-4">Material Specifications</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-2">Grade / Article *</label>
                        <input required name="article" value={form.article} onChange={handleChange} placeholder="e.g. SK5" className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 focus:outline-none transition-all" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-2">Thickness / Gauge</label>
                        <input name="thickness" value={form.thickness} onChange={handleChange} placeholder="e.g. 0.80 mm" className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 focus:outline-none transition-all" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-2">Width</label>
                        <input name="width" value={form.width} onChange={handleChange} placeholder="e.g. 200 mm" className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 focus:outline-none transition-all" />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-2">Required Quantity *</label>
                    <input required name="qty" value={form.qty} onChange={handleChange} placeholder="e.g. 500 KG" className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 focus:outline-none transition-all" />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-2">Special Requirements (Optional)</label>
                    <textarea name="note" value={form.note} onChange={handleChange} rows={3} placeholder="Tell us about hardness, finish, delivery timeline etc..." className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 focus:outline-none transition-all resize-none"></textarea>
                  </div>

                  <button type="submit" disabled={loading} className="w-full flex justify-center items-center gap-2 px-6 py-4 rounded-xl bg-gradient-to-r from-blue-700 to-blue-900 hover:from-blue-800 hover:to-blue-950 text-white font-bold text-lg transition-all shadow-md hover:shadow-lg disabled:opacity-70 mt-4">
                    {loading ? (
                      <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white"></div>
                    ) : (
                      "Submit Request"
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>

        </div>
      </section>
    </main>
  );
}