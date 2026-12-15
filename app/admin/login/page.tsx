"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();

  // Login States
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Forgot Password Modal States
  const [showForgot, setShowForgot] = useState(false);
  const [forgotStep, setForgotStep] = useState<1 | 2 | 3>(1); // 1=Email, 2=OTP+New Pass, 3=Done
  const [adminEmail, setAdminEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newUsername, setNewUsername] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotMsg, setForgotMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();

      if (res.ok) {
        router.push("/admin");
        router.refresh();
      } else {
        setError(data.error || "Invalid credentials");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleRequestOtp(e: React.FormEvent) {
    e.preventDefault();
    setForgotMsg(null);
    setForgotLoading(true);

    try {
      const res = await fetch("/api/admin/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "request_otp", email: adminEmail }),
      });
      const data = await res.json();

      if (res.ok) {
        setForgotStep(2);
        setForgotMsg({ type: "ok", text: "6-digit OTP sent to your email. Check Inbox/Spam." });
      } else {
        setForgotMsg({ type: "err", text: data.error || "Failed to send OTP" });
      }
    } catch {
      setForgotMsg({ type: "err", text: "Network error" });
    } finally {
      setForgotLoading(false);
    }
  }

  async function handleResetPassword(e: React.FormEvent) {
    e.preventDefault();
    setForgotMsg(null);

    if (newPassword !== confirmPassword) {
      setForgotMsg({ type: "err", text: "Passwords do not match!" });
      return;
    }

    setForgotLoading(true);
    try {
      const res = await fetch("/api/admin/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "reset_password",
          otp,
          newPassword,
          newUsername,
        }),
      });
      const data = await res.json();

      if (res.ok) {
        setForgotStep(3);
      } else {
        setForgotMsg({ type: "err", text: data.error || "Reset failed" });
      }
    } catch {
      setForgotMsg({ type: "err", text: "Network error" });
    } finally {
      setForgotLoading(false);
    }
  }

  function closeForgotModal() {
    setShowForgot(false);
    setForgotStep(1);
    setAdminEmail("");
    setOtp("");
    setNewUsername("");
    setNewPassword("");
    setConfirmPassword("");
    setForgotMsg(null);
  }

  return (
    <div className="relative min-h-screen bg-slate-950 flex items-center justify-center p-4 overflow-hidden font-sans">
      {/* Ambient Background Grid & Glow */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-900/40 via-slate-950 to-slate-950" />
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      {/* Main Split Card */}
      <div className="relative z-10 w-full max-w-5xl rounded-3xl bg-white shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 border border-slate-200/20">
        
        {/* LEFT PANEL: Brand Showcase */}
        <div className="lg:col-span-6 bg-gradient-to-br from-[#0f172a] via-[#1e3a8a] to-[#0f172a] text-white p-10 sm:p-12 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute inset-0 opacity-15" style={{ backgroundImage: "radial-gradient(circle at 20% 20%, #60a5fa 0, transparent 45%), radial-gradient(circle at 80% 80%, #fbbf24 0, transparent 45%)" }} />
          
          <div className="relative z-10">
            <Link href="/" className="inline-flex items-center gap-3 mb-12 group">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 backdrop-blur-md border border-white/20">
                <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6 text-amber-400" strokeWidth="2.5" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 17l6-12 6 12M9 13h-4M13 15l4-8 4 8M15 13h4" />
                </svg>
              </div>
              <div>
                <div className="font-bold text-lg tracking-wide leading-none">AUMAAN</div>
                <div className="text-[10px] uppercase tracking-widest text-blue-200 mt-1">Enterprises</div>
              </div>
            </Link>

            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-medium text-blue-200 mb-4">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Secure Admin Portal
            </span>

            <h2 className="font-display text-3xl sm:text-4xl font-bold leading-tight tracking-tight">
              Carbon Steel Inventory & Order Management.
            </h2>
            <p className="mt-4 text-slate-300 text-sm sm:text-base leading-relaxed">
              Authorized access only for Aumaan Enterprises administrators. Manage live stock, bulk entries, and customer orders across Pakistan.
            </p>
          </div>

          <div className="relative z-10 mt-12 pt-8 border-t border-white/10 grid grid-cols-2 gap-4 text-xs text-slate-300">
            <div>
              <div className="font-bold text-white text-base">ISO-Grade Coils</div>
              <div>C50 · C65 · 65Mn · SK5 · SK85</div>
            </div>
            <div>
              <div className="font-bold text-white text-base">Real-Time Sync</div>
              <div>Neon Cloud PostgreSQL</div>
            </div>
          </div>
        </div>

        {/* RIGHT PANEL: Login Form */}
        <div className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-center bg-white">
          <div className="max-w-md w-full mx-auto">
            <div className="mb-8">
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
                Admin Sign In
              </h1>
              <p className="text-slate-500 text-sm mt-1">
                Enter your administrator credentials to continue.
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-5">
              {/* Username Field */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Username
                </label>
                <div className="relative">
                  <div className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                    <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" strokeWidth="2" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                  <input
                    type="text"
                    required
                    autoFocus
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Enter admin username"
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-300 bg-slate-50 text-slate-900 text-sm focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 focus:outline-none transition-all"
                  />
                </div>
              </div>

              {/* Password Field */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => { setShowForgot(true); setForgotStep(1); setForgotMsg(null); }}
                    className="text-xs font-semibold text-blue-600 hover:text-blue-800 hover:underline"
                  >
                    Forgot Password?
                  </button>
                </div>
                <div className="relative">
                  <div className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                    <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" strokeWidth="2" stroke="currentColor">
                      <rect x="3" y="11" width="18" height="11" rx="2" />
                      <path d="M7 11V7a5 5 0 0110 0v4" />
                    </svg>
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full pl-11 pr-11 py-3 rounded-xl border border-slate-300 bg-slate-50 text-slate-900 text-sm focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 focus:outline-none transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? (
                      <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" strokeWidth="2" stroke="currentColor"><path d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg>
                    ) : (
                      <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" strokeWidth="2" stroke="currentColor"><path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                    )}
                  </button>
                </div>
              </div>

              {/* Error Alert */}
              {error && (
                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium flex items-center gap-2.5">
                  <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5 shrink-0" strokeWidth="2" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  {error}
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-blue-700 to-blue-900 hover:from-blue-800 hover:to-blue-950 text-white font-bold text-sm shadow-lg shadow-blue-900/20 transition-all flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Authenticating...
                  </>
                ) : (
                  <>
                    Sign In to Admin Panel
                    <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4" strokeWidth="2.5" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                  </>
                )}
              </button>
            </form>

            <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <Link href="/" className="hover:text-blue-700 font-medium inline-flex items-center gap-1">
                ← Back to Website
              </Link>
              <span>© {new Date().getFullYear()} Aumaan Enterprises</span>
            </div>
          </div>
        </div>
      </div>

      {/* ================================================================
          FORGOT PASSWORD MODAL
         ================================================================ */}
      {showForgot && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-200">
            
            {/* Modal Header */}
            <div className="bg-[#0f172a] text-white px-6 py-5 flex items-center justify-between">
              <div>
                <h3 className="font-display font-bold text-lg">Password Recovery</h3>
                <p className="text-xs text-slate-300">Step {forgotStep} of 3</p>
              </div>
              <button onClick={closeForgotModal} className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 transition">
                <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" strokeWidth="2.5" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>

            <div className="p-6">
              {forgotMsg && (
                <div className={`mb-4 p-3 rounded-xl text-xs font-medium border ${forgotMsg.type === "ok" ? "bg-emerald-50 border-emerald-200 text-emerald-800" : "bg-rose-50 border-rose-200 text-rose-700"}`}>
                  {forgotMsg.text}
                </div>
              )}

              {/* STEP 1: Enter Admin Email */}
              {forgotStep === 1 && (
                <form onSubmit={handleRequestOtp} className="space-y-4">
                  <p className="text-sm text-slate-600">
                    Enter your registered Admin Email address. We will send a 6-digit OTP code to verify your identity.
                  </p>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Admin Email</label>
                    <input
                      type="email"
                      required
                      value={adminEmail}
                      onChange={(e) => setAdminEmail(e.target.value)}
                      placeholder="aumaanenterprises@gmail.com"
                      className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:border-blue-600 focus:outline-none"
                    />
                    <p className="text-[11px] text-slate-400 mt-1.5">
                      Authorized: aumaanenterprises@gmail.com / saqib.direct@gmail.com
                    </p>
                  </div>
                  <button
                    type="submit"
                    disabled={forgotLoading}
                    className="w-full py-3 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-sm transition disabled:opacity-50"
                  >
                    {forgotLoading ? "Sending OTP..." : "Send Verification Code"}
                  </button>
                </form>
              )}

              {/* STEP 2: OTP + New Password */}
              {forgotStep === 2 && (
                <form onSubmit={handleResetPassword} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">6-Digit OTP Code</label>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      placeholder="• • • • • •"
                      className="w-full px-4 py-3 rounded-xl border border-slate-300 text-center text-xl font-mono tracking-[0.4em] focus:border-blue-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">New Username (Optional)</label>
                    <input
                      type="text"
                      value={newUsername}
                      onChange={(e) => setNewUsername(e.target.value)}
                      placeholder="Leave blank to keep current username"
                      className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:border-blue-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">New Password</label>
                    <input
                      type="password"
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:border-blue-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Confirm New Password</label>
                    <input
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter new password"
                      className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:border-blue-600 focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={forgotLoading}
                    className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm transition disabled:opacity-50"
                  >
                    {forgotLoading ? "Updating Password..." : "Verify & Reset Password"}
                  </button>
                </form>
              )}

              {/* STEP 3: Success */}
              {forgotStep === 3 && (
                <div className="text-center py-4 space-y-4">
                  <div className="mx-auto w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                    <svg viewBox="0 0 24 24" fill="none" className="w-8 h-8" strokeWidth="2.5" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                  </div>
                  <h4 className="font-bold text-lg text-slate-900">Password Updated!</h4>
                  <p className="text-sm text-slate-500">
                    Your admin credentials have been updated successfully. You can now sign in with your new password.
                  </p>
                  <button
                    onClick={closeForgotModal}
                    className="w-full py-3 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-sm transition"
                  >
                    Return to Sign In
                  </button>
                </div>
              )}
            </div>

          </div>
        </div>
      )}
    </div>
  );
}