"use client";

import React, { useState } from "react";
import {
  GraduationCap,
  Building2,
  Users,
  Briefcase,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Check,
} from "lucide-react";

type TabId = "STUDENT" | "ADMIN" | "COORDINATOR" | "RECRUITER";

const PORTAL_TABS: {
  id: TabId;
  label: string;
  headline: string;
  summary: string;
  icon: React.ComponentType<{ className?: string }>;
  highlights: string[];
  mockRows: { title: string; meta: string; badge: string; tone: string }[];
}[] = [
  {
    id: "STUDENT",
    label: "Student Portal",
    headline: "1-Click Eligible Applications & AI Resume Feedback",
    summary:
      "Students complete their Academic Passport once, see only drives they qualify for, track every round live, and get instant AI resume feedback before applying.",
    icon: GraduationCap,
    highlights: [
      "Automatic eligibility check (CGPA, branch & backlogs)",
      "Live round-by-round status & drive announcements",
      "AI Resume Analyzer tailored to each job description",
    ],
    mockRows: [
      {
        title: "Google — Software Engineer Intern",
        meta: "35 LPA · Eligible (CGPA 8.7 ≥ 7.5)",
        badge: "Shortlisted",
        tone: "bg-[#A7F3D0] text-[#065F46] border-[#6EE7B7]",
      },
      {
        title: "FinScale — Backend & Full-Stack",
        meta: "18 LPA · Round 2: Technical Interview",
        badge: "In Progress",
        tone: "bg-[#DBEAFE] text-[#1E40AF] border-[#93C5FD]",
      },
      {
        title: "Atlassian — Graduate SDE",
        meta: "42 LPA · Min CGPA 8.0",
        badge: "Open to Apply",
        tone: "bg-white text-[#0F172A] border-[#94A3B8]",
      },
    ],
  },
  {
    id: "ADMIN",
    label: "TPO Admin",
    headline: "Verify Student Records Once & Launch Drives in Seconds",
    summary:
      "Placement Officers verify student grades once to lock them against tampering, paste raw company JDs to auto-fill drive rules, and query placement stats in plain English.",
    icon: Building2,
    highlights: [
      "1-click Academic Passport verification & lock",
      "AI JD Copilot converts pasted JDs into drive rules",
      "PII-free Placement Insights Q&A for instant reports",
    ],
    mockRows: [
      {
        title: "Academic Verification Queue",
        meta: "142 verified · 6 pending review",
        badge: "Locked",
        tone: "bg-[#A7F3D0] text-[#065F46] border-[#6EE7B7]",
      },
      {
        title: "AI JD Copilot",
        meta: "Parsed FinScale JD → Tier-2 · 7.5 CGPA · 4 rounds",
        badge: "Published",
        tone: "bg-[#DBEAFE] text-[#1E40AF] border-[#93C5FD]",
      },
      {
        title: "Placement Insights",
        meta: '"Which branch has the highest offer rate this season?"',
        badge: "AI Report",
        tone: "bg-white text-[#0F172A] border-[#94A3B8]",
      },
    ],
  },
  {
    id: "COORDINATOR",
    label: "Coordinator Desk",
    headline: "Bulk CSV Round Updates & Targeted Drive Announcements",
    summary:
      "Student coordinators manage assigned drives, mark attendance or upload CSV round results in bulk, and broadcast venue updates only to shortlisted students.",
    icon: Users,
    highlights: [
      "Bulk CSV upload for 100+ round results at once",
      "Passing a round auto-promotes candidates for recruiters",
      "Venue & schedule announcements scoped to drive applicants",
    ],
    mockRows: [
      {
        title: "Round 1: Online Assessment",
        meta: "128 appeared · 44 passed (CSV imported)",
        badge: "Auto-Shortlisted",
        tone: "bg-[#A7F3D0] text-[#065F46] border-[#6EE7B7]",
      },
      {
        title: "Drive Announcement",
        meta: "Lab 302 reporting time sent to 44 shortlisted students",
        badge: "Delivered",
        tone: "bg-[#DBEAFE] text-[#1E40AF] border-[#93C5FD]",
      },
      {
        title: "Attendance Desk",
        meta: "Scoped strictly to assigned drives",
        badge: "Active",
        tone: "bg-white text-[#0F172A] border-[#94A3B8]",
      },
    ],
  },
  {
    id: "RECRUITER",
    label: "Recruiter Pipeline",
    headline: "Verified Shortlists, AI Interview Briefs & Instant Offers",
    summary:
      "Recruiters review verified candidates, generate 1-click AI interview briefs from resumes, and issue offers or status updates with automated notifications.",
    icon: Briefcase,
    highlights: [
      "Only see candidates for your company's drives",
      "AI Interview Brief highlights strengths, gaps & questions",
      "1-click Offer / Reject with automated student emails",
    ],
    mockRows: [
      {
        title: "Arjun Verma — CSE (CGPA 8.92)",
        meta: "AI Fit: Strong Fit · 3 suggested technical questions",
        badge: "Shortlisted",
        tone: "bg-[#A7F3D0] text-[#065F46] border-[#6EE7B7]",
      },
      {
        title: "Priya Nair — IT (CGPA 8.65)",
        meta: "Passed Online Assessment & Tech Round 1",
        badge: "Offered",
        tone: "bg-[#DBEAFE] text-[#1E40AF] border-[#93C5FD]",
      },
      {
        title: "Resume & Transcript Packet",
        meta: "TPO-verified marks + PDF resume ready",
        badge: "Verified",
        tone: "bg-white text-[#0F172A] border-[#94A3B8]",
      },
    ],
  },
];

