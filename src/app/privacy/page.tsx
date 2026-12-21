import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { HireGateLogo } from "@/components/brand/hiregate-logo";

export const metadata = {
  title: "Privacy Policy — HireGate",
  description:
    "How HireGate handles student academic records, resumes, and AI-assisted screening.",
};

export default function PrivacyPolicyPage() {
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
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Data &amp; AI Privacy</span>
          </div>
          <h1 className="text-3xl font-bold text-white">Privacy Policy</h1>
          <p className="text-xs text-slate-400">
            Last updated: December 2026
          </p>
        </div>

        <section className="space-y-3 rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-sm leading-relaxed">
          <h2 className="text-base font-semibold text-white">
            1. Information We Collect
          </h2>
          <p className="text-slate-300">
            HireGate collects only the information needed to run campus
            placement drives: your name, institutional email address, academic
            records (CGPA, branch, graduation batch, 10th/12th scores, active
            backlogs), uploaded PDF resumes, and drive application statuses.
          </p>
        </section>

        <section className="space-y-3 rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-sm leading-relaxed">
          <h2 className="text-base font-semibold text-white">
            2. How Resumes &amp; AI Features Work
          </h2>
          <ul className="list-disc pl-5 space-y-2 text-slate-300">
            <li>
              <strong>Resume Storage:</strong> Uploaded PDF resumes are stored
              securely on Cloudinary and are accessible only to you, your
              institution&apos;s Training &amp; Placement Office (TPO), and
              recruiters for drives you explicitly apply to.
            </li>
            <li>
              <strong>AI Processing (Google Gemini):</strong> When you run the
              AI Resume Analyzer or a Recruiter generates an Interview Brief,
              extracted resume text and job requirements are sent to the Google
              Gemini API solely to produce that analysis. Your resume is not
              sold or used to train public AI models.
            </li>
            <li>
              <strong>PII-Free Placement Insights:</strong> Admin analytics
              queries use aggregated, anonymized placement statistics only — no
              student names, emails, or personal identifiers are sent.
            </li>
          </ul>
        </section>

        <section className="space-y-3 rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-sm leading-relaxed">
          <h2 className="text-base font-semibold text-white">
            3. Tenant Isolation &amp; Demo Accounts
          </h2>
          <p className="text-slate-300">
            Each college operates in its own isolated tenant workspace. Public
            demo accounts on the home page are read-only sandbox profiles and
            cannot access or modify any real student or institutional data.
          </p>
        </section>

        <section className="space-y-3 rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-sm leading-relaxed">
          <h2 className="text-base font-semibold text-white">
            4. Your Controls &amp; Data Deletion
          </h2>
          <p className="text-slate-300">
            You can delete your uploaded resume anytime directly from your
            Academic Passport page. To request full account or institutional
            data deletion, please reach out via our{" "}
            <Link href="/contact" className="text-blue-400 underline">
              Contact page
            </Link>
            .
          </p>
        </section>
      </main>
    </div>
  );
}
