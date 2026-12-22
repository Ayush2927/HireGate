"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  XCircle,
  ExternalLink,
  AlertCircle,
  Building2,
  ArrowLeft,
} from "lucide-react";
import { HireGateLogo } from "@/components/brand/hiregate-logo";
import {
  approveCollegeRequestAction,
  rejectCollegeRequestAction,
} from "@/server/actions/college-request.actions";

interface RequestItem {
  id: string;
  collegeName: string;
  applicantName: string;
  applicantEmail: string;
  proofUrl: string | null;
  notes: string | null;
  status: string;
  createdAt: string;
}

interface CollegeItem {
  id: string;
  name: string;
  joinCode: string;
  joinEnabled: boolean;
  emailDomain: string | null;
  createdAt: string;
}

export function SuperAdminView({
  requests,
  colleges,
}: {
  requests: RequestItem[];
  colleges: CollegeItem[];
}) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  const handleApprove = async (req: RequestItem) => {
    setMsg(null);
    setBusyId(req.id);
    const res = await approveCollegeRequestAction(req.id);
    setBusyId(null);

    if (!res.success) {
      setMsg({ type: "err", text: res.error });
      return;
    }

    setMsg({
      type: "ok",
      text: `Approved ${req.collegeName}. Join code: ${res.joinCode}. Setup email sent to ${req.applicantEmail}.`,
    });
    router.refresh();
  };

  const handleReject = async (req: RequestItem) => {
    setMsg(null);
    setBusyId(req.id);
    const res = await rejectCollegeRequestAction(req.id);
    setBusyId(null);

    if (!res.success) {
      setMsg({ type: "err", text: res.error });
      return;
    }

    setMsg({ type: "ok", text: `Rejected request for ${req.collegeName}.` });
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-sans">
      <header className="border-b border-[#E2E8F0] bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <HireGateLogo size="sm" variant="dark" />
            <span className="rounded-full bg-slate-900 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
              Super Admin
            </span>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Home
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">
            College Workspace Approvals
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] mt-0.5">
            Verify authorized Placement Officers before activating their college workspace and Join Code.
          </p>
        </div>

        {msg && (
          <div
            className={`rounded-xl border px-4 py-3 text-xs font-medium flex items-center gap-2 ${
              msg.type === "ok"
                ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                : "border-rose-200 bg-rose-50 text-rose-700"
            }`}
          >
            {msg.type === "ok" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{msg.text}</span>
          </div>
        )}

        {/* Requests Table */}
        <div className="rounded-xl border border-[#E2E8F0] bg-white shadow-2xs overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-100 text-sm font-bold text-[#0F172A]">
            Workspace Requests ({requests.length})
          </div>
          {requests.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              No college workspace requests yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100">
                  <tr>
                    <th className="py-2.5 px-4">College</th>
                    <th className="py-2.5 px-4">Applicant</th>
                    <th className="py-2.5 px-4">Proof</th>
                    <th className="py-2.5 px-4">Status</th>
                    <th className="py-2.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {requests.map((r) => (
                    <tr key={r.id}>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-900">
                          {r.collegeName}
                        </div>
                        {r.notes && (
                          <div className="text-[11px] text-slate-500 mt-0.5 max-w-xs truncate">
                            {r.notes}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-slate-900">
                          {r.applicantName}
                        </div>
                        <div className="font-mono text-[11px] text-slate-500">
                          {r.applicantEmail}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        {r.proofUrl ? (
                          <a
                            href={r.proofUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 font-semibold text-[#2563EB] hover:underline"
                          >
                            <span>View link</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                            r.status === "APPROVED"
                              ? "bg-emerald-50 text-emerald-700"
                              : r.status === "REJECTED"
                              ? "bg-rose-50 text-rose-700"
                              : "bg-amber-50 text-amber-700"
                          }`}
                        >
                          {r.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        {r.status === "PENDING" ? (
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              disabled={busyId === r.id}
                              onClick={() => handleApprove(r)}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Approve
                            </button>
                            <button
                              type="button"
                              disabled={busyId === r.id}
                              onClick={() => handleReject(r)}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              Reject
                            </button>
                          </div>
                        ) : (
                          <span className="text-slate-400">{r.createdAt}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Active Colleges Table */}
        <div className="rounded-xl border border-[#E2E8F0] bg-white shadow-2xs overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-100 flex items-center gap-2 text-sm font-bold text-[#0F172A]">
            <Building2 className="h-4 w-4 text-[#2563EB]" />
            <span>Active College Workspaces ({colleges.length})</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100">
                <tr>
                  <th className="py-2.5 px-4">College Name</th>
                  <th className="py-2.5 px-4">Join Code</th>
                  <th className="py-2.5 px-4">Signups</th>
                  <th className="py-2.5 px-4">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {colleges.map((c) => (
                  <tr key={c.id}>
                    <td className="py-2.5 px-4 font-semibold text-slate-900">
                      {c.name}
                    </td>
                    <td className="py-2.5 px-4 font-mono font-bold text-[#2563EB]">
                      {c.joinCode}
                    </td>
                    <td className="py-2.5 px-4">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                          c.joinEnabled
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {c.joinEnabled ? "Open" : "Paused"}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-slate-500">{c.createdAt}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
