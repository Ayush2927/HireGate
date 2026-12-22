"use client";

import React, { useState } from "react";
import { signIn } from "next-auth/react";
import { ArrowRight, Loader2 } from "lucide-react";
import SectionHeader from "../SectionHeader";

type TabId = "STUDENT" | "ADMIN" | "COORDINATOR" | "RECRUITER";

interface PreviewRow {
  initials: string;
  avatarBg: string;
  primary: string;
  secondary: string;
  metric: string;
  status: string;
  statusTone: string;
}

const PORTAL_ITEMS: {
  id: TabId;
  label: string;
  desc: string;
  ctaLabel: string;
  email: string;
  target: string;
  urlPath: string;
  columns: [string, string, string];
  rows: PreviewRow[];
}[] = [
  {
    id: "STUDENT",
    label: "Student",
    desc: "Drives, eligibility & AI resume scorer",
    ctaLabel: "Open student demo",
    email: "ayush@college.edu",
    target: "/student/dashboard",
    urlPath: "hiregate.software/student/dashboard",
    columns: ["Drive", "Package", "Status"],
    rows: [
      {
        initials: "FS",
        avatarBg: "bg-indigo-100 text-indigo-700",
        primary: "FinScale Technologies",
        secondary: "Software Engineer Intern · CGPA ≥ 7.5",
        metric: "₹45k / mo",
        status: "Shortlisted",
        statusTone: "bg-emerald-100 text-emerald-800",
      },
      {
        initials: "CP",
        avatarBg: "bg-blue-100 text-blue-700",
        primary: "CloudPulse Systems",
        secondary: "Backend Engineer (FTE) · Round 2",
        metric: "18 LPA",
        status: "In Progress",
        statusTone: "bg-blue-100 text-blue-800",
      },
      {
        initials: "MG",
        avatarBg: "bg-slate-200 text-slate-700",
        primary: "MetricGrid Labs",
        secondary: "Associate SDE (FTE) · CGPA ≥ 8.0",
        metric: "22 LPA",
        status: "Open",
        statusTone: "bg-slate-100 text-slate-700",
      },
    ],
  },
  {
    id: "ADMIN",
    label: "Admin / TPO",
    desc: "AI JD copilot, verification & insights",
    ctaLabel: "Open admin demo",
    email: "tpo.admin@college.edu",
    target: "/admin/dashboard",
    urlPath: "hiregate.software/admin/dashboard",
    columns: ["Workspace Item", "Detail", "Status"],
    rows: [
      {
        initials: "AV",
        avatarBg: "bg-emerald-100 text-emerald-700",
        primary: "Academic Verification Desk",
        secondary: "142 student profiles verified",
        metric: "6 pending",
        status: "Active",
        statusTone: "bg-emerald-100 text-emerald-800",
      },
      {
        initials: "JD",
        avatarBg: "bg-blue-100 text-blue-700",
        primary: "AI JD Copilot",
        secondary: "FinScale JD → Tier-2 · 7.5 CGPA",
        metric: "4 rounds",
        status: "Published",
        statusTone: "bg-blue-100 text-blue-800",
      },
      {
        initials: "PI",
        avatarBg: "bg-violet-100 text-violet-700",
        primary: "Placement Insights Q&A",
        secondary: "Branch offer-rate summary (PII-free)",
        metric: "Live",
        status: "Ready",
        statusTone: "bg-slate-100 text-slate-700",
      },
    ],
  },
  {
    id: "COORDINATOR",
    label: "Coordinator",
    desc: "Round desk, attendance & results",
    ctaLabel: "Open coordinator demo",
    email: "coordinator@college.edu",
    target: "/coordinator/dashboard",
    urlPath: "hiregate.software/coordinator/rounds",
    columns: ["Round / Task", "Activity", "Status"],
    rows: [
      {
        initials: "OA",
        avatarBg: "bg-emerald-100 text-emerald-700",
        primary: "Online Assessment",
        secondary: "128 appeared · 44 passed via CSV",
        metric: "44 moved",
        status: "Shortlisted",
        statusTone: "bg-emerald-100 text-emerald-800",
      },
      {
        initials: "AN",
        avatarBg: "bg-blue-100 text-blue-700",
        primary: "Venue Announcement",
        secondary: "Lab 302 reporting time broadcast",
        metric: "44 sent",
        status: "Delivered",
        statusTone: "bg-blue-100 text-blue-800",
      },
      {
        initials: "AD",
        avatarBg: "bg-slate-200 text-slate-700",
        primary: "Attendance Desk",
        secondary: "Scoped to assigned drives only",
        metric: "2 drives",
        status: "Open",
        statusTone: "bg-slate-100 text-slate-700",
      },
    ],
  },
  {
    id: "RECRUITER",
    label: "Recruiter",
    desc: "Candidate pipeline & AI interview brief",
    ctaLabel: "Open recruiter demo",
    email: "recruiter@google.com",
    target: "/recruiter/dashboard",
    urlPath: "hiregate.software/recruiter/dashboard",
    columns: ["Candidate", "AI Brief", "Status"],
    rows: [
      {
        initials: "AV",
        avatarBg: "bg-emerald-100 text-emerald-700",
        primary: "Arjun Verma",
        secondary: "CSE · CGPA 8.92 · Strong Fit",
        metric: "3 prompts",
        status: "Shortlisted",
        statusTone: "bg-emerald-100 text-emerald-800",
      },
      {
        initials: "PN",
        avatarBg: "bg-blue-100 text-blue-700",
        primary: "Priya Nair",
        secondary: "IT · CGPA 8.65 · Passed Tech R1",
        metric: "Offer out",
        status: "Offered",
        statusTone: "bg-blue-100 text-blue-800",
      },
      {
        initials: "RK",
        avatarBg: "bg-slate-200 text-slate-700",
        primary: "Rohan Kulkarni",
        secondary: "ENTC · CGPA 8.15 · Verified PDF",
        metric: "Ready",
        status: "Review",
        statusTone: "bg-slate-100 text-slate-700",
      },
    ],
  },
];

