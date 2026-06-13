"use client";

import { useAdminAnalytics } from "@/services/admin";
import { Activity, RefreshCw } from "lucide-react";

export default function AnalyticsTab() {
  const { data: analytics, refetch, isRefetching } = useAdminAnalytics({ refetchInterval: 10000 });

  if (!analytics) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="skeleton h-28 rounded-2xl" />
        ))}
      </div>
    );
  }

  const kpis = [
    { label: "Total Students",  value: analytics.totalStudents,                    color: "text-primary" },
    { label: "Examinations",    value: analytics.totalExaminations,                color: "text-secondary" },
    { label: "Avg Score",       value: analytics.averageScoring.toFixed(2),        color: "text-success" },
    { label: "Live Takers",     value: analytics.activeLiveTakers,                 color: "text-warning" },
    { label: "Passing Rate",    value: `${analytics.passRate.toFixed(1)}%`,        color: "text-base-content" },
  ];

  return (
    <div className="flex flex-col gap-6">

      {/* KPI Stats */}
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold font-heading text-base-content">Analytics Overview</h2>
        <button
          onClick={() => refetch()}
          disabled={isRefetching}
          className="btn btn-ghost btn-sm gap-2"
        >
          <RefreshCw className={`h-4 w-4 ${isRefetching ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>
      <div className="stats stats-vertical lg:stats-horizontal bg-base-200 border border-base-300 shadow-sm w-full">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="stat p-5">
            <div className="stat-title text-[10px] font-mono font-bold tracking-widest uppercase text-base-content/50">
              {kpi.label}
            </div>
            <div className={`stat-value text-3xl font-bold font-heading ${kpi.color}`}>
              {kpi.value}
            </div>
            <div className="stat-desc text-[9px] text-base-content/30 font-mono mt-1">
              Live
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Pass Rate Ring */}
        <div className="card bg-base-200 border border-base-300 shadow-sm lg:col-span-1">
          <div className="card-body items-center gap-4">
            <h3 className="card-title text-base text-base-content">Aggregate Pass Rate</h3>
            <div className="relative h-48 w-48">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="40" stroke="currentColor" strokeOpacity="0.05" strokeWidth="8" fill="transparent" />
                <circle
                  cx="50" cy="50" r="40"
                  stroke="#10b981" strokeWidth="8" fill="transparent"
                  strokeDasharray={2 * Math.PI * 40}
                  strokeDashoffset={2 * Math.PI * 40 * (1 - (analytics.passRate || 0) / 100)}
                  className="transition-all duration-1000 ease-out"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-bold font-heading text-base-content">{analytics.passRate.toFixed(1)}%</span>
                <span className="text-[10px] text-base-content/50 font-mono font-semibold uppercase tracking-wider mt-1">Pass Rate</span>
              </div>
            </div>
          </div>
        </div>

        {/* Live Telemetry Log */}
        <div className="card bg-base-200 border border-base-300 shadow-sm lg:col-span-2">
          <div className="card-body gap-3">
            <h3 className="card-title text-base text-base-content">Activity Log</h3>
            <div className="flex flex-col gap-2 h-48 overflow-y-auto">
              <div className="flex justify-between items-center p-3 rounded-xl bg-base-300 text-xs font-mono">
                <span className="text-base-content/70">Active examinee list synchronized.</span>
                <span className="badge badge-primary badge-sm">Online</span>
              </div>
              <div className="flex justify-between items-center p-3 rounded-xl bg-base-300 text-xs font-mono">
                <span className="text-base-content/70">Local sync running. Connection stable.</span>
                <span className="badge badge-success badge-sm">Stable</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
