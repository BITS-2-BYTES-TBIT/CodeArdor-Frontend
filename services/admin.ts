import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";
import { Exam } from "@/types/exam";
import {
  AnalyticsResponse,
  StudentResponse,
  QuestionResponse,
  QuestionCreateUpdate,
  ProctorSessionResponse,
  LeaderboardEntry,
  AdminResponse,
  ExamCreateUpdate,
} from "@/types/admin";

// 1. Analytics Hub
export function useAdminAnalytics(options?: { refetchInterval?: number }) {
  return useQuery<AnalyticsResponse>({
    queryKey: ["adminAnalytics"],
    queryFn: () => apiRequest<AnalyticsResponse>("/admin/analytics"),
    refetchInterval: options?.refetchInterval,
  });
}

// 2. Student Registry
export function useAdminStudents(filters: {
  search?: string;
  isBanned?: boolean;
  isActive?: boolean;
}) {
  return useQuery<StudentResponse[]>({
    queryKey: ["adminStudents", filters],
    queryFn: () => {
      const params = new URLSearchParams();
      if (filters.search) params.append("search", filters.search);
      if (filters.isBanned !== undefined) params.append("is_banned", String(filters.isBanned));
      if (filters.isActive !== undefined) params.append("is_active", String(filters.isActive));
      return apiRequest<StudentResponse[]>(`/admin/students?${params.toString()}`);
    },
  });
}

export function useCreateStudent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (formData: FormData) =>
      apiRequest<StudentResponse>("/admin/students", {
        method: "POST",
        body: formData,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminStudents"] });
      queryClient.invalidateQueries({ queryKey: ["adminAnalytics"] });
    },
  });
}

export function useUpdateStudent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, formData }: { id: string; formData: FormData }) =>
      apiRequest<StudentResponse>(`/admin/students/${id}`, {
        method: "PUT",
        body: formData,
      }),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["adminStudents"] });
    },
  });
}

export function useResetStudentPassword() {
  return useMutation({
    mutationFn: (id: string) =>
      apiRequest<{ message: string; password: string }>(`/admin/students/${id}/reset-password`, {
        method: "POST",
      }),
  });
}

export function useToggleStudentActive() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiRequest<StudentResponse>(`/admin/students/${id}/toggle-active`, {
        method: "PATCH",
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminStudents"] });
    },
  });
}

export function useBanStudent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiRequest<{ message: string }>(`/admin/students/${id}/ban`, {
        method: "POST",
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminStudents"] });
      queryClient.invalidateQueries({ queryKey: ["adminAnalytics"] });
    },
  });
}

export function useAssignExams() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ studentId, examIds }: { studentId: string; examIds: string[] }) =>
      apiRequest<StudentResponse>(`/admin/students/${studentId}/assign-exams`, {
        method: "POST",
        body: JSON.stringify(examIds),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminStudents"] });
    },
  });
}

export function useDeleteStudent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiRequest<void>(`/admin/students/${id}`, {
        method: "DELETE",
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminStudents"] });
      queryClient.invalidateQueries({ queryKey: ["adminAnalytics"] });
    },
  });
}

export function useBulkImportStudents() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (file: File) => {
      const formData = new FormData();
      formData.append("file", file);
      return apiRequest<{ message: string; students: StudentResponse[] }>("/admin/students/import-excel", {
        method: "POST",
        body: formData,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminStudents"] });
      queryClient.invalidateQueries({ queryKey: ["adminAnalytics"] });
    },
  });
}

// 3. Exam Schedules
export function useAdminExams(filters?: { search?: string; status?: string }) {
  return useQuery<Exam[]>({
    queryKey: ["adminExams", filters],
    queryFn: () => {
      const params = new URLSearchParams();
      if (filters?.search) params.append("search", filters.search);
      if (filters?.status) params.append("status", filters.status);
      return apiRequest<Exam[]>(`/admin/exams?${params.toString()}`);
    },
  });
}

