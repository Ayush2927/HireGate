import React from "react";
import { redirect } from "next/navigation";
import {
  getStudentDrivesFeed,
  getStudentPortalContext,
} from "@/server/queries/student.queries";
import { StudentDrivesCatalogView } from "./drives-catalog-view";

export default async function StudentDrivesPage() {
  const ctx = await getStudentPortalContext();
  if (!ctx) {
    redirect("/login");
  }

  const { user, student } = ctx;
  const drives = await getStudentDrivesFeed(user.collegeId, student);

  return (
    <StudentDrivesCatalogView
      drives={drives}
      isVerified={Boolean(student?.verifiedAt)}
    />
  );
}
