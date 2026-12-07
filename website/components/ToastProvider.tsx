"use client";
import { createContext, useCallback, useContext, useState } from "react";

type ToastType = "success" | "error" | "info";
type Toast = { id: number; type: ToastType; message: string };

const ToastCtx = createContext<{ toast: (type: ToastType, message: string) => void } | null>(null);

export function useToast() {
  const ctx = useContext(ToastCtx);
  if (!ctx) throw new Error("useToast must be used inside ToastProvider");
  return ctx;
}

export default function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const toast = useCallback((type: ToastType, message: string) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4000);
  }, []);

  function dismiss(id: number) {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }

  return (
    <ToastCtx.Provider value={{ toast }}>
      {children}
      <div className="pointer-events-none fixed right-4 top-4 z-[200] flex w-full max-w-sm flex-col gap-2.5">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto animate-slide-up rounded-xl border p-4 shadow-xl backdrop-blur-md ${
              t.type === "success"
                ? "border-emerald-200 bg-emerald-50/95 text-emerald-900"
                : t.type === "error"
                ? "border-rose-200 bg-rose-50/95 text-rose-900"
                : "border-brand-200 bg-brand-50/95 text-brand-900"
            }`}
          >
            <div className="flex items-start gap-3">
              <div className={`flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full ${
                t.type === "success" ? "bg-emerald-500" : t.type === "error" ? "bg-rose-500" : "bg-brand-500"
              }`}>
                {t.type === "success" ? (
                  <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4 text-white" strokeWidth="3" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                ) : t.type === "error" ? (
                  <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4 text-white" strokeWidth="3" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4 text-white" strokeWidth="3" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01" /></svg>
                )}
              </div>
              <p className="flex-1 pt-0.5 text-sm font-medium leading-snug">{t.message}</p>
              <button onClick={() => dismiss(t.id)} className="flex-shrink-0 text-current opacity-50 transition hover:opacity-100">
                <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" strokeWidth="2.5" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}
