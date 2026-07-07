"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { BookOpen, Eye, EyeOff, Loader2, Sparkles, ShieldCheck, UploadCloud } from "lucide-react";
import { useAuthStore } from "@/stores/auth-store";

export default function LoginPage() {
  const router = useRouter();
  const { login, loginWithGoogle, isLoading } = useAuthStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Please fill in all fields");
      return;
    }

    try {
      await login(email, password);
      router.push("/");
    } catch {
      setError("Invalid credentials");
    }
  };

  const handleGoogleLogin = async () => {
    try {
      await loginWithGoogle();
      router.push("/");
    } catch {
      setError("Google login failed");
    }
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(37,99,235,0.16),_transparent_30%),linear-gradient(180deg,_#f8fbff_0%,_#eef4ff_100%)] px-4 py-8 flex items-center justify-center">
      <div className="w-full max-w-5xl grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="relative overflow-hidden rounded-[32px] border border-white/70 bg-slate-950 text-white p-8 sm:p-10 shadow-2xl">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(56,189,248,0.18),_transparent_28%),radial-gradient(circle_at_bottom_left,_rgba(59,130,246,0.12),_transparent_30%)]" />
          <div className="relative flex h-full flex-col justify-between gap-10">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[12px] text-slate-200">
                <Sparkles size={13} />
                DocuMind
              </div>
              <h1 className="mt-6 max-w-md text-4xl font-semibold tracking-tight sm:text-5xl">
                Clean document intelligence, without the noise.
              </h1>
              <p className="mt-4 max-w-lg text-sm leading-6 text-slate-300">
                Search, compare, review, and monitor documents in one calm workspace with live API-backed data.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              {[
                { icon: BookOpen, label: 'Knowledge-rich search' },
                { icon: ShieldCheck, label: 'Cited answers' },
                { icon: UploadCloud, label: 'Fast uploads' },
              ].map((item) => (
                <div key={item.label} className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
                  <item.icon size={18} className="text-sky-300" />
                  <div className="mt-3 text-sm font-medium text-white">{item.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-[32px] border border-white/70 bg-white/90 p-6 sm:p-8 shadow-2xl backdrop-blur-xl">
          <div className="text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900 text-white shadow-sm">
              <span className="text-lg font-semibold">D</span>
            </div>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900">Sign in to DocuMind</h2>
            <p className="mt-1 text-sm text-slate-500">Use your workspace account to continue.</p>
          </div>

          <div className="mt-7">
            <button
              onClick={handleGoogleLogin}
              disabled={isLoading}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white text-[13px] font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-50 disabled:opacity-50"
            >
              <svg width="16" height="16" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
              </svg>
              Continue with Google
            </button>

            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-slate-200" />
              <span className="text-[11px] font-medium text-slate-400">OR</span>
              <div className="h-px flex-1 bg-slate-200" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-[12px] font-medium text-slate-600">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="sarah.chen@acme.com"
                  className="w-full h-11 rounded-2xl border border-slate-200 bg-white px-4 text-[13px] text-slate-700 placeholder-slate-400 transition-all focus:border-sky-300 focus:outline-none focus:ring-4 focus:ring-sky-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[12px] font-medium text-slate-600">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full h-11 rounded-2xl border border-slate-200 bg-white px-4 pr-11 text-[13px] text-slate-700 placeholder-slate-400 transition-all focus:border-sky-300 focus:outline-none focus:ring-4 focus:ring-sky-100"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition-colors hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
              </div>

              {error && <p className="text-[12px] text-red-500">{error}</p>}

              <button
                type="submit"
                disabled={isLoading}
                className="flex h-11 w-full items-center justify-center rounded-2xl bg-slate-900 text-[13px] font-medium text-white transition-colors hover:bg-slate-800 disabled:opacity-50"
              >
                {isLoading ? <Loader2 size={16} className="animate-spin" /> : 'Sign in'}
              </button>
            </form>

            <div className="mt-4 text-center">
              <a href="#" className="text-[12px] text-sky-600 transition-colors hover:text-sky-700">Forgot password?</a>
            </div>
          </div>

          <p className="mt-6 text-center text-[12px] text-slate-400">
            Don&apos;t have an account?{' '}
            <a href="#" className="text-sky-600 transition-colors hover:text-sky-700">Request access</a>
          </p>
        </div>
      </div>
    </div>
  );
}