export function useCreateExam() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (exam: ExamCreateUpdate) =>
      apiRequest<Exam>("/admin/exams", {
        method: "POST",
        body: JSON.stringify(exam),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminExams"] });
      queryClient.invalidateQueries({ queryKey: ["adminAnalytics"] });
    },
  });
}

export function useUpdateExam() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, exam }: { id: string; exam: ExamCreateUpdate }) =>
      apiRequest<Exam>(`/admin/exams/${id}`, {
        method: "PUT",
        body: JSON.stringify(exam),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminExams"] });
    },
  });
}

export function useDeleteExam() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiRequest<void>(`/admin/exams/${id}`, {
        method: "DELETE",
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminExams"] });
      queryClient.invalidateQueries({ queryKey: ["adminAnalytics"] });
    },
  });
}

export function useUpdateExamStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      apiRequest<Exam>(`/admin/exams/${id}/status?status=${status}`, {
        method: "PATCH",
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminExams"] });
    },
  });
}

// 4. Question Bank
export function useAdminQuestions(filters?: { examId?: string; section?: string; search?: string }) {
  return useQuery<QuestionResponse[]>({
    queryKey: ["adminQuestions", filters],
    queryFn: () => {
      const params = new URLSearchParams();
      if (filters?.examId) params.append("examId", filters.examId);
      if (filters?.section) params.append("section", filters.section);
      if (filters?.search) params.append("search", filters.search);
      return apiRequest<QuestionResponse[]>(`/admin/questions?${params.toString()}`);
    },
  });
}

export function useCreateQuestion() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (question: QuestionCreateUpdate) =>
      apiRequest<QuestionResponse>("/admin/questions", {
        method: "POST",
        body: JSON.stringify(question),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminQuestions"] });
    },
  });
}

export function useUpdateQuestion() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, question }: { id: string; question: QuestionCreateUpdate }) =>
      apiRequest<QuestionResponse>(`/admin/questions/${id}`, {
        method: "PUT",
        body: JSON.stringify(question),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminQuestions"] });
    },
  });
}

export function useDeleteQuestion() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiRequest<void>(`/admin/questions/${id}`, {
        method: "DELETE",
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminQuestions"] });
    },
  });
}

export function useReassignQuestion() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, examId }: { id: string; examId: string }) =>
      apiRequest<QuestionResponse>(`/admin/questions/${id}/reassign?examId=${examId}`, {
        method: "PATCH",
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminQuestions"] });
    },
  });
}

// 5. Proctor Monitor
export function useProctorSessions(options?: { refetchInterval?: number }) {
  return useQuery<ProctorSessionResponse[]>({
    queryKey: ["proctorSessions"],
    queryFn: () => apiRequest<ProctorSessionResponse[]>("/admin/proctor/sessions"),
    refetchInterval: options?.refetchInterval,
  });
}

export function useVerifyProctorSession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (studentId: string) =>
      apiRequest<{ message: string }>(`/admin/proctor/sessions/${studentId}/verify`, {
        method: "POST",
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["proctorSessions"] });
      queryClient.invalidateQueries({ queryKey: ["heldSessions"] });
    },
  });
}

export function useProctorBanStudent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (studentId: string) =>
      apiRequest<{ message: string }>(`/admin/proctor/sessions/${studentId}/ban`, {
        method: "POST",
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["proctorSessions"] });
      queryClient.invalidateQueries({ queryKey: ["heldSessions"] });
      queryClient.invalidateQueries({ queryKey: ["adminStudents"] });
    },
  });
}

// 6. Session Hold Management
export function useHeldSessions(options?: { refetchInterval?: number }) {
  return useQuery<ProctorSessionResponse[]>({
    queryKey: ["heldSessions"],
    queryFn: () => apiRequest<ProctorSessionResponse[]>("/admin/proctor/held-sessions"),
    refetchInterval: options?.refetchInterval,
  });
}

