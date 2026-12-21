import Link from "next/link";
import { ArrowLeft, Mail, Building2, ShieldAlert } from "lucide-react";
import { HireGateLogo } from "@/components/brand/hiregate-logo";

export const metadata = {
  title: "Contact — HireGate",
  description:
    "Contact HireGate for campus onboarding, recruiter access, or data privacy requests.",
};

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-[#081020] text-slate-200 font-sans">
      <header className="border-b border-white/10">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4 sm:px-6">
          <Link href="/">
            <HireGateLogo size="md" variant="light" />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Home
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 space-y-8">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-white">Contact &amp; Support</h1>
          <p className="text-sm text-slate-400">
            Questions about onboarding your placement cell, recruiter access, or
            student data privacy? Reach out directly.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 space-y-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/15 text-blue-400">
              <Building2 className="h-5 w-5" />
            </div>
            <h2 className="text-base font-semibold text-white">
              Campus &amp; TPO Onboarding
            </h2>
            <p className="text-xs leading-relaxed text-slate-300">
              Want to set up an isolated workspace for your college domain or
              invite recruiters?
            </p>
            <a
              href="mailto:support@hiregate.software?subject=HireGate%20Campus%20Onboarding"
              className="inline-flex items-center gap-2 text-xs font-semibold text-blue-400 hover:text-blue-300"
            >
              <Mail className="h-3.5 w-3.5" />
              support@hiregate.software
            </a>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 space-y-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <h2 className="text-base font-semibold text-white">
              Privacy &amp; Data Deletion
            </h2>
            <p className="text-xs leading-relaxed text-slate-300">
              Need to export or permanently remove student records or resume
              files?
            </p>
            <a
              href="mailto:privacy@hiregate.software?subject=HireGate%20Data%20Request"
              className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-400 hover:text-emerald-300"
            >
              <Mail className="h-3.5 w-3.5" />
              privacy@hiregate.software
            </a>
          </div>
        </div>
      </main>
    </div>
  );
}
