import React from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { ArrowLeft, Users } from "lucide-react";
import {
  getAdminDriveDetail,
  requireAdminUser,
} from "@/server/queries/admin.queries";
import { CoordinatorAssigner } from "./coordinator-assigner";

export default async function AdminDriveDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const admin = await requireAdminUser();
  if (!admin) {
    redirect("/login");
  }

  const { id } = await params;
  const drive = await getAdminDriveDetail(admin.collegeId, id);
  if (!drive) {
    notFound();
  }

  return (
    <AppShell initialRole="ADMIN" pageTitle={drive.title}>
      <div className="space-y-6 max-w-5xl">
        <Link
          href="/admin/drives"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Placement Drives
        </Link>

        <div className="bg-white rounded-xl border border-[#E2E8F0] p-6 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-semibold text-[#2563EB]">
              {drive.companyName} • {drive.tier}
            </div>
            <h1 className="text-xl font-bold text-[#0F172A] mt-0.5">
              {drive.title}
            </h1>
            <div className="text-xs text-slate-500 mt-1 font-mono">
              {drive.ctcFormatted} • Deadline {drive.deadlineLabel} •{" "}
              {drive.eligibilitySummary}
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <span className="rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1 font-bold">
              {drive.status}
            </span>
            <div className="px-3 py-1.5 rounded-lg bg-[#F8FAFC] border border-slate-200 font-mono font-bold text-slate-900 flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5 text-slate-400" />
              {drive.applicants.length} Applicants
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 bg-white rounded-xl border border-[#E2E8F0] shadow-2xs overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-100 text-sm font-bold text-[#0F172A]">
              Applicant Roster ({drive.applicants.length})
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100">
                  <tr>
                    <th className="py-2.5 px-4">Roll No</th>
                    <th className="py-2.5 px-4">Student</th>
                    <th className="py-2.5 px-4">CGPA</th>
                    <th className="py-2.5 px-4">Stage</th>
                    <th className="py-2.5 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {drive.applicants.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="py-8 text-center text-slate-500"
                      >
                        No applications submitted yet.
                      </td>
                    </tr>
                  ) : (
                    drive.applicants.map((a) => (
                      <tr key={a.id}>
                        <td className="py-2.5 px-4 font-mono font-bold text-slate-800">
                          {a.rollNo}
                        </td>
                        <td className="py-2.5 px-4">
                          <Link
                            href={`/admin/students/${a.studentUserId}`}
                            className="font-semibold text-[#2563EB] hover:underline"
                          >
                            {a.name}
                          </Link>
                        </td>
                        <td className="py-2.5 px-4 font-mono">
                          {a.cgpa.toFixed(2)}
                        </td>
                        <td className="py-2.5 px-4 text-slate-600">
                          {a.currentRound}
                        </td>
                        <td className="py-2.5 px-4 font-mono font-semibold">
                          {a.status}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="lg:col-span-4 bg-white rounded-xl border border-[#E2E8F0] p-5 space-y-3 self-start">
            <h2 className="text-sm font-bold text-[#0F172A]">
              Assigned Coordinators
            </h2>
            <CoordinatorAssigner
              driveId={drive.id}
              coordinators={drive.coordinators}
            />
          </div>
        </div>
      </div>
    </AppShell>
  );
}
