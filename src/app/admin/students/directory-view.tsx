"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import {
  Search,
  ChevronRight,
  ShieldCheck,
  Clock,
  Award,
  Users,
} from "lucide-react";
import type { AdminStudentItem } from "@/server/queries/admin.queries";

export function AdminStudentDirectoryView({
  initialStudents,
}: {
  initialStudents: AdminStudentItem[];
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [branchFilter, setBranchFilter] = useState("ALL");
  const [placementFilter, setPlacementFilter] = useState("ALL");

  const branches = Array.from(new Set(initialStudents.map((s) => s.branch))).sort();

  const filtered = initialStudents.filter((s) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      s.name.toLowerCase().includes(q) ||
      s.rollNo.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q);
    if (!matchesSearch) return false;
    if (branchFilter !== "ALL" && s.branch !== branchFilter) return false;
    if (placementFilter !== "ALL" && s.placementStatus !== placementFilter) {
      return false;
    }
    return true;
  });

  const placedCount = initialStudents.filter(
    (s) => s.placementStatus === "PLACED"
  ).length;
  const verifiedCount = initialStudents.filter((s) => s.isVerified).length;

  return (
    <AppShell initialRole="ADMIN" pageTitle="Students">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">
              Student Directory
            </h1>
            <p className="text-xs sm:text-sm text-[#64748B] mt-0.5">
              Browse registered students and open any profile to view full academic
              marks, resumes, and applications.
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <div className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-medium text-slate-600">
              <span className="font-bold text-slate-900">{initialStudents.length}</span>{" "}
              Total
            </div>
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 font-medium text-emerald-700">
              <span className="font-bold">{placedCount}</span> Placed
            </div>
            <div className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 font-medium text-blue-700">
              <span className="font-bold">{verifiedCount}</span> Verified
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#E2E8F0] p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between shadow-2xs">
          <div className="relative flex-1 max-w-md">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, roll no, or email..."
              className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] pl-9 pr-3 py-2 text-xs focus:border-[#2563EB] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              aria-label="Filter by branch"
              value={branchFilter}
              onChange={(e) => setBranchFilter(e.target.value)}
              className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none"
            >
              <option value="ALL">All Branches</option>
              {branches.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by placement status"
              value={placementFilter}
              onChange={(e) => setPlacementFilter(e.target.value)}
              className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none"
            >
              <option value="ALL">All Placement</option>
              <option value="PLACED">Placed</option>
              <option value="UNPLACED">Unplaced</option>
            </select>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-2xs overflow-hidden">
          {filtered.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500">
              <Users className="mx-auto h-8 w-8 text-slate-300 mb-2" />
              No students match your search filters.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100">
                  <tr>
                    <th className="py-3 px-4">Roll No</th>
                    <th className="py-3 px-4">Student</th>
                    <th className="py-3 px-4">Branch &amp; Batch</th>
                    <th className="py-3 px-4">CGPA</th>
                    <th className="py-3 px-4">Placement</th>
                    <th className="py-3 px-4">Verification</th>
                    <th className="py-3 px-4 text-right">Profile</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((s) => (
                    <tr key={s.userId} className="hover:bg-slate-50 transition">
                      <td className="py-3 px-4 font-mono font-bold text-slate-800">
                        {s.rollNo}
                      </td>
                      <td className="py-3 px-4">
                        <Link
                          href={`/admin/students/${s.userId}`}
                          className="font-bold text-slate-900 hover:text-[#2563EB]"
                        >
                          {s.name}
                        </Link>
                        <div className="text-[11px] text-slate-400">
                          {s.email}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-slate-700 font-medium">
                        {s.branch} · {s.batch}
                      </td>
                      <td className="py-3 px-4 font-mono font-bold text-slate-900">
                        {s.cgpa.toFixed(2)}
                      </td>
                      <td className="py-3 px-4">
                        {s.placementStatus === "PLACED" ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                            <Award className="h-3 w-3" />
                            Placed
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                            Unplaced
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        {s.isVerified ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                            <ShieldCheck className="h-3.5 w-3.5" />
                            Verified
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-600">
                            <Clock className="h-3.5 w-3.5" />
                            Pending
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <Link
                          href={`/admin/students/${s.userId}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#2563EB] hover:bg-blue-50 hover:border-blue-200 transition"
                        >
                          View Details
                          <ChevronRight className="h-3.5 w-3.5" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
