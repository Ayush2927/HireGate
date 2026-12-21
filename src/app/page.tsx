import Link from "next/link";
import {
  ArrowRight,
  ShieldCheck,
  Sparkles,
  Lock,
  SlidersHorizontal,
} from "lucide-react";
import { HireGateLogo } from "@/components/brand/hiregate-logo";
import { DemoLoginCard } from "@/components/entry/demo-login-card";

const HIGHLIGHTS = [
  {
    icon: ShieldCheck,
    title: "4-Role RBAC & Tenant Isolation",
    desc: "Student, TPO Admin, Coordinator, and Recruiter portals scoped by college and company.",
  },
  {
    icon: SlidersHorizontal,
    title: "JSONB Eligibility Engine",
    desc: "Dual SQL and in-memory evaluators enforcing CGPA, backlog, branch, and tier policies.",
  },
  {
    icon: Lock,
    title: "Row-Locked Applications",
    desc: "Transactional FOR UPDATE locks, Idempotency-Key checks, and Upstash Redis rate limits.",
  },
  {
    icon: Sparkles,
    title: "4 Gemini 3.5 Flash-Lite Workflows",
    desc: "JD-to-rules parsing, PDF resume scoring, interview briefs, and PII-free report Q&A.",
  },
];

export default function LandingPage() {
  return (
    <div className="relative min-h-screen bg-[#081020] text-white flex flex-col font-sans selection:bg-[#2563EB] selection:text-white overflow-x-clip">
      {/* Background campus architecture photo with dark-navy gradient merge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-cover bg-right-top opacity-75"
        style={{ backgroundImage: "url('/images/campus-bg.jpg')" }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#070E1E] via-[#091326]/92 via-55% to-[#091326]/45"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#081020] via-transparent to-[#070E1E]/60"
      />

      {/* Minimal Top Bar */}
      <header className="relative z-20 border-b border-white/10">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="shrink-0">
            <HireGateLogo size="md" variant="light" />
          </Link>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="rounded-lg px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/10 hover:text-white"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-600"
            >
              <span>Register</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Main Single-Screen Entry Layout */}
      <main className="relative z-10 flex flex-1 items-center">
        <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
          {/* Left: Product Pitch + CTAs + Highlights */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-blue-500/10 px-3 py-1 text-[11px] font-medium text-blue-200">
              <Sparkles className="h-3.5 w-3.5 text-blue-300" />
              <span>Next.js 16 · PostgreSQL · Drizzle · Gemini 3.5 Flash-Lite</span>
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-white sm:text-5xl leading-[1.1]">
              Campus placements,{" "}
              <span className="text-blue-400">verified &amp; automated.</span>
            </h1>

            <p className="max-w-xl text-sm text-slate-300 sm:text-base leading-relaxed">
              HireGate replaces scattered spreadsheets and manual screening with a
              single placement portal featuring dynamic eligibility rules,
              concurrency-safe applications, and Gemini AI workflows.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-900/40 transition hover:bg-blue-600"
              >
                <span>Sign In</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Student Registration
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-3 pt-4 sm:grid-cols-2">
              {HIGHLIGHTS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5 backdrop-blur-sm"
                  >
                    <div className="flex items-center gap-2 text-xs font-semibold text-white">
                      <Icon className="h-4 w-4 text-blue-400 shrink-0" />
                      <span>{item.title}</span>
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                      {item.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: 1-Click Demo Role Sign-In Card */}
          <div className="lg:col-span-5">
            <DemoLoginCard />
          </div>
        </div>
      </main>

      {/* Subtle Footer */}
      <footer className="relative z-10 border-t border-white/10 py-4 text-center text-[11px] text-slate-400">
        HireGate — Campus Placement Management Portal · Built by Ayush Mahapatro
      </footer>
    </div>
  );
}