export function useReleaseHeldSession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (studentId: string) =>
      apiRequest<{ message: string }>(`/admin/proctor/held-sessions/${studentId}/release`, {
        method: "POST",
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["heldSessions"] });
      queryClient.invalidateQueries({ queryKey: ["proctorSessions"] });
    },
  });
}

export function useResetWarningsHeldSession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (studentId: string) =>
      apiRequest<{ message: string }>(`/admin/proctor/held-sessions/${studentId}/reset-warnings`, {
        method: "POST",
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["heldSessions"] });
      queryClient.invalidateQueries({ queryKey: ["proctorSessions"] });
    },
  });
}

export function useForceSubmitHeldSession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (studentId: string) =>
      apiRequest<{ message: string; score: number }>(`/admin/proctor/held-sessions/${studentId}/force-submit`, {
        method: "POST",
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["heldSessions"] });
      queryClient.invalidateQueries({ queryKey: ["proctorSessions"] });
      queryClient.invalidateQueries({ queryKey: ["adminLeaderboard"] });
    },
  });
}

export function useRetakeHeldSession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (studentId: string) =>
      apiRequest<{ message: string }>(`/admin/proctor/held-sessions/${studentId}/retake`, {
        method: "POST",
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["heldSessions"] });
      queryClient.invalidateQueries({ queryKey: ["proctorSessions"] });
      queryClient.invalidateQueries({ queryKey: ["adminLeaderboard"] });
    },
  });
}

export function useHeldBanStudent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (studentId: string) =>
      apiRequest<{ message: string }>(`/admin/proctor/held-sessions/${studentId}/ban`, {
        method: "POST",
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["heldSessions"] });
      queryClient.invalidateQueries({ queryKey: ["proctorSessions"] });
      queryClient.invalidateQueries({ queryKey: ["adminStudents"] });
    },
  });
}

// 7. Leaderboard
export function useLeaderboard(examId?: string, options?: { refetchInterval?: number }) {
  return useQuery<LeaderboardEntry[]>({
    queryKey: ["adminLeaderboard", examId],
    queryFn: () => {
      const path = examId ? `/admin/leaderboard?examId=${examId}` : "/admin/leaderboard";
      return apiRequest<LeaderboardEntry[]>(path);
    },
    refetchInterval: options?.refetchInterval,
  });
}

export function useClearLeaderboard() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () =>
      apiRequest<{ message: string }>("/admin/leaderboard/clear", {
        method: "POST",
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminLeaderboard"] });
      queryClient.invalidateQueries({ queryKey: ["proctorSessions"] });
      queryClient.invalidateQueries({ queryKey: ["heldSessions"] });
      queryClient.invalidateQueries({ queryKey: ["adminStudents"] });
      queryClient.invalidateQueries({ queryKey: ["adminAnalytics"] });
    },
  });
}

// 8. Admin Control Management
export function useUpdateAdminProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (formData: FormData) =>
      apiRequest<AdminResponse>("/admin/profile", {
        method: "PUT",
        body: formData,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["me"] });
    },
  });
}

export function useListAdmins() {
  return useQuery<AdminResponse[]>({
    queryKey: ["adminUsers"],
    queryFn: () => apiRequest<AdminResponse[]>("/admin/users"),
  });
}

export function useCreateAdmin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (admin: Record<string, string>) =>
      apiRequest<AdminResponse>("/admin/users", {
        method: "POST",
        body: JSON.stringify(admin),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminUsers"] });
    },
  });
}

export function useUpdateAdmin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Record<string, string> }) =>
      apiRequest<AdminResponse>(`/admin/users/${id}`, {
        method: "PUT",
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminUsers"] });
    },
  });
}

export function useDeleteAdmin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiRequest<void>(`/admin/users/${id}`, {
        method: "DELETE",
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminUsers"] });
    },
  });
}
