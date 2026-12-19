"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { attemptRepository, examRepository, questionRepository } from "@/repositories";
import { ExamAttempt, QuestionEvaluationResult } from "@/types/attempt";
import { Question } from "@/types/question";
import { Exam } from "@/types/exam";
import { visibleAttempts } from "@/lib/auth/dataAccess";
import { QuestionRenderer } from "@/components/questions/QuestionRenderer";
import { hasBespokeActivity } from "@/components/activities/ActivityRegistry";
import { AppLoading } from "@/components/auth/AppLoading";
import {
  BookOpenCheck,
  Zap,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Filter,
  CheckSquare,
  Square,
  ChevronDown,
  ChevronUp,
  Award,
  Layers,
  HelpCircle,
  ExternalLink,
  Gamepad2,
  Check,
  Lightbulb,
} from "lucide-react";
import { getQuestionHint } from "@/lib/exam/hints";

const MASTERED_STORAGE_KEY = "olympiad_mastered_mistakes_v1";

interface AggregatedMistake {
  questionId: string;
  examId: string;
  examTitle: string;
  subjectName: string;
  evaluation: QuestionEvaluationResult;
  question?: Question;
  failedCount: number;
  lastAttemptedAt: string;
}

function getQuestionCorrectAnswer(q?: Question): string {
  if (!q) return "Correct Option";
  if (q.multipleChoiceConfig?.correctOptionId) return `Option ${q.multipleChoiceConfig.correctOptionId}`;
  if (q.numericConfig?.correctValue !== undefined) return String(q.numericConfig.correctValue);
  if (q.sequenceConfig?.correctAnswerId) return q.sequenceConfig.correctAnswerId;
  return "Correct";
}

