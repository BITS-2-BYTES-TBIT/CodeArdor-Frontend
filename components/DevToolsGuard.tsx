"use client";

import { ReactNode } from "react";
import { ShieldAlert } from "lucide-react";
import { useLockdown } from "@/hooks/useLockdown";

interface DevToolsGuardProps {
  children: ReactNode;
}

export default function DevToolsGuard({ children }: DevToolsGuardProps) {
  const { isDevToolsOpen } = useLockdown({
    detectDevTools: true,
  });

  if (isDevToolsOpen) {
    return (
      <div className="z-[9999] fixed inset-0 flex flex-col items-center justify-center bg-[#090d16] text-[#f43f5e] p-6 select-none">
        <div className="text-center space-y-4 max-w-md animate-pulse">
          <div className="inline-flex h-20 w-20 items-center justify-center rounded-xl bg-[#f43f5e]/10 border-2 border-[#f43f5e]">
            <ShieldAlert className="h-10 w-10 text-[#f43f5e]" />
          </div>
          <h1 className="text-3xl font-black font-heading tracking-wider">CONSOLE DETECTED</h1>
          <p className="text-sm text-[#94a3b8] leading-relaxed">
            Developer tools have been opened in this browser. To preserve exam integrity, access is blocked until they are closed.
          </p>
          <div className="text-[10px] text-[#94a3b8]/45 font-mono pt-4 border-t border-white/5">
            LOG_EVENT: DEVTOOLS_OPEN_VIOLATION // SHUTDOWN_OVERLAY_ACTIVE
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
