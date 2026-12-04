import React from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { Award, CheckCircle2, Info } from "lucide-react";
import {
  getStudentApplicationsFeed,
  getStudentPortalContext,
} from "@/server/queries/student.queries";

export default async function StudentPlacementStatusPage() {
  const ctx = await getStudentPortalContext();
  if (!ctx) {
    redirect("/login");
  }

  const { student } = ctx;
  const apps = student ? await getStudentApplicationsFeed(student.userId) : [];
  const offeredApps = apps.filter((a) => a.status === "OFFERED");
  const activeInterviews = apps.filter(
    (a) => a.status === "SHORTLISTED" || a.status === "IN_PROGRESS"
  );

  const isPlaced = student?.placementStatus === "PLACED";

  return (
    <AppShell initialRole="STUDENT" pageTitle="Placement Status">
      <div className="space-y-6 max-w-4xl">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">
            Placement Status &amp; Tier Policy
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] mt-1">
            Review your live placement standing and institutional tier upgrade rules.
          </p>
        </div>

        <div className="bg-white rounded-xl border border-[#E2E8F0] p-6 shadow-2xs flex items-start gap-4">
          <div
            className={`flex h-11 w-11 items-center justify-center rounded-xl border shrink-0 ${
              isPlaced
                ? "bg-emerald-50 text-emerald-600 border-emerald-200"
                : "bg-blue-50 text-[#2563EB] border-blue-200"
            }`}
          >
            <Award className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs font-semibold text-[#64748B]">
              Current Standing
            </div>
            <div className="text-xl font-bold text-[#0F172A] mt-0.5">
              {isPlaced
                ? `Placed — ${student?.placedTier ?? "Offer Extended"}`
                : "Unplaced — Eligible for All Open Tiers"}
            </div>
            <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
              You currently hold <strong>{offeredApps.length}</strong> offer(s) and{" "}
              <strong>{activeInterviews.length}</strong> active interview(s) in progress.
              {isPlaced
                ? ` Per institutional tier policy, you may only apply to tiers strictly above ${student?.placedTier}.`
                : " You may apply to Mass, Standard, Tier-1, Dream, and Super-Dream drives."}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#E2E8F0] p-6 space-y-4">
          <h2 className="text-sm font-bold text-[#0F172A] flex items-center gap-2">
            <Info className="h-4 w-4 text-[#2563EB]" />
            Institutional Placement Policy Rules
          </h2>
          <div className="space-y-3 text-xs text-slate-600">
            <div className="p-3.5 rounded-lg bg-[#F8FAFC] border border-slate-200 flex items-start gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <strong className="text-slate-900">Super-Dream / Dream:</strong>{" "}
                Receiving a top-tier offer locks further applications to equal or lower tiers.
              </div>
            </div>
            <div className="p-3.5 rounded-lg bg-[#F8FAFC] border border-slate-200 flex items-start gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <strong className="text-slate-900">Tier-1 / Standard / Mass:</strong>{" "}
                Placed students remain eligible only for strictly higher tier upgrades.
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
