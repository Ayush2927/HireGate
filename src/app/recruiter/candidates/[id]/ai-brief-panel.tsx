"use client";

import React, { useState } from "react";
import { FileSearch, AlertCircle } from "lucide-react";
import { generateCandidateBriefAction } from "@/server/actions/recruiter.actions";

export function AiBriefPanel({
  studentUserId,
  driveTitle,
}: {
  studentUserId: string;
  driveTitle: string;
}) {
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [brief, setBrief] = useState<{
    fitVerdict: "STRONG_FIT" | "MODERATE_FIT" | "WEAK_FIT";
    summaryBullets: string[];
    tailoredQuestions: { topic: string; question: string }[];
  } | null>(null);

  const handleGenerate = async () => {
    setErrorMsg(null);
    setLoading(true);
    const res = await generateCandidateBriefAction({ studentUserId, driveTitle });
    setLoading(false);

    if (!res.success) {
      setErrorMsg(res.error);
      return;
    }

    setBrief(res.data);
  };

  return (
    <div className="rounded-xl border border-blue-200 bg-white p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <FileSearch className="h-4 w-4 text-blue-600" />
          <h3 className="text-base font-semibold text-slate-900">
            AI Interview Brief
          </h3>
        </div>
        <button
          type="button"
          disabled={loading}
          onClick={handleGenerate}
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
        >
          <FileSearch className="h-3.5 w-3.5" />
          {loading ? "Generating Brief..." : "Generate Brief"}
        </button>
      </div>

      {errorMsg && (
        <div className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {brief && (
        <div className="space-y-4 pt-2 border-t border-slate-100 text-sm">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500">Verdict:</span>
            <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
              {brief.fitVerdict.replace("_", " ")}
            </span>
          </div>

          <ul className="list-disc list-inside space-y-1 text-xs text-slate-700">
            {brief.summaryBullets.map((b, i) => (
              <li key={i}>{b}</li>
            ))}
          </ul>

          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Suggested Interview Questions
            </p>
            {brief.tailoredQuestions.map((q, i) => (
              <div
                key={i}
                className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs"
              >
                <span className="font-semibold text-slate-900">{q.topic}: </span>
                <span className="text-slate-700">{q.question}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
