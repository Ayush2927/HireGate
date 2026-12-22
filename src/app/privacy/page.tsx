import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { HireGateLogo } from "@/components/brand/hiregate-logo";
import Footer from "@/components/Footer";

export const metadata = {
  title: "Privacy Policy — HireGate",
  description:
    "How HireGate handles student accounts, college join codes, resumes, and AI-assisted screening.",
};

const SECTIONS = [
  {
    title: "1. What Information We Collect",
    body: (
      <p>
        HireGate collects only what is needed to run campus placement drives:
        your name, email address (any valid email — no institutional email
        domain required), your college workspace link (via Join Code), academic
        profile details (Roll No/PRN, branch, CGPA, 10th/12th scores, active
        backlogs), uploaded PDF resumes, and application or round statuses.
      </p>
    ),
  },
  {
    title: "2. College Workspaces & Tenant Isolation",
    body: (
      <ul className="list-disc pl-5 space-y-2">
        <li>
          Every institution operates in its own isolated workspace linked by an
          internal college ID and a rotatable <strong>Student Join Code</strong>
          . Students, coordinators, and admins can never view or modify another
          college&apos;s data.
        </li>
        <li>
          New college workspaces are reviewed and approved by the platform
          Super Admin before activation.
        </li>
        <li>
          Even after joining with a code, students stay unverified until their
          college&apos;s Training &amp; Placement Officer (TPO) checks and locks
          their Academic Passport.
        </li>
      </ul>
    ),
  },
  {
    title: "3. Resume Storage & AI Processing",
    body: (
      <ul className="list-disc pl-5 space-y-2">
        <li>
          <strong>Resume Storage:</strong> Uploaded PDF resumes are stored on
          Cloudinary and are visible only to you, your college&apos;s TPO, and
          recruiters for drives you apply to.
        </li>
        <li>
          <strong>AI Screening (Google Gemini):</strong> When a student runs the
          AI Resume Analyzer, an Admin uses the JD Copilot, or a Recruiter
          generates an Interview Brief, the relevant text is sent to the Google
          Gemini API solely to return that output.
        </li>
        <li>
          <strong>PII-Free Placement Insights:</strong> Admin analytics Q&amp;A
          uses aggregated, anonymized statistics only — no student names, emails,
          or personal identifiers are sent to the AI model.
        </li>
      </ul>
    ),
  },
  {
    title: "4. Public Read-Only Demo Accounts",
    body: (
      <p>
        The one-click demo accounts on the home page are read-only sandbox
        profiles in an isolated demo workspace. They cannot modify database
        records, change passwords, or access any real college or student data.
      </p>
    ),
  },
  {
    title: "5. Security & Your Data Controls",
    body: (
      <p>
        Passwords are hashed before storage, sessions use signed cookies, and
        all database access enforces role-based checks on the server. You can
        delete any unlinked uploaded resume anytime directly from your Academic
        Passport. To request account or institutional data removal, submit a
        request on the{" "}
        <Link
          href="/contact"
          className="font-semibold text-[#2563EB] hover:underline"
        >
          Contact &amp; Data Requests page
        </Link>
        .
      </p>
    ),
  },
];

export default function PrivacyPolicyPage() {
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
        <div className="mx-auto max-w-3xl px-5 py-14 sm:px-6 lg:py-16 space-y-8">
          <div className="space-y-3">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#2563EB]">
              <ShieldCheck className="h-4 w-4" />
              Data &amp; AI Privacy
            </p>
            <h1 className="text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
              Privacy Policy
            </h1>
            <p className="text-sm text-slate-500">
              Last updated: December 2026
            </p>
          </div>

          <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-xs divide-y divide-[#E5EAF1]">
            {SECTIONS.map((section) => (
              <section key={section.title} className="p-6 sm:p-8 space-y-3">
                <h2 className="text-base font-bold text-[#0F172A]">
                  {section.title}
                </h2>
                <div className="text-[15px] leading-7 text-[#334155]">
                  {section.body}
                </div>
              </section>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
