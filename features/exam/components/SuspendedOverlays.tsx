"use client";

import { AlertOctagon, Lock } from "lucide-react";

interface SuspendedOverlaysProps {
  isBanned: boolean;
  isSessionHeld: boolean;
}

export default function SuspendedOverlays({ isBanned, isSessionHeld }: SuspendedOverlaysProps) {
  if (isBanned) {
    return (
      <div className="z-[9999] fixed inset-0 flex flex-col items-center justify-center bg-base-300 p-6 select-none">
        <div className="text-center space-y-4 max-w-md">
          <div className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-error/10 border-2 border-error">
            <AlertOctagon className="h-10 w-10 text-error" />
          </div>
          <h1 className="font-heading text-2xl md:text-3xl font-bold tracking-tight text-error uppercase">Access Revoked</h1>
          <p className="text-sm text-base-content/60 leading-relaxed">
            Your exam has been terminated due to security violations. Please contact your administrator.
          </p>
          <div className="text-[10px] text-base-content/40 font-mono pt-4 border-t border-base-content/20 select-none">
            Status: Banned
          </div>
        </div>
      </div>
    );
  }

  if (isSessionHeld) {
    return (
      <div className="z-[9999] fixed inset-0 flex flex-col items-center justify-center bg-base-300 p-6 select-none">
        <div className="text-center space-y-4 max-w-md">
          <div className="inline-flex h-20 w-20 items-center justify-center rounded-xl bg-warning/10 border-2 border-warning">
            <Lock className="h-10 w-10 text-warning" />
          </div>
          <h1 className="font-heading text-2xl md:text-3xl font-bold tracking-tight text-warning uppercase">Session Paused</h1>
          <p className="text-sm text-base-content/60 leading-relaxed">
            Your exam has been paused due to too many tab switches. Please wait for an administrator to resume your session.
          </p>
          <div className="text-[10px] text-base-content/40 font-mono pt-4 border-t border-base-content/20 select-none">
            Status: Paused
          </div>
        </div>
      </div>
    );
  }

  return null;
}
