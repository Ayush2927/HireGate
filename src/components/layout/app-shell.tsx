"use client";

import React, { Suspense, useState } from "react";
import { useSession } from "next-auth/react";
import { Lock } from "lucide-react";
import { Sidebar, UserRole } from "./sidebar";
import { Header } from "./header";
import { isDemoEmail } from "@/lib/demo-guard";

interface AppShellProps {
  children: React.ReactNode;
  initialRole?: UserRole;
  pageTitle?: string;
  searchPlaceholder?: string;
}

export function AppShell({
  children,
  initialRole = "STUDENT",
  pageTitle,
  searchPlaceholder,
}: AppShellProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { data: session } = useSession();
  const isDemo = isDemoEmail(session?.user?.email);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#F8FAFC] text-[#0F172A] font-sans">
      {/* ── Left Navigation Rail (Desktop & Mobile Drawer) ────────────── */}
      <Suspense fallback={<div className="hidden lg:block w-60 bg-[#101827] shrink-0" />}>
        <Sidebar
          currentRole={initialRole}
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed((c) => !c)}
          mobileOpen={mobileOpen}
          onCloseMobile={() => setMobileOpen(false)}
        />
      </Suspense>

      {/* ── Right Content Area ────────────────────────────────────────── */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <Header
          currentRole={initialRole}
          pageTitle={pageTitle}
          searchPlaceholder={searchPlaceholder}
          onOpenMobileMenu={() => setMobileOpen(true)}
        />

        {/* Dynamic Page Scroll Area */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="mx-auto max-w-6xl">
            {isDemo && (
              <div className="mb-4 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs text-amber-900">
                <Lock className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                <span>
                  <strong>Read-Only Demo Mode:</strong> You&apos;re exploring a
                  public sandbox account. Database edits are disabled —{" "}
                  <a href="/register" className="font-semibold underline">
                    register a student account
                  </a>{" "}
                  to test live changes.
                </span>
              </div>
            )}
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
