"use client";

import { useState } from "react";
import { useLeaderboard, useClearLeaderboard, useAdminExams } from "@/services/admin";
import { Crown, Download, Trash2, AlertTriangle, RefreshCw } from "lucide-react";

export default function LeaderboardTab() {
  const [selectedExamId, setSelectedExamId] = useState("all");
  const { data: exams } = useAdminExams();
  const { data: leaderboard, refetch: refetchLeaderboard } = useLeaderboard(
    selectedExamId === "all" ? undefined : selectedExamId,
    { refetchInterval: 10000 }
  );

  const clearLeaderboard = useClearLeaderboard();
  const [wipeConfirmCheckbox, setWipeConfirmCheckbox] = useState(false);
  const [wipeOpen, setWipeOpen] = useState(false);

  const handleExport = async (path: string, filename: string) => {
    const token = localStorage.getItem("access_token");
    if (!token) return;
    try {
      const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";
      const res = await fetch(`${apiBase}${path}`, { headers: { Authorization: `Bearer ${token}` } });
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = filename; a.click();
      window.URL.revokeObjectURL(url);
    } catch { alert("Download failed."); }
  };

  const handleWipe = async () => {
    try {
      await clearLeaderboard.mutateAsync();
      setWipeOpen(false);
      alert("System attempt history wiped successfully.");
      refetchLeaderboard();
    } catch { alert("Failed to wipe database."); }
  };

  return (
    <div className="flex flex-col gap-6">

      {/* Toolbar */}
      <div className="card bg-base-200 border border-base-300 shadow-sm">
        <div className="card-body p-4 flex-row flex-wrap gap-3 items-center justify-between">
          <select className="select select-sm bg-base-300 border-base-content/10 w-64" value={selectedExamId} onChange={(e) => setSelectedExamId(e.target.value)}>
            <option value="all">All Examinations</option>
            {exams?.map((e) => <option key={e.id} value={e.id}>{e.title}</option>)}
          </select>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => refetchLeaderboard()} className="btn btn-ghost btn-sm gap-2">
              <RefreshCw className="h-4 w-4" /> Refresh
            </button>
            <button className="btn btn-ghost btn-sm gap-2" onClick={() => handleExport(selectedExamId === "all" ? "/admin/leaderboard/export" : `/admin/leaderboard/export?examId=${selectedExamId}`, "Leaderboard.csv")}>
              <Download className="h-4 w-4 text-secondary" /> Export CSV
            </button>
            <button className="btn btn-ghost btn-sm gap-2" onClick={() => handleExport(selectedExamId === "all" ? "/admin/leaderboard/export-excel" : `/admin/leaderboard/export-excel?examId=${selectedExamId}`, "Leaderboard_Standings.xlsx")}>
              <Download className="h-4 w-4 text-success" /> Export Excel
            </button>
            <button className="btn btn-error btn-sm gap-2" onClick={() => { setWipeConfirmCheckbox(false); setWipeOpen(true); }}>
              <Trash2 className="h-4 w-4" /> Reset All Attempts
            </button>
          </div>
        </div>
      </div>

      {/* Podium */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end pt-4 max-w-4xl mx-auto w-full">
        {/* 2nd Place */}
        {leaderboard?.[1] && (
          <div className="card bg-base-200 border border-base-300 shadow-sm text-center h-48 order-2 md:order-1">
            <div className="card-body items-center justify-center gap-1">
              <span className="badge badge-ghost badge-sm font-mono">Rank 2</span>
              <h3 className="font-bold text-base font-heading text-base-content mt-1">{leaderboard[1].fullName}</h3>
              <p className="text-xs text-base-content/50">{leaderboard[1].collegeName}</p>
              <div className="text-xl font-bold text-base-content/70 mt-3">{leaderboard[1].score.toFixed(2)} pts</div>
            </div>
          </div>
        )}
        {/* 1st Place */}
        {leaderboard?.[0] && (
          <div className="card bg-base-200 border-2 border-warning/50 shadow-lg text-center h-56 relative order-1 md:order-2">
            <div className="absolute -top-5 left-1/2 -translate-x-1/2 h-10 w-10 bg-warning/10 border border-warning/30 text-warning rounded-full flex items-center justify-center shadow-lg animate-bounce">
              <Crown className="h-5 w-5 fill-warning/20" />
            </div>
            <div className="card-body items-center justify-center gap-1 pt-8">
              <span className="badge badge-warning badge-sm font-mono font-bold">Rank 1</span>
              <h3 className="font-bold text-lg font-heading text-base-content mt-1">{leaderboard[0].fullName}</h3>
              <p className="text-xs text-base-content/50">{leaderboard[0].collegeName}</p>
              <div className="text-2xl font-bold text-warning mt-3">{leaderboard[0].score.toFixed(2)} pts</div>
            </div>
          </div>
        )}
        {/* 3rd Place */}
        {leaderboard?.[2] && (
          <div className="card bg-base-200 border border-base-300 shadow-sm text-center h-40 order-3">
            <div className="card-body items-center justify-center gap-1">
              <span className="badge badge-ghost badge-sm font-mono text-warning/70">Rank 3</span>
              <h3 className="font-bold text-base font-heading text-base-content mt-1">{leaderboard[2].fullName}</h3>
              <p className="text-xs text-base-content/50">{leaderboard[2].collegeName}</p>
              <div className="text-xl font-bold text-warning/60 mt-3">{leaderboard[2].score.toFixed(2)} pts</div>
            </div>
          </div>
        )}
      </div>

      {/* Standings Table */}
      <div className="card bg-base-200 border border-base-300 shadow-sm overflow-visible">
        <div className="overflow-visible">
          <table className="table table-sm">
            <thead className="bg-base-300 text-base-content/60 text-xs font-mono uppercase">
              <tr>
                <th>Rank</th>
                <th>Reg ID</th>
                <th>Student Name</th>
                <th>Department</th>
                <th>Score</th>
                <th>Graded Cutoff</th>
              </tr>
            </thead>
            <tbody>
              {leaderboard?.map((entry) => (
                <tr key={entry.studentId} className="hover:bg-base-300/50 border-base-300/50 transition-colors">
                  <td className="font-mono font-bold text-base-content">{entry.rank}</td>
                  <td className="font-mono text-sm text-base-content/70">{entry.registrationId}</td>
                  <td className="font-medium text-base-content">{entry.fullName}</td>
                  <td className="text-sm text-base-content/70">{entry.department || "N/A"}</td>
                  <td className="font-mono font-bold text-primary">{entry.score.toFixed(2)} pts</td>
                  <td>
                    {entry.passed
                      ? <span className="badge badge-success badge-sm font-mono">Pass</span>
                      : <span className="badge badge-error badge-sm font-mono">Fail</span>
                    }
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Wipe Confirmation Modal */}
      {wipeOpen && (
        <dialog open className="modal modal-open">
          <div className="modal-box bg-base-200 border border-error/40 max-w-md shadow-2xl text-center">
            <div className="flex justify-center mb-4">
              <div className="h-12 w-12 rounded-full bg-error/10 border border-error/30 flex items-center justify-center animate-pulse">
                <AlertTriangle className="h-6 w-6 text-error" />
              </div>
            </div>
            <h3 className="font-bold text-xl text-error font-heading tracking-wide mb-2">Reset All Data?</h3>
            <p className="text-sm text-base-content/60 leading-relaxed">
              This will delete all student submissions, results, and warning logs. Banned states will be reset.
            </p>
            <label className="flex items-center justify-center gap-2.5 py-4 cursor-pointer select-none mt-2">
              <input type="checkbox" className="checkbox checkbox-error checkbox-sm" checked={wipeConfirmCheckbox} onChange={(e) => setWipeConfirmCheckbox(e.target.checked)} />
              <span className="text-sm text-base-content/70">I confirm I want to reset all data</span>
            </label>
            <div className="modal-action border-t border-base-300 pt-3 justify-center gap-3">
              <button className="btn btn-ghost btn-sm" onClick={() => setWipeOpen(false)}>Cancel</button>
              <button disabled={!wipeConfirmCheckbox} onClick={handleWipe} className="btn btn-error btn-sm disabled:opacity-30">
                Reset All
              </button>
            </div>
          </div>
          <div className="modal-backdrop" onClick={() => setWipeOpen(false)} />
        </dialog>
      )}
    </div>
  );
}
