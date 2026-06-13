"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useExamAttempt, useStudentStatus, useTabSwitch, useSyncAnswers, useSubmitExam } from "@/services/exam";
import { useLockdown } from "@/hooks/useLockdown";
import { db } from "@/lib/db";
import { AlertOctagon } from "lucide-react";



import ExamNavbar from "./ExamNavbar";
import QuestionPalette from "./QuestionPalette";
import QuestionPanel from "./QuestionPanel";
import ExamFooter from "./ExamFooter";
import WarningDialog from "./WarningDialog";
import SubmitConfirmDialog from "./SubmitConfirmDialog";
import FullscreenRequiredOverlay from "./FullscreenRequiredOverlay";
import SuspendedOverlays from "./SuspendedOverlays";

export default function ExamEngine() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const examId = searchParams.get("examId") || "";

  // UI state variables
  const [currentIdx, setCurrentIdx] = useState(0);
  const [visited, setVisited] = useState<Set<string>>(new Set());
  const [selectedLanguage, setSelectedLanguage] = useState<string>("python");

  // Local mirror of answers/review lists to update UI with zero latency
  const [localAnswers, setLocalAnswers] = useState<Record<string, number>>({});
  const [localReview, setLocalReview] = useState<string[]>([]);

  // Security warning and confirm states
  const [showWarningModal, setShowWarningModal] = useState(false);
  const [currentWarnings, setCurrentWarnings] = useState(0);
  const [showConfirmSubmit, setShowConfirmSubmit] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Fullscreen grace states
  const [isFullscreenExited, setIsFullscreenExited] = useState(false);
  const [fullscreenCountdown, setFullscreenCountdown] = useState(1.5);
  const fullscreenTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Remaining time in milliseconds
  const [remainingTime, setRemainingTime] = useState<number | null>(null);

  // Debounce timeout ref
  const syncTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Sync status tracking
  const [isOnline, setIsOnline] = useState(true);
  const [unsyncedCount, setUnsyncedCount] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);

  // React Query status and metrics queries
  const { data: startData, isLoading: isExamLoading, isError: isExamError, error: examError } = useExamAttempt(examId);
  const { data: statusData, refetch: refetchStatus } = useStudentStatus({ refetchInterval: 4000 });

  const tabSwitchMutation = useTabSwitch();
  const syncAnswersMutation = useSyncAnswers();
  const submitExamMutation = useSubmitExam();

  const isBanned = statusData?.isBanned || false;
  const isSessionHeld = statusData?.isSessionHeld || false;

  // Sync warnings from status polling
  useEffect(() => {
    if (statusData) {
      setCurrentWarnings(statusData.warningCount);
      if (statusData.warningCount === 0) {
        setShowWarningModal(false);
      }
    }
  }, [statusData]);

  // Online/offline tracking
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    setIsOnline(navigator.onLine);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  // Update unsynced count from Dexie
  const updateUnsyncedCount = async () => {
    if (!examId) return;
    const rows = await db.answers.where("examId").equals(examId).toArray();
    setUnsyncedCount(rows.filter((r) => !r.synced).length);
  };

  // Local Dexie sync trigger
  const syncWithBackend = async (): Promise<boolean> => {
    if (!examId) return false;
    setIsSyncing(true);
    try {
      const localRows = await db.answers.where("examId").equals(examId).toArray();
      const unsyncedRows = localRows.filter((r) => !r.synced);
      if (unsyncedRows.length === 0) return true;

      const answers: Record<string, number> = {};
      const markedForReview: string[] = [];
      localRows.forEach((r) => {
        if (r.optionIndex !== null) {
          answers[r.questionId] = r.optionIndex;
        }
        if (r.markedForReview) {
          markedForReview.push(r.questionId);
        }
      });

      await syncAnswersMutation.mutateAsync({
        examId,
        answers,
        markedForReview,
      });

      // Flag rows as synced in Dexie
      const ids = unsyncedRows.map((r) => r.id);
      await db.answers.where("id").anyOf(ids).modify({ synced: true });
      await updateUnsyncedCount();
      return true;
    } catch (err) {
      console.error("Local answers sync failed:", err);
      return false;
    } finally {
      setIsSyncing(false);
    }
  };

  const triggerDebouncedSync = () => {
    if (syncTimeoutRef.current) {
      clearTimeout(syncTimeoutRef.current);
    }
    syncTimeoutRef.current = setTimeout(() => {
      syncWithBackend();
    }, 2000);
  };

  // VisibilityChange hidden event triggers Keepalive sync
  useEffect(() => {
    if (!examId) return;

    const handleVisibilityOrUnload = () => {
      if (document.visibilityState === "hidden") {
        const token = localStorage.getItem("access_token");
        if (!token) return;

        db.answers
          .where("examId")
          .equals(examId)
          .toArray()
          .then((localRows) => {
            const unsyncedRows = localRows.filter((r) => !r.synced);
            if (unsyncedRows.length === 0) return;

            const answers: Record<string, number> = {};
            const markedForReview: string[] = [];
            localRows.forEach((r) => {
              if (r.optionIndex !== null) {
                answers[r.questionId] = r.optionIndex;
              }
              if (r.markedForReview) {
                markedForReview.push(r.questionId);
              }
            });

            const url = `${
              process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api"
            }/exams/${examId}/sync`;

            fetch(url, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify({ answers, markedForReview }),
              keepalive: true,
            }).then((res) => {
              if (res.ok) {
                const ids = unsyncedRows.map((r) => r.id);
                db.answers
                  .where("id")
                  .anyOf(ids)
                  .modify({ synced: true });
              }
            });
          });
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityOrUnload);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityOrUnload);
    };
  }, [examId]);

  // Periodic 10s fallback loop
  useEffect(() => {
    const fallbackSyncInterval = setInterval(() => {
      syncWithBackend();
    }, 10000);

    return () => clearInterval(fallbackSyncInterval);
  }, [examId]);

  // Tab switch violation trigger
  const logTabSwitch = async (reason: string) => {
    if (isBanned || isSessionHeld || submitExamMutation.isSuccess) return;

    try {
      const res = await tabSwitchMutation.mutateAsync({
        examId,
        details: reason,
      });
      setCurrentWarnings(res.warningCount);
      if (res.isSessionHeld) {
        refetchStatus();
      } else {
        setShowWarningModal(true);
      }
    } catch (err) {
      console.error("Failed to report tab switch violation:", err);
    }
  };

  // Bind browser locks
  useLockdown({
    blockKeyboard: true,
    blockClipboard: true,
    onTabSwitch: () => {
      logTabSwitch("Browser tab focus loss (blur/visibilitychange)");
    },
  });

  // Fullscreen Change grace timer (1.5s countdown)
  useEffect(() => {
    if (typeof window === "undefined" || isExamLoading || isExamError) return;

    const handleFullscreenChange = () => {
      const isFS = !!document.fullscreenElement;
      if (!isFS) {
        setIsFullscreenExited(true);
        setFullscreenCountdown(1.5);

        if (fullscreenTimerRef.current) clearInterval(fullscreenTimerRef.current);

        let timeLeft = 1.5;
        fullscreenTimerRef.current = setInterval(() => {
          timeLeft -= 0.5;
          setFullscreenCountdown(Math.max(0, timeLeft));
          if (timeLeft <= 0) {
            clearInterval(fullscreenTimerRef.current!);
            fullscreenTimerRef.current = null;
            logTabSwitch("Exited fullscreen mode beyond grace period");
          }
        }, 500);
      } else {
        setIsFullscreenExited(false);
        if (fullscreenTimerRef.current) {
          clearInterval(fullscreenTimerRef.current);
          fullscreenTimerRef.current = null;
        }
      }
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      if (fullscreenTimerRef.current) clearInterval(fullscreenTimerRef.current);
    };
  }, [examId, isExamLoading, isExamError]);

  // Seed local DB once query fetches exam data — MERGE with local unsynced state
  useEffect(() => {
    if (startData) {
      const initDexie = async () => {
        const { submission } = startData;

        // Read existing local rows first to preserve unsynced changes
        const existingLocalRows = await db.answers.where("examId").equals(examId).toArray();
        const localUnsyncedMap = new Map<string, typeof existingLocalRows[0]>();
        existingLocalRows.forEach((row) => {
          if (!row.synced) {
            localUnsyncedMap.set(row.questionId, row);
          }
        });

        const rows = startData.questions.map((q) => {
          const serverOptionIndex = submission.answers[q.id] !== undefined ? submission.answers[q.id] : null;
          const serverMarkedForReview = submission.markedForReview.includes(q.id);
          const localUnsynced = localUnsyncedMap.get(q.id);

          // If local has unsynced changes, prefer local over server
          if (localUnsynced) {
            return {
              ...localUnsynced,
              synced: false, // keep it unsynced so it gets pushed
            };
          }

          return {
            id: `${examId}_${q.id}`,
            examId,
            questionId: q.id,
            optionIndex: serverOptionIndex,
            markedForReview: serverMarkedForReview,
            synced: true,
            updatedAt: Date.now(),
          };
        });

        await db.answers.bulkPut(rows);

        // Build merged answer/review state from Dexie (authoritative source)
        const mergedAnswers: Record<string, number> = {};
        const mergedReview: string[] = [];
        rows.forEach((r) => {
          if (r.optionIndex !== null) {
            mergedAnswers[r.questionId] = r.optionIndex;
          }
          if (r.markedForReview) {
            mergedReview.push(r.questionId);
          }
        });

        setLocalAnswers(mergedAnswers);
        setLocalReview(mergedReview);

        // Visited tracking
        const initialVisited = new Set<string>();
        if (startData.questions[0]) {
          initialVisited.add(startData.questions[0].id);
        }
        Object.keys(mergedAnswers).forEach((qid) => {
          initialVisited.add(qid);
        });
        setVisited(initialVisited);

        // Setup duration timer
        const startTimeUnix = new Date(submission.startTime).getTime();
        const examDuration = (startData.examDuration || 30) * 60 * 1000;
        const elapsed = Date.now() - startTimeUnix;
        setRemainingTime(Math.max(0, examDuration - elapsed));

        // Trigger an immediate sync if there are unsynced local rows
        if (localUnsyncedMap.size > 0) {
          triggerDebouncedSync();
        }
      };

      initDexie();
    }
  }, [startData, examId]);

  const questions = startData?.questions || [];
  const currentQuestion = questions[currentIdx];

  const handleSelectOption = async (optionIdx: number) => {
    if (!currentQuestion) return;
    const isReview = localReview.includes(currentQuestion.id);

    setLocalAnswers((prev) => ({ ...prev, [currentQuestion.id]: optionIdx }));

    await db.answers.put({
      id: `${examId}_${currentQuestion.id}`,
      examId,
      questionId: currentQuestion.id,
      optionIndex: optionIdx,
      markedForReview: isReview,
      synced: false,
      updatedAt: Date.now(),
    });

    await updateUnsyncedCount();
    triggerDebouncedSync();
  };

  const handleClearAnswer = async () => {
    if (!currentQuestion) return;
    const isReview = localReview.includes(currentQuestion.id);

    setLocalAnswers((prev) => {
      const next = { ...prev };
      delete next[currentQuestion.id];
      return next;
    });

    await db.answers.put({
      id: `${examId}_${currentQuestion.id}`,
      examId,
      questionId: currentQuestion.id,
      optionIndex: null,
      markedForReview: isReview,
      synced: false,
      updatedAt: Date.now(),
    });

    await updateUnsyncedCount();
    triggerDebouncedSync();
  };

  const handleToggleReview = async () => {
    if (!currentQuestion) return;
    const currentOption = localAnswers[currentQuestion.id] !== undefined ? localAnswers[currentQuestion.id] : null;
    const isReview = localReview.includes(currentQuestion.id);

    let nextReview: string[];
    if (isReview) {
      nextReview = localReview.filter((id) => id !== currentQuestion.id);
    } else {
      nextReview = [...localReview, currentQuestion.id];
    }
    setLocalReview(nextReview);

    await db.answers.put({
      id: `${examId}_${currentQuestion.id}`,
      examId,
      questionId: currentQuestion.id,
      optionIndex: currentOption,
      markedForReview: !isReview,
      synced: false,
      updatedAt: Date.now(),
    });

    await updateUnsyncedCount();
    triggerDebouncedSync();
  };

  const handleQuestionChange = (newIdx: number) => {
    if (newIdx < 0 || newIdx >= questions.length) return;
    setCurrentIdx(newIdx);

    const q = questions[newIdx];
    if (q) {
      setVisited((prev) => {
        const next = new Set(prev);
        next.add(q.id);
        return next;
      });
    }
  };

  const handleFinalSubmit = async () => {
    setShowConfirmSubmit(false);
    setSubmitError(null);

    // Attempt sync with retry before submit
    let syncOk = await syncWithBackend();
    if (!syncOk) {
      // Retry once after a brief delay
      await new Promise((r) => setTimeout(r, 1000));
      syncOk = await syncWithBackend();
    }
    if (!syncOk) {
      setSubmitError("Could not sync your latest answers to the server. Please check your connection and try submitting again.");
      return;
    }

    try {
      await submitExamMutation.mutateAsync(examId);
      router.replace(`/result?examId=${examId}`);
    } catch (err: any) {
      setSubmitError(err?.message || "Failed to submit examination. Please try again.");
    }
  };

  const requestFullscreen = () => {
    if (document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch((err) => {
        console.warn("Fullscreen request rejected:", err);
      });
    }
  };

  if (isExamLoading) {
    return (
      <div className="min-h-screen bg-base-100 flex items-center justify-center p-6">
        <div className="flex flex-col items-center gap-4">
          <span className="loading loading-spinner loading-md text-primary" />
          <p className="text-xs font-mono text-base-content/50 tracking-widest animate-pulse">
            Loading exam...
          </p>
        </div>
      </div>
    );
  }

  if (isExamError || !currentQuestion) {
    const errorMsg = (examError as any)?.message || "An error occurred while loading the exam.";
    return (
      <div className="min-h-screen bg-base-100 flex items-center justify-center p-6 select-none">
        <div className="card bg-base-200 border border-error/20 shadow-md max-w-md w-full">
          <div className="card-body items-center text-center gap-4">
            <AlertOctagon className="h-12 w-12 text-error" />
            <h2 className="card-title font-heading text-base-content">Unable to Load Exam</h2>
            <p className="text-xs text-base-content/50">{errorMsg}</p>
            <button onClick={() => router.push("/dashboard")} className="btn btn-ghost btn-sm mt-2">Back to Dashboard</button>
          </div>
        </div>
      </div>
    );
  }

  // Active suspend status blockers
  if (isBanned || isSessionHeld) {
    return <SuspendedOverlays isBanned={isBanned} isSessionHeld={isSessionHeld} />;
  }

  return (
    <div className="min-h-screen bg-base-100 text-base-content flex flex-col select-none">
      {/* Top Navbar */}
      <ExamNavbar
        examTitle={(startData?.questions?.length ?? 0) > 0 ? "CS CBT 2026" : "Loading..."}
        remainingTime={remainingTime}
        setRemainingTime={setRemainingTime}
        onTimeout={handleFinalSubmit}
        onSubmitClick={() => setShowConfirmSubmit(true)}
        isOnline={isOnline}
        unsyncedCount={unsyncedCount}
        isSyncing={isSyncing}
      />

      {/* Main Workspace layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left sidebar palette */}
        <QuestionPalette
          questions={questions}
          currentIdx={currentIdx}
          visited={visited}
          localAnswers={localAnswers}
          localReview={localReview}
          onSelectQuestion={handleQuestionChange}
        />

        {/* Central panel */}
        <main className="flex-1 flex flex-col justify-between bg-background overflow-y-auto p-6">
          <QuestionPanel
            question={currentQuestion}
            currentIdx={currentIdx}
            totalQuestions={questions.length}
            localAnswers={localAnswers}
            selectedLanguage={selectedLanguage}
            onSelectLanguage={setSelectedLanguage}
            onSelectOption={handleSelectOption}
          />

          {/* Navigation footer */}
          <ExamFooter
            currentIdx={currentIdx}
            totalQuestions={questions.length}
            hasAnswerSelected={localAnswers[currentQuestion.id] !== undefined}
            isMarkedForReview={localReview.includes(currentQuestion.id)}
            onNavigate={handleQuestionChange}
            onToggleReview={handleToggleReview}
            onClearResponse={handleClearAnswer}
          />
        </main>
      </div>

      {/* Fullscreen exited Overlay */}
      <FullscreenRequiredOverlay
        isOpen={isFullscreenExited}
        countdown={fullscreenCountdown}
        onRequestRestore={requestFullscreen}
      />

      {/* Proctor warnings warning modal */}
      <WarningDialog
        isOpen={showWarningModal}
        warningsCount={currentWarnings}
        onConfirm={() => {
          setShowWarningModal(false);
          requestFullscreen();
        }}
      />

      {/* Confirm Final Submit Modal */}
      <SubmitConfirmDialog
        isOpen={showConfirmSubmit}
        onClose={() => setShowConfirmSubmit(false)}
        onConfirm={handleFinalSubmit}
        answeredCount={Object.keys(localAnswers).length}
        totalCount={questions.length}
        reviewCount={localReview.length}
      />

      {/* Submit error banner */}
      {submitError && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 max-w-lg w-[calc(100%-2rem)]">
          <div className="flex items-start gap-3 p-4 rounded-xl border border-error/20 bg-base-200 shadow-lg text-error text-xs">
            <AlertOctagon className="h-4 w-4 shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-semibold">{submitError}</p>
            </div>
            <button onClick={() => setSubmitError(null)} className="btn btn-ghost btn-xs text-error">Dismiss</button>
          </div>
        </div>
      )}
    </div>
  );
}
