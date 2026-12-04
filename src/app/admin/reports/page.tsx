import React from "react";
import { redirect } from "next/navigation";
import {
  getAdminReportsData,
  requireAdminUser,
} from "@/server/queries/admin.queries";
import { AdminReportsView } from "./reports-view";

export default async function AdminReportsPage() {
  const admin = await requireAdminUser();
  if (!admin) {
    redirect("/login");
  }

  const data = await getAdminReportsData(admin.collegeId);

  return (
    <AdminReportsView
      totalStudents={data.totalStudents}
      verifiedStudents={data.verifiedStudents}
      placedStudents={data.placedStudents}
      totalApplications={data.totalApplications}
      branchStats={data.branchStats}
      csvRows={data.csvRows}
    />
  );
}
