export interface Exam {
  id: string;
  title: string;
  description: string | null;
  duration: number; // in minutes
  positiveMarks: number;
  negativeMarks: number;
  isRandomized: boolean;
  status: "Pending" | "Ongoing" | "Completed" | null; // Student attempt status
  examStatus: "scheduled" | "active" | "completed"; // Admin exam status
  scheduledDate: string | null;
}

export interface QuestionOption {
  text: string;
}

export interface Question {
  id: string;
  questionText: string;
  section: string;
  options: QuestionOption[];
  variants: Record<string, string> | null; // e.g. { "python": "...", "javascript": "..." }
}

export interface Submission {
  id: string;
  studentId: string;
  examId: string;
  answers: Record<string, number>; // maps questionId to optionIndex
  markedForReview: string[]; // array of questionIds
  startTime: string;
  endTime: string | null;
  tabSwitchCount: number;
  warningCount: number;
  isSubmitted: boolean;
  isSessionHeld: boolean;
}

export interface StartExamResponse {
  submission: Submission;
  questions: Question[];
  examDuration: number;
}

export interface Result {
  id: string;
  studentId: string;
  examId: string;
  submissionId: string;
  score: number;
  totalQuestions: number;
  correctAnswers: number;
  wrongAnswers: number;
  unanswered: number;
  percentage: number;
  passed: boolean;
  generatedAt: string;
  exam?: Exam;
}

export interface StudentStatus {
  isBanned: boolean;
  isFlagged: boolean;
  isActive: boolean;
  isSessionHeld: boolean;
  heldExamId: string | null;
  warningCount: number;
}
