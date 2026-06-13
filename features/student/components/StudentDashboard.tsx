"use client";

import { useMe } from "@/services/auth";
import { useAssignedExams } from "@/services/exam";
import { useAuthStore } from "@/stores/auth";
import { useLockdown } from "@/hooks/useLockdown";
import { useRouter } from "next/navigation";
import { BookOpen, RefreshCw } from "lucide-react";

import DashboardHeader from "./DashboardHeader";
import ProfileCard from "./ProfileCard";
import ExamCard from "./ExamCard";

export default function StudentDashboard() {
  const router = useRouter();
  const logout = useAuthStore((state) => state.logout);
  const { data: student } = useMe();

  const { data: exams, isLoading, isError, refetch, isRefetching } = useAssignedExams({ refetchInterval: 5000 });

  useLockdown({ blockKeyboard: true, blockClipboard: true });

  const handleAction = (examId: string, status: string | null, examStatus: string) => {
    if (status === "Completed") router.push(`/result?examId=${examId}`);
    else if (status === "Ongoing") router.push(`/exam?examId=${examId}`);
    else if (status === "Pending" && examStatus === "active") router.push(`/instructions?examId=${examId}`);
  };

  return (
    <div className="min-h-screen bg-base-100 text-base-content flex flex-col p-4 sm:p-6 lg:p-8 select-none">

      <DashboardHeader onLogout={logout} />

      <main className="w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">

        {/* Profile */}
        {student && <ProfileCard student={student} />}

        {/* Exams Area */}
        <div className="lg:col-span-3 flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-heading text-xl md:text-2xl font-bold text-base-content mb-1">
                Your Exams
              </h2>
              <p className="text-xs text-base-content/50">
                Select an active examination to begin.
              </p>
            </div>
            <button
              onClick={() => refetch()}
              disabled={isRefetching}
              className="btn btn-ghost btn-sm gap-2"
            >
              <RefreshCw className={`h-4 w-4 ${isRefetching ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1, 2].map((i) => <div key={i} className="skeleton h-48 rounded-2xl" />)}
            </div>
          ) : isError ? (
            <div className="card bg-error/5 border border-error/20 shadow-sm">
              <div className="card-body items-center text-center py-10">
                <h3 className="font-heading text-base font-semibold text-error">Failed to Load Exams</h3>
                <p className="text-xs text-base-content/50">Could not fetch your assigned exams. Please try again.</p>
              </div>
            </div>
          ) : !exams || exams.length === 0 ? (
            <div className="card bg-base-200 border border-base-300 shadow-sm">
              <div className="card-body items-center text-center py-14">
                <div className="h-12 w-12 rounded-xl bg-base-300 border border-base-content/10 flex items-center justify-center mb-4 text-base-content/40">
                  <BookOpen className="h-6 w-6" />
                </div>
                <h3 className="font-heading text-base font-semibold text-base-content">No Exams Assigned</h3>
                <p className="text-xs text-base-content/50 max-w-md leading-relaxed">
                  You don&apos;t have any exams scheduled. Contact your administrator if you believe this is incorrect.
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {exams.map((exam) => (
                <ExamCard key={exam.id} exam={exam} onAction={handleAction} />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
