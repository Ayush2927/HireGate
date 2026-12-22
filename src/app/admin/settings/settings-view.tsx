"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { UserPlus, CheckCircle2, AlertCircle } from "lucide-react";
import {
  createStaffUserAction,
  updateCollegeDomainAction,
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
  collegeName,
  companies,
  initialStaff,
}: {
  domain: string;
  collegeName: string;
  companies: AdminCompanyItem[];
  initialStaff: StaffMember[];
}) {
  const router = useRouter();
  const [domainInput, setDomainInput] = useState(domain);
  const [savingDomain, setSavingDomain] = useState(false);
  const [domainError, setDomainError] = useState<string | null>(null);
  const [domainSuccess, setDomainSuccess] = useState<string | null>(null);
  const activeDomain = domainInput.replace(/^@+/, "").trim().toLowerCase() || domain;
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

  const handleSaveDomain = async (e: React.FormEvent) => {
    e.preventDefault();
    setDomainError(null);
    setDomainSuccess(null);
    setSavingDomain(true);

    const res = await updateCollegeDomainAction(domainInput);
    setSavingDomain(false);

    if (!res.success) {
      setDomainError(res.error);
      return;
    }

    setDomainInput(res.emailDomain);
    setDomainSuccess(
      `Allowed domain updated to @${res.emailDomain}. New students and staff can now use it.`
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

  return (
    <AppShell initialRole="ADMIN" pageTitle="Settings & User Provisioning">
      <div className="space-y-6 max-w-4xl">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">
            Institutional Settings &amp; Staff Provisioning
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] mt-0.5">
            Create Coordinator, Recruiter, and Admin accounts with strict RBAC isolation.
          </p>
        </div>

        <form
          onSubmit={handleSaveDomain}
          className="bg-white rounded-xl border border-[#E2E8F0] p-6 shadow-2xs space-y-4 text-xs"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Allowed Student / Staff Domain ({collegeName})
              </label>
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-slate-400">
                    @
                  </span>
                  <input
                    type="text"
                    required
                    value={domainInput}
                    onChange={(e) =>
                      setDomainInput(e.target.value.replace(/^@+/, ""))
                    }
                    placeholder="yourcollege.edu.in"
                    className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] pl-7 pr-3 py-2 font-mono text-slate-800 focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={savingDomain}
                  className="shrink-0 rounded-lg bg-[#2563EB] px-4 py-2 font-semibold text-white hover:bg-blue-700 transition disabled:opacity-60"
                >
                  {savingDomain ? "Saving..." : "Save"}
                </button>
              </div>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Recruiter Domain Policy
              </label>
              <input
                type="text"
                readOnly
                value="Corporate emails allowed (scoped to Company)"
                className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-slate-700"
              />
            </div>
          </div>

          {domainError && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 font-medium text-rose-700 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{domainError}</span>
            </div>
          )}

          {domainSuccess && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2 font-medium text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{domainSuccess}</span>
            </div>
          )}
        </form>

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
                <option value="COORDINATOR">COORDINATOR (@{activeDomain})</option>
                <option value="RECRUITER">RECRUITER (Corporate Email)</option>
                <option value="ADMIN">ADMIN / TPO (@{activeDomain})</option>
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
                    : `coordinator@${activeDomain}`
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
                      {u.companyName ?? "Campus-wide"}
                    </td>
                    <td className="py-2.5 px-4 font-mono text-slate-500">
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
