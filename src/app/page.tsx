import Link from "next/link";
import {
  ArrowRight,
  Layers,
  BarChart3,
  Lock,
  SlidersHorizontal,
} from "lucide-react";
import { HireGateLogo } from "@/components/brand/hiregate-logo";
import { DemoLoginCard } from "@/components/entry/demo-login-card";
import { ProductPreview } from "@/components/entry/product-preview";
import Faq from "@/components/Faq";
import Footer from "@/components/Footer";

const HIGHLIGHTS = [
  {
    icon: Layers,
    title: "Isolated college workspaces",
    desc: "Private tenant per institution with unique join codes.",
  },
  {
    icon: SlidersHorizontal,
    title: "Zero-manual eligibility",
    desc: "CGPA, backlog, branch, and tier rules enforced automatically.",
  },
  {
    icon: Lock,
    title: "No duplicate applications",
    desc: "One submission per student with real-time deadline checks.",
  },
  {
    icon: BarChart3,
    title: "AI screening & insights",
    desc: "JD-to-rules parsing, resume scoring, and report Q&A.",
  },
];

export default function LandingPage() {
  return (
    <div className="relative min-h-screen bg-[#F4F7FB] text-[#0F172A] flex flex-col font-sans selection:bg-[#2563EB] selection:text-white overflow-x-clip">
      {/* ── Hero Section (clean, unified dark-navy fade, rounded bottom) ─ */}
      <div className="relative overflow-hidden rounded-b-[24px] sm:rounded-b-[32px] bg-[#0A1628]">
        {/* Dedicated full-bleed campus background image */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url('/images/campus-bg.jpg')" }}
        />
        {/* Desktop-only left-to-right navy fade (exact original look) */}
        <div
          aria-hidden="true"
          className="hidden lg:block pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(10,22,40,0.35), transparent 30%), linear-gradient(90deg, rgba(10,22,40,0.90) 0%, rgba(10,22,40,0.70) 35%, rgba(10,22,40,0.20) 65%, rgba(10,22,40,0) 100%)",
          }}
        />
        {/* Mobile-only single clean vertical scrim (no double overlay) */}
        <div
          aria-hidden="true"
          className="lg:hidden pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0A1628]/72 via-[#0A1628]/58 to-[#0A1628]/88"
        />
        {/* Transparent Glassy Top Bar */}
        <header className="relative z-20 border-b border-white/15 bg-white/[0.06] backdrop-blur-md">
          <div className="mx-auto flex h-16 sm:h-[68px] max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-8">
            <Link href="/" className="shrink-0">
              <HireGateLogo size="md" variant="light" />
            </Link>

            <div className="flex items-center gap-2 sm:gap-5">
              <Link
                href="/login"
                className="px-2 py-1.5 text-xs sm:text-sm font-semibold text-white/90 transition hover:text-white whitespace-nowrap"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#2563EB] px-3.5 py-1.5 sm:px-5 sm:py-2 text-xs sm:text-sm font-semibold text-white shadow-sm transition hover:bg-blue-600 whitespace-nowrap"
              >
                <span>Register</span>
                <ArrowRight className="hidden sm:inline h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </header>

        {/* Hero Entry Layout — compact & vertically centered */}
        <main className="relative z-10 flex items-center">
          <div
            id="top"
            className="mx-auto grid w-full max-w-[1440px] grid-cols-1 items-center gap-7 px-4 pt-8 pb-10 sm:gap-10 sm:px-6 sm:pt-10 sm:pb-[136px] lg:grid-cols-12 lg:gap-14 lg:px-8 lg:pt-14 lg:pb-[148px]"
          >
            {/* Left: Badge + Headline + Description + 2 Distinct CTAs */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-semibold text-white backdrop-blur-sm">
                <Layers className="h-3.5 w-3.5 text-blue-300" />
                <span>Built for Placement Cells, Coordinators &amp; Recruiters</span>
              </div>

              <h1 className="text-[32px] font-bold tracking-tight text-white sm:text-[56px] leading-[1.12] sm:leading-[1.06]">
                Campus placements,
                <br />
                verified &amp; automated.
              </h1>

              <p className="max-w-[540px] text-[15px] sm:text-base leading-[1.6] sm:leading-[1.65] text-white/85">
                HireGate replaces scattered spreadsheets and manual screening
                with a single placement portal featuring automated eligibility
                checks, verified student records, and AI-assisted screening.
              </p>

              <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 sm:gap-4 pt-1 sm:pt-2">
                <Link
                  href="/request-college"
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-600"
                >
                  <span>Request College Workspace</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/register"
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg border border-white/40 bg-white/5 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/15"
                >
                  Student Registration
                </Link>
              </div>
            </div>

            {/* Right: 1-Click Demo Panel (single dark focal point) */}
            <div id="demo-panel" className="lg:col-span-5 scroll-mt-24">
              <DemoLoginCard />
            </div>
          </div>
        </main>
      </div>

      {/* ── Overlapping Floating Feature Strip ────────────────────────── */}
      <section className="relative z-10 mt-6 sm:-mt-[72px]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="overflow-hidden rounded-[20px] bg-white shadow-[0_20px_50px_-20px_rgba(10,22,40,0.25)]">
            <div className="grid grid-cols-1 divide-y divide-[#E5EAF1] sm:grid-cols-2 lg:grid-cols-4 lg:divide-y-0 lg:divide-x">
              {HIGHLIGHTS.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="px-5 py-4 sm:px-7 sm:py-7 lg:px-8">
                    <div className="flex items-center gap-2.5">
                      <Icon className="h-5 w-5 shrink-0 text-[#2563EB]" />
                      <h3 className="text-[15px] font-bold leading-snug text-[#0F172A]">
                        {item.title}
                      </h3>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                      {item.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <ProductPreview />
      <Faq />
      <Footer />
    </div>
  );
}
