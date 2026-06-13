"use client";

import { AlertCircle } from "lucide-react";

interface WarningDialogProps {
  isOpen: boolean;
  warningsCount: number;
  onConfirm: () => void;
}

export default function WarningDialog({ isOpen, warningsCount, onConfirm }: WarningDialogProps) {
  if (!isOpen) return null;

  return (
    <dialog open className="modal modal-open">
      <div className="modal-box bg-base-200 border border-error/30 max-w-sm text-center shadow-2xl select-none">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 rounded-full bg-error/10 border border-error/20 flex items-center justify-center animate-bounce">
            <AlertCircle className="h-6 w-6 text-error" />
          </div>
          <h3 className="font-heading text-lg font-semibold text-error">Warning</h3>
          <p className="text-xs leading-relaxed text-base-content/60">
            A tab switch or loss of focus was detected. This has been recorded.
          </p>
          <span className="badge badge-error badge-outline font-mono font-bold px-3 py-1">
            Warnings: {warningsCount} / 3
          </span>
          <button onClick={onConfirm} className="btn btn-error btn-sm w-full mt-2">
            Resume Exam
          </button>
        </div>
      </div>
    </dialog>
  );
}
