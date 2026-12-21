import React from "react";
import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { Bell, Building2, MapPin, User, Clock } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { db } from "@/server/db";
import { drives, notifications } from "@/server/db/schema";
import { getCurrentUser } from "@/server/auth/session";

export default async function StudentNotificationsPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== "STUDENT") {
    redirect("/login");
  }

  const rows = await db.query.notifications.findMany({
    where: eq(notifications.userId, user.id),
    orderBy: [desc(notifications.sentAt)],
    limit: 50,
  });

  // Backfill company/drive name for older notifications created before sender/company were stored
  const driveIds = Array.from(
    new Set(
      rows
        .map((r) => (r.payload as { driveId?: string } | null)?.driveId)
        .filter((id): id is string => Boolean(id))
    )
  );

  const driveLookup = new Map<string, { companyName: string; driveTitle: string }>();
  for (const driveId of driveIds) {
    const d = await db.query.drives.findFirst({
      where: eq(drives.id, driveId),
      with: { company: true },
    });
    if (d) {
      driveLookup.set(driveId, {
        companyName: d.company.name,
        driveTitle: d.title,
      });
    }
  }

  return (
    <AppShell initialRole="STUDENT" pageTitle="Notifications">
      <div className="space-y-6 max-w-4xl">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">
            Notifications &amp; Announcements
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] mt-0.5">
            Full details of coordinator broadcasts, venue updates, and drive alerts.
          </p>
        </div>

        {rows.length === 0 ? (
          <div className="rounded-xl border border-[#E2E8F0] bg-white py-14 text-center">
            <Bell className="mx-auto h-8 w-8 text-slate-300 mb-2" />
            <p className="text-sm font-semibold text-slate-700">
              No notifications yet
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Announcements from placement coordinators will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {rows.map((n) => {
              const p = (n.payload ?? {}) as {
                driveId?: string;
                title?: string;
                venue?: string;
                message?: string;
                companyName?: string;
                driveTitle?: string;
                senderName?: string;
                senderEmail?: string;
              };
              const fallback = p.driveId ? driveLookup.get(p.driveId) : undefined;
              const companyName = p.companyName ?? fallback?.companyName ?? null;
              const driveTitle = p.driveTitle ?? fallback?.driveTitle ?? null;

              return (
                <div
                  key={n.id}
                  className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-2xs space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-sm font-bold text-[#0F172A]">
                          {p.title || n.type.replace(/_/g, " ")}
                        </h2>
                        {companyName && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#2563EB]">
                            <Building2 className="h-3 w-3" />
                            {companyName}
                          </span>
                        )}
                      </div>
                      {driveTitle && (
                        <p className="text-xs font-medium text-slate-500">
                          Drive: {driveTitle}
                        </p>
                      )}
                    </div>

                    <span className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-400">
                      <Clock className="h-3.5 w-3.5" />
                      {n.sentAt.toLocaleString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>

                  {p.message && (
                    <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-wrap rounded-lg bg-[#F8FAFC] border border-slate-100 p-3.5">
                      {p.message}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[11px] text-slate-500 pt-1">
                    {p.venue && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-slate-400" />
                        <span>Venue:</span>
                        <strong className="text-slate-700">{p.venue}</strong>
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1">
                      <User className="h-3.5 w-3.5 text-slate-400" />
                      <span>From:</span>
                      <strong className="text-slate-700">
                        {p.senderName
                          ? `${p.senderName}${p.senderEmail ? ` (${p.senderEmail})` : ""}`
                          : "Placement Coordinator"}
                      </strong>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
