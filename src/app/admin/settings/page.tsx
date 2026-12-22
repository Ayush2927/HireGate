import React from "react";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/server/db";
import { colleges } from "@/server/db/schema";
import {
  getAdminCompaniesList,
  getAdminStaffList,
  requireAdminUser,
} from "@/server/queries/admin.queries";
import { AdminSettingsView } from "./settings-view";

export default async function AdminSettingsPage() {
  const admin = await requireAdminUser();
  if (!admin) {
    redirect("/login");
  }

  const [companies, staff, college] = await Promise.all([
    getAdminCompaniesList(admin.collegeId),
    getAdminStaffList(admin.collegeId),
    db.query.colleges.findFirst({
      where: eq(colleges.id, admin.collegeId),
      columns: { emailDomain: true, name: true, joinCode: true, joinEnabled: true },
    }),
  ]);

  const domain = college?.emailDomain || "";
  const joinCode = college?.joinCode || "DEMO-2026";
  const joinEnabled = college?.joinEnabled ?? true;

  return (
    <AdminSettingsView
      domain={domain}
      joinCode={joinCode}
      joinEnabled={joinEnabled}
      collegeName={college?.name ?? "Your Institution"}
      companies={companies}
      initialStaff={staff}
    />
  );
}
