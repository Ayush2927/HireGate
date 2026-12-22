import React from "react";
import { redirect } from "next/navigation";
import { desc } from "drizzle-orm";
import { db } from "@/server/db";
import { collegeRequests, colleges } from "@/server/db/schema";
import { getCurrentUser } from "@/server/auth/session";
import { SuperAdminView } from "./super-admin-view";

export default async function SuperAdminPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  if (user.role !== "SUPER_ADMIN") {
    redirect("/");
  }

  const [requests, allColleges] = await Promise.all([
    db.query.collegeRequests.findMany({
      orderBy: [desc(collegeRequests.createdAt)],
    }),
    db.query.colleges.findMany({
      orderBy: [desc(colleges.createdAt)],
    }),
  ]);

  return (
    <SuperAdminView
      requests={requests.map((r) => ({
        id: r.id,
        collegeName: r.collegeName,
        applicantName: r.applicantName,
        applicantEmail: r.applicantEmail,
        proofUrl: r.proofUrl,
        notes: r.notes,
        status: r.status,
        createdAt: r.createdAt.toISOString().slice(0, 10),
      }))}
      colleges={allColleges.map((c) => ({
        id: c.id,
        name: c.name,
        joinCode: c.joinCode,
        joinEnabled: c.joinEnabled,
        emailDomain: c.emailDomain,
        createdAt: c.createdAt.toISOString().slice(0, 10),
      }))}
    />
  );
}
