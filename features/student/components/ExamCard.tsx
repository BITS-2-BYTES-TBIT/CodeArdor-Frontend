"use client";

import { Exam } from "@/types/exam";
import { Clock, Award, Calendar, Play, FileCheck } from "lucide-react";

interface ExamCardProps {
  exam: Exam;
  onAction: (examId: string, status: string | null, examStatus: string) => void;
}

export default function ExamCard({ exam, onAction }: ExamCardProps) {
  const isOngoing    = exam.status === "Ongoing";
  const isCompleted  = exam.status === "Completed";
  const isActiveSlot = exam.status === "Pending" && exam.examStatus === "active";
  const isScheduled  = exam.status === "Pending" && exam.examStatus === "scheduled";

  const statusBadge = () => {
    if (isCompleted)  return <span className="badge badge-success badge-sm font-mono gap-1"><span className="h-1.5 w-1.5 rounded-full bg-success" />Completed</span>;
    if (isOngoing)    return <span className="badge badge-primary badge-sm font-mono gap-1 animate-pulse"><span className="h-1.5 w-1.5 rounded-full bg-primary" />Ongoing</span>;
    if (isActiveSlot) return <span className="badge badge-warning badge-sm font-mono gap-1"><span className="h-1.5 w-1.5 rounded-full bg-warning" />Active Slot</span>;
    return <span className="badge badge-ghost badge-sm font-mono">Scheduled</span>;
  };

  const actionButton = () => {
    if (isCompleted) return (
      <button onClick={() => onAction(exam.id, exam.status, exam.examStatus)} className="btn btn-success btn-outline btn-sm w-full gap-2">
        <FileCheck className="h-4 w-4" /> View Results
      </button>
    );
    if (isOngoing) return (
      <button onClick={() => onAction(exam.id, exam.status, exam.examStatus)} className="btn btn-primary btn-sm w-full gap-2">
        <Play className="h-4 w-4 fill-current" /> Resume Attempt
      </button>
    );
    if (isActiveSlot) return (
      <button onClick={() => onAction(exam.id, exam.status, exam.examStatus)} className="btn btn-secondary btn-sm w-full gap-2">
        <Play className="h-4 w-4 fill-current" /> Start Exam
      </button>
    );
    return (
      <button disabled className="btn btn-ghost btn-sm w-full opacity-40 cursor-not-allowed">
        {isScheduled ? "Scheduled" : "Unavailable"}
      </button>
    );
  };

  return (
    <div className="card bg-base-200 border border-base-300 shadow-sm hover:border-primary/40 transition-all duration-200 group">
      <div className="card-body gap-3">
        {/* Header */}
        <div className="flex justify-between items-start gap-2">
          {statusBadge()}
          <span className="text-[10px] font-mono text-base-content/30">ID: {exam.id.slice(0, 8)}...</span>
        </div>

        {/* Title */}
        <h3 className="font-heading text-base font-semibold text-base-content group-hover:text-primary transition-colors line-clamp-1">
          {exam.title}
        </h3>
        <p className="text-xs text-base-content/50 line-clamp-2 leading-relaxed min-h-[32px]">
          {exam.description || "No description provided."}
        </p>

        {/* Meta */}
        <div className="flex flex-col gap-1.5 text-xs font-mono text-base-content/50">
          <div className="flex items-center gap-2">
            <Clock className="h-3.5 w-3.5 shrink-0 text-primary" />
            <span>Duration: <strong className="text-base-content">{exam.duration} Minutes</strong></span>
          </div>
          <div className="flex items-center gap-2">
            <Award className="h-3.5 w-3.5 shrink-0 text-secondary" />
            <span>Marks: <strong className="text-success">+{exam.positiveMarks}</strong> / <strong className="text-error">-{exam.negativeMarks}</strong></span>
          </div>
          {exam.scheduledDate && (
            <div className="flex items-center gap-2">
              <Calendar className="h-3.5 w-3.5 shrink-0 text-warning" />
              <span>Scheduled: <strong className="text-base-content">{new Date(exam.scheduledDate).toLocaleString()}</strong></span>
            </div>
          )}
        </div>

        {/* Action */}
        <div className="card-actions mt-2">
          {actionButton()}
        </div>
      </div>
    </div>
  );
}
