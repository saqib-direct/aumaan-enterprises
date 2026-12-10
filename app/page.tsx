"use client";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import ProductIcon from "@/components/ProductIcon";
import CoilImage from "@/components/CoilImage";
import { remainingKg } from "@/lib/weight";

const Icons = {
  Search: () => <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5 text-slate-400" strokeWidth="2" stroke="currentColor"><circle cx="11" cy="11" r="8" /><path strokeLinecap="round" d="M21 21l-4.35-4.35" /></svg>,
  Check: () => <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4 text-brand-600" strokeWidth="2.5" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>,
  Shield: () => <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" strokeWidth="2" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>,
  Globe: () => <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" strokeWidth="2" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
  Truck: () => <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" strokeWidth="2" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" /></svg>,
  Award: () => <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" strokeWidth="2" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" /></svg>,
};

const STEEL_GRADES = [
  { id: '65Mn', name: '65Mn', tag: 'Spring Steel', carbon: '0.62–0.70%', quenched: '42–52 HRC', gaugeRange: '0.20 – 3.50 mm', widthRange: '12 – 400 mm', description: 'High elastic limit and deep hardenability. Engineered for industrial springs and agricultural blades.' },
  { id: 'C50', name: 'C50', tag: 'Medium Carbon', carbon: '0.47–0.55%', quenched: '35–45 HRC', gaugeRange: '0.40 – 4.00 mm', widthRange: '15 – 450 mm', description: 'Optimal balance of ductility and wear resistance. Preferred for agricultural billhooks and structural parts.' },
  { id: 'C65', name: 'C65', tag: 'High Carbon', carbon: '0.60–0.70%', quenched: '45–54 HRC', gaugeRange: '0.25 – 3.00 mm', widthRange: '10 – 350 mm', description: 'Superior edge retention. The benchmark alloy for Wazirabad kitchen cutlery and wood-cutting bands.' },
  { id: 'SK5', name: 'SK5', tag: 'Carbon Tool Steel', carbon: '0.80–0.90%', quenched: '55–62 HRC', gaugeRange: '0.15 – 2.50 mm', widthRange: '8 – 300 mm', description: 'JIS-standard tool steel delivering razor sharpness and high surface hardness for precision blades.' },
  { id: 'SK85', name: 'SK85', tag: 'High Carbon Tool', carbon: '0.80–0.90%', quenched: '58–64 HRC', gaugeRange: '0.15 – 2.00 mm', widthRange: '8 – 280 mm', description: 'Refined carbide distribution for ultra-fine cutting edges and high-speed slitting knives.' },
];

const APPLICATIONS = [
  { name: 'Kitchen Knives', icon: 'knife', grades: ['C65', 'SK5'], cluster: 'Wazirabad & Sialkot' },
  { name: 'Kandi / Billhook', icon: 'kandi', grades: ['C50', 'C65'], cluster: 'Gujranwala Agri' },
  { name: 'Paper Cutters', icon: 'paper', grades: ['SK5', 'SK85'], cluster: 'Lahore & Karachi' },
  { name: 'Cutter Blades', icon: 'blade', grades: ['SK5', 'SK85'], cluster: 'Sialkot & Faisalabad' },
  { name: 'Springs', icon: 'spring', grades: ['65Mn', 'C65'], cluster: 'Gujranwala & Lahore' },
  { name: 'Cycle Machine Parts', icon: 'cycle', grades: ['C50', '65Mn'], cluster: 'Lahore Engineering' },
  { name: 'Saw Blades', icon: 'saw', grades: ['65Mn', 'C65'], cluster: 'Wazirabad & Karachi' },
  { name: 'Teething Cutters', icon: 'gear', grades: ['65Mn', 'SK85'], cluster: 'Faisalabad & Sialkot' },
];

const CITIES = ['Gujranwala', 'Wazirabad', 'Sialkot', 'Lahore', 'Faisalabad', 'Rawalpindi', 'Islamabad', 'Multan', 'Karachi'];

type Product = {
  id: string; grade: string; description: string | null;
  sizeThickness: number; sizeWidth: number; color: string;
  totalKg: number; soldKg: number; status: string;
  gaugeNumber: number | null; batchNo: number | null;
  pricePerKgRmb: number;
};

