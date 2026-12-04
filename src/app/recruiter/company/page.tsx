import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Building2, ExternalLink, Briefcase, Users, Award } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import {
  getRecruiterWorkspaceData,
  requireRecruiterUser,
} from "@/server/queries/recruiter.queries";

export default async function RecruiterCompanyPage() {
  const user = await requireRecruiterUser();
  if (!user) {
    redirect("/login");
  }

  const data = await getRecruiterWorkspaceData(user.collegeId, user.companyId);

  const totalApplicants = data.drives.reduce((acc, d) => acc + d.applicantCount, 0);
  const totalOffered = data.drives.reduce((acc, d) => acc + d.offeredCount, 0);

  return (
    <AppShell
      initialRole="RECRUITER"
      pageTitle="Company Profile"
    >
      <div className="space-y-6">
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-900 text-white">
                <Building2 className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  {data.companyName ?? "Campus Recruiting Partner"}
                </h2>
                <p className="mt-0.5 text-sm text-slate-500">
                  Signed in as {user.name} ({user.email})
                </p>
                {data.companyWebsite && (
                  <a
                    href={data.companyWebsite}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-700"
                  >
                    <span>{data.companyWebsite}</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>

            <div className="flex gap-6 text-right">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                  Active Drives
                </p>
                <p className="mt-1 text-2xl font-semibold text-slate-900">
                  {data.drives.length}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                  Applicants
                </p>
                <p className="mt-1 text-2xl font-semibold text-slate-900">
                  {totalApplicants}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                  Offers Made
                </p>
                <p className="mt-1 text-2xl font-semibold text-emerald-600">
                  {totalOffered}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
            <h3 className="text-base font-semibold text-slate-900">
              Campus Placement Drives
            </h3>
            <Link
              href="/recruiter/dashboard"
              className="text-sm font-medium text-blue-600 hover:text-blue-700"
            >
              Open Candidate Workspace →
            </Link>
          </div>

          {data.drives.length === 0 ? (
            <div className="px-6 py-12 text-center text-sm text-slate-500">
              No placement drives found for your company yet.
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {data.drives.map((drive) => (
                <div
                  key={drive.id}
                  className="flex flex-wrap items-center justify-between gap-4 px-6 py-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5">
                      <Briefcase className="h-4 w-4 text-slate-400" />
                      <span className="font-medium text-slate-900">
                        {drive.title}
                      </span>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                        {drive.tier}
                      </span>
                      <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700">
                        {drive.status}
                      </span>
                    </div>
                    <p className="text-sm text-slate-500">
                      {drive.companyName} · {drive.ctcFormatted} · Deadline:{" "}
                      {drive.deadlineLabel}
                    </p>
                  </div>

                  <div className="flex items-center gap-6 text-sm text-slate-600">
                    <div className="flex items-center gap-1.5">
                      <Users className="h-4 w-4 text-slate-400" />
                      <span>{drive.applicantCount} applied</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Award className="h-4 w-4 text-emerald-500" />
                      <span>
                        {drive.shortlistedCount} shortlisted · {drive.offeredCount}{" "}
                        offered
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
