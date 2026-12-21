"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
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
  const router = useRouter();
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

      router.push(role.target);
      router.refresh();
    } catch {
      setErrorMsg("Unable to sign in right now. Please use the Sign In page.");
      setLoadingRole(null);
    }
  };

  return (
    <div className="rounded-2xl border border-white/15 bg-[#0C172B]/85 p-6 shadow-2xl backdrop-blur-md">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-white">
            One-Click Demo Access
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Jump straight into any portal — no signup required.
          </p>
        </div>
        <span className="rounded-full border border-blue-400/30 bg-blue-500/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-blue-300">
          Live Demo
        </span>
      </div>

      {errorMsg && (
        <div className="mb-3 flex items-center gap-2 rounded-lg border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="space-y-2.5">
        {DEMO_ROLES.map((role) => {
          const Icon = role.icon;
          const busy = loadingRole === role.id;
          return (
            <button
              key={role.id}
              type="button"
              disabled={loadingRole !== null}
              onClick={() => handleDemoSignIn(role)}
              className="group flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-left transition hover:border-blue-400/50 hover:bg-blue-500/10 disabled:opacity-60"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#2563EB]/20 text-blue-300 ring-1 ring-blue-400/25">
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-white">
                    {role.label}
                  </div>
                  <div className="text-[11px] text-slate-400">{role.desc}</div>
                </div>
              </div>
              {busy ? (
                <Loader2 className="h-4 w-4 animate-spin text-blue-300" />
              ) : (
                <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-blue-300" />
              )}
            </button>
          );
        })}
      </div>

      <p className="mt-4 text-center text-[11px] text-slate-400">
        Demo password for seeded accounts:{" "}
        <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-slate-200">
          password123
        </code>
      </p>
    </div>
  );
}
