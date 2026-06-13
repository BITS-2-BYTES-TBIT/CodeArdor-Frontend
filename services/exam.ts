import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";
import {
  Exam,
  StudentStatus,
  StartExamResponse,
  Submission,
  Result,
} from "@/types/exam";

// 1. Get assigned exams for student
export function useAssignedExams(options?: { refetchInterval?: number }) {
  return useQuery<Exam[]>({
    queryKey: ["assignedExams"],
    queryFn: () => apiRequest<Exam[]>("/exams/assigned"),
    refetchInterval: options?.refetchInterval,
  });
}

// 2. Get student status (isBanned, isFlagged, isSessionHeld, heldExamId)
export function useStudentStatus(options?: { refetchInterval?: number }) {
  return useQuery<StudentStatus>({
    queryKey: ["studentStatus"],
    queryFn: () => apiRequest<StudentStatus>("/exams/status"),
    refetchInterval: options?.refetchInterval,
  });
}

// 3. Start or Resume Exam Mutation
export function useStartExam() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (examId: string) =>
      apiRequest<StartExamResponse>(`/exams/${examId}/start`, {
        method: "POST",
      }),
    onSuccess: (_, examId) => {
      queryClient.invalidateQueries({ queryKey: ["assignedExams"] });
      queryClient.invalidateQueries({ queryKey: ["examAttempt", examId] });
    },
  });
}

// 3b. Exam Attempt Query (Idempotent start/resume session query)
export function useExamAttempt(examId: string, enabled: boolean = true) {
  return useQuery<StartExamResponse>({
    queryKey: ["examAttempt", examId],
    queryFn: () =>
      apiRequest<StartExamResponse>(`/exams/${examId}/start`, {
        method: "POST",
      }),
    enabled: !!examId && enabled,
    staleTime: Infinity,
    refetchOnWindowFocus: false,
    retry: 2,
    retryDelay: 1000,
  });
}

// 4. Save Single Answer
export function useSaveAnswer() {
  return useMutation({
    mutationFn: ({
      examId,
      questionId,
      optionIndex,
    }: {
      examId: string;
      questionId: string;
      optionIndex: number | null;
    }) =>
      apiRequest<Submission>(`/exams/${examId}/save-answer`, {
        method: "POST",
        body: JSON.stringify({ questionId, optionIndex }),
      }),
  });
}

// 5. Toggle Mark for Review
export function useMarkReview() {
  return useMutation({
    mutationFn: ({
      examId,
      questionId,
    }: {
      examId: string;
      questionId: string;
    }) =>
      apiRequest<Submission>(`/exams/${examId}/mark-review`, {
        method: "POST",
        body: JSON.stringify({ questionId }),
      }),
  });
}

// 6. Log Tab Switch Violation
export function useTabSwitch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      examId,
      details,
    }: {
      examId: string;
      details: string | null;
    }) =>
      apiRequest<{ warningCount: number; tabSwitchCount: number; isSessionHeld: boolean }>(
        `/exams/${examId}/tab-switch`,
        {
          method: "POST",
          body: JSON.stringify({ details }),
        }
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["studentStatus"] });
    },
  });
}

// 7. Bulk Sync Answers
export function useSyncAnswers() {
  return useMutation({
    mutationFn: ({
      examId,
      answers,
      markedForReview,
    }: {
      examId: string;
      answers: Record<string, number>;
      markedForReview: string[];
    }) =>
      apiRequest<Submission>(`/exams/${examId}/sync`, {
        method: "POST",
        body: JSON.stringify({ answers, markedForReview }),
      }),
  });
}

// 8. Submit Exam (Finalize & Grade)
export function useSubmitExam() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (examId: string) =>
      apiRequest<Result>(`/exams/${examId}/submit`, {
        method: "POST",
      }),
    onSuccess: (_, examId) => {
      queryClient.invalidateQueries({ queryKey: ["assignedExams"] });
      queryClient.invalidateQueries({ queryKey: ["examResult", examId] });
      queryClient.invalidateQueries({ queryKey: ["studentStatus"] });
    },
  });
}

// 9. Fetch Exam Result
export function useExamResult(examId: string, enabled: boolean = true) {
  return useQuery<Result>({
    queryKey: ["examResult", examId],
    queryFn: () => apiRequest<Result>(`/exams/${examId}/result`),
    enabled: !!examId && enabled,
    retry: false,
  });
}
