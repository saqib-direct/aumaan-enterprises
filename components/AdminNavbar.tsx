"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import LogoutButton from "@/components/LogoutButton";

const links = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/stock", label: "Stock" },
  { href: "/admin/stock/new", label: "Add Stock" }, // <-- Ye naya link add kiya hai
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/settings", label: "Settings" },
];

export default function AdminNavbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Login page par navbar nahi dikhana
  if (pathname === "/admin/login") return null;

  return (
    <nav className="sticky top-0 z-50 border-b border-slate-800 bg-brand-950 text-white shadow-lg">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        
        {/* Logo */}
        <Link href="/admin" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gold-500/20">
            <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5 text-gold-400" strokeWidth="2.5" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 17l6-12 6 12M9 13h-4M13 15l4-8 4 8M15 13h4" />
            </svg>
          </div>
          <div>
            <div className="font-display text-sm font-bold leading-tight">Admin Panel</div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400">Aumaan</div>
          </div>
        </Link>

        {/* Desktop Links */}
        <div className="hidden items-center gap-1 md:flex">
          {links.map((l) => {
            // Active state check (Dashboard ke liye exact match, baqi ke liye startsWith)
            const active = l.href === "/admin" 
              ? pathname === "/admin" 
              : pathname === l.href || (pathname.startsWith(l.href) && l.href !== "/admin/stock");

            return (
              <Link
                key={l.href}
                href={l.href}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                  active
                    ? "bg-brand-800 text-white shadow"
                    : "text-slate-300 hover:bg-brand-900 hover:text-white"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </div>

        {/* Desktop Right */}
        <div className="hidden items-center gap-2 md:flex">
          <Link
            href="/"
            className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-slate-300 transition hover:bg-brand-900 hover:text-white"
          >
            <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" strokeWidth="2" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M11 15l-3-3m0 0l3-3m-3 3h8M3 12a9 9 0 1118 0 9 9 0 01-18 0z" />
            </svg>
            Site
          </Link>
          <LogoutButton variant="navbar" />
        </div>

        {/* Mobile Hamburger */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="rounded-lg p-2 hover:bg-brand-900 md:hidden"
        >
          <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" strokeWidth="2" stroke="currentColor">
            {mobileOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="border-t border-brand-800 bg-brand-950 px-4 py-3 md:hidden">
          <div className="space-y-1">
            {links.map((l) => {
              const active = l.href === "/admin" 
                ? pathname === "/admin" 
                : pathname === l.href || (pathname.startsWith(l.href) && l.href !== "/admin/stock");

              return (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setMobileOpen(false)}
                  className={`block rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                    active ? "bg-brand-800 text-white" : "text-slate-300 hover:bg-brand-900"
                  }`}
                >
                  {l.label}
                </Link>
              );
            })}
            <div className="mt-3 border-t border-brand-800 pt-3">
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg px-3 py-2.5 text-sm text-slate-300 hover:bg-brand-900"
              >
                ← Back to Site
              </Link>
              <LogoutButton variant="navbar" />
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}