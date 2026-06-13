"use client";

import {
  useHeldSessions, useReleaseHeldSession, useResetWarningsHeldSession,
  useForceSubmitHeldSession, useRetakeHeldSession, useHeldBanStudent,
} from "@/services/admin";
import { Play, RotateCcw, ShieldCheck, AlertOctagon, Ban, MoreHorizontal, RefreshCw } from "lucide-react";

export default function HeldTab() {
  const { data: heldList, refetch, isRefetching } = useHeldSessions({ refetchInterval: 4000 });

  const release = useReleaseHeldSession();
  const resetWarnings = useResetWarningsHeldSession();
  const forceSubmit = useForceSubmitHeldSession();
  const retake = useRetakeHeldSession();
  const ban = useHeldBanStudent();

  return (
    <div className="flex flex-col gap-6">

      {/* Header */}
      <div className="card bg-base-200 border border-base-300 shadow-sm">
        <div className="card-body p-4 flex-row items-center justify-between">
          <h2 className="text-base font-bold font-heading text-base-content">Paused Sessions</h2>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-xs font-mono text-base-content/50 animate-pulse select-none">
              <span className="h-2 w-2 rounded-full bg-warning" />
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

      {/* Table */}
      <div className="card bg-base-200 border border-base-300 shadow-sm overflow-visible">
        <div className="overflow-visible">
          <table className="table table-sm">
            <thead className="bg-base-300 text-base-content/60 text-xs font-mono uppercase">
              <tr>
                <th>Student</th>
                <th>Reg ID</th>
                <th>Exam Title</th>
                <th>Warnings</th>
                <th>Answers Cache</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {heldList?.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-base-content/50 font-mono text-sm">
                    No paused sessions.
                  </td>
                </tr>
              ) : (
                heldList?.map((session) => (
                  <tr key={session.studentId} className="hover:bg-base-300/50 border-base-300/50 transition-colors">
                    <td className="font-semibold text-base-content">{session.fullName}</td>
                    <td className="font-mono text-sm text-base-content/70">{session.registrationId}</td>
                    <td className="font-medium text-base-content">{session.examTitle}</td>
                    <td className="font-mono font-bold text-error">{session.warningCount} / 3</td>
                    <td className="font-mono font-bold text-primary">{session.answersCount} saved</td>
                    <td>
                      <div className="flex justify-end">
                        <div className="dropdown dropdown-top dropdown-end">
                          <button tabIndex={0} className="btn btn-ghost btn-xs gap-1.5">
                            <MoreHorizontal className="h-3.5 w-3.5" /> Actions
                          </button>
                          <ul tabIndex={0} className="dropdown-content z-50 menu menu-xs bg-base-300 border border-base-content/10 rounded-xl shadow-xl w-52 p-1">
                            <li><button onClick={() => release.mutate(session.studentId)} className="flex gap-2 items-center"><Play className="h-3.5 w-3.5 text-secondary" />Release Hold</button></li>
                            <li><button onClick={() => resetWarnings.mutate(session.studentId)} className="flex gap-2 items-center"><RotateCcw className="h-3.5 w-3.5 text-success" />Reset Warnings &amp; Resume</button></li>
                            <li><button onClick={() => forceSubmit.mutate(session.studentId)} className="flex gap-2 items-center"><ShieldCheck className="h-3.5 w-3.5 text-primary" />Force Submit</button></li>
                            <li><button onClick={() => retake.mutate(session.studentId)} className="flex gap-2 items-center"><AlertOctagon className="h-3.5 w-3.5" />Wipe &amp; Retake</button></li>
                            <div className="divider my-0.5" />
                            <li><button onClick={() => ban.mutate(session.studentId)} className="flex gap-2 items-center text-error"><Ban className="h-3.5 w-3.5" />Ban Student</button></li>
                          </ul>
                        </div>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
