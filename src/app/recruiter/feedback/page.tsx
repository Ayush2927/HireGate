import React from "react";
import { redirect } from "next/navigation";
import {
  getRecruiterWorkspaceData,
  requireRecruiterUser,
} from "@/server/queries/recruiter.queries";
import { RecruiterFeedbackView } from "./feedback-view";

export default async function RecruiterFeedbackPage() {
  const user = await requireRecruiterUser();
  if (!user) {
    redirect("/login");
  }

  const data = await getRecruiterWorkspaceData(user.collegeId, user.companyId);

  return (
    <RecruiterFeedbackView
      companyName={data.companyName}
      candidates={data.candidates}
    />
  );
}
