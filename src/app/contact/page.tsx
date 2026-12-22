import Link from "next/link";
import { ArrowLeft, ArrowRight, Building2, ShieldAlert } from "lucide-react";
import { HireGateLogo } from "@/components/brand/hiregate-logo";
import Footer from "@/components/Footer";
import { ContactForm } from "./contact-form";

export const metadata = {
  title: "Contact & Data Requests — HireGate",
  description:
    "Send a message to HireGate for campus onboarding, technical questions, or data removal requests.",
};

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-[#F4F7FB] text-[#0F172A] flex flex-col font-sans">
      <header className="border-b border-[#E5EAF1] bg-white">
        <div className="mx-auto flex h-[68px] w-full max-w-[1440px] items-center justify-between px-5 sm:px-6 lg:px-8">
          <Link href="/">
            <HireGateLogo size="md" variant="dark" />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 transition hover:text-[#0F172A]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
        </div>
      </header>

      <main className="flex-1">
        <div className="mx-auto max-w-5xl px-5 py-14 sm:px-6 lg:py-16 space-y-10">
          <div className="max-w-2xl space-y-2.5">
            <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#2563EB]">
              <span className="h-px w-6 bg-[#2563EB]" />
              Contact
            </p>
            <h1 className="text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
              Contact &amp; Data Requests
            </h1>
            <p className="text-[15px] leading-7 text-[#475569]">
              Have a question about HireGate or want to request student or
              institutional data deletion? Send us a message directly below.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Real Working Form */}
            <div className="lg:col-span-7 rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs sm:p-8">
              <ContactForm />
            </div>

            {/* Direct Self-Serve Options */}
            <div className="lg:col-span-5 space-y-5">
              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs space-y-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 text-[#2563EB]">
                  <Building2 className="h-5 w-5" />
                </div>
                <h2 className="text-base font-bold text-[#0F172A]">
                  Onboarding a new college?
                </h2>
                <p className="text-sm leading-relaxed text-[#475569]">
                  Placement Officers can request a private workspace and get a
                  Student Join Code directly from the request form.
                </p>
                <Link
                  href="/request-college"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:underline"
                >
                  <span>Request College Workspace</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs space-y-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700">
                  <ShieldAlert className="h-5 w-5" />
                </div>
                <h2 className="text-base font-bold text-[#0F172A]">
                  Privacy &amp; resume removal
                </h2>
                <p className="text-sm leading-relaxed text-[#475569]">
                  Students can delete unlinked resumes anytime from their
                  Academic Passport. Read how data and AI are handled in our{" "}
                  <Link
                    href="/privacy"
                    className="font-semibold text-[#2563EB] hover:underline"
                  >
                    Privacy Policy
                  </Link>
                  .
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
