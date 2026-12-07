"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import ConfirmDialog from "@/components/ConfirmDialog";
import { useToast } from "@/components/ToastProvider";

export default function LogoutButton({ variant = "sidebar" }: { variant?: "sidebar" | "navbar" }) {
  const router = useRouter();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  async function doLogout() {
    setLoading(true);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
      toast("success", "Logged out successfully");
      router.push("/admin/login");
      router.refresh();
    } catch {
      toast("error", "Could not logout. Try again.");
      setLoading(false);
      setOpen(false);
    }
  }

  const buttonClasses =
    variant === "navbar"
      ? "flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-rose-300 transition hover:bg-rose-950/40 hover:text-rose-200"
      : "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-rose-300 transition hover:bg-rose-950/40 hover:text-rose-200"

  return (
    <>
      <button onClick={() => setOpen(true)} className={buttonClasses}>
        <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" strokeWidth="2" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
        </svg>
        Logout
      </button>

      <ConfirmDialog
        open={open}
        title="Sign out?"
        message="You will be redirected to the login page and will need to sign in again to access the admin panel."
        confirmLabel="Yes, Sign Out"
        cancelLabel="Stay"
        variant="warning"
        loading={loading}
        onConfirm={doLogout}
        onCancel={() => setOpen(false)}
      />
    </>
  );
}
