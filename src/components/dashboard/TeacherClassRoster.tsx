"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { UserProfile } from "@/lib/auth/rbac";
import { Exam } from "@/types/exam";
import { ExamAttempt } from "@/types/attempt";
import { studentCode } from "@/lib/students/roster";
import { sectionLabel, SCHOOL_SECTIONS } from "@/lib/classes";

const orderOf = (sec: string) => {
  const i = SCHOOL_SECTIONS.findIndex((s) => s.toUpperCase() === sec);
  return i < 0 ? SCHOOL_SECTIONS.length : i;
};
import { ExamLockService } from "@/services/exam/ExamLockService";
import {
  GraduationCap,
  Search,
  CheckSquare,
  Square,
  BookOpen,
  Calendar,
  CheckCircle2,
  Users,
  Trophy,
  Filter,
  ArrowRight,
  ShieldAlert,
  Clock,
  Sparkles,
  Send,
  UserPlus,
} from "lucide-react";
import { AddStudentModal } from "./AddStudentModal";

interface TeacherClassRosterProps {
  students: UserProfile[];
  exams: Exam[];
  attempts: ExamAttempt[];
  base?: string;
  onRefresh?: () => void;
}

export function TeacherClassRoster({
  students,
  exams,
  attempts,
  base = "/teacher",
  onRefresh,
}: TeacherClassRosterProps) {
  // Filter States
  const [selectedClass, setSelectedClass] = useState<string>("6");
  const [selectedSection, setSelectedSection] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState<string>("");

  // Multi-Selection State
  const [selectedStudentIds, setSelectedStudentIds] = useState<Set<string>>(new Set());

  // Assignment Modal State
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [targetExamId, setTargetExamId] = useState<string>("");
  const [assignMaxAttempts, setAssignMaxAttempts] = useState<number | null>(null);
  const [assignDueDate, setAssignDueDate] = useState<string>("");
  const [isSubmittingAssign, setIsSubmittingAssign] = useState(false);
  const [assignSuccessMessage, setAssignSuccessMessage] = useState<string | null>(null);
  const [isAddStudentOpen, setIsAddStudentOpen] = useState(false);

  // Auto-detect classes from students (fallback to 6, 7, 8)
  const availableClasses = useMemo(() => {
    const raw = students.map((s) => Number(s.grade) || 6);
    const set = new Set<number>([6, ...raw]);
    return Array.from(set).sort((a, b) => a - b);
  }, [students]);

  // Auto-detect sections for the chosen class
  const availableSections = useMemo(() => {
    const matching = students.filter(
      (s) => selectedClass === "all" || String(Number(s.grade) || 6) === selectedClass
    );
    const secs = new Set<string>();
    matching.forEach((s) => {
      if (s.section && s.section.trim()) secs.add(s.section.trim().toUpperCase());
    });
    // School order (Aura, Neo, Zen, A…), not alphabetical.
    return Array.from(secs).sort((a, b) => orderOf(a) - orderOf(b));
  }, [students, selectedClass]);

  // Filtered student list
  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      const g = String(Number(s.grade) || 6);
      const matchesClass = selectedClass === "all" || g === selectedClass;
      const matchesSection =
        selectedSection === "all" || (s.section && s.section.toUpperCase() === selectedSection);
      const q = searchTerm.toLowerCase().trim();
      const matchesSearch =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q) ||
        studentCode(s).toLowerCase().includes(q) ||
        (s.email && s.email.toLowerCase().includes(q));

      return matchesClass && matchesSection && matchesSearch;
    });
  }, [students, selectedClass, selectedSection, searchTerm]);

  // Class statistics
  const classStats = useMemo(() => {
    const classStudents = students.filter(
      (s) => selectedClass === "all" || String(Number(s.grade) || 6) === selectedClass
    );
    const studentIds = new Set(classStudents.map((s) => s.id));
    const classAttempts = attempts.filter((a) => a.student && studentIds.has(a.student.studentId));

    const totalStudents = classStudents.length;
    const activeStudents = new Set(classAttempts.map((a) => a.student?.studentId)).size;
    const avgScore = classAttempts.length
      ? Math.round(classAttempts.reduce((sum, a) => sum + (a.percentage || 0), 0) / classAttempts.length)
      : null;

    return {
      totalStudents,
      activeStudents,
      totalAttempts: classAttempts.length,
      avgScore,
    };
  }, [students, attempts, selectedClass]);

  // Selection handlers
  const toggleStudent = (id: string) => {
    setSelectedStudentIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSelectAllFiltered = () => {
    if (selectedStudentIds.size === filteredStudents.length && filteredStudents.length > 0) {
      setSelectedStudentIds(new Set());
    } else {
      setSelectedStudentIds(new Set(filteredStudents.map((s) => s.id)));
    }
  };

  const openAssignModal = (preselectedStudentId?: string) => {
    if (preselectedStudentId) {
      setSelectedStudentIds(new Set([preselectedStudentId]));
    }
    if (!targetExamId && exams.length > 0) {
      setTargetExamId(exams[0].id);
    }
    setIsAssignModalOpen(true);
    setAssignSuccessMessage(null);
  };

  const handleConfirmAssignment = async () => {
    if (!targetExamId || selectedStudentIds.size === 0) return;
    setIsSubmittingAssign(true);

    try {
      const selectedList = students.filter((s) => selectedStudentIds.has(s.id));
      const chosenStudents = selectedList.map((s) => ({
        id: s.id,
        email: s.email,
        name: s.name,
        grade: Number(s.grade) || (selectedClass !== "all" ? Number(selectedClass) : 6),
        ...(s.section ? { section: s.section } : {}),
      }));

      const cohortName =
        selectedClass !== "all"
          ? `Class ${selectedClass}${selectedSection !== "all" ? `-${selectedSection}` : ""}`
          : "Selected Students";

      await ExamLockService.addStudents(
        targetExamId,
        chosenStudents,
        assignMaxAttempts,
        [cohortName],
        assignDueDate || null
      );

      const examTitle = exams.find((e) => e.id === targetExamId)?.title || "Examination";
      setAssignSuccessMessage(
        `Successfully assigned "${examTitle}" to ${chosenStudents.length} candidates!`
      );

      setTimeout(() => {
        setIsAssignModalOpen(false);
        setAssignSuccessMessage(null);
        setSelectedStudentIds(new Set());
        onRefresh?.();
      }, 1500);
    } catch (err) {
      console.error("Assignment failed:", err);
    } finally {
      setIsSubmittingAssign(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden space-y-6 p-6 sm:p-7">
      {/* 1. Header & Context */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-black uppercase tracking-wider text-[#2468B2]">
            <Users className="w-3.5 h-3.5" />
            <span>Class Roster & Student Selection</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight mt-1">
            Teacher Student Command Centre
          </h2>
          <p className="text-xs text-slate-500 font-medium mt-0.5 max-w-xl">
            Select candidates by class or section to assign papers, set deadlines, and inspect real-time progress.
          </p>
        </div>

        {/* Class Quick Metric Badges */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="px-3.5 py-1.5 rounded-xl bg-blue-50/70 border border-blue-100 text-center">
            <span className="text-[10px] font-bold text-slate-500 block uppercase">Roster</span>
            <span className="text-base font-black text-[#2468B2]">{classStats.totalStudents} Students</span>
          </div>
          <div className="px-3.5 py-1.5 rounded-xl bg-emerald-50/70 border border-emerald-100 text-center">
            <span className="text-[10px] font-bold text-slate-500 block uppercase">Participating</span>
            <span className="text-base font-black text-emerald-700">{classStats.activeStudents} Active</span>
          </div>
          <div className="px-3.5 py-1.5 rounded-xl bg-amber-50/70 border border-amber-100 text-center">
            <span className="text-[10px] font-bold text-slate-500 block uppercase">Class Accuracy</span>
            <span className="text-base font-black text-amber-700">
              {classStats.avgScore !== null ? `${classStats.avgScore}%` : "—"}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setIsAddStudentOpen(true)}
            className="h-10 px-4 bg-[#2468B2] hover:bg-[#1C5190] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>+ Quick Add Student</span>
          </button>
        </div>
      </div>

      {/* 2. Class & Section Filter Tabs */}
      <div className="space-y-3">
        {/* Class Selection Tabs */}
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs font-bold text-slate-500 mr-1 flex items-center gap-1">
              <Filter className="w-3.5 h-3.5" />
              <span>Select Class:</span>
            </span>

            {availableClasses.map((c) => {
              const val = String(c);
              const isActive = selectedClass === val;
              const countInClass = students.filter((s) => Number(s.grade) || 6 === c).length;
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => {
                    setSelectedClass(val);
                    setSelectedSection("all");
                    setSelectedStudentIds(new Set());
                  }}
                  className={`h-9 px-4 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                    isActive
                      ? "bg-[#2468B2] text-white shadow-sm ring-2 ring-blue-200"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200 hover:text-slate-900"
                  }`}
                >
                  <span>Class {c}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                      isActive ? "bg-white/25 text-white" : "bg-slate-200 text-slate-600"
                    }`}
                  >
                    {countInClass}
                  </span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => {
                setSelectedClass("all");
                setSelectedSection("all");
                setSelectedStudentIds(new Set());
              }}
              className={`h-9 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                selectedClass === "all"
                  ? "bg-[#2468B2] text-white shadow-sm"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              All Classes ({students.length})
            </button>
          </div>

          {/* Search Box */}
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search candidate or roll..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full h-8 pl-8 pr-3 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-semibold focus:outline-none focus:border-[#2468B2] focus:bg-white"
            />
          </div>
        </div>

        {/* Section Sub-Filter (if any exist for class) */}
        {availableSections.length > 0 && (
          <div className="flex items-center gap-1.5 flex-wrap pt-1">
            <span className="text-[11px] font-bold text-slate-500 mr-1">Section:</span>
            <button
              type="button"
              onClick={() => setSelectedSection("all")}
              className={`h-7 px-2.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                selectedSection === "all"
                  ? "bg-slate-800 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              All Sections
            </button>
            {availableSections.map((sec) => (
              <button
                key={sec}
                type="button"
                onClick={() => setSelectedSection(sec)}
                className={`h-7 px-2.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                  selectedSection === sec
                    ? "bg-[#2468B2] text-white shadow-2xs"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                Section {sectionLabel(sec)}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 3. Multi-Selection Action Toolbar */}
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleSelectAllFiltered}
            className="text-xs font-bold text-slate-700 hover:text-slate-900 flex items-center gap-2 cursor-pointer"
          >
            {selectedStudentIds.size === filteredStudents.length && filteredStudents.length > 0 ? (
              <CheckSquare className="w-4 h-4 text-[#2468B2]" />
            ) : (
              <Square className="w-4 h-4 text-slate-400" />
            )}
            <span>
              {selectedStudentIds.size === filteredStudents.length && filteredStudents.length > 0
                ? "Deselect All"
                : `Select All Candidates (${filteredStudents.length})`}
            </span>
          </button>

          {selectedStudentIds.size > 0 && (
            <span className="text-xs font-black text-[#2468B2] px-2.5 py-0.5 bg-blue-100/60 rounded-full">
              {selectedStudentIds.size} Selected
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {selectedStudentIds.size > 0 && (
            <button
              type="button"
              onClick={() => openAssignModal()}
              className="h-8 px-4 bg-[#2468B2] hover:bg-[#1C5190] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Assign Paper to Selected ({selectedStudentIds.size})</span>
            </button>
          )}

          <Link
            href={`${base}/students`}
            className="h-8 px-3 bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1 transition-all"
          >
            <span>Full Roster</span>
            <ArrowRight className="w-3 h-3 text-slate-400" />
          </Link>
        </div>
      </div>

      {/* 4. Student Cards / Table */}
      {filteredStudents.length === 0 ? (
        <div className="py-12 text-center text-xs text-slate-500 font-medium">
          No students found matching Class {selectedClass}
          {selectedSection !== "all" ? ` Section ${selectedSection}` : ""}.
        </div>
      ) : (
        <div className="overflow-x-auto w-full border border-slate-200 rounded-2xl">
          <table className="w-full min-w-[700px] text-left text-xs font-semibold">
            <thead className="bg-slate-50/80 text-slate-600 border-b border-slate-200 text-[10.5px] uppercase tracking-wider">
              <tr>
                <th className="py-3 px-3 w-[40px] text-center">
                  <span className="sr-only">Select</span>
                </th>
                <th className="py-3 px-3 w-[220px]">Candidate Name</th>
                <th className="py-3 px-3 w-[130px]">Roll / Student ID</th>
                <th className="py-3 px-2 w-[90px] text-center">Class</th>
                <th className="py-3 px-2 w-[110px] text-center">Exams Sat</th>
                <th className="py-3 px-2 w-[110px] text-center">Accuracy</th>
                <th className="py-3 px-3 w-[150px] text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-800">
              {filteredStudents.map((student) => {
                const isSelected = selectedStudentIds.has(student.id);
                const studentAttempts = attempts.filter(
                  (a) => a.student && a.student.studentId === student.id
                );
                const avg = studentAttempts.length
                  ? Math.round(studentAttempts.reduce((s, a) => s + (a.percentage || 0), 0) / studentAttempts.length)
                  : null;

                return (
                  <tr
                    key={student.id}
                    className={`transition-colors ${isSelected ? "bg-blue-50/50" : "hover:bg-slate-50/60"}`}
                  >
                    <td className="py-3 px-3 text-center">
                      <button
                        type="button"
                        onClick={() => toggleStudent(student.id)}
                        className="cursor-pointer text-slate-400 hover:text-[#2468B2]"
                      >
                        {isSelected ? (
                          <CheckSquare className="w-4 h-4 text-[#2468B2]" />
                        ) : (
                          <Square className="w-4 h-4" />
                        )}
                      </button>
                    </td>

                    <td className="py-3 px-3">
                      <div className="font-bold text-xs text-slate-900 truncate max-w-[200px]" title={student.name}>
                        {student.name}
                      </div>
                      {student.email && (
                        <div className="text-[10px] text-slate-500 truncate max-w-[200px]">{student.email}</div>
                      )}
                    </td>

                    <td className="py-3 px-3">
                      <span className="font-mono font-bold text-xs text-[#2468B2] bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-md inline-block">
                        {studentCode(student)}
                      </span>
                    </td>

                    <td className="py-3 px-2 text-center font-bold">
                      <span className="px-2 py-0.5 rounded-md text-[11px] bg-slate-100 text-slate-700 border border-slate-200">
                        Class {Number(student.grade) || 6}
                        {student.section ? `-${student.section}` : ""}
                      </span>
                    </td>

                    <td className="py-3 px-2 text-center font-mono font-bold text-xs text-slate-700">
                      {studentAttempts.length}
                    </td>

                    <td className="py-3 px-2 text-center">
                      {avg !== null ? (
                        <span
                          className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${
                            avg >= 75
                              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                              : avg >= 50
                              ? "bg-amber-50 text-amber-800 border border-amber-200"
                              : "bg-rose-50 text-rose-800 border border-rose-200"
                          }`}
                        >
                          {avg}%
                        </span>
                      ) : (
                        <span className="text-[10px] text-slate-400 font-medium">Not sat yet</span>
                      )}
                    </td>

                    <td className="py-3 px-3 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openAssignModal(student.id)}
                          className="h-7 px-2.5 bg-blue-50 hover:bg-blue-100 text-[#2468B2] border border-blue-200 rounded-lg text-[11px] font-bold transition-all inline-flex items-center gap-1 cursor-pointer"
                          title="Assign an examination paper to this student"
                        >
                          <BookOpen className="w-3 h-3" />
                          <span>Add Exam</span>
                        </button>

                        <Link
                          href={`${base}/results`}
                          className="h-7 px-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[11px] font-bold transition-all inline-flex items-center"
                        >
                          Scores
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* 5. Fast Modal: Assign Paper to Selected Students */}
      {isAssignModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-slate-200 p-6 space-y-5 animate-in fade-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-blue-50 text-[#2468B2] flex items-center justify-center font-bold">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900 leading-tight">
                    Assign Paper to Class {selectedClass}
                  </h3>
                  <p className="text-xs text-slate-500 font-medium mt-0.5">
                    Assigning to <strong className="text-[#2468B2]">{selectedStudentIds.size}</strong> selected
                    candidates
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsAssignModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center font-bold text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Success Banner */}
            {assignSuccessMessage && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-900 text-xs font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{assignSuccessMessage}</span>
              </div>
            )}

            {/* Form Fields */}
            <div className="space-y-4">
              {/* Select Exam Paper */}
              <div className="space-y-1.5">
                <label htmlFor="assign-exam-select" className="text-xs font-bold text-slate-700 block">
                  Select Examination Paper
                </label>
                <select
                  id="assign-exam-select"
                  value={targetExamId}
                  onChange={(e) => setTargetExamId(e.target.value)}
                  className="w-full h-10 px-3 text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-[#2468B2] cursor-pointer"
                >
                  {exams.map((ex) => (
                    <option key={ex.id} value={ex.id}>
                      {ex.title} (Class {ex.grade || 6}) — {ex.durationMinutes} mins
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Attempts allowed */}
                <div className="space-y-1.5">
                  <label htmlFor="assign-max-attempts" className="text-xs font-bold text-slate-700 block">
                    Attempts Allowed
                  </label>
                  <select
                    id="assign-max-attempts"
                    value={assignMaxAttempts === null ? "unlimited" : String(assignMaxAttempts)}
                    onChange={(e) =>
                      setAssignMaxAttempts(e.target.value === "unlimited" ? null : Number(e.target.value))
                    }
                    className="w-full h-10 px-3 text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-[#2468B2] cursor-pointer"
                  >
                    <option value="1">1 attempt</option>
                    <option value="2">2 attempts</option>
                    <option value="3">3 attempts</option>
                    <option value="5">5 attempts</option>
                    <option value="unlimited">Unlimited attempts</option>
                  </select>
                </div>

                {/* Calendar Due Date */}
                <div className="space-y-1.5">
                  <label htmlFor="assign-due-date" className="text-xs font-bold text-slate-700 block">
                    Calendar Due Date (Deadline)
                  </label>
                  <input
                    type="date"
                    id="assign-due-date"
                    value={assignDueDate}
                    onChange={(e) => setAssignDueDate(e.target.value)}
                    className="w-full h-10 px-3 text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-[#2468B2] cursor-pointer"
                  />
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="pt-2 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setIsAssignModalOpen(false)}
                className="h-10 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={isSubmittingAssign || selectedStudentIds.size === 0}
                onClick={handleConfirmAssignment}
                className="h-10 px-5 bg-[#2468B2] hover:bg-[#1C5190] disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition-all cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{isSubmittingAssign ? "Assigning..." : "Confirm & Assign Paper"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
