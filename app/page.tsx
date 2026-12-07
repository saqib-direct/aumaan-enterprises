import { prisma } from "@/lib/db";
import LiveSearch from "@/components/LiveSearch";
import ProductIcon from "@/components/ProductIcon";
import Link from "next/link";

export const dynamic = "force-dynamic";

// Made Products Data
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

export default async function Home({ searchParams }: { searchParams: { q?: string } }) {
  const q = (searchParams.q || "").trim();
  const qNum = parseFloat(q);
  
  // Fetch products based on search (Secret Inventory)
  let products: any[] = [];
  if (q.length > 0) {
    products = await prisma.product.findMany({
      where: {
        OR: [
          { batchNo: isNaN(qNum) ? undefined : qNum },
          { gaugeNumber: isNaN(qNum) ? undefined : qNum },
          { sizeThickness: isNaN(qNum) ? undefined : { gte: qNum - 0.05, lte: qNum + 0.05 } }
        ]
      },
      orderBy: [{ grade: "asc" }, { sizeThickness: "asc" }],
      take: 80,
    });
  }

  // Fetch all distinct grades for the list
  const grades = await prisma.product.findMany({
    distinct: ["grade"],
    select: { grade: true },
    orderBy: { grade: "asc" }
  });

  return (
    <main className="animate-fade-in bg-slate-50">
      {/* HERO SECTION with Search */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-950 via-brand-900 to-brand-800 px-4 pb-16 pt-16 sm:pb-24 sm:pt-24">
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "radial-gradient(circle at 25% 25%, #3b82f6 0, transparent 50%), radial-gradient(circle at 75% 75%, #f59e0b 0, transparent 50%)" }} />
        <div className="relative mx-auto max-w-4xl text-center">
          <h1 className="font-display text-4xl font-bold leading-tight text-white sm:text-6xl">
            High Quality <span className="bg-gradient-to-r from-gold-400 to-gold-500 bg-clip-text text-transparent">Steel Strips</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-white/70 sm:text-lg">
            Search by Gauge, Thickness, or Article No to view live inventory.
          </p>
        </div>
        <LiveSearch initialProducts={JSON.parse(JSON.stringify(products))} initialQ={q} />
      </section>

      {/* OUR STORY & STATS */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-3xl font-bold text-brand-950 sm:text-4xl">Our Story</h2>
            <div className="mt-6 space-y-4 leading-relaxed text-slate-700">
              <p>Aumaan International started with a single goal — to make high-quality carbon steel strips accessible to every manufacturer in Pakistan. What began as a small operation in Karachi has grown into a trusted supplier serving knife makers, spring manufacturers, and cutting-tool producers nationwide.</p>
              <p>We work directly with reputable mills across Asia to source grades like <b>65Mn, C50, SK5, and SK85</b> — each carefully selected for its hardness, temper, and dimensional accuracy.</p>
            </div>
          </div>
          <div className="relative">
            <div className="absolute -inset-4 rounded-3xl bg-gradient-to-br from-brand-500/20 to-gold-400/20 blur-2xl" />
            <div className="relative rounded-2xl border border-slate-200 bg-white p-8 shadow-card">
              <div className="grid grid-cols-2 gap-6 text-center">
                <div><div className="font-display text-4xl font-bold text-brand-900">15+</div><div className="mt-1 text-xs font-medium uppercase tracking-wider text-slate-500">Years Experience</div></div>
                <div><div className="font-display text-4xl font-bold text-brand-900">500+</div><div className="mt-1 text-xs font-medium uppercase tracking-wider text-slate-500">Happy Clients</div></div>
                <div><div className="font-display text-4xl font-bold text-brand-900">{grades.length}</div><div className="mt-1 text-xs font-medium uppercase tracking-wider text-slate-500">Premium Grades</div></div>
                <div><div className="font-display text-4xl font-bold text-brand-900">48h</div><div className="mt-1 text-xs font-medium uppercase tracking-wider text-slate-500">Delivery Time</div></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="bg-slate-100 py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="text-center">
            <h2 className="font-display text-3xl font-bold text-brand-950 sm:text-4xl">Why Choose Us</h2>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { title: "Premium Quality", desc: "Every coil is inspected and tested." },
              { title: "Global Sourcing", desc: "Direct partnerships with mills across Asia." },
              { title: "Fast Delivery", desc: "Nationwide logistics network." },
              { title: "Trusted Partner", desc: "Serving manufacturers since day one." }
            ].map((v) => (
              <div key={v.title} className="card p-6 border-t-4 border-brand-600">
                <h3 className="font-display text-lg font-semibold text-brand-950">{v.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* OUR GRADES */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="text-center">
          <h2 className="font-display text-3xl font-bold text-brand-950 sm:text-4xl">Our Grades</h2>
          <p className="mx-auto mt-3 max-w-2xl text-slate-600">Carbon steel grades, each engineered for a specific purpose.</p>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {grades.map((g) => (
            <div key={g.grade} className="rounded-2xl border-2 border-slate-200 bg-white p-6 transition hover:border-brand-500 hover:shadow-card text-center">
              <div className="font-display text-2xl font-bold text-brand-900">{g.grade}</div>
            </div>
          ))}
        </div>
      </section>

      {/* PRODUCTS MADE FROM STEEL */}
      <section className="bg-slate-50 py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="text-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-800">MADE FROM OUR STEEL</span>
            <h2 className="mt-3 font-display text-3xl font-bold text-brand-950 sm:text-4xl">Products Made From Our Steel</h2>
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
    </main>
  );
}