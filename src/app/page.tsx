import Link from "next/link";
import {
  ArrowRight,
  Layers,
  Sparkles,
  Lock,
  SlidersHorizontal,
} from "lucide-react";
import { HireGateLogo } from "@/components/brand/hiregate-logo";
import { DemoLoginCard } from "@/components/entry/demo-login-card";
import { ProductPreview } from "@/components/entry/product-preview";

const HIGHLIGHTS = [
  {
    icon: Layers,
    title: "4 Dedicated Portals, Isolated per College",
    desc: "Separate workspaces for Students, TPO Admins, Coordinators, and Recruiters — each scoped to its own institution.",
  },
  {
    icon: SlidersHorizontal,
    title: "Zero-Manual Eligibility Checks",
    desc: "Automatically enforces CGPA, active backlogs, branch, and tier policies before a student can apply.",
  },
  {
    icon: Lock,
    title: "No Duplicate or Missed Applications",
    desc: "Every application is processed and tracked with real-time deadline and seat enforcement — no spreadsheet conflicts.",
  },
  {
    icon: Sparkles,
    title: "AI Screening & Placement Insights",
    desc: "Turn raw job descriptions into drive rules, score resumes, prep recruiter briefs, and query placement stats.",
  },
];

export default function LandingPage() {
  return (
    <div className="relative min-h-screen bg-[#EEF4FB] text-[#0F172A] flex flex-col font-sans selection:bg-[#2563EB] selection:text-white overflow-x-clip">
      {/* Hero wrapper containing bright daylight campus photo & top nav */}
      <div className="relative bg-[#DDE8F5] overflow-hidden">
        {/* Background campus architecture photo — natural, crisp, unwashed */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url('/images/campus-bg.jpg')" }}
        />

        {/* Minimal Top Bar */}
        <header className="relative z-20">
          <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-6 sm:px-8 lg:px-10">
            <Link href="/" className="shrink-0">
              <HireGateLogo size="md" variant="dark" />
            </Link>

            <div className="flex items-center gap-5">
              <Link
                href="/login"
                className="px-2 py-1.5 text-sm font-semibold text-[#0F172A] transition hover:text-[#2563EB]"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#2563EB] px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
              >
                <span>Register</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </header>

        {/* Main Hero Entry Layout */}
        <main className="relative z-10 flex items-center">
          <div
            id="top"
            className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-10 px-6 pt-12 pb-24 sm:px-8 lg:grid-cols-12 lg:gap-14 lg:px-10 lg:pt-14 lg:pb-28"
          >
            {/* Left: Product Pitch + CTAs + Highlights */}
            <div className="lg:col-span-7 space-y-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-300/80 bg-white/85 px-4 py-1.5 text-xs font-semibold text-[#0F172A] shadow-xs backdrop-blur-md">
                <Layers className="h-3.5 w-3.5 text-[#2563EB]" />
                <span>Built for Placement Cells, Coordinators &amp; Recruiters</span>
              </div>

              <h1 className="text-4xl font-bold tracking-tight text-[#0F172A] sm:text-[56px] leading-[1.06]">
                Campus placements,
                <br />
                verified &amp; automated.
              </h1>

              <p className="max-w-[540px] text-base font-medium leading-[1.65] text-[#1E293B]">
                HireGate replaces scattered spreadsheets and manual screening
                with a single placement portal featuring automated eligibility
                checks, verified student records, and AI-assisted screening.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
                >
                  <span>Sign In</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white/90 px-6 py-3 text-sm font-semibold text-[#0F172A] shadow-xs backdrop-blur-sm transition hover:bg-white"
                >
                  Student Registration
                </Link>
              </div>

              <div className="grid grid-cols-1 gap-4 pt-4 sm:grid-cols-2">
                {HIGHLIGHTS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.title}
                      className="flex items-start gap-3.5 rounded-xl border border-white/80 bg-white/82 p-4.5 shadow-[0_8px_24px_rgba(15,23,42,0.08)] backdrop-blur-md transition hover:bg-white/95"
                    >
                      <Icon className="mt-0.5 h-6 w-6 shrink-0 text-[#2563EB]" />
                      <div className="min-w-0">
                        <div className="text-sm font-bold leading-snug text-[#0F172A]">
                          {item.title}
                        </div>
                        <p className="mt-1 text-xs leading-[1.5] text-[#334155]">
                          {item.desc}
                        </p>
                      </div>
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

        {/* Smooth light wave transition into the light workspace section */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -bottom-px z-10 h-20 overflow-hidden"
        >
          <svg
            viewBox="0 0 1440 80"
            preserveAspectRatio="none"
            className="block h-full w-full"
          >
            <path
              d="M0,28 C260,72 560,6 920,42 C1160,66 1320,38 1440,22 L1440,82 L0,82 Z"
              fill="#EEF4FB"
              opacity="0.72"
            />
            <path
              d="M0,48 C300,12 620,76 980,38 C1200,14 1340,34 1440,46 L1440,82 L0,82 Z"
              fill="#EEF4FB"
            />
          </svg>
        </div>
      </div>

      <ProductPreview />

      <footer className="relative z-10 border-t border-[#E2E8F0] bg-white py-5">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 text-[13px] font-medium text-[#0F172A] sm:px-8 lg:px-10">
          <span>HireGate — Campus Placement Management</span>
          <div className="flex items-center gap-7">
            <a href="#product-tour" className="transition hover:text-[#2563EB]">
              Product Tour
            </a>
            <Link href="/privacy" className="transition hover:text-[#2563EB]">
              Privacy Policy
            </Link>
            <Link href="/contact" className="transition hover:text-[#2563EB]">
              Contact
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
