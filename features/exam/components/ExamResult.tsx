"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useExamResult } from "@/services/exam";
import { useLockdown } from "@/hooks/useLockdown";
import confetti from "canvas-confetti";
import { Award, CheckCircle, XCircle, Clock, BarChart, Home } from "lucide-react";

export default function ExamResult() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const examId = searchParams.get("examId") || "";

  const { data: result, isLoading, isError } = useExamResult(examId);

  useLockdown({ blockKeyboard: true, blockClipboard: true });

  useEffect(() => {
    if (result && result.passed) {
      const duration = 3 * 1000;
      const animationEnd = Date.now() + duration;
      const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 100 };
      const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

      const interval: any = setInterval(() => {
        const timeLeft = animationEnd - Date.now();
        if (timeLeft <= 0) return clearInterval(interval);
        const particleCount = 50 * (timeLeft / duration);
        confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
        confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
      }, 250);
      return () => clearInterval(interval);
    }
  }, [result]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-base-100 flex items-center justify-center p-6">
        <div className="flex flex-col items-center gap-4">
          <span className="loading loading-spinner loading-md text-primary" />
          <p className="text-xs font-mono text-base-content/50 tracking-widest animate-pulse">Calculating results...</p>
        </div>
      </div>
    );
  }

  if (isError || !result) {
    return (
      <div className="min-h-screen bg-base-100 flex items-center justify-center p-6 select-none">
        <div className="card bg-base-200 border border-error/20 shadow-md max-w-md w-full">
          <div className="card-body items-center text-center gap-4">
            <XCircle className="h-12 w-12 text-error" />
            <h2 className="card-title font-heading text-base-content">Result Not Found</h2>
            <p className="text-xs text-base-content/50">No completed attempt found. Make sure you have submitted the exam.</p>
            <button onClick={() => router.push("/dashboard")} className="btn btn-ghost btn-sm mt-2">Return to Dashboard</button>
          </div>
        </div>
      </div>
    );
  }

  const examTitle = result.exam?.title || "Examination Attempt";

  return (
    <div className="min-h-screen bg-base-100 flex flex-col justify-center items-center p-4 sm:p-6 lg:p-8 select-none">
      <div className="card bg-base-200 border border-base-300 shadow-md w-full max-w-2xl relative overflow-hidden">
        {/* Glow */}
        <div className={`absolute top-0 right-0 w-48 h-48 rounded-full blur-[80px] opacity-10 pointer-events-none ${result.passed ? "bg-success" : "bg-error"}`} />

        {/* Result Header */}
        <div className="card-body items-center text-center border-b border-base-300 pb-5 gap-3">
          <div className={`h-16 w-16 rounded-full border-2 flex items-center justify-center ${result.passed ? "border-success bg-success/10 text-success animate-pulse" : "border-error bg-error/10 text-error"}`}>
            {result.passed ? <CheckCircle className="h-8 w-8" /> : <XCircle className="h-8 w-8" />}
          </div>
          <h1 className="font-heading text-xl md:text-2xl font-bold text-base-content">{examTitle}</h1>
          <p className="text-xs font-mono text-base-content/40">Submitted: {new Date(result.generatedAt).toLocaleString()}</p>
        </div>

        <div className="card-body gap-6">
          {/* Score highlights */}
          <div className="grid grid-cols-2 gap-4 bg-base-300 p-5 rounded-xl font-mono text-center">
            <div>
              <span className="text-[10px] text-base-content/40 block uppercase">TOTAL SCORE</span>
              <span className={`text-3xl font-bold font-heading ${result.passed ? "text-success" : "text-error"}`}>{result.score.toFixed(2)}</span>
            </div>
            <div>
              <span className="text-[10px] text-base-content/40 block uppercase">ACCURACY</span>
              <span className="text-3xl font-bold font-heading text-primary">{result.percentage.toFixed(1)}%</span>
            </div>
          </div>

          {/* Metrics */}
          <div className="flex flex-col gap-2 font-mono text-xs">
            <h3 className="text-xs font-semibold text-base-content/40 tracking-wide border-b border-base-300 pb-2 uppercase">Attempt Metrics</h3>
            <div className="flex justify-between py-1">
              <span className="text-base-content/50 flex items-center gap-1.5"><CheckCircle className="h-4 w-4 text-success" /> Correct Answers</span>
              <span className="font-bold text-success">{result.correctAnswers} Questions</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-base-content/50 flex items-center gap-1.5"><XCircle className="h-4 w-4 text-error" /> Wrong Answers</span>
              <span className="font-bold text-error">{result.wrongAnswers} Questions</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-base-content/50 flex items-center gap-1.5"><Clock className="h-4 w-4 text-warning" /> Unanswered</span>
              <span className="font-bold text-base-content/60">{result.unanswered} Questions</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-base-content/50 flex items-center gap-1.5"><BarChart className="h-4 w-4 text-secondary" /> Total Graded</span>
              <span className="font-bold text-base-content">{result.totalQuestions} Questions</span>
            </div>
          </div>

          <div className="divider" />

          {/* Performance notification */}
          <div className={`rounded-xl border p-4 flex items-start gap-3 text-xs leading-relaxed ${result.passed ? "bg-success/10 border-success/20 text-success" : "bg-error/10 border-error/20 text-error"}`}>
            <Award className="h-5 w-5 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold block mb-1">{result.passed ? "Exam Passed" : "Exam Not Passed"}</span>
              <p className="text-base-content/60">
                {result.passed
                  ? "Congratulations! You have passed the examination. Your scores have been recorded."
                  : "You did not meet the passing criteria. Please contact your administrator for guidance."}
              </p>
            </div>
          </div>

          {/* Footer */}
          <div className="flex justify-end pt-2 border-t border-base-300">
            <button onClick={() => router.replace("/dashboard")} className="btn btn-secondary btn-sm gap-2">
              <Home className="h-4 w-4" /> Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
