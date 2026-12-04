import React from "react";
import { redirect } from "next/navigation";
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

  const [companies, staff] = await Promise.all([
    getAdminCompaniesList(admin.collegeId),
    getAdminStaffList(admin.collegeId),
  ]);

  const domain = process.env.COLLEGE_EMAIL_DOMAIN || "college.edu";

  return (
    <AdminSettingsView
      domain={domain}
      companies={companies}
      initialStaff={staff}
    />
  );
}
