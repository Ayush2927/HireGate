"use client";

import React, { useState } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { ApplicationsTrendChart } from "@/components/charts/applications-trend-chart";
import { TierDonutChart } from "@/components/charts/tier-donut-chart";
import { Download, BarChart3, AlertCircle } from "lucide-react";
import { askPlacementInsightsAction } from "@/server/actions/admin.actions";
import type { AdminApplicationItem } from "@/server/queries/admin.queries";

export function AdminReportsView({
  totalStudents,
  verifiedStudents,
  placedStudents,
  totalApplications,
  branchStats,
  csvRows,
}: {
  totalStudents: number;
  verifiedStudents: number;
  placedStudents: number;
  totalApplications: number;
  branchStats: { branch: string; total: number; verified: number; placed: number }[];
  csvRows: AdminApplicationItem[];
}) {
  const [question, setQuestion] = useState("");
  const [askingAi, setAskingAi] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiReport, setAiReport] = useState<{
    headline: string;
    insights: string[];
    answer: string;
  } | null>(null);

  const handleAskAi = async () => {
    setAiError(null);
    setAskingAi(true);
    const res = await askPlacementInsightsAction({
      question,
      statsSummary: {
        totalStudents,
        verifiedStudents,
        placedStudents,
        totalApplications,
        branchStats,
      },
    });
    setAskingAi(false);

    if (!res.success) {
      setAiError(res.error);
      return;
    }

    setAiReport(res.data);
  };

  const handleExportCsv = () => {
    const header = [
      "RollNo",
      "StudentName",
      "Company",
      "Role",
      "CurrentStage",
      "Status",
      "AppliedOn",
    ];
    const lines = csvRows.map((r) =>
      [
        r.rollNo,
        `"${r.studentName.replace(/"/g, '""')}"`,
        `"${r.companyName.replace(/"/g, '""')}"`,
        `"${r.roleTitle.replace(/"/g, '""')}"`,
        `"${r.currentRound.replace(/"/g, '""')}"`,
        r.status,
        `"${r.appliedOn}"`,
      ].join(",")
    );
    const csv = [header.join(","), ...lines].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "hiregate-placement-report.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppShell initialRole="ADMIN" pageTitle="Reports">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">
              Placement Reports &amp; Analytics
            </h1>
            <p className="text-xs sm:text-sm text-[#64748B] mt-0.5">
              Live Neon placement breakdown ({placedStudents}/{totalStudents}{" "}
              placed • {verifiedStudents} verified • {totalApplications} applications).
            </p>
          </div>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 self-start sm:self-auto"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV Report
          </button>
        </div>

        <div className="bg-white rounded-xl border border-blue-200 p-5 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-bold text-[#0F172A]">
              <BarChart3 className="h-4 w-4 text-[#2563EB]" />
              <span>AI Placement Insights &amp; Q&amp;A</span>
            </div>
            <span className="text-[11px] font-medium text-slate-500">
              PII-free aggregate analytics
            </span>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask about branch performance or leave blank for an executive summary..."
              className="flex-1 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-xs focus:border-[#2563EB] focus:bg-white focus:outline-none"
            />
            <button
              type="button"
              disabled={askingAi}
              onClick={handleAskAi}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              <BarChart3 className="h-3.5 w-3.5" />
              {askingAi ? "Analyzing..." : "Ask AI Insights"}
            </button>
          </div>

          {aiError && (
            <div className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{aiError}</span>
            </div>
          )}

          {aiReport && (
            <div className="pt-3 border-t border-slate-100 space-y-2.5 text-xs">
              <div className="font-bold text-[#0F172A]">{aiReport.headline}</div>
              <p className="text-slate-600 leading-relaxed">{aiReport.answer}</p>
              <ul className="list-disc list-inside space-y-1 text-slate-700">
                {aiReport.insights.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-2xs overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-100 text-sm font-bold text-[#0F172A]">
            Department Placement Breakdown
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100">
                <tr>
                  <th className="py-2.5 px-4">Branch</th>
                  <th className="py-2.5 px-4">Registered</th>
                  <th className="py-2.5 px-4">Verified</th>
                  <th className="py-2.5 px-4">Placed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {branchStats.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-slate-500">
                      No student records yet.
                    </td>
                  </tr>
                ) : (
                  branchStats.map((b) => (
                    <tr key={b.branch}>
                      <td className="py-2.5 px-4 font-bold">{b.branch}</td>
                      <td className="py-2.5 px-4 font-mono">{b.total}</td>
                      <td className="py-2.5 px-4 font-mono">{b.verified}</td>
                      <td className="py-2.5 px-4 font-mono font-bold text-emerald-700">
                        {b.placed}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white p-5 rounded-xl border border-[#E2E8F0] shadow-2xs space-y-4">
            <h3 className="text-sm font-bold text-[#0F172A]">
              Applications &amp; Shortlisting Trend
            </h3>
            <ApplicationsTrendChart />
          </div>
          <div className="lg:col-span-5 bg-white p-5 rounded-xl border border-[#E2E8F0] shadow-2xs space-y-4">
            <h3 className="text-sm font-bold text-[#0F172A]">
              Placement Tier Distribution
            </h3>
            <TierDonutChart />
          </div>
        </div>
      </div>
    </AppShell>
  );
}
