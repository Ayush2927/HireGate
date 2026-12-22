"use client";

import React, { useState } from "react";
import { signIn } from "next-auth/react";
import {
  GraduationCap,
  Building2,
  Briefcase,
  Users,
  ArrowRight,
  Loader2,
  AlertCircle,
} from "lucide-react";

type RoleId = "STUDENT" | "ADMIN" | "COORDINATOR" | "RECRUITER";

const DEMO_ROLES: {
  id: RoleId;
  label: string;
  desc: string;
  email: string;
  target: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: "STUDENT",
    label: "Student",
    desc: "Drives, eligibility & AI resume scorer",
    email: "ayush@college.edu",
    target: "/student/dashboard",
    icon: GraduationCap,
  },
  {
    id: "ADMIN",
    label: "Admin / TPO",
    desc: "AI JD copilot, verification & insights",
    email: "tpo.admin@college.edu",
    target: "/admin/dashboard",
    icon: Building2,
  },
  {
    id: "COORDINATOR",
    label: "Coordinator",
    desc: "Round desk, attendance & results",
    email: "coordinator@college.edu",
    target: "/coordinator/dashboard",
    icon: Users,
  },
  {
    id: "RECRUITER",
    label: "Recruiter",
    desc: "Candidate pipeline & AI interview brief",
    email: "recruiter@google.com",
    target: "/recruiter/dashboard",
    icon: Briefcase,
  },
];

export function DemoLoginCard() {
  const [loadingRole, setLoadingRole] = useState<RoleId | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleDemoSignIn = async (role: (typeof DEMO_ROLES)[number]) => {
    setErrorMsg(null);
    setLoadingRole(role.id);

    try {
      const res = await signIn("credentials", {
        email: role.email,
        password: "password123",
        redirect: false,
      });

      if (res?.error) {
        setErrorMsg(
          "Demo account not seeded yet. Run `npm run db:seed` or use Sign In."
        );
        setLoadingRole(null);
        return;
      }

      // Full navigation ensures fresh auth cookies are sent cleanly.
      window.location.assign(role.target);
    } catch {
      setErrorMsg("Unable to sign in right now. Please use the Sign In page.");
      setLoadingRole(null);
    }
  };

  return (
    <div className="rounded-2xl border border-[#304255] bg-[#101E2D]/94 p-5 sm:p-7 shadow-[0_24px_56px_rgba(11,18,32,0.32)] backdrop-blur-xl">
      <div className="mb-5 sm:mb-6 flex flex-col gap-2.5 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
        <div>
          <h2 className="text-base sm:text-lg font-bold tracking-tight text-[#F1F5F9]">
            One-Click Demo Access
          </h2>
          <p className="mt-1 text-xs sm:text-[13px] leading-relaxed text-slate-300">
            Jump straight into any portal — no signup required.
          </p>
        </div>
        <span className="w-fit shrink-0 rounded-full border border-blue-400/40 bg-blue-500/20 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-blue-200">
          Read-Only Demo
        </span>
      </div>

      {errorMsg && (
        <div className="mb-4 flex items-center gap-2 rounded-lg border border-rose-400/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="space-y-3.5">
        {DEMO_ROLES.map((role) => {
          const Icon = role.icon;
          const busy = loadingRole === role.id;
          return (
            <button
              key={role.id}
              type="button"
              disabled={loadingRole !== null}
              onClick={() => handleDemoSignIn(role)}
              className="group flex w-full items-center justify-between gap-2 rounded-xl border border-[#304255] bg-[#172536]/85 px-3.5 py-3 sm:px-4 sm:py-3.5 text-left transition hover:border-[#4B8BFF]/70 hover:bg-[#1E3148] disabled:opacity-60"
            >
              <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                <div className="flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl bg-[#22354D] text-[#7DB0FF] border border-[#304255]">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm sm:text-[15px] font-semibold text-[#F1F5F9]">
                    {role.label}
                  </div>
                  <div className="mt-0.5 text-[11px] sm:text-xs text-slate-300 truncate">
                    {role.desc}
                  </div>
                </div>
              </div>
              {busy ? (
                <Loader2 className="h-4 w-4 animate-spin text-blue-300" />
              ) : (
                <ArrowRight className="h-4 w-4 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-white" />
              )}
            </button>
          );
        })}
      </div>

      <p className="mt-6 text-center text-xs text-slate-300/90">
        Sandbox accounts are read only and isolated from real user data.
      </p>
    </div>
  );
}
