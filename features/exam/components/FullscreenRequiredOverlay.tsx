"use client";

import { Maximize2 } from "lucide-react";

interface FullscreenRequiredOverlayProps {
  isOpen: boolean;
  countdown: number;
  onRequestRestore: () => void;
}

export default function FullscreenRequiredOverlay({
  isOpen,
  countdown,
  onRequestRestore,
}: FullscreenRequiredOverlayProps) {
  if (!isOpen) return null;

  return (
    <div className="z-[9999] fixed inset-0 flex flex-col items-center justify-center bg-base-100/98 text-warning p-6 select-none">
      <div className="text-center flex flex-col items-center gap-4 max-w-md animate-pulse">
        <div className="h-16 w-16 flex items-center justify-center rounded-xl bg-warning/10 border border-warning/20">
          <Maximize2 className="h-8 w-8 text-warning animate-bounce" />
        </div>
        <h1 className="font-heading text-xl md:text-2xl font-bold text-base-content">
          Fullscreen Mode Required
        </h1>
        <p className="text-sm text-base-content/50 leading-relaxed">
          You have exited fullscreen mode. Please return to fullscreen to continue the exam.
        </p>
        <p className="text-xs text-error font-mono">
          Warning in: <span className="font-bold text-lg">{countdown.toFixed(1)}s</span>
        </p>
        <button
          onClick={onRequestRestore}
          className="btn btn-warning btn-sm w-full text-warning-content"
        >
          Enter Fullscreen
        </button>
      </div>
    </div>
  );
}