export default function Home() {
  const [q, setQ] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const debounce = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (q.trim() === "") {
      setProducts([]);
      setHasSearched(false);
      return;
    }
    
    if (debounce.current) clearTimeout(debounce.current);
    debounce.current = setTimeout(async () => {
      setLoading(true);
      setHasSearched(true);
      try {
        const res = await fetch(`/api/products?q=${encodeURIComponent(q)}`);
        const data = await res.json();
        setProducts(data.products || []);
      } catch {
        setProducts([]);
      } finally {
        setLoading(false);
      }
    }, 400);
    return () => { if (debounce.current) clearTimeout(debounce.current); };
  }, [q]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-brand-600 selection:text-white">
      
      {/* 1. HERO SECTION (Premium Light Gradient & Grid) */}
      <section className="relative overflow-hidden bg-gradient-to-b from-blue-50 via-white to-white pt-12 pb-20 sm:pt-20 sm:pb-28">
        
        {/* Soft Radial Blue Glow */}
        <div className="absolute inset-0 pointer-events-none -z-10" style={{ background: 'radial-gradient(60% 50% at 50% 0%, rgba(59, 130, 246, 0.15) 0%, rgba(255, 255, 255, 0) 100%)' }} />
        
        {/* Subtle Grid Lines */}
        <div className="absolute inset-x-0 top-0 h-[600px] pointer-events-none -z-10 opacity-50" style={{ 
          backgroundImage: 'linear-gradient(to right, #cbd5e1 1px, transparent 1px), linear-gradient(to bottom, #cbd5e1 1px, transparent 1px)', 
          backgroundSize: '64px 64px', 
          maskImage: 'radial-gradient(ellipse 80% 60% at 50% 0%, #000 40%, transparent 100%)', 
          WebkitMaskImage: 'radial-gradient(ellipse 80% 60% at 50% 0%, #000 40%, transparent 100%)' 
        }} />

        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center">
          
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-slate-200 text-[13px] font-medium text-slate-600 mb-8 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Pakistan Domestic Supply • ISO-Certified Coils</span>
          </div>

          {/* Heading with Gradient Text */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.1] text-slate-900 max-w-4xl mx-auto">
            High & medium carbon <br className="hidden sm:block" />
            steel strips, <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-800 to-blue-500">engineered</span> to exact tolerance.
          </h1>
          
          {/* Subheading */}
          <p className="text-base sm:text-lg text-slate-500 leading-relaxed max-w-2xl mx-auto mt-6">
            Certified C50, C65, 65Mn, SK5, and SK85 cold-rolled steel coils. Trusted by knife makers, cutting tool manufacturers, and spring engineers across Pakistan for over 15 years.
          </p>

          {/* Working Search Bar */}
          <div className="relative max-w-2xl mx-auto mt-10 text-left">
            <div className="flex items-center gap-3 px-4 py-4 rounded-2xl bg-white border border-slate-200 shadow-2xl shadow-blue-900/10 hover:border-blue-300 transition-all focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-500/10">
              <Icons.Search />
              <input 
                type="text" 
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search gauge (e.g. 0.80) or article no..." 
                className="w-full bg-transparent text-[16px] focus:outline-none placeholder-slate-400" 
              />
              {loading && <div className="h-5 w-5 animate-spin rounded-full border-2 border-slate-200 border-t-blue-600"></div>}
            </div>
          </div>

          {/* Trust Badges */}
          <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 mt-10 text-sm font-medium text-slate-600">
            <span className="flex items-center gap-2"><Icons.Check /> High & Medium Carbon</span>
            <span className="flex items-center gap-2"><Icons.Check /> ±0.01mm Tolerance</span>
            <span className="flex items-center gap-2"><Icons.Check /> 24-72h Dispatch</span>
          </div>

        </div>
      </section>

      {/* SEARCH RESULTS */}
      {hasSearched && (
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8 border-b border-slate-200 bg-white">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900">Search Results for "{q}"</h2>
            <button onClick={() => setQ("")} className="text-sm text-brand-600 hover:underline">Clear Search</button>
          </div>
          
          {products.length === 0 ? (
             <div className="p-10 text-center text-slate-500 bg-slate-50 rounded-2xl border border-slate-200">
               No products found. Try searching for a different article no or gauge.
             </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map(p => (
                <Link key={p.id} href={`/product/${p.id}`} className="group flex flex-col bg-white rounded-2xl border border-slate-200 overflow-hidden hover:border-brand-300 hover:shadow-lg transition-all">
                  <div className="relative h-40 w-full bg-slate-100 flex items-center justify-center overflow-hidden">
                    <CoilImage color={p.color} />
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <div className="font-bold text-lg text-slate-900">{p.grade} <span className="text-xs text-slate-500 font-normal ml-1">Art: {p.batchNo || 'N/A'}</span></div>
                        <div className="text-sm text-slate-500 mt-0.5">{p.sizeThickness}mm × {p.sizeWidth}mm • {p.color}</div>
                      </div>
                      <div className="text-right">
                         <div className="text-sm font-bold text-brand-700">¥{p.pricePerKgRmb}/kg</div>
                      </div>
                    </div>
                    <div className="mt-auto pt-4 border-t border-slate-100 flex justify-between items-center">
                       <div>
                          <span className="text-[10px] uppercase text-slate-500 block">Remaining</span>
                          <span className="font-bold text-slate-900">{remainingKg(p.totalKg, p.soldKg)} kg</span>
                       </div>
                       <div className="text-right">
                          <span className="text-[10px] uppercase text-slate-500 block">Sold</span>
                          <span className="font-bold text-rose-600">{p.soldKg} kg</span>
                       </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      )}

      {/* 2. METRICS BAR (Blue Gradient Border) */}
      <section className="border-y border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { label: 'Wholesale Supply', value: '500+ Tons', sub: 'Factory-direct bulk rates' },
              { label: 'Small Manufacturers', value: 'From 50 KG', sub: 'Precision custom slit coils' },
              { label: 'Pakistan Delivery', value: '10+ Hubs', sub: 'Your transport or our fleet' },
              { label: 'Industry Heritage', value: '15+ Years', sub: 'Certified mill partnerships' }
            ].map((m, i) => (
              <div key={i} className="space-y-1">
                <p className="text-xs font-medium text-slate-500">{m.label}</p>
                <p className="text-2xl sm:text-3xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-blue-800 to-blue-600">{m.value}</p>
                <p className="text-xs text-slate-400">{m.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. METALLURGY GRADES */}
      <section className="py-20 sm:py-28 max-w-6xl mx-auto px-4 sm:px-6">
        <div className="max-w-2xl mb-10">
          <span className="text-xs font-semibold uppercase tracking-widest text-brand-600">Metallurgy</span>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 mt-2">Five specialized grades. Zero compromise.</h2>
          <p className="text-slate-500 mt-3">Select a steel grade to inspect chemical composition, hardness, and dimensional capabilities.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {STEEL_GRADES.map((g) => (
            <div key={g.id} className="rounded-3xl bg-white border border-slate-200 p-8 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-600 to-blue-400 opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <div className="flex items-center gap-3 mb-4">
                <span className="text-3xl font-bold font-mono text-slate-900">{g.name}</span>
                <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold">{g.tag}</span>
              </div>
              <p className="text-slate-600 text-sm leading-relaxed h-20">{g.description}</p>
              <div className="mt-6 space-y-3 pt-6 border-t border-slate-100">
                <div className="flex justify-between text-sm"><span className="text-slate-500">Carbon (C)</span><span className="font-mono font-medium text-slate-900">{g.carbon}</span></div>
                <div className="flex justify-between text-sm"><span className="text-slate-500">Quenched Hardness</span><span className="font-mono font-medium text-blue-600">{g.quenched}</span></div>
                <div className="flex justify-between text-sm"><span className="text-slate-500">Thickness / Gauge</span><span className="font-mono font-medium text-slate-900">{g.gaugeRange}</span></div>
                <div className="flex justify-between text-sm"><span className="text-slate-500">Slit Coil Width</span><span className="font-mono font-medium text-slate-900">{g.widthRange}</span></div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. PRODUCTS MADE FROM STEEL */}
      <section className="py-20 bg-slate-50 border-y border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-semibold uppercase tracking-widest text-brand-600">Downstream Engineering</span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 mt-2">Built into Pakistan's finest blades.</h2>
            <p className="text-slate-500 mt-3">Select any manufactured product to view its recommended alloy grade.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {APPLICATIONS.map((app, i) => (
              <div key={i} className="group flex flex-col bg-white rounded-2xl border border-slate-200 overflow-hidden hover:border-blue-300 hover:shadow-lg transition-all cursor-pointer">
                <div className="relative w-full h-48 bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
                  <div className="w-32 h-32 opacity-90 group-hover:scale-110 transition-transform duration-500 flex items-center justify-center">
                    <ProductIcon name={app.icon} />
                  </div>
                </div>
                <div className="p-5 flex-1 flex flex-col border-t border-slate-100">
                  <h3 className="font-semibold text-slate-900 text-lg">{app.name}</h3>
                  <p className="text-sm text-slate-500 mt-1 flex-1">{app.cluster}</p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {app.grades.map(g => <span key={g} className="text-[11px] font-mono px-2 py-1 rounded bg-slate-100 text-slate-600">{g}</span>)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. OUR STORY & WHY CHOOSE US */}
      <section className="py-20 sm:py-28 max-w-6xl mx-auto px-4 sm:px-6">
        <div className="max-w-2xl mb-12">
          <span className="text-xs font-semibold uppercase tracking-widest text-brand-600">Why AUMAAN Enterprises</span>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 mt-2">Modern supply chain for traditional industry.</h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 rounded-3xl bg-gradient-to-br from-slate-900 to-slate-800 text-white p-8 flex flex-col justify-between shadow-xl">
            <div>
              <span className="text-xs font-mono font-semibold text-slate-400 uppercase">EST. PAKISTAN · 15+ YEARS</span>
              <h3 className="text-2xl font-bold mt-3">Our Story</h3>
              <p className="text-slate-300 text-sm leading-relaxed mt-4">
                AUMAAN Enterprises supplies high, medium, and low carbon steel strips across Pakistan—serving cutlery craftsmen in Wazirabad, surgical & tool makers in Sialkot, spring manufacturers in Gujranwala, and heavy industry in Lahore and Karachi.
              </p>
            </div>
            <div className="mt-8 pt-6 border-t border-slate-700 grid grid-cols-2 gap-4">
              <div><div className="text-2xl font-bold text-white">100%</div><div className="text-xs text-slate-400 mt-1">Certified Grades</div></div>
              <div><div className="text-2xl font-bold text-blue-400">50 KG+</div><div className="text-xs text-slate-400 mt-1">Flexible Quantities</div></div>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
            {[
              { title: 'Premium Quality', icon: Icons.Award, desc: 'Spheroidized annealed microstructure with clean bright finish.' },
              { title: 'Global Sourcing', icon: Icons.Globe, desc: 'Direct mill allocation from tier-one producers with traceability.' },
              { title: 'Fast Delivery', icon: Icons.Truck, desc: 'Ready warehouse inventory for rapid nationwide dispatch.' },
              { title: 'Trusted Partner', icon: Icons.Shield, desc: 'Over a decade of transparent pricing and reliable supply.' }
            ].map((v, i) => (
              <div key={i} className="rounded-3xl bg-white border border-slate-200 p-7 flex flex-col justify-between hover:border-blue-300 hover:shadow-md transition-all group">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center group-hover:bg-gradient-to-br group-hover:from-blue-600 group-hover:to-blue-800 group-hover:text-white transition-colors"><v.icon /></div>
                <div className="mt-6">
                  <h3 className="text-base font-bold text-slate-900">{v.title}</h3>
                  <p className="text-sm text-slate-500 mt-1">{v.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. HOW TO ORDER & DELIVERY COVERAGE */}
      <section className="py-20 bg-slate-50 border-t border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-20">
          <div>
            <div className="max-w-xl mb-10">
              <span className="text-xs font-semibold uppercase tracking-widest text-brand-600">Procurement Workflow</span>
              <h2 className="text-3xl font-bold tracking-tight text-slate-900 mt-2">From specification to factory floor.</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { num: '01', title: 'Search Spec', desc: 'Locate exact gauge (mm) or article code.' },
                { num: '02', title: 'Request Quote', desc: 'Instant pricing via web form or WhatsApp.' },
                { num: '03', title: 'Confirm Booking', desc: 'Lock coil allocation with advance payment.' },
                { num: '04', title: 'Receive Delivery', desc: 'Your transport or our doorstep logistics.' }
              ].map((s, i) => (
                <div key={i} className="rounded-2xl bg-white border border-slate-200 p-6 flex flex-col hover:border-blue-200 transition-colors">
                  <span className="text-sm font-mono font-semibold text-blue-600">{s.num}</span>
                  <h3 className="text-base font-bold text-slate-900 mt-4">{s.title}</h3>
                  <p className="text-xs text-slate-500 mt-2 leading-relaxed">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-4">
              <span className="text-xs font-semibold uppercase tracking-widest text-brand-600">Logistics Network</span>
              <h2 className="text-3xl font-bold tracking-tight text-slate-900">Nationwide delivery coverage.</h2>
              <p className="text-slate-500 text-sm">We dispatch to all major industrial hubs via your transport or our dedicated logistics partners.</p>
              <div className="grid grid-cols-2 gap-2 pt-4">
                {CITIES.map(city => (
                  <div key={city} className="px-3 py-2 rounded-lg bg-white border border-slate-200 text-sm font-medium text-slate-700 flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-600"></div> {city}
                  </div>
                ))}
              </div>
            </div>
            
            <div className="lg:col-span-7">
              <div className="rounded-3xl bg-gradient-to-br from-blue-50 to-slate-100 border border-blue-100 p-8 flex items-center justify-center relative shadow-inner">
                 <div className="text-center">
                    <div className="text-5xl mb-4 drop-shadow-md">🇵🇰</div>
                    <p className="font-bold text-slate-900 text-lg">Pakistan-wide Distribution</p>
                    <p className="text-sm text-blue-600 font-medium mt-1">10+ Logistics Hubs Active</p>
                 </div>
              </div>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}