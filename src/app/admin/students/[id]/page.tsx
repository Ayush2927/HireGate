import React from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { ArrowLeft, Lock, ShieldCheck, ExternalLink } from "lucide-react";
import {
  getAdminStudentDetail,
  requireAdminUser,
} from "@/server/queries/admin.queries";

export default async function AdminStudentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const admin = await requireAdminUser();
  if (!admin) {
    redirect("/login");
  }

  const { id } = await params;
  const student = await getAdminStudentDetail(admin.collegeId, id);
  if (!student) {
    notFound();
  }

  return (
    <AppShell initialRole="ADMIN" pageTitle={student.name}>
      <div className="space-y-6 max-w-4xl">
        <Link
          href="/admin/students"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Verification Desk
        </Link>

        <div className="bg-white rounded-xl border border-[#E2E8F0] p-6 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-mono font-semibold text-[#2563EB]">
              {student.rollNo} • {student.branch} • Batch {student.batch}
            </div>
            <h1 className="text-xl font-bold text-[#0F172A] mt-0.5">
              {student.name}
            </h1>
            <div className="text-xs text-slate-500 mt-0.5">{student.email}</div>
          </div>

          {student.isVerified ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1 text-xs font-bold self-start sm:self-auto">
              <Lock className="h-3.5 w-3.5" />
              Verified ({student.verifiedAt})
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 px-3 py-1 text-xs font-bold self-start sm:self-auto">
              <ShieldCheck className="h-3.5 w-3.5" />
              Pending Verification
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div className="bg-white p-4 rounded-xl border border-[#E2E8F0]">
            <div className="text-slate-500">CGPA</div>
            <div className="text-xl font-bold font-mono text-emerald-700 mt-1">
              {student.cgpa.toFixed(2)}
            </div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-[#E2E8F0]">
            <div className="text-slate-500">Active Backlogs</div>
            <div className="text-xl font-bold font-mono text-slate-900 mt-1">
              {student.activeBacklogs}
            </div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-[#E2E8F0]">
            <div className="text-slate-500">10th / 12th</div>
            <div className="text-base font-bold font-mono text-slate-900 mt-1">
              {student.tenthPercentage} / {student.twelfthPercentage}
            </div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-[#E2E8F0]">
            <div className="text-slate-500">Placement Status</div>
            <div className="text-base font-bold font-mono text-slate-900 mt-1">
              {student.placementStatus}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#E2E8F0] p-5 space-y-3 text-xs">
          <h2 className="text-sm font-bold text-[#0F172A]">
            Uploaded Resumes ({student.resumes.length})
          </h2>
          {student.resumes.length === 0 ? (
            <p className="text-slate-500">No resumes uploaded yet.</p>
          ) : (
            student.resumes.map((r) => (
              <div
                key={r.id}
                className="flex items-center justify-between p-3 rounded-lg border border-slate-200 bg-[#F8FAFC]"
              >
                <span className="font-semibold">
                  Resume v{r.version} • {r.createdAt}
                </span>
                <a
                  href={r.fileKey}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#2563EB] font-semibold hover:underline"
                >
                  Open PDF <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            ))
          )}
        </div>
      </div>
    </AppShell>
  );
}
