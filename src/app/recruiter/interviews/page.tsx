import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Calendar, Users, ExternalLink } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import {
  getRecruiterWorkspaceData,
  requireRecruiterUser,
} from "@/server/queries/recruiter.queries";

export default async function RecruiterInterviewsPage() {
  const user = await requireRecruiterUser();
  if (!user) {
    redirect("/login");
  }

  const data = await getRecruiterWorkspaceData(user.collegeId, user.companyId);
  const interviewQueue = data.candidates.filter(
    (c) => c.status === "SHORTLISTED" || c.status === "OFFERED"
  );

  return (
    <AppShell
      initialRole="RECRUITER"
      pageTitle="Interview Queue"
    >
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Ready for Interview
            </p>
            <p className="mt-2 text-2xl font-semibold text-slate-900">
              {interviewQueue.filter((c) => c.status === "SHORTLISTED").length}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Offers Extended
            </p>
            <p className="mt-2 text-2xl font-semibold text-emerald-600">
              {interviewQueue.filter((c) => c.status === "OFFERED").length}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Active Drives
            </p>
            <p className="mt-2 text-2xl font-semibold text-slate-900">
              {data.drives.length}
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-slate-400" />
              <h2 className="text-base font-semibold text-slate-900">
                Shortlisted Candidates
              </h2>
            </div>
            <Link
              href="/recruiter/feedback"
              className="text-sm font-medium text-blue-600 hover:text-blue-700"
            >
              Record Decisions →
            </Link>
          </div>

          {interviewQueue.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <Users className="mx-auto h-8 w-8 text-slate-300" />
              <p className="mt-2 text-sm text-slate-500">
                No candidates are currently shortlisted. Shortlist applicants from
                the Recruiter Dashboard to see them here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-6 py-3 font-medium">Candidate</th>
                    <th className="px-6 py-3 font-medium">Drive</th>
                    <th className="px-6 py-3 font-medium">Branch & CGPA</th>
                    <th className="px-6 py-3 font-medium">Status</th>
                    <th className="px-6 py-3 font-medium text-right">Profile</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {interviewQueue.map((c) => (
                    <tr key={c.applicationId} className="hover:bg-slate-50">
                      <td className="px-6 py-4">
                        <p className="font-medium text-slate-900">{c.name}</p>
                        <p className="text-xs text-slate-500">{c.rollNo}</p>
                      </td>
                      <td className="px-6 py-4 text-slate-700">
                        {c.driveTitle}
                      </td>
                      <td className="px-6 py-4 text-slate-700">
                        {c.branch} · {c.cgpa.toFixed(2)}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            c.status === "OFFERED"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-blue-50 text-blue-700"
                          }`}
                        >
                          {c.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link
                          href={`/recruiter/candidates/${c.studentUserId}`}
                          className="inline-flex items-center gap-1 font-medium text-blue-600 hover:text-blue-700"
                        >
                          View
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
