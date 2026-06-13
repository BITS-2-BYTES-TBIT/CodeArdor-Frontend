"use client";

import { ChevronLeft, ChevronRight, Trash2 } from "lucide-react";

interface ExamFooterProps {
  currentIdx: number;
  totalQuestions: number;
  hasAnswerSelected: boolean;
  isMarkedForReview: boolean;
  onNavigate: (idx: number) => void;
  onToggleReview: () => void;
  onClearResponse: () => void;
}

export default function ExamFooter({
  currentIdx,
  totalQuestions,
  hasAnswerSelected,
  isMarkedForReview,
  onNavigate,
  onToggleReview,
  onClearResponse,
}: ExamFooterProps) {
  return (
    <footer className="border-t border-base-300 pt-4 mt-8 flex justify-between items-center max-w-4xl mx-auto w-full select-none">
      <div className="flex items-center gap-2">
        <button
          onClick={() => onNavigate(currentIdx - 1)}
          disabled={currentIdx === 0}
          className="btn btn-outline btn-sm gap-1.5"
        >
          <ChevronLeft className="h-4 w-4" /> Previous
        </button>

        <button
          onClick={onToggleReview}
          className={`btn btn-sm ${isMarkedForReview ? "btn-secondary btn-outline" : "btn-ghost"}`}
        >
          {isMarkedForReview ? "Marked for Review" : "Mark for Review"}
        </button>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={onClearResponse}
          disabled={!hasAnswerSelected}
          className="btn btn-ghost btn-error btn-sm gap-1.5"
        >
          <Trash2 className="h-4 w-4" /> Clear Response
        </button>

        <button
          onClick={() => onNavigate(currentIdx + 1)}
          disabled={currentIdx === totalQuestions - 1}
          className="btn btn-primary btn-sm gap-1.5"
        >
          Save &amp; Next <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </footer>
  );
}
