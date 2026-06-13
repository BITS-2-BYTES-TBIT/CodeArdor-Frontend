"use client";

import { FileCheck } from "lucide-react";

interface SubmitConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  answeredCount: number;
  totalCount: number;
  reviewCount: number;
}

export default function SubmitConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  answeredCount,
  totalCount,
  reviewCount,
}: SubmitConfirmDialogProps) {
  const unansweredCount = totalCount - answeredCount;

  if (!isOpen) return null;

  return (
    <dialog open className="modal modal-open">
      <div className="modal-box bg-base-200 border border-base-300 max-w-sm text-center shadow-2xl select-none">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 rounded-full bg-secondary/10 border border-secondary/20 flex items-center justify-center">
            <FileCheck className="h-6 w-6 text-secondary animate-pulse" />
          </div>
          <h3 className="font-heading text-lg font-semibold text-base-content">Submit Exam?</h3>
          <p className="text-xs leading-relaxed text-base-content/60">
            Are you sure you want to submit? Your answers will be graded. This action cannot be undone.
          </p>

          <div className="flex flex-col gap-1.5 font-mono text-[11px] text-left w-full max-w-[240px] border-y border-base-300 py-3">
            <div className="flex justify-between">
              <span className="text-base-content/50">Answered:</span>
              <span className="font-bold text-success">{answeredCount}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-base-content/50">Unanswered:</span>
              <span className="font-bold text-error">{unansweredCount}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-base-content/50">Marked for review:</span>
              <span className="font-bold text-secondary">{reviewCount}</span>
            </div>
          </div>

          <div className="flex gap-2 w-full pt-1">
            <button onClick={onClose} className="btn btn-ghost btn-sm flex-1">Cancel</button>
            <button onClick={onConfirm} className="btn btn-error btn-sm flex-1">Confirm Submission</button>
          </div>
        </div>
      </div>
      <div className="modal-backdrop" onClick={onClose} />
    </dialog>
  );
}
