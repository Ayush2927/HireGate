"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import {
  ShieldCheck,
  Lock,
  GraduationCap,
  FileCheck,
  Building,
  Clock,
  CheckCircle2,
  AlertCircle,
  Upload,
  ExternalLink,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  analyzeResumeAction,
  deleteResumeAction,
  saveResumeAction,
  updateProfileAction,
} from "@/server/actions/student.actions";
import type { SerializedResume } from "@/server/queries/student.queries";

interface StudentProfileViewProps {
  userName: string;
  initialStudent: {
    rollNo: string;
    branch: string;
    batch: number;
    cgpa: string;
    activeBacklogs: number;
    tenthPercentage: string | null;
    twelfthPercentage: string | null;
    verifiedAt: string | null;
    verifierName: string | null;
  } | null;
  resumes: SerializedResume[];
}

export function StudentProfileView({
  userName,
  initialStudent,
  resumes,
}: StudentProfileViewProps) {
  const router = useRouter();
  const isVerified = Boolean(initialStudent?.verifiedAt);

  const [rollNo, setRollNo] = useState(initialStudent?.rollNo ?? "");
  const [branch, setBranch] = useState(initialStudent?.branch ?? "CSE");
  const [batch, setBatch] = useState(String(initialStudent?.batch ?? 2026));
  const [cgpa, setCgpa] = useState(initialStudent?.cgpa ?? "");
  const [activeBacklogs, setActiveBacklogs] = useState(
    String(initialStudent?.activeBacklogs ?? 0)
  );
  const [tenthPercentage, setTenthPercentage] = useState(
    initialStudent?.tenthPercentage ?? ""
  );
  const [twelfthPercentage, setTwelfthPercentage] = useState(
    initialStudent?.twelfthPercentage ?? ""
  );

  const [saving, setSaving] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [targetRole, setTargetRole] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<{
    overallScore: number;
    summary: string;
    strengths: string[];
    missingSkills: string[];
    improvements: string[];
  } | null>(null);

  const handleDeleteResume = async (resumeId: string) => {
    setErrorMsg(null);
    setSavedMsg(null);
    setDeletingId(resumeId);
    const res = await deleteResumeAction(resumeId);
    setDeletingId(null);

    if (!res.success) {
      setErrorMsg(res.error);
      return;
    }

    setSavedMsg("Resume removed.");
    router.refresh();
  };

  const handleAnalyzeResume = async () => {
    setErrorMsg(null);
    setAnalyzing(true);
    const res = await analyzeResumeAction(targetRole);
    setAnalyzing(false);

    if (!res.success) {
      setErrorMsg(res.error);
      return;
    }

    setAnalysis(res.data);
  };

  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== "application/pdf") {
      setErrorMsg("Only PDF files are allowed.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg("Resume must be 5 MB or smaller.");
      return;
    }

    setErrorMsg(null);
    setSavedMsg(null);
    setUploadingResume(true);

    try {
      const signRes = await fetch("/api/resumes/sign", { method: "POST" });
      const sig = await signRes.json();
      if (!signRes.ok) {
        setErrorMsg(sig.error ?? "Failed to authorize upload.");
        return;
      }

      const formData = new FormData();
      formData.append("file", file);
      formData.append("api_key", sig.apiKey);
      formData.append("timestamp", String(sig.timestamp));
      formData.append("folder", sig.folder);
      formData.append("signature", sig.signature);

      const uploadRes = await fetch(
        `https://api.cloudinary.com/v1_1/${sig.cloudName}/raw/upload`,
        { method: "POST", body: formData }
      );
      const uploaded = await uploadRes.json();
      if (!uploadRes.ok || !uploaded.secure_url) {
        setErrorMsg(uploaded.error?.message ?? "Cloudinary upload failed.");
        return;
      }

      const saveRes = await saveResumeAction(uploaded.secure_url);
      if (!saveRes.success) {
        setErrorMsg(saveRes.error ?? "Failed to save resume.");
        return;
      }

      setSavedMsg("Resume PDF uploaded and saved!");
      router.refresh();
    } finally {
      setUploadingResume(false);
      e.target.value = "";
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isVerified) return;

    setErrorMsg(null);
    setSavedMsg(null);

    const parsedCgpa = parseFloat(cgpa);
    const parsedBatch = parseInt(batch, 10);
    const parsedBacklogs = parseInt(activeBacklogs, 10);
    const parsedTenth = tenthPercentage ? parseFloat(tenthPercentage) : undefined;
    const parsedTwelfth = twelfthPercentage
      ? parseFloat(twelfthPercentage)
      : undefined;

    if (!rollNo.trim() || !branch.trim() || Number.isNaN(parsedCgpa)) {
      setErrorMsg("Please fill in your Roll No, Branch, and valid CGPA.");
      return;
    }

    setSaving(true);
    const res = await updateProfileAction({
      rollNo: rollNo.trim(),
      branch: branch.trim(),
      batch: Number.isNaN(parsedBatch) ? 2026 : parsedBatch,
      cgpa: parsedCgpa,
      activeBacklogs: Number.isNaN(parsedBacklogs) ? 0 : parsedBacklogs,
      tenthPercentage: Number.isNaN(parsedTenth ?? NaN) ? undefined : parsedTenth,
      twelfthPercentage: Number.isNaN(parsedTwelfth ?? NaN)
        ? undefined
        : parsedTwelfth,
    });
    setSaving(false);

    if (!res.success) {
      setErrorMsg(res.error ?? "Failed to save Academic Passport.");
      return;
    }

    setSavedMsg("Academic Passport saved. Waiting for TPO verification.");
    router.refresh();
  };

  return (
    <AppShell initialRole="STUDENT" pageTitle="Academic Passport">
      <div className="space-y-6 max-w-4xl">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">
            Academic Passport
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] mt-1">
            Your verified institutional academic record used for automated drive
            eligibility evaluation.
          </p>
        </div>

        {isVerified ? (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 p-4 flex items-start gap-3.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600 text-white shrink-0">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-emerald-950 flex items-center gap-2">
                <span>Record Verified &amp; Locked</span>
                <span className="rounded bg-emerald-200/70 text-emerald-800 text-[10px] font-bold px-2 py-0.5 uppercase tracking-wide">
                  Official
                </span>
              </div>
              <p className="text-xs text-emerald-800 mt-1 leading-relaxed">
                Verified by{" "}
                <strong>
                  {initialStudent?.verifierName ?? "Placement Cell (TPO)"}
                </strong>{" "}
                on {initialStudent?.verifiedAt}. Academic benchmarks are locked
                read-only to protect application integrity.
              </p>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-4 flex items-start gap-3.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500 text-white shrink-0">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-amber-950">
                {initialStudent
                  ? "Pending TPO Verification"
                  : "Complete Your Academic Passport"}
              </div>
              <p className="text-xs text-amber-800 mt-1 leading-relaxed">
                {initialStudent
                  ? "You can still update your marks while your profile is unverified. Once verified by the TPO, records lock automatically."
                  : "Enter your institutional academic details below so the TPO Desk can verify your profile for placement drives."}
              </p>
            </div>
          </div>
        )}

        {errorMsg && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700 flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {savedMsg && (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{savedMsg}</span>
          </div>
        )}

        <form
          onSubmit={handleSave}
          className="bg-white rounded-xl border border-[#E2E8F0] p-6 shadow-2xs space-y-6"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <h2 className="text-sm font-bold text-[#0F172A] flex items-center gap-2">
              <GraduationCap className="h-4 w-4 text-slate-500" />
              University Academic Benchmarks
            </h2>
            {isVerified && (
              <span className="inline-flex items-center gap-1 text-xs text-slate-500 font-medium">
                <Lock className="h-3 w-3" />
                Read-Only
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Full Name
              </label>
              <input
                type="text"
                readOnly
                value={userName}
                className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-xs text-slate-800 font-medium focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                University Roll No
              </label>
              <input
                type="text"
                required
                readOnly={isVerified}
                value={rollNo}
                onChange={(e) => setRollNo(e.target.value)}
                placeholder="e.g. 22BCS041"
                className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-xs font-mono text-slate-800 font-bold focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Branch / Department
              </label>
              <select
                disabled={isVerified}
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-xs text-slate-800 font-medium focus:outline-none disabled:opacity-75"
              >
                <option value="CSE">Computer Science &amp; Engineering (CSE)</option>
                <option value="ECE">Electronics &amp; Communication Engineering (ECE)</option>
                <option value="EE">Electrical Engineering (EE)</option>
                <option value="IT">Information Technology (IT)</option>
                <option value="MECH">Mechanical Engineering (MECH)</option>
                <option value="CIVIL">Civil Engineering (CIVIL)</option>
                <option value="CE">Computer Engineering (CE)</option>
                <option value="CHEMICAL">Chemical Engineering (CHEMICAL)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Graduating Batch
              </label>
              <input
                type="number"
                required
                readOnly={isVerified}
                value={batch}
                onChange={(e) => setBatch(e.target.value)}
                className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-xs font-mono text-slate-800 font-medium focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Cumulative CGPA (out of 10.0)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="10"
                required
                readOnly={isVerified}
                value={cgpa}
                onChange={(e) => setCgpa(e.target.value)}
                placeholder="e.g. 8.74"
                className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-xs font-mono text-emerald-700 font-bold focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Active Backlogs
              </label>
              <input
                type="number"
                min="0"
                required
                readOnly={isVerified}
                value={activeBacklogs}
                onChange={(e) => setActiveBacklogs(e.target.value)}
                className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-xs font-mono text-slate-800 font-bold focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                10th Standard Percentage
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="100"
                readOnly={isVerified}
                value={tenthPercentage}
                onChange={(e) => setTenthPercentage(e.target.value)}
                placeholder="e.g. 92.40"
                className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-xs font-mono text-slate-800 font-medium focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                12th Standard Percentage
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="100"
                readOnly={isVerified}
                value={twelfthPercentage}
                onChange={(e) => setTwelfthPercentage(e.target.value)}
                placeholder="e.g. 90.00"
                className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-xs font-mono text-slate-800 font-medium focus:outline-none"
              />
            </div>
          </div>

          {!isVerified && (
            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-[#2563EB] px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700 transition disabled:opacity-70"
              >
                {saving ? "Saving..." : "Save Academic Passport"}
              </button>
            </div>
          )}

          <div className="pt-4 border-t border-slate-100 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Uploaded Resumes
              </h3>

              {initialStudent && (
                <label className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-semibold text-[#2563EB] hover:bg-blue-50 cursor-pointer transition">
                  <Upload className="h-3.5 w-3.5" />
                  <span>{uploadingResume ? "Uploading..." : "Upload PDF"}</span>
                  <input
                    type="file"
                    accept="application/pdf"
                    disabled={uploadingResume}
                    onChange={handleResumeUpload}
                    className="hidden"
                  />
                </label>
              )}
            </div>

            {!initialStudent ? (
              <div className="p-3.5 rounded-lg border border-dashed border-[#E2E8F0] bg-[#F8FAFC] text-xs text-slate-500">
                Save your Academic Passport above first to unlock resume PDF uploads.
              </div>
            ) : resumes.length === 0 ? (
              <div className="p-3.5 rounded-lg border border-dashed border-[#E2E8F0] bg-[#F8FAFC] text-xs text-slate-500">
                No resumes uploaded yet. Click &ldquo;Upload PDF&rdquo; to attach your resume (max 5 MB).
              </div>
            ) : (
              resumes.map((resume) => (
                <div
                  key={resume.id}
                  className="p-3.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <FileCheck className="h-5 w-5 text-[#2563EB]" />
                    <div>
                      <div className="text-xs font-bold text-slate-800">
                        Resume v{resume.version}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        Uploaded {resume.createdAt}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <a
                      href={resume.fileKey}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline"
                    >
                      <span>View PDF</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                    <button
                      type="button"
                      disabled={deletingId === resume.id}
                      onClick={() => handleDeleteResume(resume.id)}
                      className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-50 transition"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>{deletingId === resume.id ? "Removing..." : "Delete"}</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </form>

        {resumes.length > 0 && (
          <div className="bg-white rounded-xl border border-blue-200 p-6 shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold text-[#0F172A]">
                <Sparkles className="h-4 w-4 text-[#2563EB]" />
                <span>AI Resume Analyzer</span>
              </div>
              <span className="text-[11px] font-medium text-slate-500">
                Uses latest upload (v{resumes[0].version})
              </span>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="Optional: paste target role or JD (e.g. Backend Intern - Node.js, PostgreSQL)"
                className="flex-1 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-xs focus:border-[#2563EB] focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                disabled={analyzing}
                onClick={handleAnalyzeResume}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                <Sparkles className="h-3.5 w-3.5" />
                {analyzing ? "Analyzing PDF..." : "Analyze Latest Resume"}
              </button>
            </div>

            {analysis && (
              <div className="pt-3 border-t border-slate-100 space-y-4 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-700">Match Score</span>
                  <span className="rounded-full bg-blue-50 px-3 py-1 font-mono font-bold text-[#2563EB]">
                    {analysis.overallScore} / 100
                  </span>
                </div>
                <p className="text-slate-600 leading-relaxed">{analysis.summary}</p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="rounded-lg bg-emerald-50/60 border border-emerald-200 p-3.5 space-y-1.5">
                    <div className="font-bold text-emerald-800">Strengths</div>
                    <ul className="list-disc list-inside space-y-1 text-emerald-900">
                      {analysis.strengths.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-lg bg-amber-50/60 border border-amber-200 p-3.5 space-y-1.5">
                    <div className="font-bold text-amber-800">Missing Skills / Keywords</div>
                    <ul className="list-disc list-inside space-y-1 text-amber-900">
                      {analysis.missingSkills.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5 space-y-1.5">
                  <div className="font-bold text-slate-800">Actionable Improvements</div>
                  <ul className="list-disc list-inside space-y-1 text-slate-700">
                    {analysis.improvements.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 text-xs text-slate-600 flex items-center gap-2">
          <Building className="h-4 w-4 text-slate-400" />
          <span>
            Need corrections on verified records? Submit an unlock request to
            the TPO Desk.
          </span>
        </div>
      </div>
    </AppShell>
  );
}