function PortalIllustration({
  icon: Icon,
}: {
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div className="relative mx-auto flex h-44 w-44 shrink-0 items-center justify-center rounded-2xl bg-[#E5EFFD]/80 sm:mx-0">
      {/* Subtle decorative soft shapes */}
      <div className="absolute inset-3 rounded-xl bg-white/55" />
      {/* Clipboard / Passport Card */}
      <div className="relative flex h-28 w-24 flex-col items-center rounded-xl border border-[#C7DCF9] bg-[#F5F9FF] p-3 shadow-sm">
        {/* Top clip */}
        <div className="absolute -top-2 h-3.5 w-10 rounded-full bg-[#B9D3F8]" />
        {/* Profile / Portal icon badge */}
        <div className="mt-2 flex h-11 w-11 items-center justify-center rounded-full bg-[#D8E7FD] text-[#2563EB]">
          <Icon className="h-5 w-5" />
        </div>
        {/* Mock document lines */}
        <div className="mt-3 h-2 w-14 rounded-full bg-[#B9D3F8]" />
        <div className="mt-1.5 h-2 w-10 rounded-full bg-[#D5E5FB]" />
        {/* Verified blue checkmark badge */}
        <div className="absolute -right-3 -bottom-2.5 flex h-9 w-9 items-center justify-center rounded-full bg-[#2563EB] text-white shadow-md ring-4 ring-[#E5EFFD]">
          <Check className="h-5 w-5 stroke-[2.75]" />
        </div>
      </div>
    </div>
  );
}

export function ProductPreview() {
  const [activeTab, setActiveTab] = useState<TabId>("STUDENT");
  const current = PORTAL_TABS.find((t) => t.id === activeTab) ?? PORTAL_TABS[0];
  const CurrentIcon = current.icon;

  return (
    <section
      id="product-tour"
      className="relative z-10 -mt-px overflow-hidden bg-[#EEF4FB] pt-6 pb-14 lg:pt-8 lg:pb-16"
    >
      {/* Subtle ambient light wave backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 bottom-0 h-80 w-96 rounded-full bg-[#DCEAFD]/70 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-6 sm:px-8 lg:px-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="h-0.5 w-5 rounded-full bg-[#0F172A]" />
              <span className="text-xs font-bold uppercase tracking-[0.12em] text-[#0F172A]">
                Inside HireGate
              </span>
            </div>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#0F172A] sm:text-[36px]">
              One platform, four role-specific workspaces.
            </h2>
          </div>
          <a
            href="#top"
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#1D63ED] transition hover:text-blue-800"
          >
            <span>Try any portal above</span>
            <ArrowRight className="h-4 w-4" />
          </a>
        </div>

        {/* Role Selector Tabs */}
        <div className="mt-7 flex flex-wrap gap-3">
          {PORTAL_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2.5 rounded-lg border px-5 py-2.5 text-[13px] font-semibold transition ${
                  active
                    ? "border-[#1D63ED] bg-[#1D63ED] text-white shadow-sm"
                    : "border-[#CBD5E1] bg-white/90 text-[#0F172A] hover:border-[#94A3B8] hover:bg-white"
                }`}
              >
                <Icon
                  className={`h-4 w-4 ${active ? "text-white" : "text-[#1E293B]"}`}
                />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Unified Light Preview Panel */}
        <div className="mt-6 grid grid-cols-1 items-center gap-8 rounded-2xl border border-[#CBD5E1] bg-white/80 p-6 shadow-[0_12px_36px_rgba(15,23,42,0.06)] backdrop-blur-sm sm:p-7 lg:grid-cols-12 lg:gap-0">
          {/* Left: Illustration + Text */}
          <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center lg:col-span-6 lg:pr-8">
            <PortalIllustration icon={CurrentIcon} />

            <div className="space-y-3 text-left">
              <h3 className="text-xl font-bold leading-snug text-[#0F172A]">
                {current.headline}
              </h3>
              <p className="text-[13px] leading-[1.6] text-[#334155]">
                {current.summary}
              </p>
              <ul className="space-y-2 pt-1">
                {current.highlights.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-2.5 text-[13px] font-medium text-[#0F172A]"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right: Live Workspace Preview Rows */}
          <div className="lg:col-span-6 lg:border-l lg:border-[#CBD5E1]/90 lg:pl-8">
            <div className="flex items-center justify-between pb-3.5 text-xs">
              <div className="flex items-center gap-2 font-semibold text-[#0F172A]">
                <CurrentIcon className="h-4 w-4 text-[#2563EB]" />
                <span>
                  {current.label}{" "}
                  <span className="font-normal text-[#475569]">
                    — Live Workspace Preview
                  </span>
                </span>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB]">
                <Sparkles className="h-3.5 w-3.5" />
                AI-Assisted
              </span>
            </div>

            <div className="space-y-2.5">
              {current.mockRows.map((row) => (
                <div
                  key={row.title}
                  className="flex flex-col gap-2 rounded-xl border border-[#CBD5E1] bg-white px-4 py-3 shadow-[0_2px_8px_rgba(15,23,42,0.03)] sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <div className="text-[13.5px] font-bold text-[#0F172A]">
                      {row.title}
                    </div>
                    <div className="mt-0.5 text-xs text-[#475569]">
                      {row.meta}
                    </div>
                  </div>
                  <span
                    className={`w-fit rounded-full border px-3 py-1 text-[11px] font-semibold ${row.tone}`}
                  >
                    {row.badge}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
