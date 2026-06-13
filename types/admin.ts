export interface AnalyticsResponse {
  totalStudents: number;
  totalExaminations: number;
  averageScoring: number;
  activeLiveTakers: number;
  passRate: number;
}

export interface StudentResponse {
  id: string;
  registrationId: string | null;
  fullName: string;
  photoUrl: string | null;
  collegeName: string | null;
  department: string | null;
  year: number | null;
  phoneNumber: string | null;
  isBanned: boolean;
  isFlagged: boolean;
  isActive: boolean;
  assignedExams: string[];
  createdAt: string;
  password?: string;
}

export interface ExamCreateUpdate {
  title: string;
  description?: string;
  duration: number;
  positiveMarks: number;
  negativeMarks: number;
  isRandomized: boolean;
  status: "scheduled" | "active" | "completed";
  scheduledDate?: string;
}

export interface QuestionResponse {
  id: string;
  examId: string;
  questionText: string;
  section: string;
  options: { text: string }[];
  correctOptionIndex: number;
  variants: Record<string, string> | null;
  createdAt: string;
}

export interface QuestionCreateUpdate {
  examId: string;
  questionText: string;
  section: string;
  options: { text: string }[];
  correctOptionIndex: number;
  variants: Record<string, string> | null;
}

export interface ProctorSessionResponse {
  studentId: string;
  registrationId: string | null;
  fullName: string;
  photoUrl: string | null;
  examTitle: string;
  examId: string;
  answersCount: number;
  tabSwitchCount: number;
  warningCount: number;
  startTime: string | null;
  lastActiveTime: string | null;
  isFlagged: boolean;
  isSessionHeld: boolean;
  isSubmitted: boolean;
}

export interface LeaderboardEntry {
  rank: number;
  studentId: string;
  registrationId: string | null;
  fullName: string;
  collegeName: string | null;
  department: string | null;
  examTitle: string;
  score: number;
  percentage: number;
  correctAnswers: number;
  wrongAnswers: number;
  unanswered: number;
  durationUsed: number;
  passed: boolean;
  isBanned: boolean;
}

export interface AdminResponse {
  id: string;
  username: string;
  fullName: string;
  role: string;
  createdAt: string;
}
