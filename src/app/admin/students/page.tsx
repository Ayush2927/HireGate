import React from "react";
import { redirect } from "next/navigation";
import {
  getAdminStudentsList,
  requireAdminUser,
} from "@/server/queries/admin.queries";
import { AdminStudentDirectoryView } from "./directory-view";

export default async function AdminStudentsDirectoryPage() {
  const admin = await requireAdminUser();
  if (!admin) {
    redirect("/login");
  }

  const students = await getAdminStudentsList(admin.collegeId);
  return <AdminStudentDirectoryView initialStudents={students} />;
}
