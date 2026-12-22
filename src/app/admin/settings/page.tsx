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
      columns: { emailDomain: true, name: true },
    }),
  ]);

  const domain =
    college?.emailDomain || process.env.COLLEGE_EMAIL_DOMAIN || "college.edu";

  return (
    <AdminSettingsView
      domain={domain}
      collegeName={college?.name ?? "Your Institution"}
      companies={companies}
      initialStaff={staff}
    />
  );
}
