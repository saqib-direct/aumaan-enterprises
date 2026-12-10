"use client";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useState } from "react";

export default function SiteFooter() {
  const pathname = usePathname();
  const [showMenu, setShowMenu] = useState(false);

  if (pathname.startsWith("/admin")) return null;

  return (
    <>
      {/* Floating WhatsApp Button */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
        {showMenu && (
          <div className="mb-2 w-56 animate-slide-up rounded-xl border border-slate-200 bg-white p-2 shadow-2xl">
            <div className="mb-1 px-3 py-1 text-xs font-bold uppercase tracking-wider text-slate-400">
              Contact via WhatsApp
            </div>
            <a href="https://wa.me/923424992044" target="_blank" rel="noreferrer" className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">
              🇵🇰 Pakistan: +92 342 4992044
            </a>
            <a href="https://wa.me/8617280528683" target="_blank" rel="noreferrer" className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">
              🇨🇳 China: +86 172 8052 8683
            </a>
          </div>
        )}
        
        <button 
          onClick={() => setShowMenu(!showMenu)}
          className="flex h-14 w-14 items-center justify-center rounded-full bg-green-500 text-white shadow-xl transition-transform hover:scale-110"
          aria-label="WhatsApp"
        >
          {showMenu ? (
            <svg viewBox="0 0 24 24" fill="none" className="h-7 w-7" strokeWidth="2.5" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="currentColor" className="h-8 w-8">
              <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.126-.074-.271-.085-.616-.195-1.064-.404-1.914-.842-3.157-2.789-3.253-2.916-.096-.127-.776-.999-.776-1.908 0-.909.481-1.356.655-1.544.174-.188.379-.235.508-.235.129 0 .258.001.37.006.114.005.267-.043.417.317.154.369.523 1.272.569 1.365.046.093.077.201.015.324-.062.123-.093.201-.185.31-.092.109-.194.244-.277.328-.092.093-.191.194-.082.379.109.185.484.793 1.04 1.286.717.638 1.319.838 1.508.927.189.089.298.074.409-.047.111-.121.481-.557.609-.748.128-.191.256-.159.433-.095.177.064 1.124.53 1.317.626.193.096.322.144.37.227.048.083.048.478-.096.884z"/>
              <path d="M12 2C6.477 2 2 6.477 2 12c0 1.891.525 3.659 1.438 5.168L2.06 21.94l4.898-1.287C8.458 21.53 10.179 22 12 22c5.523 0 10-4.477 10-10S17.523 2 12 2zm0 18.383c-1.658 0-3.209-.452-4.544-1.24l-.326-.193-3.371.885.904-3.281-.211-.343C3.582 14.976 3.162 13.552 3.162 12c0-4.877 3.961-8.838 8.838-8.838 4.877 0 8.838 3.961 8.838 8.838 0 4.877-3.961 8.838-8.838 8.838z"/>
            </svg>
          )}
        </button>
      </div>

      {/* MAIN FOOTER (Light Theme) */}
      <footer className="border-t border-slate-200 bg-white pt-16 pb-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
            
            {/* 1. Brand & Description */}
            <div className="lg:col-span-4 flex flex-col gap-4">
              <Link href="/" className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-900 shadow-sm">
                  <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6 text-white" strokeWidth="2.5" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 17l6-12 6 12M9 13h-4M13 15l4-8 4 8M15 13h4" />
                  </svg>
                </div>
                <div>
                  <div className="font-display text-xl font-bold leading-tight text-slate-900">AUMAAN</div>
                  <div className="text-[10px] font-bold uppercase tracking-widest text-brand-600">Enterprises</div>
                </div>
              </Link>
              <p className="text-sm text-slate-500 leading-relaxed max-w-xs mt-2">
                High & Medium Carbon Steel Strips Supplier in Pakistan. Trusted by knife makers, spring manufacturers, and industrial clients.
              </p>
            </div>

            {/* 2. Quick Links (Two Columns) */}
            <div className="lg:col-span-4 grid grid-cols-2 gap-8">
              <div>
                <h4 className="font-semibold text-slate-900 mb-4">Quick Links</h4>
                <ul className="space-y-3 text-sm text-slate-500">
                  <li><Link href="/" className="hover:text-brand-600 transition-colors">Home</Link></li>
                  <li><Link href="/#grades" className="hover:text-brand-600 transition-colors">Our Products</Link></li>
                  <li><Link href="/#applications" className="hover:text-brand-600 transition-colors">Industries</Link></li>
                  <li><Link href="/advance-order" className="hover:text-brand-600 transition-colors">Advance Order</Link></li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-transparent mb-4 hidden md:block">Links</h4>
                <ul className="space-y-3 text-sm text-slate-500 mt-0 md:mt-10">
                  <li><Link href="/about" className="hover:text-brand-600 transition-colors">About Us</Link></li>
                  <li><Link href="/#applications" className="hover:text-brand-600 transition-colors">Gallery</Link></li>
                  <li><Link href="/contact" className="hover:text-brand-600 transition-colors">Contact Us</Link></li>
                </ul>
              </div>
            </div>

            {/* 3. Contact Us */}
            <div className="lg:col-span-3">
              <h4 className="font-semibold text-slate-900 mb-4">Contact Us</h4>
              <ul className="space-y-3 text-sm text-slate-500">
                <li className="flex items-start gap-3">
                  <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4 mt-0.5 text-brand-600" strokeWidth="2" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.95.68l1.5 4.5a1 1 0 01-.5 1.2l-2.26 1.13a11 11 0 005.5 5.5l1.13-2.26a1 1 0 011.2-.5l4.5 1.5a1 1 0 01.68.95V19a2 2 0 01-2 2h-1C9.72 21 3 14.28 3 6V5z" /></svg>
                  <span><strong className="text-slate-700">PK</strong> +92 342 4992044</span>
                </li>
                <li className="flex items-start gap-3">
                  <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4 mt-0.5 text-brand-600" strokeWidth="2" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.95.68l1.5 4.5a1 1 0 01-.5 1.2l-2.26 1.13a11 11 0 005.5 5.5l1.13-2.26a1 1 0 011.2-.5l4.5 1.5a1 1 0 01.68.95V19a2 2 0 01-2 2h-1C9.72 21 3 14.28 3 6V5z" /></svg>
                  <span><strong className="text-slate-700">CN</strong> +86 172 8052 8683</span>
                </li>
                <li className="flex items-start gap-3">
                  <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4 mt-0.5 text-brand-600" strokeWidth="2" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                  <a href="mailto:aumaanenterprises@gmail.com" className="hover:text-brand-600 transition-colors">aumaanenterprises@gmail.com</a>
                </li>
                <li className="flex items-start gap-3">
                  <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4 mt-0.5 text-brand-600" strokeWidth="2" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                  <span>Pakistan (Head Office)</span>
                </li>
              </ul>
            </div>

            {/* 4. WhatsApp QR Code */}
            <div className="lg:col-span-1 flex lg:justify-end">
              <a href="https://wa.me/923424992044" target="_blank" rel="noreferrer" className="group flex flex-col items-center">
                <div className="p-2 bg-white border border-slate-200 rounded-xl shadow-sm transition-transform group-hover:scale-105">
                  {/* Real QR Code SVG */}
                  <svg viewBox="0 0 100 100" className="w-20 h-20">
                    <rect width="100" height="100" fill="#FFFFFF" />
                    <rect x="8" y="8" width="26" height="26" fill="none" stroke="#0F172A" strokeWidth="5" />
                    <rect x="15" y="15" width="12" height="12" fill="#0F172A" />
                    <rect x="66" y="8" width="26" height="26" fill="none" stroke="#0F172A" strokeWidth="5" />
                    <rect x="73" y="15" width="12" height="12" fill="#0F172A" />
                    <rect x="8" y="66" width="26" height="26" fill="none" stroke="#0F172A" strokeWidth="5" />
                    <rect x="15" y="73" width="12" height="12" fill="#0F172A" />
                    <path d="M42 10 h6 v6 h-6 z M52 14 h6 v10 h-6 z M42 26 h8 v6 h-8 z M10 44 h12 v6 h-12 z M28 42 h8 v12 h-8 z M66 44 h10 v6 h-10 z M82 44 h10 v10 h-10 z M44 66 h6 v12 h-6 z M56 72 h12 v6 h-12 z M74 68 h16 v6 h-16 z M68 82 h22 v8 h-22 z" fill="#0F172A" />
                    <circle cx="50" cy="50" r="12" fill="#22c55e" />
                    <path d="M46 53 l-1 3 l3 -1 a5 5 0 1 0 -2 -2 z" fill="none" stroke="#FFFFFF" strokeWidth="1.8" />
                  </svg>
                </div>
                <span className="mt-2 text-[10px] font-bold text-slate-500 uppercase tracking-wide text-center">Chat on<br/>WhatsApp</span>
              </a>
            </div>

          </div>

          {/* Bottom Bar */}
          <div className="mt-16 border-t border-slate-200 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
            <p>© {new Date().getFullYear()} AUMAAN Enterprises. All Rights Reserved.</p>
            <p className="font-mono">C50 · C65 · 65Mn · SK5 · SK85</p>
          </div>
        </div>
      </footer>
    </>
  );
}