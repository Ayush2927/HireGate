"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { toggleDriveCoordinatorAction } from "@/server/actions/admin.actions";

export function CoordinatorAssigner({
  driveId,
  coordinators,
}: {
  driveId: string;
  coordinators: { id: string; name: string; email: string; assigned: boolean }[];
}) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);

  const handleToggle = async (userId: string, assign: boolean) => {
    setBusyId(userId);
    await toggleDriveCoordinatorAction({ driveId, userId, assign });
    setBusyId(null);
    router.refresh();
  };

  if (coordinators.length === 0) {
    return (
      <p className="text-xs text-slate-500">
        No Coordinator accounts provisioned yet. Add one under Admin Settings.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      {coordinators.map((c) => (
        <div
          key={c.id}
          className="flex items-center justify-between p-2.5 rounded-lg border border-slate-200 bg-[#F8FAFC] text-xs"
        >
          <div>
            <div className="font-semibold text-slate-900">{c.name}</div>
            <div className="text-[11px] text-slate-500">{c.email}</div>
          </div>
          <button
            type="button"
            disabled={busyId === c.id}
            onClick={() => handleToggle(c.id, !c.assigned)}
            className={`rounded-lg px-3 py-1 font-semibold transition ${
              c.assigned
                ? "bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-rose-50 hover:text-rose-700"
                : "bg-[#2563EB] text-white hover:bg-blue-700"
            }`}
          >
            {busyId === c.id
              ? "Updating..."
              : c.assigned
              ? "Assigned"
              : "Assign"}
          </button>
        </div>
      ))}
    </div>
  );
}
