"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

export default function SiteNavbar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  if (pathname.startsWith("/admin")) return null;

  const links = [
    { href: "/", label: "Home" },
    { href: "/about", label: "About" },
    { href: "/advance-order", label: "Advance Order" },
    { href: "/contact", label: "Contact" },
  ];

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Left: Logo */}
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2.5 transition-opacity hover:opacity-90">
            {/* Logo Icon */}
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-900">
              <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4 text-white" strokeWidth="2.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 17l6-12 6 12M9 13h-4M13 15l4-8 4 8M15 13h4" />
              </svg>
            </div>
            {/* Logo Text */}
            <span className="font-display text-[17px] font-bold tracking-wide text-slate-900">
              Aumaan
            </span>
          </Link>
        </div>

        {/* Center: Navigation Links (Desktop) */}
        <div className="hidden items-center gap-8 md:flex">
          {links.map((l) => {
            const active = pathname === l.href;
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`text-[14px] font-medium transition-colors ${
                  active ? "text-brand-700" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </div>

        {/* Right: Log In & Contact Sales */}
        <div className="hidden items-center gap-6 md:flex">
          <Link
            href="/admin/login"
            className="text-[14px] font-medium text-slate-600 transition-colors hover:text-slate-900"
          >
            Log in
          </Link>
          
          {/* Linear style Pill Button (Brand Colored) */}
          <Link
            href="/contact"
            className="flex items-center justify-center rounded-full bg-brand-900 px-5 py-2 text-[14px] font-medium text-white shadow-sm transition-transform hover:scale-105 hover:bg-brand-800"
          >
            Contact Sales
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button onClick={() => setIsOpen(!isOpen)} className="rounded-md p-2 text-slate-600 hover:bg-slate-100 md:hidden">
          <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" strokeWidth="2" stroke="currentColor">
            {isOpen ? <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /> : <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />}
          </svg>
        </button>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="border-t border-slate-200 bg-white px-4 pb-6 pt-2 md:hidden">
          <div className="flex flex-col gap-4">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setIsOpen(false)}
                className="text-[15px] font-medium text-slate-600 hover:text-slate-900"
              >
                {l.label}
              </Link>
            ))}
            <div className="mt-4 flex flex-col gap-4 border-t border-slate-200 pt-4">
              <Link href="/admin/login" onClick={() => setIsOpen(false)} className="text-[15px] font-medium text-slate-600 hover:text-slate-900">
                Log in
              </Link>
              <Link href="/contact" onClick={() => setIsOpen(false)} className="flex items-center justify-center rounded-full bg-brand-900 px-4 py-2 text-[15px] font-medium text-white">
                Contact Sales
              </Link>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}