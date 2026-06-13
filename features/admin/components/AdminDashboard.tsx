"use client";

import { useState } from "react";
import { useAuthStore } from "@/stores/auth";
import { useMe } from "@/services/auth";
import { Shield, LogOut } from "lucide-react";
import Avatar from "@/components/Avatar";
import WSStatus from "@/components/WSStatus";

import AnalyticsTab from "./AnalyticsTab";
import StudentsTab from "./StudentsTab";
import ExamsTab from "./ExamsTab";
import QuestionsTab from "./QuestionsTab";
import ProctorTab from "./ProctorTab";
import HeldTab from "./HeldTab";
import LeaderboardTab from "./LeaderboardTab";
import ControlsTab from "./ControlsTab";

const TABS = [
  { id: "analytics",   label: "Analytics" },
  { id: "students",    label: "Students" },
  { id: "exams",       label: "Exams" },
  { id: "questions",   label: "Questions" },
  { id: "proctor",     label: "Live Proctor" },
  { id: "held",        label: "Paused" },
  { id: "leaderboard", label: "Leaderboard" },
  { id: "admins",      label: "Admins" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export default function AdminDashboard() {
  const logout = useAuthStore((state) => state.logout);
  const { data: adminMe } = useMe();
  const [activeTab, setActiveTab] = useState<TabId>("analytics");

  return (
    <div className="min-h-screen bg-base-100 flex flex-col p-4 sm:p-6 lg:p-8 gap-6">

      {/* Header */}
      <div className="navbar bg-base-200 border border-base-300 rounded-2xl px-6 shadow-md min-h-16">
        <div className="flex-1 flex items-center gap-3">
          {adminMe ? (
            <Avatar photoUrl={adminMe.photo_url} name={adminMe.full_name} size="sm" />
          ) : (
            <div className="avatar placeholder">
              <div className="bg-primary/10 text-primary rounded-xl w-10 border border-primary/20">
                <Shield className="h-5 w-5" />
              </div>
            </div>
          )}
          <div>
            <h1 className="text-lg font-bold font-heading text-base-content leading-tight">
              Admin Dashboard
            </h1>
            {adminMe?.full_name && (
              <p className="text-xs text-base-content/50">
                {adminMe.full_name}
              </p>
            )}
          </div>
        </div>
        <div className="flex-none flex items-center gap-3">
          <WSStatus />
          <button
            onClick={logout}
            className="btn btn-error btn-sm gap-2"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div role="tablist" className="tabs tabs-box bg-base-200 border border-base-300 rounded-2xl p-1 flex-wrap h-auto gap-1">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            role="tab"
            className={`tab text-sm font-medium rounded-xl transition-all ${
              activeTab === tab.id ? "tab-active bg-base-100 !text-base-content shadow-sm" : "text-base-content/50"
            }`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <main className="flex-1">
        {activeTab === "analytics"   && <AnalyticsTab />}
        {activeTab === "students"    && <StudentsTab />}
        {activeTab === "exams"       && <ExamsTab />}
        {activeTab === "questions"   && <QuestionsTab />}
        {activeTab === "proctor"     && <ProctorTab />}
        {activeTab === "held"        && <HeldTab />}
        {activeTab === "leaderboard" && <LeaderboardTab />}
        {activeTab === "admins"      && <ControlsTab adminMe={adminMe || null} />}
      </main>
    </div>
  );
}
