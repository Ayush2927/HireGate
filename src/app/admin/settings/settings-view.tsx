"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import {
  UserPlus,
  CheckCircle2,
  AlertCircle,
  Copy,
  RefreshCw,
  KeyRound,
  PauseCircle,
  PlayCircle,
  Link2,
} from "lucide-react";
import {
  createStaffUserAction,
  regenerateJoinCodeAction,
  toggleJoinEnabledAction,
} from "@/server/actions/admin.actions";
import type { AdminCompanyItem } from "@/server/queries/admin.queries";

interface StaffMember {
  id: string;
  name: string;
  email: string;
  role: string;
  companyName: string | null;
  createdAt: string;
}

export function AdminSettingsView({
  domain,
  joinCode: initialJoinCode,
  joinEnabled: initialJoinEnabled,
  collegeName,
  companies,
  initialStaff,
}: {
  domain: string;
  joinCode: string;
  joinEnabled: boolean;
  collegeName: string;
  companies: AdminCompanyItem[];
  initialStaff: StaffMember[];
}) {
  const router = useRouter();
  const [joinCode, setJoinCode] = useState(initialJoinCode);
  const [joinEnabled, setJoinEnabled] = useState(initialJoinEnabled);
  const [codeBusy, setCodeBusy] = useState(false);
  const [copiedField, setCopiedField] = useState<"code" | "link" | null>(null);
  const [codeError, setCodeError] = useState<string | null>(null);
  const [codeSuccess, setCodeSuccess] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"COORDINATOR" | "RECRUITER" | "ADMIN">(
    "COORDINATOR"
  );
  const [companyId, setCompanyId] = useState(companies[0]?.id ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const copyText = async (text: string, field: "code" | "link") => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 1800);
    } catch {
      setCodeError("Could not copy to clipboard.");
    }
  };

  const handleRegenerate = async () => {
    setCodeError(null);
    setCodeSuccess(null);
    setCodeBusy(true);
    const res = await regenerateJoinCodeAction();
    setCodeBusy(false);

    if (!res.success) {
      setCodeError(res.error);
      return;
    }

    setJoinCode(res.joinCode);
    setCodeSuccess(`New join code generated: ${res.joinCode}. The old code is now invalid.`);
    router.refresh();
  };

  const handleToggleJoin = async () => {
    setCodeError(null);
    setCodeSuccess(null);
    setCodeBusy(true);
    const next = !joinEnabled;
    const res = await toggleJoinEnabledAction(next);
    setCodeBusy(false);

    if (!res.success) {
      setCodeError(res.error);
      return;
    }

    setJoinEnabled(res.joinEnabled);
    setCodeSuccess(
      res.joinEnabled
        ? "Student signups via join code are now enabled."
        : "Student signups via join code are now paused."
    );
    router.refresh();
  };

  const handleProvision = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setSubmitting(true);

    const res = await createStaffUserAction({
      name,
      email,
      password,
      role,
      companyId: role === "RECRUITER" ? companyId : undefined,
    });

    setSubmitting(false);

    if (!res.success) {
      setErrorMsg(res.error);
      return;
    }

    setName("");
    setEmail("");
    setPassword("");
    setSuccessMsg(`${role} account created and logged to audit trail.`);
    router.refresh();
  };

  const inviteUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/register?code=${joinCode}`
      : `/register?code=${joinCode}`;

  return (
    <AppShell initialRole="ADMIN" pageTitle="Settings & User Provisioning">
      <div className="space-y-6 max-w-4xl">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">
            Institutional Settings &amp; Staff Provisioning
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] mt-0.5">
            Share your College Join Code with students and provision staff accounts — any valid email works.
          </p>
        </div>

        {/* College Join Code & Invite Link Card */}
        <div className="bg-white rounded-xl border border-[#E2E8F0] p-6 shadow-2xs space-y-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-[#2563EB]" />
              <div>
                <h2 className="text-sm font-bold text-[#0F172A]">
                  Student Join Code ({collegeName})
                </h2>
                <p className="text-[11px] text-slate-500">
                  Students enter this code at signup with any email (Gmail, Outlook, or college mail). You still verify their Roll No &amp; marks before they can apply.
                </p>
              </div>
            </div>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                joinEnabled
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  : "bg-amber-50 text-amber-700 border border-amber-200"
              }`}
            >
              {joinEnabled ? "Open" : "Paused"}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Join Code
              </label>
              <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
                <input
                  type="text"
                  readOnly
                  value={joinCode}
                  className="min-w-0 flex-1 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 font-mono text-sm font-bold tracking-wider text-slate-900"
                />
                <button
                  type="button"
                  onClick={() => copyText(joinCode, "code")}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Copy className="h-3.5 w-3.5" />
                  {copiedField === "code" ? "Copied" : "Copy"}
                </button>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Shareable Invite Link
              </label>
              <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
                <input
                  type="text"
                  readOnly
                  value={`/register?code=${joinCode}`}
                  className="min-w-0 flex-1 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 font-mono text-slate-700 truncate"
                />
                <button
                  type="button"
                  onClick={() => copyText(inviteUrl, "link")}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 py-2 font-semibold text-white hover:bg-blue-700"
                >
                  <Link2 className="h-3.5 w-3.5" />
                  {copiedField === "link" ? "Copied" : "Copy Link"}
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="text-[11px] text-slate-500">
              {domain ? `Optional domain label: @${domain}` : "No email domain restriction enabled."}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={codeBusy}
                onClick={handleToggleJoin}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
              >
                {joinEnabled ? (
                  <>
                    <PauseCircle className="h-3.5 w-3.5 text-amber-600" />
                    Pause Signups
                  </>
                ) : (
                  <>
                    <PlayCircle className="h-3.5 w-3.5 text-emerald-600" />
                    Resume Signups
                  </>
                )}
              </button>
              <button
                type="button"
                disabled={codeBusy}
                onClick={handleRegenerate}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${codeBusy ? "animate-spin" : ""}`} />
                Regenerate Code
              </button>
            </div>
          </div>

          {codeError && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 font-medium text-rose-700 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{codeError}</span>
            </div>
          )}

          {codeSuccess && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2 font-medium text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{codeSuccess}</span>
            </div>
          )}
        </div>

        {/* Provision Staff Form */}
        <form
          onSubmit={handleProvision}
          className="bg-white rounded-xl border border-[#E2E8F0] p-6 shadow-2xs space-y-4 text-xs"
        >
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <UserPlus className="h-4 w-4 text-[#2563EB]" />
            <h2 className="text-sm font-bold text-[#0F172A]">
              Provision Coordinator / Recruiter / Admin
            </h2>
          </div>

          {errorMsg && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 font-medium text-rose-700 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 font-medium text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Role
              </label>
              <select
                aria-label="Account role"
                value={role}
                onChange={(e) =>
                  setRole(
                    e.target.value as "COORDINATOR" | "RECRUITER" | "ADMIN"
                  )
                }
                className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 font-semibold"
              >
                <option value="COORDINATOR">COORDINATOR (Scoped to Assigned Drives)</option>
                <option value="RECRUITER">RECRUITER (Scoped to Company)</option>
                <option value="ADMIN">ADMIN / TPO (Full College Workspace)</option>
              </select>
            </div>

            {role === "RECRUITER" && (
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Assigned Company
                </label>
                <select
                  aria-label="Assigned company"
                  value={companyId}
                  onChange={(e) => setCompanyId(e.target.value)}
                  className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2"
                >
                  {companies.length === 0 ? (
                    <option value="">Add a company on Companies page first</option>
                  ) : (
                    companies.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))
                  )}
                </select>
              </div>
            )}

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Sneha Choudhary"
                className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={
                  role === "RECRUITER"
                    ? "recruiter@google.com"
                    : "name@example.com"
                }
                className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Initial Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting || (role === "RECRUITER" && !companyId)}
              className="rounded-lg bg-[#2563EB] px-4 py-2 font-semibold text-white hover:bg-blue-700 transition disabled:opacity-60"
            >
              {submitting ? "Creating..." : `Create ${role} Account`}
            </button>
          </div>
        </form>

        <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-2xs overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-100 text-sm font-bold text-[#0F172A]">
            Provisioned Staff &amp; Recruiter Accounts ({initialStaff.length})
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100">
                <tr>
                  <th className="py-2.5 px-4">Name</th>
                  <th className="py-2.5 px-4">Email</th>
                  <th className="py-2.5 px-4">Role</th>
                  <th className="py-2.5 px-4">Company Scope</th>
                  <th className="py-2.5 px-4">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {initialStaff.map((u) => (
                  <tr key={u.id}>
                    <td className="py-2.5 px-4 font-semibold text-slate-900">
                      {u.name}
                    </td>
                    <td className="py-2.5 px-4 font-mono text-slate-600">
                      {u.email}
                    </td>
                    <td className="py-2.5 px-4">
                      <span className="rounded bg-blue-50 text-[#2563EB] px-2 py-0.5 font-mono text-[11px] font-bold">
                        {u.role}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-slate-600">
                      {u.companyName || "—"}
                    </td>
                    <td className="py-2.5 px-4 text-slate-500">
                      {u.createdAt}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
