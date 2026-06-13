"use client";

import { Wifi, WifiOff, Loader2 } from "lucide-react";

interface SyncStatusProps {
  isOnline: boolean;
  unsyncedCount: number;
  isSyncing: boolean;
}

export default function SyncStatus({ isOnline, unsyncedCount, isSyncing }: SyncStatusProps) {
  if (!isOnline) {
    return (
      <div className="flex items-center gap-1.5 text-[10px] font-mono text-error select-none px-2 py-1 rounded-md bg-error/10 border border-error/20">
        <WifiOff className="h-3 w-3" />
        Offline — answers saved locally
      </div>
    );
  }

  if (isSyncing) {
    return (
      <div className="flex items-center gap-1.5 text-[10px] font-mono text-warning select-none px-2 py-1 rounded-md bg-warning/10 border border-warning/20">
        <Loader2 className="h-3 w-3 animate-spin" />
        Syncing...
      </div>
    );
  }

  if (unsyncedCount > 0) {
    return (
      <div className="flex items-center gap-1.5 text-[10px] font-mono text-warning select-none px-2 py-1 rounded-md bg-warning/10 border border-warning/20">
        <Wifi className="h-3 w-3" />
        {unsyncedCount} unsynced
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1.5 text-[10px] font-mono text-success select-none px-2 py-1 rounded-md bg-success/10 border border-success/20">
      <Wifi className="h-3 w-3" />
      Synced
    </div>
  );
}
