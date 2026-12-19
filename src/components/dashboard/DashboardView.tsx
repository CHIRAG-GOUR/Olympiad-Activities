"use client";

import { examRoute } from "@/lib/routes";
import React, { useState, useEffect, useMemo, useCallback } from "react";
import { TeacherClassRoster } from "./TeacherClassRoster";
import { examRepository, questionRepository, attemptRepository, userRepository } from "@/repositories";
import { Exam } from "@/types/exam";
import { ExamAttempt } from "@/types/attempt";
import { Question } from "@/types/question";
import { UserProfile } from "@/lib/auth/rbac";
import { useAuth } from "@/context/AuthContext";
import { ROLE_PREFIX, pathFor } from "@/lib/auth/sections";
import { visibleAttempts, canSeeSystemAnalytics } from "@/lib/auth/dataAccess";
import { Card, SectionHeading, ActionLink } from "@/components/ui/primitives";
import {
  DashboardHero,
  MetricRow,
  SyllabusGrid,
  ExaminationList,
  LivePanel,
  AnalyticsGrid,
  ResultsLedger,
  ContinueExamCard,
  NextExamCard,
  StudentProgress,
  EmptyState,
  type MetricCard,
} from "@/components/dashboard/DashboardSections";
import { ActivityMiniPreview } from "@/components/dashboard/ActivityMiniPreview";
import { ExamLockService } from "@/services/exam/ExamLockService";
import {
  buildSectionInsights,
  buildActivityPreviews,
  buildExamInsights,
  buildScoreDistribution,
  buildParticipationTrend,
  buildDifficultyMix,
  buildLiveCompletion,
  interactionKindFor,
  greetingFor,
  firstName,
  toneForIndex,
  remainingSecondsFor,
  type LiveSession,
} from "@/lib/dashboard/insights";
import {
  Layers,
  FileCheck2,
  MousePointerClick,
  Trophy,
  GraduationCap,
  Radio,
  BarChart3,
  Clock,
  Play,
} from "lucide-react";

const KIND_LABEL: Record<string, string> = {
  rotate: "Rotate & inspect",
  plot: "Place & plot",
  arrange: "Arrange & sort",
  simulate: "Run a simulation",
  construct: "Construct a figure",
  measure: "Measure & read off",
};

