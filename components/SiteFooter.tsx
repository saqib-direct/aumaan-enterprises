"use client";
import { usePathname } from "next/navigation";
import { useState } from "react";

export default function SiteFooter() {
  const pathname = usePathname();
  const [showMenu, setShowMenu] = useState(false);

  if (pathname.startsWith("/admin")) return null;

  return (
    <>
      {/* Floating WhatsApp Menu */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
        {showMenu && (
          <div className="mb-2 w-52 animate-slide-up rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
            <a href="https://wa.me/923424992044" target="_blank" rel="noreferrer" className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
              🇵🇰 Pakistan +92 342 4992044
            </a>
            <a href="https://wa.me/8617280528683" target="_blank" rel="noreferrer" className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
              🇨🇳 China +86 172 8052 8683
            </a>
          </div>
        )}
        <button 
          onClick={() => setShowMenu(!showMenu)}
          className="flex h-14 w-14 items-center justify-center rounded-full bg-green-500 text-white shadow-lg transition-transform hover:scale-110"
        >
          <svg viewBox="0 0 24 24" fill="currentColor" className="h-8 w-8">
            <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.126-.074-.271-.085-.616-.195-1.064-.404-1.914-.842-3.157-2.789-3.253-2.916-.096-.127-.776-.999-.776-1.908 0-.909.481-1.356.655-1.544.174-.188.379-.235.508-.235.129 0 .258.001.37.006.114.005.267-.043.417.317.154.369.523 1.272.569 1.365.046.093.077.201.015.324-.062.123-.093.201-.185.31-.092.109-.194.244-.277.328-.092.093-.191.194-.082.379.109.185.484.793 1.04 1.286.717.638 1.319.838 1.508.927.189.089.298.074.409-.047.111-.121.481-.557.609-.748.128-.191.256-.159.433-.095.177.064 1.124.53 1.317.626.193.096.322.144.37.227.048.083.048.478-.096.884z"/>
            <path d="M12 2C6.477 2 2 6.477 2 12c0 1.891.525 3.659 1.438 5.168L2.06 21.94l4.898-1.287C8.458 21.53 10.179 22 12 22c5.523 0 10-4.477 10-10S17.523 2 12 2zm0 18.383c-1.658 0-3.209-.452-4.544-1.24l-.326-.193-3.371.885.904-3.281-.211-.343C3.582 14.976 3.162 13.552 3.162 12c0-4.877 3.961-8.838 8.838-8.838 4.877 0 8.838 3.961 8.838 8.838 0 4.877-3.961 8.838-8.838 8.838z"/>
          </svg>
        </button>
      </div>

      <footer className="mt-16 border-t border-slate-200 bg-white py-6 text-center">
        <div className="text-sm text-slate-500">
          © 2026 Aumaan International — Carbon Steel Strips | Karachi, Pakistan
        </div>
      </footer>
    </>
  );
}