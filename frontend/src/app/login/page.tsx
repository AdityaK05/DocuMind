"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { BookOpen, Eye, EyeOff, Loader2, Sparkles, ShieldCheck, UploadCloud } from "lucide-react";
import { ApiError } from "@/services/api";
import { useAuthStore } from "@/stores/auth-store";

const inputClass =
  "w-full h-11 rounded-2xl border border-slate-200 bg-white px-4 text-[13px] text-slate-700 placeholder-slate-400 transition-all focus:border-sky-300 focus:ring-4 focus:ring-sky-100 aria-[invalid=true]:border-red-500";

export default function LoginPage() {
  const router = useRouter();
  const login = useAuthStore((state) => state.login);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [invalid, setInvalid] = useState({ email: false, password: false });
  const submittingRef = React.useRef(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current) return;
    setError("");
    setInvalid({ email: !email, password: !password });

    if (!email || !password) {
      setError("Enter your email and password.");
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);
    try {
      await login(email, password);
      router.replace("/");
    } catch (failure) {
      const rejected = failure instanceof ApiError && (failure.status === 400 || failure.status === 401);
      setInvalid({ email: rejected, password: rejected });
      setError((failure as Error).message);
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(37,99,235,0.16),_transparent_30%),linear-gradient(180deg,_#f8fbff_0%,_#eef4ff_100%)] px-4 py-8 flex items-center justify-center">
      <div className="w-full max-w-5xl grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="relative min-w-0 overflow-hidden rounded-[32px] border border-white/70 bg-slate-950 text-white p-6 sm:p-10 shadow-2xl">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(56,189,248,0.18),_transparent_28%),radial-gradient(circle_at_bottom_left,_rgba(59,130,246,0.12),_transparent_30%)]" />
          <div className="relative flex h-full flex-col justify-between gap-10">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[12px] text-slate-200">
                <Sparkles size={13} aria-hidden="true" />
                DocuMind
              </div>
              <h1 className="mt-6 max-w-md break-words text-3xl font-semibold tracking-tight sm:text-5xl">
                Clean document intelligence, without the noise.
              </h1>
              <p className="mt-4 max-w-lg text-sm leading-6 text-slate-300">
                Upload documents, search them, and ask questions answered with citations.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              {[
                { icon: BookOpen, label: "Document search" },
                { icon: ShieldCheck, label: "Cited answers" },
                { icon: UploadCloud, label: "PDF, TXT and Markdown" },
              ].map((item) => (
                <div key={item.label} className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
                  <item.icon size={18} className="text-sky-300" aria-hidden="true" />
                  <div className="mt-3 text-sm font-medium text-white">{item.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="min-w-0 rounded-[32px] border border-white/70 bg-white/90 p-6 sm:p-8 shadow-2xl backdrop-blur-xl">
          <div className="text-center">
            <div aria-hidden="true" className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900 text-white shadow-sm">
              <span className="text-lg font-semibold">D</span>
            </div>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900">Sign in to DocuMind</h2>
            <p className="mt-1 text-sm text-slate-500">Use your workspace account to continue.</p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-4">
            <div>
              <label htmlFor="email" className="mb-1.5 block text-[12px] font-medium text-slate-600">Email</label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={invalid.email}
                aria-describedby={error ? "login-error" : undefined}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="password" className="mb-1.5 block text-[12px] font-medium text-slate-600">Password</label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  aria-invalid={invalid.password}
                  aria-describedby={error ? "login-error" : undefined}
                  className={`${inputClass} pr-11`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Show password"
                  aria-pressed={showPassword}
                  className="absolute right-0 top-0 flex h-11 w-11 items-center justify-center rounded-2xl text-slate-400 transition-colors hover:text-slate-600"
                >
                  {showPassword ? <EyeOff size={14} aria-hidden="true" /> : <Eye size={14} aria-hidden="true" />}
                </button>
              </div>
            </div>

            {error && <p id="login-error" role="alert" className="text-[12px] text-red-600">{error}</p>}

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex h-11 w-full items-center justify-center rounded-2xl bg-slate-900 text-[13px] font-medium text-white transition-colors hover:bg-slate-800 disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                  <span className="sr-only">Signing in</span>
                </>
              ) : (
                "Sign in"
              )}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
