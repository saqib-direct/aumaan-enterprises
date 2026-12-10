import Link from "next/link";
import ProductIcon from "@/components/ProductIcon";

export const metadata = {
  title: "About Us — Aumaan Enterprises",
  description: "Leading supplier of premium carbon steel strips and industrial materials in Pakistan.",
};

const values = [
  { title: "Premium Quality", desc: "Spheroidized annealed microstructure with clean bright finish. Every coil is inspected and tested to meet exact tolerances.", icon: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" },
  { title: "Global Sourcing", desc: "Direct mill allocation from tier-one international steel producers with full batch traceability and consistent supply.", icon: "M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" },
  { title: "Fast Delivery", desc: "Ready warehouse inventory for rapid nationwide dispatch via your preferred transport or our dedicated logistics.", icon: "M13 10V3L4 14h7v7l9-11h-7z" },
  { title: "Trusted Partner", desc: "Over 15 years of transparent pricing, reliable coil availability, and long-term relationships with Pakistani industry.", icon: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" },
];

const grades = [
  { name: "65Mn", use: "Spring Steel" },
  { name: "C50", use: "Medium Carbon" },
  { name: "C65", use: "High Carbon" },
  { name: "SK5", use: "Carbon Tool Steel" },
  { name: "SK85", use: "High Carbon Tool" },
];

const madeProducts = [
  { icon: "knife", name: "Kitchen Knives", desc: "High-carbon blades with lasting edge for professional kitchens." },
  { icon: "kandi", name: "Kandi / Billhook", desc: "Agricultural cutting tools for harvesting cane and branches." },
  { icon: "paper", name: "Paper Cutters", desc: "Precision cutting for offices and industrial binding." },
  { icon: "blade", name: "Cutter Blades", desc: "Utility and industrial cutting blades for heavy-duty use." },
  { icon: "spring", name: "Springs", desc: "65Mn spring steel for automotive and mechanical applications." },
  { icon: "cycle", name: "Cycle Machine Parts", desc: "Durable components for bicycles and light machinery." },
  { icon: "saw", name: "Saw Blades", desc: "High-carbon teeth engineered for wood and metal cutting." },
  { icon: "gear", name: "Teething Cutters", desc: "Precision gear-cutting blades for industrial production." },
];

export default function AboutPage() {
  return (
    <main className="bg-white font-sans text-slate-900 selection:bg-brand-600 selection:text-white">
      
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-slate-100 via-white to-white pt-20 pb-24">
        <div className="absolute inset-0 pointer-events-none -z-10" style={{ background: 'radial-gradient(60% 50% at 50% 0%, rgba(37, 99, 235, 0.08) 0%, rgba(255, 255, 255, 0) 100%)' }} />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center relative z-10">
          <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-semibold tracking-wide text-slate-600 shadow-sm uppercase">
            About Aumaan Enterprises
          </span>
          <h1 className="font-display text-4xl font-bold leading-tight text-transparent bg-clip-text bg-gradient-to-r from-slate-900 via-blue-900 to-slate-900 sm:text-6xl tracking-tight">
            Precision Metallurgy for <br className="hidden sm:block" /> Pakistan Industry.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-slate-500">
            For over 15 years, we have supplied high, medium, and low carbon steel strips to manufacturers, cutlery craftsmen, and industrial clients across Pakistan. Our promise: exact tolerance, certified quality, on-time delivery.
          </p>
        </div>
      </section>

      {/* 2. OUR STORY & STATS */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
        <div className="grid items-center gap-16 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-3xl font-bold text-slate-900 sm:text-4xl">Our Story</h2>
            <div className="mt-6 space-y-4 leading-relaxed text-slate-600">
              <p>
                Aumaan Enterprises started with a single goal — to make high-quality carbon steel strips accessible to every manufacturer in Pakistan. What began as a small operation in Karachi has grown into a trusted supplier serving knife makers, spring manufacturers, and cutting-tool producers nationwide.
              </p>
              <p>
                We work directly with reputable mills across Asia to source grades like <b>65Mn, C50, C65, SK5, and SK85</b> — each carefully selected for its hardness, temper, and dimensional accuracy. Whether you need a single coil or a container-load, our team ensures consistent quality and fast delivery.
              </p>
              <p>
                Today, our inventory system is fully digital — customers can search by gauge, view live stock, and place orders online with instant validation. We believe industrial supply should feel as modern as the industries it serves.
              </p>
            </div>
          </div>
          
          <div className="relative">
            <div className="absolute -inset-4 rounded-3xl bg-gradient-to-br from-blue-500/20 to-slate-400/20 blur-2xl" />
            <div className="relative rounded-3xl border border-slate-200 bg-white p-10 shadow-xl">
              <div className="grid grid-cols-2 gap-8 text-center">
                <div>
                  <div className="font-display text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-800 to-blue-600">15+</div>
                  <div className="mt-2 text-xs font-semibold uppercase tracking-wider text-slate-500">Years Experience</div>
                </div>
                <div>
                  <div className="font-display text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-800 to-blue-600">500+</div>
                  <div className="mt-2 text-xs font-semibold uppercase tracking-wider text-slate-500">Happy Clients</div>
                </div>
                <div>
                  <div className="font-display text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-800 to-blue-600">5</div>
                  <div className="mt-2 text-xs font-semibold uppercase tracking-wider text-slate-500">Premium Grades</div>
                </div>
                <div>
                  <div className="font-display text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-800 to-blue-600">48h</div>
                  <div className="mt-2 text-xs font-semibold uppercase tracking-wider text-slate-500">Delivery Time</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. WHY CHOOSE US */}
      <section className="bg-slate-50 py-20 border-y border-slate-200">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="font-display text-3xl font-bold text-slate-900 sm:text-4xl">Why Choose Us</h2>
            <p className="mx-auto mt-3 text-slate-500">Four pillars of our supply chain that guarantee your production never stops.</p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((v) => (
              <div key={v.title} className="rounded-2xl bg-white border border-slate-200 p-7 flex flex-col hover:border-blue-300 hover:shadow-md transition-all group">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-700 transition-colors group-hover:bg-gradient-to-br group-hover:from-blue-600 group-hover:to-blue-800 group-hover:text-white shadow-sm">
                  <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" strokeWidth="2" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d={v.icon} /></svg>
                </div>
                <h3 className="mt-5 font-display text-lg font-bold text-slate-900">{v.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. OUR GRADES */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="font-display text-3xl font-bold text-slate-900 sm:text-4xl">Our Grades</h2>
          <p className="mx-auto mt-3 text-slate-600">Five specialized carbon steel grades, each engineered for a specific application.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {grades.map((g) => (
            <div key={g.name} className="rounded-2xl border border-slate-200 bg-white p-6 text-center transition hover:border-blue-500 hover:shadow-lg relative overflow-hidden group">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-600 to-blue-400 opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <div className="font-display text-2xl font-bold text-slate-900">{g.name}</div>
              <p className="mt-1 text-xs font-medium text-slate-500 uppercase tracking-wide">{g.use}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. PRODUCTS MADE FROM STEEL */}
      <section className="bg-slate-50 py-20 border-t border-slate-200">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700 mb-3 uppercase tracking-wider">MADE FROM OUR STEEL</span>
            <h2 className="font-display text-3xl font-bold text-slate-900 sm:text-4xl">Products Made From Our Steel</h2>
            <p className="mx-auto mt-3 text-slate-500">Every coil we supply becomes something useful. From kitchen cutlery to agricultural tools.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {madeProducts.map((p, i) => (
              <div key={i} className="group flex flex-col bg-white rounded-2xl border border-slate-200 overflow-hidden hover:border-blue-300 hover:shadow-lg transition-all cursor-default">
                <div className="relative w-full h-48 bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
                  <div className="w-32 h-32 opacity-90 group-hover:scale-110 transition-transform duration-500 flex items-center justify-center">
                    <ProductIcon name={p.icon} />
                  </div>
                </div>
                <div className="p-5 flex-1 flex flex-col border-t border-slate-100 text-center">
                  <h3 className="font-semibold text-slate-900 text-lg">{p.name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-500 flex-1">{p.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. CALL TO ACTION */}
      <section className="mx-auto max-w-5xl px-4 py-20 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 to-blue-950 p-10 text-center shadow-2xl sm:p-16">
          <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "radial-gradient(circle at 30% 30%, #3b82f6 0, transparent 50%), radial-gradient(circle at 70% 70%, #60a5fa 0, transparent 50%)" }} />
          <div className="relative">
            <h2 className="font-display text-3xl font-bold text-white sm:text-4xl">Ready to order?</h2>
            <p className="mx-auto mt-4 max-w-xl text-slate-300 text-lg">Browse our live inventory and place your order in minutes. Exact gauge, certified grade.</p>
            <div className="mt-8 flex justify-center gap-4">
               <Link href="/" className="inline-flex items-center justify-center rounded-full bg-white px-8 py-3.5 text-sm font-bold text-slate-900 transition-transform hover:scale-105">
                 View Products
               </Link>
               <Link href="/contact" className="inline-flex items-center justify-center rounded-full bg-blue-600/20 border border-blue-500/30 px-8 py-3.5 text-sm font-bold text-white backdrop-blur-md transition-colors hover:bg-blue-600/40">
                 Contact Sales
               </Link>
            </div>
          </div>
        </div>
      </section>

    </main>
  );
}