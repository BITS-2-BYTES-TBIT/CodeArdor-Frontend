"use client";

import { Question } from "@/types/exam";

interface QuestionPaletteProps {
  questions: Question[];
  currentIdx: number;
  visited: Set<string>;
  localAnswers: Record<string, number>;
  localReview: string[];
  onSelectQuestion: (idx: number) => void;
}

export default function QuestionPalette({
  questions,
  currentIdx,
  visited,
  localAnswers,
  localReview,
  onSelectQuestion,
}: QuestionPaletteProps) {
  return (
    <aside className="w-80 bg-base-200 border-r border-base-300 flex flex-col justify-between overflow-y-auto">
      <div className="p-4 flex flex-col gap-4">
        <h3 className="text-xs font-mono text-base-content/50 tracking-wider uppercase border-b border-base-300 pb-2">
          Question Palette
        </h3>

        {/* Legend */}
        <div className="grid grid-cols-2 gap-2 text-[10px] font-mono leading-relaxed select-none text-base-content/60">
          <div className="flex items-center gap-1.5"><span className="badge badge-success badge-xs rounded" /><span>Answered</span></div>
          <div className="flex items-center gap-1.5"><span className="badge badge-error badge-outline badge-xs rounded" /><span>Unanswered</span></div>
          <div className="flex items-center gap-1.5"><span className="badge badge-secondary badge-outline badge-xs rounded" /><span>Marked (Review)</span></div>
          <div className="flex items-center gap-1.5"><span className="badge badge-secondary badge-xs rounded" /><span>Marked + Ans</span></div>
          <div className="flex items-center gap-1.5"><span className="badge badge-neutral badge-xs rounded" /><span>Unvisited</span></div>
        </div>

        <div className="divider my-0" />

        {/* Grid */}
        <div className="grid grid-cols-5 gap-2 pt-1">
          {questions.map((q, idx) => {
            const isCurrent = idx === currentIdx;
            const hasAnswer = localAnswers[q.id] !== undefined;
            const isReview = localReview.includes(q.id);
            const isVisited = visited.has(q.id);

            let btnClass = "btn-neutral";
            if (isReview && hasAnswer) {
              btnClass = "btn-secondary";
            } else if (isReview) {
              btnClass = "btn-secondary btn-outline";
            } else if (hasAnswer) {
              btnClass = "btn-success";
            } else if (isVisited) {
              btnClass = "btn-error btn-outline";
            }
            if (isCurrent) {
              btnClass += " ring-2 ring-primary ring-offset-2 ring-offset-base-100 scale-105 z-10";
            }

            return (
              <button
                key={q.id}
                onClick={() => onSelectQuestion(idx)}
                className={`btn btn-sm w-9 h-9 min-h-0 p-0 font-mono text-xs cursor-pointer ${btnClass}`}
              >
                {(idx + 1).toString().padStart(2, "0")}
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
