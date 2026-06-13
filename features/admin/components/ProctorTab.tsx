"use client";

import { useProctorSessions, useVerifyProctorSession, useProctorBanStudent } from "@/services/admin";
import { ShieldCheck, Ban, RefreshCw } from "lucide-react";

export default function ProctorTab() {
  const { data: sessions, refetch, isRefetching } = useProctorSessions({ refetchInterval: 4000 });
  const verify = useVerifyProctorSession();
  const ban = useProctorBanStudent();

  return (
    <div className="flex flex-col gap-6">

      {/* Header bar */}
      <div className="card bg-base-200 border border-base-300 shadow-sm">
        <div className="card-body p-4 flex-row items-center justify-between">
          <h2 className="text-base font-bold font-heading text-base-content">Active Live Examinees</h2>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-xs font-mono text-base-content/50 animate-pulse select-none">
              <span className="h-2 w-2 rounded-full bg-primary" />
              Auto-refreshing
            </div>
            <button
              onClick={() => refetch()}
              disabled={isRefetching}
              className="btn btn-ghost btn-xs gap-1.5"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isRefetching ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Session Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {sessions?.length === 0 ? (
          <div className="col-span-full card bg-base-200 border border-dashed border-base-300 shadow-sm">
            <div className="card-body items-center py-16">
              <p className="text-sm text-base-content/50 font-mono">No active exams right now.</p>
            </div>
          </div>
        ) : (
          sessions?.map((session) => (
            <div
              key={session.studentId}
              className={`card bg-base-200 border border-base-300 shadow-sm border-l-4 ${
                session.isFlagged || session.warningCount > 0
                  ? "border-l-error"
                  : "border-l-success"
              }`}
            >
              <div className="card-body p-5 gap-3">
                {/* Student Info */}
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <h3 className="font-bold text-base text-base-content font-heading">{session.fullName}</h3>
                    <p className="text-[10px] text-base-content/50 font-mono mt-0.5">{session.registrationId}</p>
                  </div>
                  <span className={`badge badge-sm font-mono ${session.isFlagged ? "badge-error" : "badge-primary"}`}>
                    {session.isFlagged ? "Flagged" : "Active"}
                  </span>
                </div>

                {/* Stats */}
                <div className="flex flex-col gap-1.5 text-xs font-mono border-t border-base-300 pt-3">
                  <div className="flex justify-between">
                    <span className="text-base-content/50">Exam:</span>
                    <span className="font-semibold text-base-content line-clamp-1 max-w-[150px]">{session.examTitle}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-base-content/50">Answers:</span>
                    <span className="font-bold text-primary">{session.answersCount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-base-content/50">Tab Switches:</span>
                    <span className="font-bold text-secondary">{session.tabSwitchCount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-base-content/50">Warnings:</span>
                    <span className={`font-bold ${session.warningCount > 0 ? "text-error" : "text-success"}`}>{session.warningCount} / 3</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2 border-t border-base-300 pt-3">
                  <button onClick={() => verify.mutate(session.studentId)} className="btn btn-outline btn-success btn-sm flex-1 gap-2">
                    <ShieldCheck className="h-3.5 w-3.5" /> Verify &amp; Clear
                  </button>
                  <button onClick={() => ban.mutate(session.studentId)} className="btn btn-error btn-sm flex-1 gap-2">
                    <Ban className="h-3.5 w-3.5" /> Ban Student
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
