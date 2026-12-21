"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { CheckCircle2, KeyRound, AlertCircle } from "lucide-react";
import { changePasswordAction } from "@/server/actions/auth.actions";

export default function StudentSettingsPage() {
  const [saved, setSaved] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwLoading, setPwLoading] = useState(false);
  const [pwError, setPwError] = useState<string | null>(null);
  const [pwSuccess, setPwSuccess] = useState<string | null>(null);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwError(null);
    setPwSuccess(null);

    if (newPassword !== confirmPassword) {
      setPwError("New passwords do not match.");
      return;
    }

    setPwLoading(true);
    const res = await changePasswordAction({ currentPassword, newPassword });
    setPwLoading(false);

    if (!res.success) {
      setPwError(res.error);
      return;
    }

    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setPwSuccess("Password updated successfully.");
  };

  return (
    <AppShell initialRole="STUDENT" pageTitle="Settings">
      <div className="space-y-6 max-w-3xl">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">
            Account &amp; Notification Settings
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] mt-1">
            Manage drive alerts, deadline reminders, and portal preferences.
          </p>
        </div>

        <div className="bg-white rounded-xl border border-[#E2E8F0] p-6 shadow-2xs space-y-5">
          <h2 className="text-sm font-bold text-[#0F172A] border-b border-slate-100 pb-3">
            Notification Preferences
          </h2>

          <div className="space-y-3 text-xs">
            {[
              {
                label: "New Eligible Drive Alerts",
                desc: "Notify immediately when a published drive matches your verified Academic Passport.",
                checked: true,
              },
              {
                label: "Deadline Reminders (24h & 2h before close)",
                desc: "Receive reminder alerts for eligible drives closing soon.",
                checked: true,
              },
              {
                label: "Shortlist & Round Progression Updates",
                desc: "Notify when recruiters or coordinators update your round status.",
                checked: true,
              },
            ].map((item) => (
              <label
                key={item.label}
                className="flex items-start justify-between gap-4 p-3 rounded-lg bg-[#F8FAFC] border border-slate-200 cursor-pointer"
              >
                <div>
                  <div className="font-semibold text-slate-900">{item.label}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    {item.desc}
                  </div>
                </div>
                <input
                  type="checkbox"
                  defaultChecked={item.checked}
                  className="h-4 w-4 rounded border-slate-300 text-[#2563EB] mt-0.5"
                />
              </label>
            ))}
          </div>

          <div className="flex items-center justify-between pt-2">
            {saved ? (
              <span className="text-xs font-semibold text-emerald-700 flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4" /> Preferences saved
              </span>
            ) : (
              <span />
            )}
            <button
              type="button"
              onClick={() => setSaved(true)}
              className="rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 transition"
            >
              Save Preferences
            </button>
          </div>
        </div>

        <form
          onSubmit={handleChangePassword}
          className="bg-white rounded-xl border border-[#E2E8F0] p-6 shadow-2xs space-y-4"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-sm font-bold text-[#0F172A] flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-slate-500" />
              Security &amp; Password
            </h2>
            <Link
              href="/forgot-password"
              className="text-xs font-semibold text-[#2563EB] hover:underline"
            >
              Forgot password? Email reset link
            </Link>
          </div>

          {pwError && (
            <div className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{pwError}</span>
            </div>
          )}

          {pwSuccess && (
            <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{pwSuccess}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Current Password
              </label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs focus:border-[#2563EB] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                New Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs focus:border-[#2563EB] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Confirm Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs focus:border-[#2563EB] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="submit"
              disabled={pwLoading}
              className="rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50 transition"
            >
              {pwLoading ? "Updating..." : "Update Password"}
            </button>
          </div>
        </form>
      </div>
    </AppShell>
  );
}

