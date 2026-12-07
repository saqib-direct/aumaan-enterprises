import Link from "next/link";

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-slate-50 py-16 px-4">
      <div className="mx-auto max-w-4xl text-center mb-12">
        <h1 className="font-display text-4xl font-bold text-brand-950">Contact Us</h1>
        <p className="text-slate-600 mt-3 max-w-xl mx-auto">Have questions about our carbon steel strips? Reach out to our team in Pakistan or China.</p>
      </div>

      <div className="mx-auto max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Pakistan Card */}
        <div className="bg-white p-8 rounded-2xl shadow-lg border border-slate-200 flex flex-col items-center text-center">
          <div className="text-4xl mb-4">🇵🇰</div>
          <h2 className="font-display text-xl font-bold text-brand-950 mb-2">Pakistan Office</h2>
          <p className="text-slate-600 mb-4">Karachi, Pakistan</p>
          <a href="https://wa.me/923424992044" target="_blank" rel="noreferrer" className="flex items-center gap-2 text-green-600 font-medium hover:underline mb-2">
            <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5"><path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.126-.074-.271-.085-.616-.195-1.064-.404-1.914-.842-3.157-2.789-3.253-2.916-.096-.127-.776-.999-.776-1.908 0-.909.481-1.356.655-1.544.174-.188.379-.235.508-.235.129 0 .258.001.37.006.114.005.267-.043.417.317.154.369.523 1.272.569 1.365.046.093.077.201.015.324-.062.123-.093.201-.185.31-.092.109-.194.244-.277.328-.092.093-.191.194-.082.379.109.185.484.793 1.04 1.286.717.638 1.319.838 1.508.927.189.089.298.074.409-.047.111-.121.481-.557.609-.748.128-.191.256-.159.433-.095.177.064 1.124.53 1.317.626.193.096.322.144.37.227.048.083.048.478-.096.884z"/><path d="M12 2C6.477 2 2 6.477 2 12c0 1.891.525 3.659 1.438 5.168L2.06 21.94l4.898-1.287C8.458 21.53 10.179 22 12 22c5.523 0 10-4.477 10-10S17.523 2 12 2zm0 18.383c-1.658 0-3.209-.452-4.544-1.24l-.326-.193-3.371.885.904-3.281-.211-.343C3.582 14.976 3.162 13.552 3.162 12c0-4.877 3.961-8.838 8.838-8.838 4.877 0 8.838 3.961 8.838 8.838 0 4.877-3.961 8.838-8.838 8.838z"/></svg>
            +92 342 4992044
          </a>
          <a href="mailto:aumaanenterprises@gmail.com" className="flex items-center gap-2 text-slate-600 hover:text-brand-700">
            <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" stroke="currentColor" className="h-5 w-5"><path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
            aumaanenterprises@gmail.com
          </a>
        </div>

        {/* China Card */}
        <div className="bg-white p-8 rounded-2xl shadow-lg border border-slate-200 flex flex-col items-center text-center">
          <div className="text-4xl mb-4">🇨🇳</div>
          <h2 className="font-display text-xl font-bold text-brand-950 mb-2">China Office</h2>
          <p className="text-slate-600 mb-4">Sourcing & Logistics</p>
          <a href="https://wa.me/8617280528683" target="_blank" rel="noreferrer" className="flex items-center gap-2 text-green-600 font-medium hover:underline mb-2">
            <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5"><path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.126-.074-.271-.085-.616-.195-1.064-.404-1.914-.842-3.157-2.789-3.253-2.916-.096-.127-.776-.999-.776-1.908 0-.909.481-1.356.655-1.544.174-.188.379-.235.508-.235.129 0 .258.001.37.006.114.005.267-.043.417.317.154.369.523 1.272.569 1.365.046.093.077.201.015.324-.062.123-.093.201-.185.31-.092.109-.194.244-.277.328-.092.093-.191.194-.082.379.109.185.484.793 1.04 1.286.717.638 1.319.838 1.508.927.189.089.298.074.409-.047.111-.121.481-.557.609-.748.128-.191.256-.159.433-.095.177.064 1.124.53 1.317.626.193.096.322.144.37.227.048.083.048.478-.096.884z"/><path d="M12 2C6.477 2 2 6.477 2 12c0 1.891.525 3.659 1.438 5.168L2.06 21.94l4.898-1.287C8.458 21.53 10.179 22 12 22c5.523 0 10-4.477 10-10S17.523 2 12 2zm0 18.383c-1.658 0-3.209-.452-4.544-1.24l-.326-.193-3.371.885.904-3.281-.211-.343C3.582 14.976 3.162 13.552 3.162 12c0-4.877 3.961-8.838 8.838-8.838 4.877 0 8.838 3.961 8.838 8.838 0 4.877-3.961 8.838-8.838 8.838z"/></svg>
            +86 172 8052 8683
          </a>
        </div>
      </div>
    </main>
  );
}