export function ProductPreview() {
  const [activeTab, setActiveTab] = useState<TabId>("STUDENT");
  const [busyRole, setBusyRole] = useState<TabId | null>(null);
  const current =
    PORTAL_ITEMS.find((t) => t.id === activeTab) ?? PORTAL_ITEMS[0];

  const handleOpenDemo = async (item: (typeof PORTAL_ITEMS)[number]) => {
    setBusyRole(item.id);
    try {
      const res = await signIn("credentials", {
        email: item.email,
        password: "password123",
        redirect: false,
      });
      if (res && !res.error) {
        window.location.assign(item.target);
        return;
      }
      window.location.assign("/login");
    } catch {
      window.location.assign("/login");
    }
  };

  return (
    <section
      id="product-tour"
      className="bg-[#F4F7FB] pt-12 pb-8 sm:pt-20 sm:pb-10 lg:pt-24 lg:pb-12"
    >
      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Inside HireGate"
          title="One platform, four role‑specific workspaces."
        />

        {/* Vertical Role List (desktop) / Compact 2x2 Selector (phone) + Browser Frame Preview */}
        <div className="mt-8 sm:mt-12 grid items-stretch gap-5 sm:gap-8 lg:grid-cols-[420px_1fr] lg:gap-x-[45px]">
          {/* Mobile-only compact 2x2 role switcher */}
          <div className="lg:hidden space-y-3">
            <div className="grid grid-cols-2 gap-2">
              {PORTAL_ITEMS.map((item) => {
                const active = item.id === activeTab;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`rounded-xl border px-3 py-2.5 text-left transition ${
                      active
                        ? "border-[#2563EB] bg-blue-50 text-[#0F172A] shadow-2xs"
                        : "border-[#E5EAF1] bg-white text-slate-700"
                    }`}
                  >
                    <div className="text-sm font-bold">{item.label}</div>
                    <div className="mt-0.5 text-[11px] leading-snug text-[#475569] line-clamp-2">
                      {item.desc}
                    </div>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              disabled={busyRole !== null}
              onClick={() => handleOpenDemo(current)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] disabled:opacity-60"
            >
              {busyRole === current.id ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Opening demo...</span>
                </>
              ) : (
                <>
                  <span>{current.ctaLabel}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          </div>

          {/* Desktop-only Vertical Role List (unchanged) */}
          <div className="hidden lg:block divide-y divide-[#E5EAF1] border-t border-b border-[#E5EAF1]">
            {PORTAL_ITEMS.map((item) => {
              const active = item.id === activeTab;
              return (
                <div
                  key={item.id}
                  className={`transition ${
                    active
                      ? "border-l-[3px] border-l-[#2563EB] bg-blue-50/70 px-5 py-4"
                      : "border-l-[3px] border-l-transparent px-5 py-4 hover:bg-white/60"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className="w-full text-left"
                  >
                    <div
                      className={`text-[15px] font-bold ${
                        active ? "text-[#0F172A]" : "text-slate-700"
                      }`}
                    >
                      {item.label}
                    </div>
                    <div className="mt-0.5 text-[13px] text-[#475569]">
                      {item.desc}
                    </div>
                  </button>

                  {active && (
                    <button
                      type="button"
                      disabled={busyRole !== null}
                      onClick={() => handleOpenDemo(item)}
                      className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] transition hover:text-blue-700 disabled:opacity-60"
                    >
                      {busyRole === item.id ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          <span>Opening demo...</span>
                        </>
                      ) : (
                        <>
                          <span>{item.ctaLabel}</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </>
                      )}
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Right: Browser Frame with Structured UI Table */}
          <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-[#CBD5E1] bg-white shadow-[0_20px_50px_-24px_rgba(10,22,40,0.2)]">
            {/* Browser Chrome Header */}
            <div className="flex items-center gap-3 border-b border-[#E5EAF1] bg-[#F8FAFC] px-4 py-2.5">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
              </div>
              <div className="flex-1 rounded-md border border-[#E5EAF1] bg-white px-3 py-1 font-mono text-[11px] text-slate-500 truncate">
                {current.urlPath}
              </div>
            </div>

            {/* Mobile-only stacked cards (zero horizontal scroll) */}
            <div className="md:hidden divide-y divide-[#E5EAF1]">
              {current.rows.map((row) => (
                <div key={row.primary} className="p-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold ${row.avatarBg}`}
                      >
                        {row.initials}
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[#0F172A] truncate">
                          {row.primary}
                        </div>
                        <div className="text-[11px] text-[#64748B] truncate">
                          {row.secondary}
                        </div>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${row.statusTone}`}
                    >
                      {row.status}
                    </span>
                  </div>
                  <div className="pl-[42px] text-xs font-medium text-[#334155]">
                    {current.columns[1]}: {row.metric}
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop/Tablet Column-Aligned Workspace Table (unchanged) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="border-b border-[#E5EAF1] bg-[#F8FAFC]/60 text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="py-2.5 px-3.5 sm:py-3 sm:px-5">{current.columns[0]}</th>
                    <th className="py-2.5 px-3 sm:py-3 sm:px-5 whitespace-nowrap">
                      {current.columns[1]}
                    </th>
                    <th className="py-2.5 px-3.5 sm:py-3 sm:px-5 text-right whitespace-nowrap">
                      {current.columns[2]}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5EAF1]">
                  {current.rows.map((row) => (
                    <tr
                      key={row.primary}
                      className="transition hover:bg-[#F8FAFC]"
                    >
                      <td className="py-3 px-3.5 sm:py-4 sm:px-5">
                        <div className="flex items-center gap-2.5 sm:gap-3">
                          <span
                            className={`flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-lg text-[11px] sm:text-xs font-bold ${row.avatarBg}`}
                          >
                            {row.initials}
                          </span>
                          <div className="min-w-0">
                            <div className="font-semibold text-[#0F172A] whitespace-nowrap sm:whitespace-normal">
                              {row.primary}
                            </div>
                            <div className="text-[11px] sm:text-xs text-[#64748B] whitespace-nowrap sm:whitespace-normal">
                              {row.secondary}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3 sm:py-4 sm:px-5 font-medium text-[#334155] whitespace-nowrap">
                        {row.metric}
                      </td>
                      <td className="py-3 px-3.5 sm:py-4 sm:px-5 text-right whitespace-nowrap">
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 sm:px-3 sm:py-1 text-[11px] sm:text-xs font-semibold ${row.statusTone}`}
                        >
                          {row.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
