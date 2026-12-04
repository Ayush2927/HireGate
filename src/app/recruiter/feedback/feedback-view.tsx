"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { Award, CheckCircle2, XCircle, AlertCircle } from "lucide-react";
import { updateCandidateStatusAction } from "@/server/actions/recruiter.actions";
import type { RecruiterCandidateItem } from "@/server/queries/recruiter.queries";

export function RecruiterFeedbackView({
  companyName,
  candidates,
}: {
  companyName: string | null;
  candidates: RecruiterCandidateItem[];
}) {
  const router = useRouter();
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleDecision = async (
    applicationId: string,
    status: "SHORTLISTED" | "REJECTED" | "OFFERED"
  ) => {
    setErrorMsg(null);
    setUpdatingId(applicationId);
    const res = await updateCandidateStatusAction({ applicationId, status });
    setUpdatingId(null);

    if (!res.success) {
      setErrorMsg(res.error);
      return;
    }

    router.refresh();
  };

  return (
    <AppShell
      initialRole="RECRUITER"
      pageTitle="Candidate Decisions"
    >
      <div className="space-y-6">
        {errorMsg && (
          <div className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="rounded-xl border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-6 py-4">
            <h2 className="text-base font-semibold text-slate-900">
              Applicant Evaluation & Decision Log
            </h2>
          </div>

          {candidates.length === 0 ? (
            <div className="px-6 py-12 text-center text-sm text-slate-500">
              No applicants to evaluate yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-6 py-3 font-medium">Candidate</th>
                    <th className="px-6 py-3 font-medium">Drive</th>
                    <th className="px-6 py-3 font-medium">CGPA</th>
                    <th className="px-6 py-3 font-medium">Current Status</th>
                    <th className="px-6 py-3 font-medium text-right">
                      Record Decision
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {candidates.map((c) => {
                    const busy = updatingId === c.applicationId;
                    return (
                      <tr key={c.applicationId} className="hover:bg-slate-50">
                        <td className="px-6 py-4">
                          <Link
                            href={`/recruiter/candidates/${c.studentUserId}`}
                            className="font-medium text-slate-900 hover:text-blue-600"
                          >
                            {c.name}
                          </Link>
                          <p className="text-xs text-slate-500">
                            {c.rollNo} · {c.branch}
                          </p>
                        </td>
                        <td className="px-6 py-4 text-slate-700">
                          {c.driveTitle}
                        </td>
                        <td className="px-6 py-4 text-slate-700">
                          {c.cgpa.toFixed(2)}
                        </td>
                        <td className="px-6 py-4">
                          <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                            {c.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              disabled={busy || c.status === "SHORTLISTED"}
                              onClick={() =>
                                handleDecision(c.applicationId, "SHORTLISTED")
                              }
                              className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700 hover:bg-blue-100 disabled:opacity-50"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Shortlist
                            </button>
                            <button
                              type="button"
                              disabled={busy || c.status === "OFFERED"}
                              onClick={() =>
                                handleDecision(c.applicationId, "OFFERED")
                              }
                              className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-100 disabled:opacity-50"
                            >
                              <Award className="h-3.5 w-3.5" />
                              Offer
                            </button>
                            <button
                              type="button"
                              disabled={busy || c.status === "REJECTED"}
                              onClick={() =>
                                handleDecision(c.applicationId, "REJECTED")
                              }
                              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              Reject
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
