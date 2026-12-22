"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import SectionHeader from "./SectionHeader";

const FAQS = [
  {
    q: "Who is HireGate for?",
    a: "Placement cells and TPOs, coordinators, recruiters and students. Each role gets its own workspace, scoped to its own institution or company.",
  },
  {
    q: "How does the eligibility check work?",
    a: "Placement staff set rules for CGPA, active backlogs, branch and tier on each drive. HireGate checks every student against those rules, so students only see drives they qualify for.",
  },
  {
    q: "Can one college see another college’s data?",
    a: "No. Every institution gets its own private workspace with unique join codes and role-scoped access.",
  },
  {
    q: "What does the AI do?",
    a: "It turns job descriptions into drive rules, scores resumes against a role, prepares interview briefs for recruiters and answers questions about placement reports. Placement staff stay in control of the final decisions.",
  },
  {
    q: "What happens when many students apply at once?",
    a: "Each application is processed once, with real-time deadline and seat checks, so there are no duplicate or clashing submissions.",
  },
  {
    q: "Is the live demo safe to try?",
    a: "Yes. Demo accounts are read-only and isolated from real user data, so you can explore every portal without signing up.",
  },
  {
    q: "How do students register?",
    a: "Students sign up with any email address using their college's join code (or invite link), complete their Academic Passport once, and get verified by their TPO before applying.",
  },
];

export default function Faq() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" className="bg-[#F4F7FB] pt-8 pb-14 sm:pt-10 sm:pb-20 lg:pt-12 lg:pb-24">
      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="FAQ"
          title="Questions, answered."
          subtitle="Everything placement cells, coordinators, recruiters and students usually ask before getting started."
        />

        <div className="mt-8 sm:mt-12 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04),0_12px_32px_-16px_rgba(15,23,42,0.12)]">
          <div className="divide-y divide-slate-100">
            {FAQS.map((item, i) => {
              const isOpen = open === i;
              return (
                <div
                  key={item.q}
                  className={`relative transition-colors duration-300 ${
                    isOpen ? "bg-blue-50/50" : "hover:bg-slate-50/70"
                  }`}
                >
                  <span
                    aria-hidden
                    className={`absolute inset-y-0 left-0 w-[3px] bg-blue-600 transition-opacity duration-300 ${
                      isOpen ? "opacity-100" : "opacity-0"
                    }`}
                  />
                  <h3>
                    <button
                      type="button"
                      onClick={() => setOpen(isOpen ? null : i)}
                      aria-expanded={isOpen}
                      aria-controls={`faq-panel-${i}`}
                      id={`faq-button-${i}`}
                      className="group flex w-full items-center gap-3 px-4 py-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500 sm:gap-5 sm:px-8 sm:py-6"
                    >
                      <span
                        className={`w-6 sm:w-7 shrink-0 font-mono text-xs font-semibold tabular-nums transition-colors ${
                          isOpen ? "text-blue-600" : "text-slate-400"
                        }`}
                      >
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span
                        className={`flex-1 text-[15px] sm:text-[17px] font-semibold leading-snug transition-colors ${
                          isOpen
                            ? "text-slate-900"
                            : "text-slate-800 group-hover:text-blue-700"
                        }`}
                      >
                        {item.q}
                      </span>
                      <span
                        className={`flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${
                          isOpen
                            ? "rotate-45 border-blue-600 bg-blue-600 text-white"
                            : "border-slate-200 bg-white text-slate-500 group-hover:border-blue-600 group-hover:text-blue-600"
                        }`}
                      >
                        <Plus className="h-4 w-4" aria-hidden />
                      </span>
                    </button>
                  </h3>
                  <div
                    id={`faq-panel-${i}`}
                    role="region"
                    aria-labelledby={`faq-button-${i}`}
                    className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                      isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="max-w-3xl pb-5 pl-4 pr-5 text-sm leading-6 sm:pb-7 sm:pl-[84px] sm:pr-14 sm:text-[15px] sm:leading-7 text-slate-600">
                        {item.a}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
