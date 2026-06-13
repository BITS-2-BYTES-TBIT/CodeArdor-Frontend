"use client";

import { LogOut } from "lucide-react";
import { useMe } from "@/services/auth";
import Avatar from "@/components/Avatar";
import WSStatus from "@/components/WSStatus";

interface DashboardHeaderProps {
  onLogout: () => void;
}

export default function DashboardHeader({ onLogout }: DashboardHeaderProps) {
  const { data: user } = useMe();

  return (
    <div className="navbar bg-base-200 border border-base-300 rounded-2xl px-6 shadow-md min-h-16 w-full max-w-7xl mx-auto mb-6">
      <div className="flex-1 flex items-center gap-3">
        {user ? (
          <Avatar photoUrl={user.photo_url} name={user.full_name} size="sm" />
        ) : (
          <div className="avatar placeholder">
            <div className="bg-primary/10 text-primary rounded-xl w-10 border border-primary/20">
              <span className="text-sm font-bold">...</span>
            </div>
          </div>
        )}
        <div>
          <h1 className="font-heading text-lg font-semibold text-base-content leading-tight">
            Student Dashboard
          </h1>
          {user?.full_name && (
            <p className="text-[10px] text-base-content/50 font-mono">{user.full_name}</p>
          )}
        </div>
      </div>
      <div className="flex-none flex items-center gap-3">
        <WSStatus />
        <button
          onClick={onLogout}
          className="btn btn-outline btn-error btn-sm gap-2"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </div>
  );
}
