import type { ActivityResult } from "@/engine/activity-result";
import { QuestionAnswerPayload, QuestionType } from "./question";
import { StudentMetadata, DeviceInfo, IntegrityLog } from "./session";

export interface QuestionEvaluationResult {
  questionId: string;
  questionNumber: number;
  questionType: QuestionType;
  sectionTitle?: string;
  maxMarks: number;
  marksAwarded: number;
  isCorrect: boolean;
  isPartial?: boolean;
  studentAnswer: any;
  correctAnswerSummary: string;
  explanation?: string;
  timeSpentSeconds: number;
  hintUsed?: boolean;
  hintPenalty?: number;
  selectedOption?: string | null;
  answerSource?: "manual" | "activity" | null;
  activityResult?: unknown | null;
  activity?: ActivityResult;
}

export interface SectionScore {
  sectionTitle: string;
  marksAwarded: number;
  maxMarks: number;
  accuracyPercent: number;
  questionsTotal: number;
  questionsCorrect: number;
}

export interface ExamAttempt {
  id: string; // attemptId
  examId: string;
  examCode: string;
  examTitle: string;
  subjectName: string;
  student: StudentMetadata;
  device: DeviceInfo;
  
  // Core Score Data
  totalMarks: number;
  maximumMarks: number;
  scoreDisplay: string; // "45/50"
  percentage: number;
  isPassed: boolean;
  /** Counts as decided by the scoring engine at submission (absent on older attempts). */
  correctCount?: number;
  wrongCount?: number;
  unansweredCount?: number;
  /** correct ÷ attempted, in percent. */
  accuracy?: number;
  
  // Detailed data for teacher/admin view
  questionEvaluations: QuestionEvaluationResult[];
  sectionScores: SectionScore[];
  totalTimeSpentSeconds: number;
  timeLimitSeconds: number;
  startedAt: string;
  submittedAt: string;
  submissionType: "normal" | "auto_timeout" | "force_submit";
  ownerUid?: string;
  /** Which sitting of this paper this was (1 = first). */
  attemptNumber?: number;
  /** Question ids in the order this candidate saw them, when the paper was shuffled. */
  questionOrder?: string[];
  /** Tab switches and full-screen exits during the sitting. */
  integrity?: IntegrityLog;
  /** List of question IDs where hints were unlocked during the exam. */
  hintsUsed?: string[];
  /** Total count of hints unlocked (capped at 4). */
  hintsCount?: number;
  /** Marks deducted for hint usage (-1 per hint). */
  hintPenalty?: number;
}
