import React from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, CheckCircle2, FileText, ExternalLink } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import {
  getRecruiterCandidateDetail,
  requireRecruiterUser,
} from "@/server/queries/recruiter.queries";
import { AiBriefPanel } from "./ai-brief-panel";

export default async function RecruiterCandidateDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireRecruiterUser();
  if (!user) {
    redirect("/login");
  }

  const { id } = await params;
  const detail = await getRecruiterCandidateDetail(
    user.collegeId,
    user.companyId,
    id
  );

  if (!detail) {
    notFound();
  }

  return (
    <AppShell
      initialRole="RECRUITER"
      pageTitle={detail.name}
    >
      <div className="space-y-6">
        <Link
          href="/recruiter/dashboard"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Candidate Pipeline
        </Link>

        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="text-xl font-semibold text-slate-900">
                  {detail.name}
                </h2>
                {detail.isVerified && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    TPO Verified
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm text-slate-500">
                {detail.email} · Roll No: {detail.rollNo} · {detail.branch}
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                CGPA
              </p>
              <p className="mt-1 text-xl font-semibold text-slate-900">
                {detail.cgpa.toFixed(2)}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Active Backlogs
              </p>
              <p className="mt-1 text-xl font-semibold text-slate-900">
                {detail.activeBacklogs}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                10th Marks
              </p>
              <p className="mt-1 text-xl font-semibold text-slate-900">
                {detail.tenthPercentage}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                12th Marks
              </p>
              <p className="mt-1 text-xl font-semibold text-slate-900">
                {detail.twelfthPercentage}
              </p>
            </div>
          </div>
        </div>

        <AiBriefPanel
          studentUserId={detail.userId}
          driveTitle={detail.applications[0]?.driveTitle ?? "Software Engineer"}
        />

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h3 className="text-base font-semibold text-slate-900">
              Uploaded Resumes
            </h3>
            {detail.resumes.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">
                No resume PDF uploaded yet.
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {detail.resumes.map((r) => (
                  <li
                    key={r.id}
                    className="flex items-center justify-between rounded-lg border border-slate-200 px-4 py-3"
                  >
                    <div className="flex items-center gap-3">
                      <FileText className="h-4 w-4 text-slate-400" />
                      <div>
                        <p className="text-sm font-medium text-slate-900">
                          Resume v{r.version}
                        </p>
                        <p className="text-xs text-slate-500">
                          Uploaded {r.createdAt}
                        </p>
                      </div>
                    </div>
                    <a
                      href={r.fileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-700"
                    >
                      View PDF
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h3 className="text-base font-semibold text-slate-900">
              Drive Applications
            </h3>
            {detail.applications.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">
                No matching applications found.
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {detail.applications.map((app) => (
                  <li
                    key={app.id}
                    className="flex items-center justify-between rounded-lg border border-slate-200 px-4 py-3"
                  >
                    <div>
                      <p className="text-sm font-medium text-slate-900">
                        {app.driveTitle}
                      </p>
                      <p className="text-xs text-slate-500">
                        {app.companyName} · Applied {app.appliedOn}
                      </p>
                    </div>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                      {app.status}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
