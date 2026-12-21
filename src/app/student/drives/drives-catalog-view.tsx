"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import {
  Search,
  Briefcase,
  Clock,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Layers,
} from "lucide-react";
import type { SerializedDriveItem } from "@/server/queries/student.queries";

type TabType = "ELIGIBLE" | "INELIGIBLE" | "APPLIED" | "ALL";

export function StudentDrivesCatalogView({
  drives,
  isVerified,
}: {
  drives: SerializedDriveItem[];
  isVerified: boolean;
}) {
  const [activeTab, setActiveTab] = useState<TabType>("ELIGIBLE");
  const [searchQuery, setSearchQuery] = useState("");
  const [tierFilter, setTierFilter] = useState("ALL");

  const tiers = Array.from(new Set(drives.map((d) => d.tier)));

  const eligibleCount = drives.filter((d) => d.isEligible && !d.applied).length;
  const ineligibleCount = drives.filter((d) => !d.isEligible && !d.applied).length;
  const appliedCount = drives.filter((d) => d.applied).length;

  const filtered = drives.filter((d) => {
    if (activeTab === "ELIGIBLE" && (!d.isEligible || d.applied)) return false;
    if (activeTab === "INELIGIBLE" && (d.isEligible || d.applied)) return false;
    if (activeTab === "APPLIED" && !d.applied) return false;

    if (tierFilter !== "ALL" && d.tier !== tierFilter) return false;
    const q = searchQuery.toLowerCase();
    if (
      q &&
      !d.title.toLowerCase().includes(q) &&
      !d.companyName.toLowerCase().includes(q)
    ) {
      return false;
    }
    return true;
  });

  return (
    <AppShell initialRole="STUDENT" pageTitle="Placement Drives">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">
              Placement Drives Catalog
            </h1>
            <p className="text-xs sm:text-sm text-[#64748B] mt-0.5">
              Compare every active campus drive, inspect eligibility rule checks,
              and submit your application.
            </p>
          </div>
          {!isVerified && (
            <Link
              href="/student/profile"
              className="inline-flex items-center rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100 self-start sm:self-auto"
            >
              Complete &amp; Verify Passport →
            </Link>
          )}
        </div>

        <div className="bg-white rounded-xl border border-[#E2E8F0] p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-2xs">
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            {(
              [
                { id: "ELIGIBLE", label: `Eligible (${eligibleCount})` },
                { id: "INELIGIBLE", label: `Ineligible (${ineligibleCount})` },
                { id: "APPLIED", label: `Applied (${appliedCount})` },
                { id: "ALL", label: `All (${drives.length})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-lg px-3 py-1.5 font-semibold transition ${
                  activeTab === tab.id
                    ? "bg-[#0F172A] text-white"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <div className="relative flex-1 sm:w-56">
              <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search company or role..."
                className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] pl-8 pr-3 py-1.5 text-xs focus:border-[#2563EB] focus:bg-white focus:outline-none"
              />
            </div>

            <select
              aria-label="Filter by tier"
              value={tierFilter}
              onChange={(e) => setTierFilter(e.target.value)}
              className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none"
            >
              <option value="ALL">All Tiers</option>
              {tiers.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-xl border border-[#E2E8F0] bg-white py-14 text-center">
            <Briefcase className="mx-auto h-8 w-8 text-slate-300 mb-2" />
            <p className="text-sm font-semibold text-slate-700">
              No drives in this view
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Switch tabs or clear your search/tier filters to see more drives.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map((d) => (
              <div
                key={d.id}
                className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-2xs flex flex-col justify-between gap-4 hover:border-blue-200 transition"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        {d.companyName}
                      </div>
                      <h2 className="text-base font-bold text-[#0F172A] mt-0.5">
                        {d.title}
                      </h2>
                    </div>
                    <span className="shrink-0 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#2563EB]">
                      {d.tier}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 line-clamp-2">
                    {d.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600">
                    <span className="font-mono font-bold text-slate-900">
                      {d.ctcFormatted}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Layers className="h-3.5 w-3.5 text-slate-400" />
                      {d.rounds.length} rounds
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-slate-400" />
                      {d.timeLeftLabel}
                    </span>
                  </div>

                  {!d.isEligible && d.failures.length > 0 && (
                    <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] text-rose-700 space-y-0.5">
                      <div className="font-semibold flex items-center gap-1">
                        <XCircle className="h-3.5 w-3.5 shrink-0" />
                        Not eligible:
                      </div>
                      {d.failures.map((f, i) => (
                        <div key={i} className="pl-4">
                          • {f}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                  {d.applied ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 className="h-4 w-4" />
                      Applied ({d.applicationStatus ?? "APPLIED"})
                    </span>
                  ) : d.isEligible ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 className="h-4 w-4" />
                      Eligible
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600">
                      <XCircle className="h-4 w-4" />
                      Locked
                    </span>
                  )}

                  <Link
                    href={`/student/drives/${d.id}`}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#2563EB] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 transition"
                  >
                    {d.applied ? "View Status" : "View & Apply"}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