export default function DashboardView() {
  const { role, user, scope, can } = useAuth();
  const base = ROLE_PREFIX[role];

  const [exams, setExams] = useState<Exam[]>([]);
  const [allAttempts, setAllAttempts] = useState<ExamAttempt[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [sessions, setSessions] = useState<LiveSession[]>([]);
  const [loading, setLoading] = useState(true);
  // A paper a teacher assigns reaches the candidate's dashboard without a refresh.
  const [, setLockVersion] = useState(0);
  useEffect(() => ExamLockService.subscribe(() => setLockVersion((v) => v + 1)), []);

  const [refreshNonce, setRefreshNonce] = useState(0);
  const reloadData = useCallback(() => setRefreshNonce((n) => n + 1), []);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const [exList, attList, qList, uList, liveSessions] = await Promise.allSettled([
          examRepository.listExams(),
          attemptRepository.listAttempts(),
          questionRepository.listQuestions(),
          userRepository.listUsers(),
          (async () => {
            try {
              const { idbClient } = await import("@/services/persistence/indexeddb");
              return await idbClient.getAll<LiveSession>("sessions");
            } catch {
              return [] as LiveSession[];
            }
          })(),
        ]);
        if (cancelled) return;
        if (exList.status === "fulfilled") setExams(exList.value);
        if (attList.status === "fulfilled") setAllAttempts(attList.value);
        if (qList.status === "fulfilled") setQuestions(qList.value);
        if (uList.status === "fulfilled") setUsers(uList.value);
        if (liveSessions.status === "fulfilled") setSessions(liveSessions.value);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();

    const interval = setInterval(async () => {
      if (cancelled) return;
      try {
        const [attList, liveSessions] = await Promise.allSettled([
          attemptRepository.listAttempts(),
          (async () => {
            try {
              const { idbClient } = await import("@/services/persistence/indexeddb");
              return await idbClient.getAll<LiveSession>("sessions");
            } catch {
              return [] as LiveSession[];
            }
          })(),
        ]);
        if (!cancelled) {
          if (attList.status === "fulfilled") setAllAttempts(attList.value);
          if (liveSessions.status === "fulfilled") setSessions(liveSessions.value);
        }
      } catch {}
    }, 10000);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [refreshNonce]);

  /**
   * Authorization boundary: staff receive the cohort, a candidate only their own records.
   * Every derivation below reads this, so no screen can accidentally widen the set.
   */
  const attempts = useMemo(() => visibleAttempts(scope, allAttempts), [scope, allAttempts]);

  /* ── Derivations (all from real repository data) ───────── */

  const sectionInsights = useMemo(
    () => buildSectionInsights(questions, attempts),
    [questions, attempts]
  );
  const examInsights = useMemo(
    () => buildExamInsights(exams, attempts, sessions, questions.length),
    [exams, attempts, sessions, questions.length]
  );
  const previews = useMemo(() => buildActivityPreviews(questions, 4), [questions]);
  const previewQuestions = useMemo(
    () =>
      previews
        .map((p) => questions.find((q) => (q.questionId || q.id) === p.questionId))
        .filter((q): q is Question => Boolean(q)),
    [previews, questions]
  );

  const questionCountByExam = useMemo(() => {
    const map: Record<string, number> = {};
    for (const e of exams) map[e.id] = e.questionIds.length || e.totalQuestions || questions.length;
    return map;
  }, [exams, questions.length]);

  const liveCount = useMemo(
    () => sessions.filter((s) => s.status === "in_progress").length,
    [sessions]
  );
  const totalActivities = useMemo(
    () => sectionInsights.reduce((sum, s) => sum + s.activityCount, 0),
    [sectionInsights]
  );
  const students = useMemo(() => users.filter((u) => u.role === "STUDENT"), [users]);
  const studentCount = useMemo(() => {
    const registered = students.length;
    const withAttempts = new Set(attempts.map((a) => a.student?.studentId).filter(Boolean)).size;
    return Math.max(registered, withAttempts);
  }, [users, attempts]);

  const scoreDistribution = useMemo(() => buildScoreDistribution(attempts), [attempts]);
  const participation = useMemo(() => buildParticipationTrend(attempts), [attempts]);
  const difficultyMix = useMemo(() => buildDifficultyMix(questions), [questions]);
  const liveCompletion = useMemo(
    () => buildLiveCompletion(sessions, questionCountByExam),
    [sessions, questionCountByExam]
  );

  const sectionPoints = useMemo(
    () =>
      sectionInsights
        .filter((s) => s.accuracy !== null)
        .map((s, i) => ({ label: s.title, value: s.accuracy as number, tone: toneForIndex(i) })),
    [sectionInsights]
  );

  const avgAccuracy = attempts.length
    ? Math.round(attempts.reduce((s, a) => s + a.percentage, 0) / attempts.length)
    : null;

  const greeting = greetingFor();
  const name = firstName(user?.name);
  const primaryExamId = exams[0]?.id;

  /* ── Activity showcase — real components, read-only ────── */

  const isStaff = role === "SUPER_ADMIN" || role === "TEACHER";

  const activityShowcase = previewQuestions.length > 0 && (
    <section>
      <SectionHeading
        icon={MousePointerClick}
        title="Explore interactive activities"
        description={
          isStaff
            ? "Live previews of the real activities — the student manipulates these, and the manipulation itself produces the answer."
            : "A preview of the interactions waiting in your paper."
        }
        action={isStaff ? { label: "Activity library", href: `${base}/activities` } : undefined}
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {previewQuestions.map((q) => {
          const matchedExam = exams.find(
            (e) => e.questionIds?.includes(q.id) || e.questionIds?.includes(q.questionId)
          );
          return (
            <ActivityMiniPreview
              key={q.id}
              question={q}
              kind={interactionKindFor(q)}
              examId={matchedExam?.id || primaryExamId}
              label={KIND_LABEL[interactionKindFor(q)] || q.section || "Interactive activity"}
            />
          );
        })}
      </div>
    </section>
  );

  /* ── Student view ───────────────────────────────────────── */

  // Counts would read 0 until the data arrives, so hold the page until it has.
  if (loading) {
    return (
      <div role="status" aria-live="polite" className="py-24 flex items-center justify-center gap-2 text-[13px] text-[#667085]">
        <span className="w-3.5 h-3.5 rounded-full border-2 border-[#C3D8EC] border-t-[#2468B2] motion-safe:animate-spin" aria-hidden />
        Loading your dashboard…
      </div>
    );
  }

  if (role === "STUDENT") {
    // Only this student's own unfinished sittings: a shared computer holds other students'
    // saved sessions too, and those must never be offered here.
    const resumable = sessions
      .filter((s) => s.status === "in_progress" && s.studentId === user?.id && remainingSecondsFor(s) > 0)
      .sort((a, b) => new Date(b.lastSavedAt).getTime() - new Date(a.lastSavedAt).getTime())[0];

    const studentGrade = Number(user?.grade) || 6;
    const studentId = user?.id || (user as any)?.studentId || "";
    const studentIdentity = {
      id: studentId,
      email: user?.email,
      name: user?.name,
      grade: studentGrade,
    };
    const accessibleExams = exams.filter((e) =>
      ExamLockService.isExamAccessibleToStudent(e.id, studentIdentity)
    );
    const nextExam = accessibleExams[0] || null;
    // `attempts` is already narrowed to this candidate by the data-access layer.
    const myAttempts = attempts;
    const satNextExam = Boolean(nextExam && myAttempts.some((a) => a.examId === nextExam.id));
    const myAvg = myAttempts.length
      ? Math.round(myAttempts.reduce((s, a) => s + a.percentage, 0) / myAttempts.length)
      : null;

    const studentExamQuestions =
      nextExam && nextExam.questionIds && nextExam.questionIds.length > 0
        ? nextExam.questionIds
            .map((qId) => questions.find((q) => q.id === qId || q.questionId === qId))
            .filter((q): q is Question => Boolean(q))
        : [];

    const studentTotalQ = nextExam?.questionIds?.length || nextExam?.totalQuestions || studentExamQuestions.length;

    const studentMetrics: MetricCard[] = [
      {
        label: "Activities waiting",
        value: studentTotalQ,
        hint: "Every question is hands-on",
        tone: "#2468B2",
        toneSoft: "#EAF2FC",
        icon: MousePointerClick,
        progress: 100,
      },
      {
        label: "Questions",
        value: studentTotalQ,
        hint: nextExam?.sections?.length ? `${nextExam.sections.length} official syllabus sections` : "Official syllabus sections",
        tone: "#8067D9",
        toneSoft: "#F0EDFC",
        icon: Layers,
        donut: difficultyMix,
      },
      {
        label: "Papers completed",
        value: myAttempts.length,
        hint: myAttempts.length ? `${myAttempts.length} attempt${myAttempts.length > 1 ? "s" : ""} recorded` : "None submitted yet",
        tone: "#55B987",
        toneSoft: "#EAF7F1",
        icon: Trophy,
        dots: { filled: myAttempts.length, total: Math.max(myAttempts.length, 1) },
      },
      {
        label: "Average score",
        value: myAvg !== null ? `${myAvg}%` : "—",
        hint: myAvg !== null ? "Across your attempts" : "Awaiting your first result",
        tone: "#F29A38",
        toneSoft: "#FDF0E3",
        icon: BarChart3,
        spark: myAttempts.slice().reverse().map((a) => a.percentage),
      },
    ];

    return (
      <div className="space-y-6 sm:space-y-8 animate-rise-in">
        <DashboardHero
          greeting={greeting}
          name={name}
          roleLine="My Olympiad"
          blurb="Official Olympiad examination portal. Access your assigned question paper, track your progress, and view verified score reports."
          facts={[
            { value: accessibleExams.length, label: "Available papers", tone: "#2468B2" },
            { value: studentTotalQ, label: "Questions in your paper", tone: "#8067D9" },
            { value: myAttempts.length, label: "Papers completed", tone: "#55B987" },
          ]}
          primary={
            nextExam
              ? {
                  label: resumable
                    ? "Continue examination"
                    : satNextExam
                    ? "Retake examination"
                    : "Begin examination",
                  href: resumable
                    ? examRoute(resumable?.examId ?? nextExam.id)
                    : satNextExam
                    ? `${examRoute(nextExam.id)}&retake=1`
                    : examRoute(nextExam.id),
                }
              : undefined
          }
        />

        <MetricRow cards={studentMetrics} />

        {resumable ? (
          <ContinueExamCard
            session={resumable}
            totalQuestions={questionCountByExam[resumable.examId] || studentTotalQ}
          />
        ) : nextExam ? (
          <NextExamCard
            title={nextExam.title}
            grade={nextExam.grade}
            questionCount={studentTotalQ}
            durationMinutes={nextExam.durationMinutes}
            href={satNextExam ? `${examRoute(nextExam.id)}&retake=1` : examRoute(nextExam.id)}
          />
        ) : (
          <Card>
            <EmptyState
              kind="exams"
              title={loading || !ExamLockService.isReady() ? "Loading your papers…" : "No examination available yet"}
              description={loading || !ExamLockService.isReady() ? "Checking which papers your teacher has opened for you." : "Your paper will appear here as soon as your teacher opens it for you."}
            />
          </Card>
        )}

        {/* Assigned Olympiad Papers for Candidate */}
        {accessibleExams.length > 0 && (
          <section className="space-y-3">
            <SectionHeading
              icon={FileCheck2}
              title="Your Assigned Olympiad Papers"
              description={`Official Class ${studentGrade} examination papers aligned to your candidate profile.`}
              action={{ label: "View all papers", href: pathFor("exams", "STUDENT") }}
            />
            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {accessibleExams.map((ex) => {
                const hasAttempt = myAttempts.some((a) => a.examId === ex.id);
                const isResuming = resumable?.examId === ex.id;
                const qCount = ex.questionIds?.length || ex.totalQuestions || 50;
                const subId = (ex.subjectId || "").toLowerCase();
                const code = (ex.code || "").toLowerCase();
                const isGk = subId.includes("igko") || code.startsWith("igko") || (ex.subjectName || "").toLowerCase().includes("general knowledge");
                const isEng = subId.includes("eng") || (ex.subjectName || "").toLowerCase().includes("english") || code.includes("ieo");
                const isSci = subId.includes("science") || code.startsWith("nso");
                const badge = isSci
                  ? { label: "Science (NSO)", cls: "bg-green-50 text-green-800 border-green-200" }
                  : isGk
                  ? { label: "General Knowledge (IGKO)", cls: "bg-teal-50 text-teal-800 border-teal-200" }
                  : isEng
                  ? { label: "English (IEO)", cls: "bg-purple-50 text-purple-800 border-purple-200" }
                  : { label: "Mathematics (IMO)", cls: "bg-blue-50 text-[#1C5190] border-blue-200" };

                return (
                  <Card key={ex.id} interactive className="p-4 sm:p-5 flex flex-col justify-between gap-3 group">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className={`text-[10.5px] font-bold px-2.5 py-0.5 rounded-full border ${badge.cls}`}>
                          {badge.label}
                        </span>
                        <span className="font-mono text-[11px] font-bold text-slate-500">
                          Class {ex.grade || studentGrade}
                        </span>
                      </div>

                      <h3 className="font-bold text-[14.5px] text-[#182338] leading-snug group-hover:text-[#2468B2] transition-colors line-clamp-2">
                        {ex.title}
                      </h3>

                      <p className="text-xs text-[#667085] line-clamp-2 leading-relaxed">
                        {ex.description || "Official Science Olympiad Foundation paper with interactive answering."}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#E1E7EF] flex items-center justify-between gap-2">
                      <span className="text-xs text-[#667085] font-medium flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        {ex.durationMinutes} min · {qCount} Qs
                      </span>

                      <ActionLink
                        href={isResuming ? examRoute(ex.id) : hasAttempt ? `${examRoute(ex.id)}&retake=1` : examRoute(ex.id)}
                        tone={isResuming ? "primary" : hasAttempt ? "secondary" : "primary"}
                        icon={Play}
                        className="h-8 text-xs px-3"
                      >
                        {isResuming ? "Resume" : hasAttempt ? "Retake" : "Begin"}
                      </ActionLink>
                    </div>
                  </Card>
                );
              })}
            </div>
          </section>
        )}

        <section>
          <SectionHeading
            icon={Layers}
            title="Examination Syllabus & Sections"
            description="Overview of examination sections and question distribution across the syllabus."
          />
          {/* Only the student's own paper, not the whole question bank. */}
          <SyllabusGrid sections={buildSectionInsights(studentExamQuestions, myAttempts)} />
        </section>

        {activityShowcase}

        <section>
          <SectionHeading icon={Trophy} title="Your progress" />
          <StudentProgress attempts={myAttempts} />
        </section>

        {myAttempts.length > 0 && (
          <section>
            <SectionHeading
              title="Your results"
              description="Open a record for the full question-by-question report."
              action={{ label: "All my results", href: pathFor("results", "STUDENT") }}
            />
            <ResultsLedger attempts={myAttempts} limit={5} />
          </section>
        )}
      </div>
    );
  }

  /* ── Teacher / administrator view ───────────────────────── */

  const isAdmin = role === "SUPER_ADMIN";
  const showSystemAnalytics = canSeeSystemAnalytics(scope);

  const metrics: MetricCard[] = [
    {
      label: "Examinations",
      value: examInsights.length,
      hint: `${examInsights.filter((e) => e.exam.status !== "Archived").length} published`,
      tone: "#2468B2",
      toneSoft: "#EAF2FC",
      icon: FileCheck2,
      spark: participation.map((p) => p.value),
    },
    {
      label: "Candidates",
      value: studentCount,
      hint: liveCount > 0 ? `${liveCount} solving right now` : "None currently solving",
      tone: "#59B6DE",
      toneSoft: "#E8F4FB",
      icon: GraduationCap,
      dots: { filled: attempts.length, total: Math.max(studentCount, attempts.length, 1) },
    },
    {
      label: "Interactive bank",
      value: totalActivities,
      hint: `${questions.length} questions · ${
        questions.length ? Math.round((totalActivities / questions.length) * 100) : 0
      }% interactive`,
      tone: "#8067D9",
      toneSoft: "#F0EDFC",
      icon: MousePointerClick,
      donut: difficultyMix,
    },
    {
      label: "Papers marked",
      value: attempts.length,
      hint: avgAccuracy !== null ? `${avgAccuracy}% average accuracy` : "No graded attempts yet",
      tone: "#55B987",
      toneSoft: "#EAF7F1",
      icon: Trophy,
      progress: avgAccuracy ?? 0,
    },
  ];

  return (
    <div className="space-y-6 sm:space-y-8 animate-rise-in">
      <DashboardHero
        greeting={greeting}
        name={name}
        roleLine={isAdmin ? "Olympiad Administration" : "Teacher Examination Centre"}
        blurb={
          isAdmin
            ? "Oversee every examination, candidate and question in the platform, with system-wide analytics."
            : "Build and run your examinations, author interactive questions, and follow your candidates' results."
        }
        facts={[
          {
            value: examInsights.length,
            label: examInsights.length === 1 ? "Examination" : "Examinations",
            tone: "#2468B2",
          },
          { value: studentCount, label: "Candidates on roll", tone: "#59B6DE" },
          { value: totalActivities, label: "Interactive activities", tone: "#8067D9" },
        ]}
        primary={
          isAdmin
            ? { label: "Manage examinations", href: `${base}/exams` }
            : { label: "My examinations", href: `${base}/exams` }
        }
        secondary={
          isAdmin
            ? { label: "Live candidate monitor", href: `${base}/live-monitor` }
            : { label: "Question bank", href: `${base}/question-bank` }
        }
      />

      <MetricRow cards={metrics} />

      {/* Teacher Class Roster & Student Selection By Class */}
      <section>
        <TeacherClassRoster
          students={students}
          exams={exams}
          attempts={attempts}
          base={base}
          onRefresh={reloadData}
        />
      </section>

      <section>
        <SectionHeading
          icon={Layers}
          title="Your interactive Olympiad"
          description="Every question is designed as an activity, simulation, puzzle or interactive challenge."
          action={{ label: "Question bank", href: `${base}/question-bank` }}
        />
        <SyllabusGrid sections={sectionInsights} bankHref={`${base}/question-bank`} />
      </section>

      <div className="grid gap-4 lg:gap-6 lg:grid-cols-12">
        <section className="lg:col-span-7 xl:col-span-8 min-w-0">
          <SectionHeading
            icon={FileCheck2}
            title="Active examinations"
            description="Participation and results per paper."
            action={{ label: "All examinations", href: `${base}/exams` }}
          />
          <ExaminationList exams={examInsights} base={base} />
        </section>

        <section className="lg:col-span-5 xl:col-span-4 min-w-0">
          <SectionHeading
            icon={Radio}
            title="Live examination"
            description={
              liveCompletion
                ? `${liveCompletion.answered} of ${liveCompletion.capacity} questions answered`
                : "Refreshed when this page loads."
            }
          />
          <LivePanel sessions={sessions} totalByExam={questionCountByExam} monitorHref={`${base}/live-monitor`} />
        </section>
      </div>

      {activityShowcase}

      <section>
        <SectionHeading
          icon={BarChart3}
          title={showSystemAnalytics ? "System analytics" : "How your candidates are doing"}
          description="Measured from graded attempts and the live question bank — nothing is estimated."
          action={showSystemAnalytics ? { label: "Full analytics", href: `${base}/analytics` } : undefined}
        />
        <AnalyticsGrid
          sectionPoints={sectionPoints}
          scoreDistribution={scoreDistribution}
          participation={participation}
          difficultyMix={difficultyMix}
          attemptCount={attempts.length}
        />
      </section>

      <section>
        <SectionHeading
          title="Recent examination records"
          description={
            studentCount > 0
              ? `${studentCount} ${studentCount === 1 ? "candidate" : "candidates"} on roll.`
              : "Records are entered automatically on submission."
          }
          action={{ label: "Results ledger", href: `${base}/results` }}
        />
        <ResultsLedger attempts={attempts} />
      </section>

      {loading && (
        <p className="text-center text-[12.5px] text-[#77839A] py-2">Loading examination data…</p>
      )}
    </div>
  );
}
