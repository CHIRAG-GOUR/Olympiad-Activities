"use client";

import { useAuth } from "@/context/AuthContext";
import { ROLE_PREFIX } from "@/lib/auth/sections";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { userRepository, attemptRepository, examRepository } from "@/repositories";
import { Exam } from "@/types/exam";
import { ExamLockService } from "@/services/exam/ExamLockService";
import { UserProfile } from "@/lib/auth/rbac";
import { ExamAttempt } from "@/types/attempt";
import {
  GraduationCap,
  Search,
  Award,
  BookOpen,
  CheckCircle2,
  FileText,
  CheckSquare,
  Square,
  Send,
  Clock,
  ArrowRight,
  ShieldCheck,
  Upload,
  UserPlus,
} from "lucide-react";
import { AddStudentModal } from "@/components/dashboard/AddStudentModal";
import { BulkStudentUpload } from "./BulkStudentUpload";
import { studentCode } from "@/lib/students/roster";

export default function StudentsScreen() {
  // Links resolve into the route group the active role actually owns.
  const router = useRouter();
  const { activeRole, canSwitchRole, switchRole } = useAuth();
  const roleBase = ROLE_PREFIX[activeRole];
  const [students, setStudents] = useState<UserProfile[]>([]);
  const [attempts, setAttempts] = useState<ExamAttempt[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [showBulkUpload, setShowBulkUpload] = useState(false);
  const [isAddSingleStudentOpen, setIsAddSingleStudentOpen] = useState(false);
  const [classFilter, setClassFilter] = useState("all");
  const [exams, setExams] = useState<Exam[]>([]);
  const [selectedStudentIds, setSelectedStudentIds] = useState<Set<string>>(new Set());
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [targetExamId, setTargetExamId] = useState<string>("");
  const [assignMaxAttempts, setAssignMaxAttempts] = useState<number | null>(null);
  const [assignDueDate, setAssignDueDate] = useState<string>("");
  const [isSubmittingAssign, setIsSubmittingAssign] = useState(false);
  const [assignSuccessMessage, setAssignSuccessMessage] = useState<string | null>(null);

  async function load() {
    const [uList, attList, exList] = await Promise.allSettled([
      userRepository.listUsers(),
      attemptRepository.listAttempts(),
      examRepository.listExams(),
    ]);
    if (exList.status === "fulfilled") setExams(exList.value);
    if (uList.status === "fulfilled") {
      setStudents(
        uList.value
          .filter((u) => u.role === "STUDENT")
          .sort(
            (a, b) =>
              (Number(a.grade) || 0) - (Number(b.grade) || 0) ||
              (a.section || "").localeCompare(b.section || "") ||
              a.name.localeCompare(b.name)
          )
      );
    } else console.error("Failed to load students:", uList.reason);
    if (attList.status === "fulfilled") setAttempts(attList.value);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  /** "6", "6-A", … for the class filter, from the students actually registered. */
  const classOptions = Array.from(
    new Set(students.map((s) => `${Number(s.grade) || 6}${s.section ? `-${s.section}` : ""}`))
  ).sort((a, b) => parseInt(a) - parseInt(b) || a.localeCompare(b));

  const filtered = students.filter((s) => {
    const q = searchTerm.toLowerCase();
    const cls = `${Number(s.grade) || 6}${s.section ? `-${s.section}` : ""}`;
    const matchesClass = classFilter === "all" || cls === classFilter || String(Number(s.grade) || 6) === classFilter;
    const matchesSearch =
      s.name.toLowerCase().includes(q) ||
      s.id.toLowerCase().includes(q) ||
      studentCode(s).toLowerCase().includes(q) ||
      (s.email && s.email.toLowerCase().includes(q));
    return matchesClass && matchesSearch;
  });

  const toggleStudent = (id: string) => {
    setSelectedStudentIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSelectAll = (targetList: UserProfile[]) => {
    if (selectedStudentIds.size === targetList.length && targetList.length > 0) {
      setSelectedStudentIds(new Set());
    } else {
      setSelectedStudentIds(new Set(targetList.map((s) => s.id)));
    }
  };

  const handleOpenAssignModal = (preselectedId?: string) => {
    if (preselectedId) setSelectedStudentIds(new Set([preselectedId]));
    if (!targetExamId && exams.length > 0) setTargetExamId(exams[0].id);
    setIsAssignModalOpen(true);
    setAssignSuccessMessage(null);
  };

  const handleConfirmAssignment = async () => {
    if (!targetExamId || selectedStudentIds.size === 0) return;
    setIsSubmittingAssign(true);
    try {
      const chosen = students
        .filter((s) => selectedStudentIds.has(s.id))
        .map((s) => ({
          id: s.id,
          email: s.email,
          name: s.name,
          grade: Number(s.grade) || 6,
          ...(s.section ? { section: s.section } : {}),
        }));

      await ExamLockService.assignStudents(
        targetExamId,
        chosen,
        assignMaxAttempts,
        [classFilter !== "all" ? `Class ${classFilter}` : "Selected Candidates"],
        assignDueDate || null
      );

      const examTitle = exams.find((e) => e.id === targetExamId)?.title || "Examination";
      setAssignSuccessMessage(`Assigned "${examTitle}" to ${chosen.length} candidates!`);
      setTimeout(() => {
        setIsAssignModalOpen(false);
        setAssignSuccessMessage(null);
        setSelectedStudentIds(new Set());
      }, 1500);
    } catch (err) {
      console.error("Assignment failed:", err);
    } finally {
      setIsSubmittingAssign(false);
    }
  };

  return (
    <div className="space-y-6 animate-rise-in font-sans text-[#182338]">
      {/* 1. Header (Requirement 8) */}
      <div className="bg-white/80 backdrop-blur-sm border border-white/80 shadow-[0_1px_0_0_rgba(255,255,255,0.7)_inset,0_2px_10px_-4px_rgba(38,45,90,0.10)] rounded-2xl px-6 sm:px-7 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-[#2468B2]">
            <span>Candidate Directory</span>
            <span className="text-[#667085]">•</span>
            <span>Student Management</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#182338] mt-1">
            Registered Candidates
          </h1>
          <p className="text-xs sm:text-sm text-[#667085] mt-1 font-medium max-w-2xl">
            Olympiad student roster, registered classes, and completed examination history.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href={`${roleBase}/live-monitor`}
            className="h-9 px-3.5 bg-white/70 backdrop-blur-sm border border-white/90 hover:bg-white/95 text-[#1C5190] rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-subtle transition-all"
          >
            <span>Live Monitor</span>
          </Link>
          <button
            type="button"
            onClick={() => setIsAddSingleStudentOpen(true)}
            className="h-9 px-3.5 bg-white hover:bg-slate-50 text-[#2468B2] border border-[#2468B2]/30 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-subtle transition-all cursor-pointer"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>+ Add Student</span>
          </button>
          <button
            type="button"
            onClick={() => setShowBulkUpload(true)}
            className="h-9 px-3.5 bg-[#2468B2] hover:bg-[#1C5190] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-subtle transition-all cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Bulk Upload Students</span>
          </button>
        </div>
      </div>

      <div className="space-y-6">
        
        {/* Multi-Selection Bar */}
        {selectedStudentIds.size > 0 && (
          <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 shadow-subtle flex flex-col sm:flex-row items-center justify-between gap-3 animate-in fade-in slide-in-from-top-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-black text-[#2468B2] px-3 py-1 bg-white rounded-full border border-blue-200">
                {selectedStudentIds.size} candidates selected
              </span>
              <span className="text-xs text-slate-600 font-medium">Ready for batch examination alignment</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleOpenAssignModal()}
                className="h-8 px-4 bg-[#2468B2] hover:bg-[#1C5190] text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Assign Exam Paper to Selected ({selectedStudentIds.size})</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedStudentIds(new Set())}
                className="h-8 px-3 bg-white hover:bg-slate-100 text-slate-700 font-bold rounded-xl text-xs border border-slate-200 transition-all cursor-pointer"
              >
                Clear
              </button>
            </div>
          </div>
        )}

        {/* 2. Search Toolbar */}
        <div className="bg-[#FFFFFF] border border-[#E1E7EF] rounded-2xl p-4 shadow-subtle flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative flex-1 w-full min-w-[260px]">
            <Search className="w-4 h-4 text-[#667085] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search students by name, roll ID, or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full h-9 pl-9 pr-3 text-xs bg-[#F4F7FB]/60 border border-[#E1E7EF] rounded-xl text-[#182338] font-semibold focus:outline-none focus:border-[#2468B2] focus:bg-white"
            />
          </div>

          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            aria-label="Filter by class"
            className="h-9 px-3 text-xs font-bold bg-[#F4F7FB]/60 border border-[#E1E7EF] rounded-xl text-[#182338] focus:outline-none focus:border-[#2468B2] cursor-pointer"
          >
            <option value="all">All classes</option>
            {classOptions.map((c) => (
              <option key={c} value={c}>
                Class {c}
              </option>
            ))}
          </select>

          <span className="text-xs font-bold text-[#667085] px-2">
            Showing <strong className="text-[#2468B2]">{filtered.length}</strong> candidates
          </span>
        </div>

        {/* 3. Students Table */}
        <div className="bg-[#FFFFFF] border border-[#E1E7EF] rounded-2xl shadow-subtle overflow-hidden">
          {filtered.length === 0 ? (
            <div className="py-16 px-6 text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#EAF2FC] text-[#2468B2] flex items-center justify-center mx-auto border border-[#E1E7EF]">
                <GraduationCap className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-[#182338]">No Registered Candidates Found</h3>
                <p className="text-xs text-[#667085] max-w-md mx-auto">
                  Student candidate records will appear here as they register and participate in Olympiad examinations.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowBulkUpload(true)}
                className="h-9 px-4 bg-[#2468B2] hover:bg-[#1C5190] text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" /> Upload a class list
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto w-full">
              <table className="w-full min-w-[980px] text-left text-xs font-semibold">
                <thead className="bg-[#F4F7FB] text-[#667085] border-b border-[#E1E7EF] uppercase text-[10px] tracking-wider">
                  <tr>
                    <th className="py-3 px-3 w-[40px] text-center">
                      <button
                        type="button"
                        onClick={() => handleSelectAll(filtered)}
                        className="cursor-pointer text-slate-400 hover:text-[#2468B2]"
                        title="Select All Filtered"
                      >
                        {selectedStudentIds.size === filtered.length && filtered.length > 0 ? (
                          <CheckSquare className="w-4 h-4 text-[#2468B2]" />
                        ) : (
                          <Square className="w-4 h-4" />
                        )}
                      </button>
                    </th>
                    <th className="py-3 px-3.5 w-[180px]">Candidate Name</th>
                    <th className="py-3 px-3 w-[140px]">Roll / Student ID</th>
                    <th className="py-3 px-2 w-[70px] text-center">Class</th>
                    <th className="py-3 px-3 min-w-[160px]">Email</th>
                    <th className="py-3 px-2 w-[110px] text-center">Exams Done</th>
                    <th className="py-3 px-2 w-[85px] text-center">Status</th>
                    <th className="py-3 px-3 w-[230px] text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E1E7EF] text-[#182338]">
                  {filtered.map((s) => {
                    const studentAttempts = attempts.filter((a) => a.student?.studentId === s.id);
                    return (
                      <tr key={s.id} className={`transition-colors ${selectedStudentIds.has(s.id) ? "bg-blue-50/50" : "hover:bg-white/70"}`}>
                        <td className="py-3 px-3 text-center">
                          <button
                            type="button"
                            onClick={() => toggleStudent(s.id)}
                            className="cursor-pointer text-slate-400 hover:text-[#2468B2]"
                          >
                            {selectedStudentIds.has(s.id) ? (
                              <CheckSquare className="w-4 h-4 text-[#2468B2]" />
                            ) : (
                              <Square className="w-4 h-4" />
                            )}
                          </button>
                        </td>
                        <td className="py-3 px-3.5">
                          <div className="font-bold text-xs text-[#182338] truncate max-w-[170px]" title={s.name}>{s.name}</div>
                          <div className="text-[10px] text-[#667085]">Olympiad Scholar</div>
                        </td>
                        <td className="py-3 px-3">
                          <span className="font-mono font-bold text-xs text-[#2468B2] bg-[#EAF2FC] px-2 py-0.5 rounded-md border border-[#E1E7EF] inline-block">
                            {studentCode(s)}
                          </span>
                        </td>
                        <td className="py-3 px-2 text-center font-bold">
                          Class {Number(s.grade) || 6}
                          {s.section ? `-${s.section}` : ""}
                        </td>
                        <td className="py-3 px-3 text-[#667085] text-xs truncate max-w-[160px]" title={s.email || "student@olympiad.org"}>
                          {s.email || "student@olympiad.org"}
                        </td>
                        <td className="py-3 px-2 text-center font-mono font-bold text-xs text-[#1C5190]">
                          {studentAttempts.length}
                        </td>
                        <td className="py-3 px-2 text-center">
                          <span className="px-2 py-0.5 rounded-full text-[9.5px] font-bold uppercase bg-[#EAF2FC] text-[#1C5190] border border-[#E1E7EF] whitespace-nowrap">
                            Verified
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            {canSwitchRole && (
                              <button
                                type="button"
                                onClick={() => {
                                  switchRole("STUDENT");
                                  router.push("/student/dashboard");
                                }}
                                className="h-7 px-2.5 bg-[#FFF4E5] hover:bg-[#FFE6C2] text-[#B54708] border border-[#FEDF89] rounded-lg text-[11px] font-bold transition-all inline-flex items-center gap-1 cursor-pointer shrink-0"
                                title="Login and view platform as Student"
                              >
                                <ShieldCheck className="w-3 h-3" />
                                <span>Login as Student</span>
                              </button>
                            )}
                            <Link
                              href={`${roleBase}/exams`}
                              className="h-7 px-2.5 bg-blue-50 hover:bg-blue-100 text-[#2468B2] border border-blue-200 rounded-lg text-[11px] font-bold transition-all inline-flex items-center gap-1 shrink-0"
                              title="Align and assign examination papers to this candidate"
                            >
                              <BookOpen className="w-3 h-3" />
                              <span>Add Exam</span>
                            </Link>
                            <Link
                              href={`${roleBase}/results`}
                              className="h-7 px-2.5 bg-[#EAF2FC] hover:bg-[#E1E7EF] text-[#1C5190] rounded-lg text-[11px] font-bold transition-all inline-flex items-center shrink-0"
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
        </div>

      </div>

            {/* Assignment Modal */}
      {isAssignModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-slate-200 p-6 space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-blue-50 text-[#2468B2] flex items-center justify-center font-bold">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900 leading-tight">
                    Assign Paper to Candidates
                  </h3>
                  <p className="text-xs text-slate-500 font-medium mt-0.5">
                    Assigning to <strong className="text-[#2468B2]">{selectedStudentIds.size}</strong> selected candidates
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

            {assignSuccessMessage && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-900 text-xs font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{assignSuccessMessage}</span>
              </div>
            )}

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="student-screen-assign-exam" className="text-xs font-bold text-slate-700 block">
                  Select Examination Paper
                </label>
                <select
                  id="student-screen-assign-exam"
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
                <div className="space-y-1.5">
                  <label htmlFor="student-screen-max-attempts" className="text-xs font-bold text-slate-700 block">
                    Attempts Allowed
                  </label>
                  <select
                    id="student-screen-max-attempts"
                    value={assignMaxAttempts === null ? "unlimited" : String(assignMaxAttempts)}
                    onChange={(e) => setAssignMaxAttempts(e.target.value === "unlimited" ? null : Number(e.target.value))}
                    className="w-full h-10 px-3 text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-[#2468B2] cursor-pointer"
                  >
                    <option value="1">1 attempt</option>
                    <option value="2">2 attempts</option>
                    <option value="3">3 attempts</option>
                    <option value="5">5 attempts</option>
                    <option value="unlimited">Unlimited attempts</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="student-screen-due-date" className="text-xs font-bold text-slate-700 block">
                    Calendar Due Date (Deadline)
                  </label>
                  <input
                    type="date"
                    id="student-screen-due-date"
                    value={assignDueDate}
                    onChange={(e) => setAssignDueDate(e.target.value)}
                    className="w-full h-10 px-3 text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-[#2468B2] cursor-pointer"
                  />
                </div>
              </div>
            </div>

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

      <AddStudentModal
        isOpen={isAddSingleStudentOpen}
        onClose={() => setIsAddSingleStudentOpen(false)}
        onSuccess={() => void load()}
        defaultGrade={classFilter !== "all" ? Number(classFilter) || 6 : 6}
        exams={exams}
      />

      {showBulkUpload && (
        <BulkStudentUpload onClose={() => setShowBulkUpload(false)} onCreated={() => void load()} />
      )}
    </div>
  );
}