export default function MistakeNotebookScreen() {
  const { scope } = useAuth();
  const [loading, setLoading] = useState(true);
  const [attempts, setAttempts] = useState<ExamAttempt[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [questionsMap, setQuestionsMap] = useState<Record<string, Question>>({});
  const [masteredIds, setMasteredIds] = useState<Set<string>>(new Set());

  // Filter & Selection State
  const [selectedSubject, setSelectedSubject] = useState<string>("all");
  const [selectedQuestionIds, setSelectedQuestionIds] = useState<Set<string>>(new Set());
  const [expandedSolutions, setExpandedSolutions] = useState<Set<string>>(new Set());

  // Active Remedial Drill State
  const [isDrillActive, setIsDrillActive] = useState(false);
  const [drillQuestions, setDrillQuestions] = useState<Question[]>([]);
  const [drillIndex, setDrillIndex] = useState(0);
  const [drillAnswer, setDrillAnswer] = useState<any>(null);
  const [drillActivityState, setDrillActivityState] = useState<any>(null);
  const [drillAnswerSource, setDrillAnswerSource] = useState<"manual" | "activity" | null>(null);
  const [drillChecked, setDrillChecked] = useState(false);
  const [drillIsCorrect, setDrillIsCorrect] = useState(false);
  const [drillScore, setDrillScore] = useState(0);
  const [drillCompleted, setDrillCompleted] = useState(false);
  const [drillHintUnlocked, setDrillHintUnlocked] = useState(false);

  // Load mastered mistakes from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(MASTERED_STORAGE_KEY);
      if (stored) {
        setMasteredIds(new Set(JSON.parse(stored)));
      }
    } catch {}
  }, []);

  const markQuestionMastered = useCallback((qId: string) => {
    setMasteredIds((prev) => {
      const next = new Set(prev).add(qId);
      try {
        localStorage.setItem(MASTERED_STORAGE_KEY, JSON.stringify(Array.from(next)));
      } catch {}
      return next;
    });
  }, []);

  // Fetch attempts, exams, and questions
  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      try {
        const [allAttempts, allExams] = await Promise.all([
          attemptRepository.listAttempts(),
          examRepository.listExams(),
        ]);

        if (cancelled) return;
        setAttempts(allAttempts);
        setExams(allExams);

        // Filter student's own attempts
        const mine = visibleAttempts(scope, allAttempts);

        // Gather all unique failed question IDs
        const failedIds = new Set<string>();
        for (const att of mine) {
          for (const ev of att.questionEvaluations || []) {
            if (!ev.isCorrect && ev.questionId) {
              failedIds.add(ev.questionId);
            }
          }
        }

        if (failedIds.size > 0) {
          const loadedQuestions = await questionRepository.getQuestionsByIds(Array.from(failedIds));
          if (!cancelled) {
            const map: Record<string, Question> = {};
            for (const q of loadedQuestions) {
              map[q.id] = q;
              if (q.questionId) map[q.questionId] = q;
            }
            setQuestionsMap(map);
          }
        }
      } catch (err) {
        console.error("Failed to load mistake notebook data:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadData();
    return () => {
      cancelled = true;
    };
  }, [scope]);

  // Aggregate mistakes across attempts
  const mistakes = useMemo<AggregatedMistake[]>(() => {
    const mine = visibleAttempts(scope, attempts);
    const aggMap = new Map<string, AggregatedMistake>();

    // Sort attempts by date ascending so latest evaluation takes precedence
    const sorted = [...mine].sort(
      (a, b) => new Date(a.submittedAt || 0).getTime() - new Date(b.submittedAt || 0).getTime()
    );

    for (const att of sorted) {
      for (const ev of att.questionEvaluations || []) {
        if (!ev.isCorrect && ev.questionId) {
          const existing = aggMap.get(ev.questionId);
          const qObj = questionsMap[ev.questionId];

          aggMap.set(ev.questionId, {
            questionId: ev.questionId,
            examId: att.examId,
            examTitle: att.examTitle || "Olympiad Examination",
            subjectName: att.subjectName || (qObj?.subjectId ? String(qObj.subjectId) : "General"),
            evaluation: ev,
            question: qObj,
            failedCount: (existing?.failedCount || 0) + 1,
            lastAttemptedAt: att.submittedAt || new Date().toISOString(),
          });
        }
      }
    }

    return Array.from(aggMap.values());
  }, [scope, attempts, questionsMap]);

  // Filtered mistakes by subject
  const filteredMistakes = useMemo(() => {
    if (selectedSubject === "all") return mistakes;
    return mistakes.filter((m) => {
      const sub = (m.subjectName || "").toLowerCase();
      if (selectedSubject === "math") return sub.includes("math");
      if (selectedSubject === "english") return sub.includes("english") || sub.includes("ieo");
      if (selectedSubject === "gk") return sub.includes("gk") || sub.includes("knowledge") || sub.includes("igko");
      if (selectedSubject === "science") return sub.includes("science");
      return true;
    });
  }, [mistakes, selectedSubject]);

  // Counts by subject
  const mathCount = useMemo(
    () => mistakes.filter((m) => (m.subjectName || "").toLowerCase().includes("math")).length,
    [mistakes]
  );
  const englishCount = useMemo(
    () =>
      mistakes.filter(
        (m) =>
          (m.subjectName || "").toLowerCase().includes("english") ||
          (m.subjectName || "").toLowerCase().includes("ieo")
      ).length,
    [mistakes]
  );
  const gkCount = useMemo(
    () =>
      mistakes.filter(
        (m) =>
          (m.subjectName || "").toLowerCase().includes("gk") ||
          (m.subjectName || "").toLowerCase().includes("knowledge") ||
          (m.subjectName || "").toLowerCase().includes("igko")
      ).length,
    [mistakes]
  );
  const scienceCount = useMemo(
    () => mistakes.filter((m) => (m.subjectName || "").toLowerCase().includes("science")).length,
    [mistakes]
  );
  const masteredCount = useMemo(
    () => mistakes.filter((m) => masteredIds.has(m.questionId)).length,
    [mistakes, masteredIds]
  );

  // Toggle selection
  const toggleSelect = (id: string) => {
    setSelectedQuestionIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSelectAll = () => {
    if (selectedQuestionIds.size === filteredMistakes.length) {
      setSelectedQuestionIds(new Set());
    } else {
      setSelectedQuestionIds(new Set(filteredMistakes.map((m) => m.questionId)));
    }
  };

  const toggleSolution = (id: string) => {
    setExpandedSolutions((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // Launch Drill
  const startDrill = async (customQuestions?: Question[]) => {
    let targetQuestions: Question[] = [];

    if (customQuestions && customQuestions.length > 0) {
      targetQuestions = customQuestions;
    } else if (selectedQuestionIds.size > 0) {
      // Pick selected questions
      const selectedIds = Array.from(selectedQuestionIds);
      targetQuestions = selectedIds
        .map((id) => questionsMap[id])
        .filter((q): q is Question => Boolean(q))
        .slice(0, 5);
    } else {
      // Pick up to 5 unmastered or recent mistakes
      const unmastered = filteredMistakes.filter((m) => !masteredIds.has(m.questionId));
      const candidates = unmastered.length > 0 ? unmastered : filteredMistakes;
      targetQuestions = candidates
        .map((m) => m.question || questionsMap[m.questionId])
        .filter((q): q is Question => Boolean(q))
        .slice(0, 5);
    }

    // Fallback if no questions are loaded yet
    if (targetQuestions.length === 0) {
      try {
        const samples = await questionRepository.listQuestions({ grade: 6 });
        targetQuestions = samples.slice(0, 5);
      } catch {}
    }

    if (targetQuestions.length === 0) return;

    setDrillQuestions(targetQuestions);
    setDrillIndex(0);
    setDrillAnswer(null);
    setDrillActivityState(null);
    setDrillAnswerSource(null);
    setDrillChecked(false);
    setDrillIsCorrect(false);
    setDrillScore(0);
    setDrillCompleted(false);
    setDrillHintUnlocked(false);
    setIsDrillActive(true);
  };

  const currentDrillQuestion = drillQuestions[drillIndex];

  const handleDrillChange = (val: any, activityState?: any, source?: "manual" | "activity") => {
    setDrillAnswer(val);
    if (activityState !== undefined) setDrillActivityState(activityState);
    if (source) setDrillAnswerSource(source);
  };

  const handleCheckDrillAnswer = () => {
    if (!currentDrillQuestion || drillChecked) return;

    let correct = false;
    const correctOpt = currentDrillQuestion.multipleChoiceConfig?.correctOptionId;
    const correctNum = currentDrillQuestion.numericConfig?.correctValue;

    if (drillAnswer !== null && drillAnswer !== undefined) {
      if (correctOpt && typeof drillAnswer === "string") {
        correct = drillAnswer.trim().toUpperCase() === correctOpt.trim().toUpperCase();
      } else if (correctNum !== undefined && typeof drillAnswer === "number") {
        correct = drillAnswer === correctNum;
      } else if (typeof drillAnswer === "string" && String(drillAnswer).toLowerCase() === String(correctOpt || correctNum).toLowerCase()) {
        correct = true;
      }
    }

    setDrillIsCorrect(correct);
    setDrillChecked(true);

    if (correct) {
      setDrillScore((s) => s + 1);
      markQuestionMastered(currentDrillQuestion.id);
    }
  };

  const handleNextDrillQuestion = () => {
    if (drillIndex + 1 < drillQuestions.length) {
      setDrillIndex((i) => i + 1);
      setDrillAnswer(null);
      setDrillActivityState(null);
      setDrillAnswerSource(null);
      setDrillChecked(false);
      setDrillIsCorrect(false);
    } else {
      setDrillCompleted(true);
    }
  };

  if (loading) {
    return <AppLoading />;
  }

  // Active Remedial Drill Modal
  if (isDrillActive && currentDrillQuestion) {
    const correctSummary = getQuestionCorrectAnswer(currentDrillQuestion);

    return (
      <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-md flex flex-col items-center justify-center p-3 sm:p-6 overflow-y-auto">
        <div className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92dvh]">
          {/* Header */}
          <div className="px-6 py-4 bg-gradient-to-r from-[#2468B2] to-[#1C5190] text-white flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <span className="p-2 bg-white/15 rounded-xl">
                <Zap className="w-5 h-5 text-amber-300" />
              </span>
              <div>
                <span className="text-[11px] font-black uppercase tracking-wider text-blue-200">
                  Targeted Remedial Drill
                </span>
                <h2 className="text-base sm:text-lg font-black leading-tight">
                  Question {drillIndex + 1} of {drillQuestions.length}
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="px-3 py-1 bg-white/15 rounded-full text-xs font-bold font-mono">
                Score: {drillScore} / {drillQuestions.length}
              </span>
              <button
                type="button"
                onClick={() => setIsDrillActive(false)}
                className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center font-bold text-sm transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Progress bar */}
          <div className="w-full h-1.5 bg-slate-100">
            <div
              className="h-full bg-amber-400 transition-all duration-300"
              style={{ width: `${((drillIndex + 1) / drillQuestions.length) * 100}%` }}
            />
          </div>

          {/* Drill Content Area */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-8 space-y-6">
            {!drillCompleted ? (
              <>
                <div className="flex items-center justify-between gap-2 flex-wrap pb-1">
                  <span className="text-xs font-semibold text-slate-500">
                    Remedial Practice Mode • Zero mark penalties apply
                  </span>
                  {!drillChecked && (
                    <button
                      type="button"
                      onClick={() => setDrillHintUnlocked(!drillHintUnlocked)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all border cursor-pointer ${
                        drillHintUnlocked
                          ? "bg-amber-500 text-white border-amber-600 shadow-sm"
                          : "bg-amber-50 hover:bg-amber-100 text-amber-900 border-amber-300"
                      }`}
                    >
                      <Lightbulb className="w-3.5 h-3.5" />
                      {drillHintUnlocked ? "Hide Practice Clue" : "💡 Need a Clue? (Free)"}
                    </button>
                  )}
                </div>

                <QuestionRenderer
                  question={currentDrillQuestion}
                  questionNumber={drillIndex + 1}
                  totalQuestions={drillQuestions.length}
                  value={drillAnswer}
                  activityState={drillActivityState}
                  answerSource={drillAnswerSource}
                  onChange={handleDrillChange}
                  readOnly={drillChecked}
                  showMetadata={true}
                  hintUnlocked={drillHintUnlocked}
                  hintText={getQuestionHint(currentDrillQuestion)}
                  isPractice={true}
                />

                {/* Instant Feedback Panel */}
                {drillChecked && (
                  <div
                    className={`p-5 rounded-2xl border transition-all animate-in fade-in slide-in-from-bottom-2 ${
                      drillIsCorrect
                        ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                        : "bg-rose-50 border-rose-200 text-rose-900"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {drillIsCorrect ? (
                        <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-6 h-6 text-rose-600 shrink-0 mt-0.5" />
                      )}
                      <div className="space-y-1.5 flex-1">
                        <h4 className="font-black text-sm sm:text-base">
                          {drillIsCorrect
                            ? "🎉 Correct! You've mastered this concept."
                            : "Incorrect on this attempt."}
                        </h4>
                        <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
                          <strong>Correct Answer:</strong>{" "}
                          <span className="font-mono bg-white px-2 py-0.5 rounded border border-slate-200 text-slate-900">
                            {correctSummary}
                          </span>
                        </p>
                        {currentDrillQuestion.explanation && (
                          <div className="mt-2 text-xs bg-white/80 p-3 rounded-xl border border-slate-200 text-slate-800 leading-relaxed">
                            <span className="font-bold text-[#2468B2] block mb-1">Concept Solution:</span>
                            {currentDrillQuestion.explanation}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </>
            ) : (
              /* Drill Completed Screen */
              <div className="text-center py-10 space-y-5 max-w-md mx-auto">
                <div className="w-20 h-20 bg-amber-100 rounded-3xl mx-auto flex items-center justify-center text-amber-600 shadow-lg">
                  <Award className="w-10 h-10" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-2xl font-black text-slate-900">Remedial Drill Completed!</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    You answered <strong>{drillScore}</strong> out of{" "}
                    <strong>{drillQuestions.length}</strong> questions correctly.
                    {drillScore === drillQuestions.length
                      ? " Perfect score! All targeted questions have been marked as Mastered."
                      : " Keep practising your tricky questions to master every concept."}
                  </p>
                </div>

                <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => startDrill()}
                    className="w-full sm:w-auto h-11 px-6 bg-[#2468B2] hover:bg-[#1C5190] text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Practise Another 5 Questions</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsDrillActive(false)}
                    className="w-full sm:w-auto h-11 px-6 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    <span>Back to Notebook</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Drill Footer Actions */}
          {!drillCompleted && (
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between shrink-0">
              <span className="text-xs font-semibold text-slate-500">
                {drillAnswer !== null ? "Answer recorded" : "Select an option or complete the activity"}
              </span>

              <div className="flex items-center gap-2.5">
                {!drillChecked ? (
                  <button
                    type="button"
                    disabled={drillAnswer === null || drillAnswer === undefined}
                    onClick={handleCheckDrillAnswer}
                    className="h-10 px-6 bg-[#2468B2] hover:bg-[#1C5190] disabled:opacity-40 disabled:hover:bg-[#2468B2] text-white font-black rounded-xl text-xs flex items-center gap-2 shadow-sm transition-all cursor-pointer disabled:cursor-not-allowed"
                  >
                    <Check className="w-4 h-4" />
                    <span>Check My Answer</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleNextDrillQuestion}
                    className="h-10 px-6 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-xl text-xs flex items-center gap-2 shadow-md transition-all cursor-pointer tracking-wide uppercase"
                  >
                    <span>{drillIndex + 1 < drillQuestions.length ? "Next Question" : "Finish Drill"}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1300px] mx-auto p-4 sm:p-8 space-y-8 font-sans">
      {/* 1. Header & Summary Hero */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm relative overflow-hidden">
        <div className="absolute right-0 top-0 w-80 h-80 bg-gradient-to-br from-blue-500/10 via-amber-500/10 to-transparent rounded-full blur-3xl -z-10 pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-50 border border-amber-200 rounded-full text-[11px] font-black text-amber-800 uppercase tracking-wider">
              <BookOpenCheck className="w-3.5 h-3.5 text-amber-600" />
              <span>Personal Error Log &bull; AI Remedial Drills</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Mistake Notebook
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Every question answered incorrectly during your official Olympiad examinations is
              automatically captured here. Review the detailed solutions, test with interactive
              mini-games, and launch 5-question remedial drills to master each concept.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => startDrill()}
              disabled={mistakes.length === 0}
              className="h-11 px-5 bg-gradient-to-r from-[#2468B2] to-[#1C5190] hover:from-[#1C5190] hover:to-[#163F71] disabled:opacity-50 text-white font-black rounded-xl text-xs flex items-center justify-center gap-2 shadow-md shadow-blue-900/15 transition-all cursor-pointer disabled:cursor-not-allowed"
            >
              <Zap className="w-4 h-4 text-amber-300" />
              <span>Launch 5-Question Drill</span>
            </button>

            {selectedQuestionIds.size > 0 && (
              <button
                type="button"
                onClick={() => startDrill()}
                className="h-11 px-5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black rounded-xl text-xs flex items-center justify-center gap-2 shadow-md shadow-amber-500/20 transition-all cursor-pointer"
              >
                <span>Practise Selected ({selectedQuestionIds.size})</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mt-8 pt-6 border-t border-slate-100">
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
            <span className="text-[11px] font-bold text-slate-500 block">Total Mistakes Logged</span>
            <span className="text-xl sm:text-2xl font-black text-slate-900 mt-1 block">
              {mistakes.length}
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-blue-50/60 border border-blue-100">
            <span className="text-[11px] font-bold text-[#2468B2] block">Mathematics (IMO)</span>
            <span className="text-xl sm:text-2xl font-black text-[#2468B2] mt-1 block">
              {mathCount}
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-purple-50/60 border border-purple-100">
            <span className="text-[11px] font-bold text-[#7C3AED] block">English (IEO)</span>
            <span className="text-xl sm:text-2xl font-black text-[#7C3AED] mt-1 block">
              {englishCount}
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-emerald-50/60 border border-emerald-100">
            <span className="text-[11px] font-bold text-emerald-800 block">Questions Mastered</span>
            <span className="text-xl sm:text-2xl font-black text-emerald-700 mt-1 block">
              {masteredCount}
            </span>
          </div>
        </div>
      </div>

      {/* 2. Filters & Bulk Action Controls */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-2xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        {/* Subject Filter Tabs */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={() => setSelectedSubject("all")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              selectedSubject === "all"
                ? "bg-[#2468B2] text-white shadow-2xs"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            All Mistakes ({mistakes.length})
          </button>

          <button
            type="button"
            onClick={() => setSelectedSubject("math")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              selectedSubject === "math"
                ? "bg-[#2468B2] text-white shadow-2xs"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            Mathematics ({mathCount})
          </button>

          <button
            type="button"
            onClick={() => setSelectedSubject("english")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              selectedSubject === "english"
                ? "bg-[#2468B2] text-white shadow-2xs"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            English ({englishCount})
          </button>

          <button
            type="button"
            onClick={() => setSelectedSubject("gk")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              selectedSubject === "gk"
                ? "bg-[#2468B2] text-white shadow-2xs"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            General Knowledge ({gkCount})
          </button>

          <button
            type="button"
            onClick={() => setSelectedSubject("science")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              selectedSubject === "science"
                ? "bg-[#2468B2] text-white shadow-2xs"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            Science ({scienceCount})
          </button>
        </div>

        {/* Checkbox select all */}
        {filteredMistakes.length > 0 && (
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleSelectAll}
              className="px-3 py-1.5 rounded-xl text-xs font-bold border border-slate-300 hover:bg-slate-50 text-slate-700 flex items-center gap-2 cursor-pointer"
            >
              {selectedQuestionIds.size === filteredMistakes.length ? (
                <CheckSquare className="w-4 h-4 text-[#2468B2]" />
              ) : (
                <Square className="w-4 h-4 text-slate-400" />
              )}
              <span>
                {selectedQuestionIds.size === filteredMistakes.length
                  ? "Deselect All"
                  : `Select All (${filteredMistakes.length})`}
              </span>
            </button>

            {selectedQuestionIds.size > 0 && (
              <span className="text-xs font-bold text-[#2468B2]">
                {selectedQuestionIds.size} selected
              </span>
            )}
          </div>
        )}
      </div>

      {/* 3. Mistakes List */}
      {filteredMistakes.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 sm:p-14 border border-slate-200 text-center space-y-4 shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-100">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <div className="space-y-1.5 max-w-md mx-auto">
            <h3 className="text-lg font-black text-slate-900">No Mistakes Recorded Yet</h3>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              As you take official Olympiad exam papers, questions you miss will automatically gather
              here so you can review explanations and take 5-question practice drills.
            </p>
          </div>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/student/exams"
              className="h-10 px-5 bg-[#2468B2] hover:bg-[#1C5190] text-white font-bold rounded-xl text-xs flex items-center gap-2 shadow-sm transition-all"
            >
              <span>Take an Olympiad Exam</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <button
              type="button"
              onClick={() => startDrill()}
              className="h-10 px-5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs flex items-center gap-2 transition-all cursor-pointer"
            >
              <Zap className="w-4 h-4 text-amber-500" />
              <span>Practise 5 questions</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredMistakes.map((mistake, idx) => {
            const isSelected = selectedQuestionIds.has(mistake.questionId);
            const isMastered = masteredIds.has(mistake.questionId);
            const isSolutionOpen = expandedSolutions.has(mistake.questionId);
            const q = mistake.question;
            const hasActivity =
              Boolean(q && (hasBespokeActivity(q.id) || (q.questionId && hasBespokeActivity(q.questionId))));
            const correctText = getQuestionCorrectAnswer(q);

            return (
              <div
                key={mistake.questionId}
                className={`bg-white rounded-2xl border transition-all shadow-2xs overflow-hidden ${
                  isSelected ? "border-[#2468B2] ring-2 ring-blue-100" : "border-slate-200 hover:border-slate-300"
                }`}
              >
                {/* Card Header */}
                <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => toggleSelect(mistake.questionId)}
                      className="cursor-pointer text-slate-400 hover:text-[#2468B2] transition-colors"
                      title="Select for remedial drill"
                    >
                      {isSelected ? (
                        <CheckSquare className="w-5 h-5 text-[#2468B2]" />
                      ) : (
                        <Square className="w-5 h-5" />
                      )}
                    </button>

                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs font-bold text-slate-700">
                        Question #{idx + 1}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-blue-50 text-[#2468B2] border border-blue-200">
                        {mistake.subjectName}
                      </span>
                      <span className="text-xs text-slate-500 truncate max-w-[220px]">
                        From: {mistake.examTitle}
                      </span>
                      {hasActivity && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-purple-50 text-purple-700 border border-purple-200 flex items-center gap-1">
                          <Gamepad2 className="w-3 h-3" />
                          <span>Interactive Activity</span>
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {isMastered ? (
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Mastered</span>
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200 flex items-center gap-1">
                        <XCircle className="w-3.5 h-3.5 text-rose-500" />
                        <span>Needs Practice ({mistake.failedCount}x)</span>
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => q && startDrill([q])}
                      className="h-8 px-3 bg-[#2468B2] hover:bg-[#1C5190] text-white rounded-lg text-xs font-bold flex items-center gap-1 shadow-2xs transition-colors cursor-pointer"
                    >
                      <Zap className="w-3 h-3 text-amber-300" />
                      <span>Practise Now</span>
                    </button>
                  </div>
                </div>

                {/* Question Body */}
                <div className="p-4 sm:p-6 space-y-4">
                  {/* Question Text */}
                  <div className="text-sm font-bold text-slate-900 leading-relaxed">
                    {q?.questionText || mistake.evaluation.explanation || `Question ID: ${mistake.questionId}`}
                  </div>

                  {/* Diagram / Image if present */}
                  {q?.media?.url && (
                    <div className="my-3 max-w-sm rounded-xl overflow-hidden border border-slate-200">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={q.media.url} alt="Question diagram" className="w-full h-auto object-contain" />
                    </div>
                  )}

                  {/* Answer Comparison Strip */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    <div className="p-3 rounded-xl bg-rose-50/70 border border-rose-200 text-xs text-rose-900 flex items-center gap-2">
                      <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                      <div>
                        <span className="font-bold block text-rose-950">Your Answer:</span>
                        <span className="font-mono text-rose-800 font-bold">
                          {mistake.evaluation.selectedOption
                            ? `Option ${mistake.evaluation.selectedOption}`
                            : String(mistake.evaluation.studentAnswer || "Not answered")}
                        </span>
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <div>
                        <span className="font-bold block text-emerald-950">Correct Answer:</span>
                        <span className="font-mono text-emerald-800 font-bold">
                          {mistake.evaluation.correctAnswerSummary || correctText}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Solution Accordion Toggle */}
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => toggleSolution(mistake.questionId)}
                      className="text-xs font-bold text-[#2468B2] hover:text-[#1C5190] flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <span>{isSolutionOpen ? "Hide Solution & Explanation" : "View Solution & Explanation"}</span>
                      {isSolutionOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>

                    {hasActivity && (
                      <span className="text-[11px] text-slate-500 font-medium">
                        Solve with manipulative during practice drill
                      </span>
                    )}
                  </div>

                  {/* Expanded Solution */}
                  {isSolutionOpen && (
                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-700 leading-relaxed space-y-2 animate-in fade-in duration-200">
                      <span className="font-bold text-slate-900 block">Detailed Explanation:</span>
                      <p>
                        {q?.explanation ||
                          mistake.evaluation.explanation ||
                          "Study this question carefully. Recall the core formula and solve step-by-step."}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
