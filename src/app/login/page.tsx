"use client";

import React, { useState } from "react";
import Link from "next/link";
import { signIn, getSession } from "next-auth/react";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  Loader2,
  ShieldCheck,
  Building2,
  Mail as MailIcon,
} from "lucide-react";
import { HireGateLogo } from "@/components/brand/hiregate-logo";

const ROLE_ROUTES: Record<string, string> = {
  STUDENT: "/student/dashboard",
  ADMIN: "/admin/dashboard",
  RECRUITER: "/recruiter/dashboard",
  COORDINATOR: "/coordinator/dashboard",
  SUPER_ADMIN: "/super-admin",
};

const HIGHLIGHTS = [
  {
    icon: ShieldCheck,
    title: "Automatic role routing",
    desc: "One sign-in form routes you directly to your Student, Admin, Coordinator, or Recruiter workspace.",
  },
  {
    icon: Building2,
    title: "Isolated per college",
    desc: "Every account is locked to its own college workspace with server-enforced access checks.",
  },
  {
    icon: MailIcon,
    title: "Any email works",
    desc: "Sign in with Gmail, Outlook, or your college email — no email-domain restrictions.",
  },
];

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!email.includes("@") || !email.includes(".")) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      setErrorMsg("Password must be at least 6 characters.");
      return;
    }

    setIsLoading(true);

    try {
      const res = await signIn("credentials", {
        email: email.trim().toLowerCase(),
        password,
        redirect: false,
      });

      if (!res || res.error) {
        setErrorMsg("Invalid email or password.");
        setIsLoading(false);
        return;
      }

      const session = await getSession();
      const dbRole = (session?.user as { role?: string } | undefined)?.role;
      const destination =
        (dbRole && ROLE_ROUTES[dbRole]) || "/student/dashboard";

      window.location.assign(destination);
    } catch {
      setErrorMsg("Unable to sign in right now. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#F4F7FB] font-sans">
      {/* ── Left: Clean Sign-In Form ─────────────────────────────────── */}
      <div className="lg:col-span-6 flex flex-col justify-between bg-white px-5 py-6 sm:px-12 sm:py-8 lg:px-16">
        <div className="flex items-center justify-between">
          <Link href="/">
            <HireGateLogo size="md" variant="dark" />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-[#0F172A]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Home
          </Link>
        </div>

        <div className="mx-auto w-full max-w-[400px] py-8 sm:py-12 space-y-6 sm:space-y-7">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight text-[#0F172A]">
              Sign in to HireGate
            </h1>
            <p className="text-sm text-[#475569]">
              Enter your email and password — we&apos;ll take you straight to
              your assigned portal.
            </p>
          </div>

          {errorMsg && (
            <div className="flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSignIn} className="space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  id="login-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] pl-10 pr-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 transition focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/15"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="login-password"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Password
                </label>
                <Link
                  href="/forgot-password"
                  className="text-xs font-semibold text-[#2563EB] hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] pl-10 pr-10 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 transition focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/15"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-700 disabled:opacity-65"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <div className="space-y-2 border-t border-[#E5EAF1] pt-5 text-center text-xs text-slate-500">
            <p>
              New student?{" "}
              <Link
                href="/register"
                className="font-semibold text-[#2563EB] hover:underline"
              >
                Register with a Join Code
              </Link>
            </p>
            <p>
              Placement Officer?{" "}
              <Link
                href="/request-college"
                className="font-semibold text-slate-700 hover:text-[#2563EB] hover:underline"
              >
                Request a College Workspace
              </Link>
            </p>
          </div>
        </div>

        <p className="text-xs text-slate-400">© 2026 HireGate</p>
      </div>

      {/* ── Right: Cohesive Dark-Navy Campus Panel ───────────────────── */}
      <div
        className="hidden lg:col-span-6 lg:flex flex-col justify-center p-14 text-white"
        style={{
          background:
            "linear-gradient(180deg, rgba(10,22,40,0.55) 0%, rgba(10,22,40,0.88) 65%, rgba(10,22,40,0.96) 100%), url('/images/campus-bg.jpg') center / cover no-repeat",
        }}
      >
        <div className="max-w-md space-y-8">
          <div className="space-y-3">
            <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.16em] text-blue-300">
              <span className="h-px w-6 bg-blue-400" />
              Campus Placement Portal
            </p>
            <h2 className="text-balance text-3xl font-bold tracking-tight leading-tight">
              One login for every workspace.
            </h2>
            <p className="text-sm leading-relaxed text-white/75">
              Want to explore without an account? Use the one-click read-only
              demo panel on the{" "}
              <Link href="/" className="font-semibold text-white underline">
                home page
              </Link>
              .
            </p>
          </div>

          <div className="space-y-5 pt-2">
            {HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex items-start gap-3.5">
                  <Icon className="mt-0.5 h-4 w-4 shrink-0 text-blue-300" />
                  <div>
                    <div className="text-sm font-semibold text-white">
                      {item.title}
                    </div>
                    <p className="mt-0.5 text-xs leading-relaxed text-white/70">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
