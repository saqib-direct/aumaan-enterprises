import Link from "next/link";
import ProductIcon from "@/components/ProductIcon";

export const metadata = {
  title: "About Us — Aumaan International",
  description: "Leading supplier of premium carbon steel strips and industrial materials in Pakistan.",
};

const values = [
  { title: "Premium Quality", desc: "Every coil is inspected and tested to meet international metallurgical standards.", icon: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" },
  { title: "Global Sourcing", desc: "Direct partnerships with mills across Asia ensure competitive pricing and reliability.", icon: "M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" },
  { title: "Fast Delivery", desc: "Nationwide logistics network delivers stock across Pakistan within 48-72 hours.", icon: "M13 10V3L4 14h7v7l9-11h-7z" },
  { title: "Trusted Partner", desc: "Serving knife makers, spring manufacturers, and industrial clients since day one.", icon: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" },
];

const grades = [
  { name: "65Mn", use: "Spring steel, kitchen knives, cycle parts" },
  { name: "C50", use: "Cutter blades, industrial knives" },
  { name: "SK5", use: "Premium Japanese cutting tools" },
  { name: "SK85", use: "High-carbon tool steel, saws" },
];

const madeProducts = [
  { icon: "knife", name: "Kitchen Knives", desc: "High-carbon blades with lasting edge for domestic and professional kitchens." },
  { icon: "kandi", name: "Kandi / Billhook", desc: "Agricultural cutting tools for harvesting cane, crops, and branches." },
  { icon: "paper", name: "Paper Cutters", desc: "Precision cutting for offices, print shops, and industrial binding." },
  { icon: "blade", name: "Cutter Blades", desc: "Utility and industrial cutting blades for heavy-duty use." },
  { icon: "spring", name: "Springs", desc: "65Mn spring steel for automotive, industrial, and mechanical applications." },
  { icon: "cycle", name: "Cycle Machine Parts", desc: "Durable components for bicycles and light machinery." },
  { icon: "saw", name: "Saw Blades", desc: "High-carbon teeth engineered for wood and metal cutting." },
  { icon: "gear", name: "Teething Cutters", desc: "Precision gear-cutting blades for industrial production." },
];

export default function AboutPage() {
  return (
    <main className="animate-fade-in">
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-950 via-brand-900 to-brand-800 px-4 py-20 sm:py-28">
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "radial-gradient(circle at 20% 30%, #3b82f6 0, transparent 40%), radial-gradient(circle at 80% 70%, #f59e0b 0, transparent 40%)" }} />
        <div className="absolute inset-0 opacity-[0.06]" style={{ backgroundImage: "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)", backgroundSize: "56px 56px" }} />
        <div className="relative mx-auto max-w-4xl text-center">
          <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-medium text-white/90 backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-gold-400" />
            About Aumaan International
          </span>
          <h1 className="font-display text-4xl font-bold leading-tight text-white sm:text-6xl">
            Steel with <span className="bg-gradient-to-r from-gold-400 to-gold-500 bg-clip-text text-transparent">Integrity</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-white/70">
            For years, we have supplied premium carbon steel strips to manufacturers,
            knife makers, and industrial clients across Pakistan. Our promise is simple:
            the right grade, the right thickness, delivered on time.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-3xl font-bold text-brand-950 sm:text-4xl">Our Story</h2>
            <div className="mt-6 space-y-4 leading-relaxed text-slate-700">
              <p>Aumaan International started with a single goal — to make high-quality carbon steel strips accessible to every manufacturer in Pakistan. What began as a small operation in Karachi has grown into a trusted supplier serving knife makers, spring manufacturers, and cutting-tool producers nationwide.</p>
              <p>We work directly with reputable mills across Asia to source grades like <b>65Mn, C50, SK5, and SK85</b> — each carefully selected for its hardness, temper, and dimensional accuracy. Whether you need a single coil or a container-load, our team ensures consistent quality and fast delivery.</p>
              <p>Today, our inventory system is fully digital — customers can search by gauge, view live stock, and place orders online with instant validation. We believe industrial supply should feel as modern as the industries it serves.</p>
            </div>
          </div>
          <div className="relative">
            <div className="absolute -inset-4 rounded-3xl bg-gradient-to-br from-brand-500/20 to-gold-400/20 blur-2xl" />
            <div className="relative rounded-2xl border border-slate-200 bg-white p-8 shadow-card">
              <div className="grid grid-cols-2 gap-6 text-center">
                <div><div className="font-display text-4xl font-bold text-brand-900">15+</div><div className="mt-1 text-xs font-medium uppercase tracking-wider text-slate-500">Years Experience</div></div>
                <div><div className="font-display text-4xl font-bold text-brand-900">500+</div><div className="mt-1 text-xs font-medium uppercase tracking-wider text-slate-500">Happy Clients</div></div>
                <div><div className="font-display text-4xl font-bold text-brand-900">4</div><div className="mt-1 text-xs font-medium uppercase tracking-wider text-slate-500">Premium Grades</div></div>
                <div><div className="font-display text-4xl font-bold text-brand-900">48h</div><div className="mt-1 text-xs font-medium uppercase tracking-wider text-slate-500">Delivery Time</div></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-slate-100 py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="text-center">
            <h2 className="font-display text-3xl font-bold text-brand-950 sm:text-4xl">Why Choose Us</h2>
            <p className="mx-auto mt-3 max-w-2xl text-slate-600">Four things we never compromise on.</p>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((v) => (
              <div key={v.title} className="card p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-brand-900 shadow-md">
                  <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6 text-white" strokeWidth="2" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d={v.icon} /></svg>
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold text-brand-950">{v.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="text-center">
          <h2 className="font-display text-3xl font-bold text-brand-950 sm:text-4xl">Our Grades</h2>
          <p className="mx-auto mt-3 max-w-2xl text-slate-600">Four carbon steel grades, each engineered for a specific purpose.</p>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {grades.map((g) => (
            <div key={g.name} className="rounded-2xl border-2 border-slate-200 bg-white p-6 transition hover:border-brand-500 hover:shadow-card">
              <div className="font-display text-2xl font-bold text-brand-900">{g.name}</div>
              <p className="mt-2 text-sm text-slate-600">{g.use}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-slate-50 py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="text-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-800">MADE FROM OUR STEEL</span>
            <h2 className="mt-3 font-display text-3xl font-bold text-brand-950 sm:text-4xl">Products Made From Our Steel</h2>
            <p className="mx-auto mt-3 max-w-2xl text-slate-600">
              Every coil we supply becomes something useful. From kitchen knives to agricultural tools — here are just some of the products our customers create from Aumaan carbon steel strips.
            </p>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {madeProducts.map((p) => (
              <div key={p.name} className="group card flex flex-col items-center p-6 text-center">
                <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 ring-1 ring-slate-200 transition group-hover:from-brand-100 group-hover:to-brand-200 group-hover:ring-brand-300">
                  <ProductIcon name={p.icon} />
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold text-brand-950">{p.name}</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-20 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-900 to-brand-950 p-10 text-center shadow-2xl sm:p-14">
          <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "radial-gradient(circle at 30% 30%, #3b82f6 0, transparent 50%), radial-gradient(circle at 70% 70%, #f59e0b 0, transparent 50%)" }} />
          <div className="relative">
            <h2 className="font-display text-3xl font-bold text-white sm:text-4xl">Ready to order?</h2>
            <p className="mx-auto mt-3 max-w-xl text-white/70">Browse our live inventory and place your order in minutes.</p>
            <Link href="/" className="btn-gold mt-6 inline-flex">
              View Products
              <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" strokeWidth="2.5" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
