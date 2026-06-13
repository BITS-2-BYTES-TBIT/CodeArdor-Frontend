"use client";

import { FileCheck } from "lucide-react";
import Timer from "./Timer";
import SyncStatus from "./SyncStatus";

interface ExamNavbarProps {
  examTitle: string;
  remainingTime: number | null;
  setRemainingTime: React.Dispatch<React.SetStateAction<number | null>>;
  onTimeout: () => void;
  onSubmitClick: () => void;
  isOnline: boolean;
  unsyncedCount: number;
  isSyncing: boolean;
}

export default function ExamNavbar({
  examTitle,
  remainingTime,
  setRemainingTime,
  onTimeout,
  onSubmitClick,
  isOnline,
  unsyncedCount,
  isSyncing,
}: ExamNavbarProps) {
  return (
    <header className="w-full bg-base-200 border-b border-base-300 px-6 py-3 flex justify-between items-center z-10 shadow-sm select-none">
      <div className="flex items-center gap-2">
        <span className="font-heading text-sm font-semibold text-base-content">{examTitle}</span>
      </div>

      <div className="flex items-center gap-3">
        <SyncStatus isOnline={isOnline} unsyncedCount={unsyncedCount} isSyncing={isSyncing} />
        <Timer
          remainingTime={remainingTime}
          setRemainingTime={setRemainingTime}
          onTimeout={onTimeout}
        />
        <button onClick={onSubmitClick} className="btn btn-error btn-sm gap-2">
          <FileCheck className="h-4 w-4" />
          Submit Test
        </button>
      </div>
    </header>
  );
}
