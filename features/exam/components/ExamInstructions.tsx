"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAssignedExams, useStartExam } from "@/services/exam";
import { useLockdown } from "@/hooks/useLockdown";
import { ShieldAlert, Clock, Award, AlertTriangle, ArrowRight, AlertOctagon } from "lucide-react";

export default function ExamInstructions() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const examId = searchParams.get("examId") || "";

  const [agreed, setAgreed] = useState(false);
  const [startError, setStartError] = useState<string | null>(null);
  const startExam = useStartExam();

  const { data: exams, isLoading } = useAssignedExams();
  const currentExam = exams?.find((e) => e.id === examId);

  useLockdown({ blockKeyboard: true, blockClipboard: true });

  const handleStart = () => {
    if (!agreed || !examId) return;
    setStartError(null);
    startExam.mutate(examId, {
      onSuccess: () => router.push(`/exam?examId=${examId}`),
      onError: (err: any) => {
        const msg = err?.message || "Failed to start the exam. Please try again.";
        setStartError(msg);
      },
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-base-100 flex items-center justify-center p-6">
        <div className="flex flex-col items-center gap-4">
          <span className="loading loading-spinner loading-md text-primary" />
          <p className="text-xs font-mono text-base-content/50 tracking-widest animate-pulse">Loading exam...</p>
        </div>
      </div>
    );
  }

  if (!currentExam) {
    return (
      <div className="min-h-screen bg-base-100 flex items-center justify-center p-6 select-none">
        <div className="card bg-base-200 border border-error/20 shadow-md max-w-md w-full">
          <div className="card-body items-center text-center gap-4">
            <ShieldAlert className="h-12 w-12 text-error" />
            <h2 className="card-title font-heading text-base-content">Exam Not Found</h2>
            <p className="text-xs text-base-content/50">No valid exam found. Please return to the dashboard.</p>
            <button onClick={() => router.push("/dashboard")} className="btn btn-ghost btn-sm mt-2">Return to Dashboard</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-base-100 flex flex-col justify-center items-center p-4 sm:p-6 lg:p-8 select-none">
      <div className="card bg-base-200 border border-base-300 shadow-md w-full max-w-3xl">
        {/* Header */}
          <div className="card-body gap-2 border-b border-base-300 pb-5">
            <h1 className="font-heading text-xl md:text-2xl font-bold text-base-content">{currentExam.title}</h1>
          </div>

        <div className="card-body gap-6">
          {/* Metadata */}
          <div className="grid grid-cols-2 gap-4 bg-base-300 p-4 rounded-xl border border-base-content/5 font-mono text-xs">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-primary" />
              <div>
                <span className="text-base-content/40 block text-[10px]">DURATION</span>
                <span className="font-bold text-base-content">{currentExam.duration} Minutes</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Award className="h-4 w-4 text-success" />
              <div>
                <span className="text-base-content/40 block text-[10px]">MARKS</span>
                <span className="font-bold text-base-content">+{currentExam.positiveMarks} / -{currentExam.negativeMarks}</span>
              </div>
            </div>
          </div>

          {/* Rules */}
          <div className="flex flex-col gap-3">
            <h3 className="font-heading text-sm font-semibold text-warning flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" /> Exam Rules
            </h3>
            <ul className="list-disc pl-5 text-xs text-base-content/60 space-y-2.5 leading-relaxed">
              <li><strong className="text-base-content">Fullscreen Required:</strong> This exam runs in fullscreen mode. Exiting fullscreen will trigger a warning.</li>
              <li><strong className="text-base-content">Tab Switching:</strong> Switching tabs or windows will be recorded. A maximum of <span className="text-error font-bold">3 warnings</span> are allowed before your session is locked.</li>
              <li><strong className="text-base-content">Input Restrictions:</strong> Right-click, copy, paste, and text selection are disabled.</li>
              <li><strong className="text-base-content">Offline Support:</strong> Your answers are saved locally. If you lose connection, continue answering - your progress is cached.</li>
              <li><strong className="text-base-content">Auto-Submit:</strong> When the timer reaches zero, your exam will be submitted automatically.</li>
            </ul>
          </div>

          <div className="divider" />

          {/* Consent checkbox */}
          <label
            onClick={() => setAgreed(!agreed)}
            className="flex items-start gap-3 text-left w-full cursor-pointer p-3 rounded-xl border border-base-content/10 bg-base-300 hover:bg-base-100 transition-colors"
          >
            <input type="checkbox" className="checkbox checkbox-primary checkbox-sm mt-0.5 shrink-0" checked={agreed} onChange={() => {}} />
            <div>
              <span className="text-xs font-semibold text-base-content block">I have read and agree to the exam rules</span>
              <p className="text-[11px] text-base-content/50 leading-relaxed mt-0.5">
                I understand that switching tabs or exiting fullscreen will be recorded. I consent to my activity being monitored during the exam.
              </p>
            </div>
          </label>

          {/* Start error banner */}
          {startError && (
            <div className="flex items-start gap-3 p-3 rounded-xl border border-error/20 bg-error/5 text-error text-xs">
              <AlertOctagon className="h-4 w-4 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">{startError}</p>
                <button onClick={() => setStartError(null)} className="underline mt-1 opacity-70 hover:opacity-100">Dismiss</button>
              </div>
            </div>
          )}

          {/* Footer actions */}
          <div className="flex justify-between items-center pt-2 border-t border-base-300">
            <button onClick={() => router.push("/dashboard")} className="btn btn-ghost btn-sm" disabled={startExam.isPending}>
              Cancel
            </button>
            <button
              onClick={handleStart}
              disabled={!agreed || startExam.isPending}
              className="btn btn-primary btn-sm gap-2"
            >
              {startExam.isPending ? "Starting..." : <><span>Start Exam</span><ArrowRight className="h-4 w-4" /></>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
