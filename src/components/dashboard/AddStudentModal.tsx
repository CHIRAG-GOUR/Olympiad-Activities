"use client";

import React, { useState, useEffect } from "react";
import { X, UserPlus, Check, Copy, RefreshCw, AlertCircle, CheckCircle2 } from "lucide-react";
import { examRepository } from "@/repositories";
import { ExamLockService } from "@/services/exam/ExamLockService";
import { provisionStudents } from "@/services/students/StudentProvisioningService";
import { getViewer, seesAllClasses } from "@/lib/auth/viewer";
import { classKeyOf, classLabel, rollKey, SCHOOL_SECTIONS } from "@/lib/classes";
import { Exam } from "@/types/exam";

interface AddStudentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  defaultGrade?: number;
  defaultSection?: string;
  exams?: Exam[];
}

const splitKey = (key: string) => {
  const m = /^(\d{1,2})(.*)$/.exec(key);
  return m ? { grade: Number(m[1]), section: m[2] } : { grade: 6, section: "" };
};

const loginUrl = () =>
  typeof window !== "undefined" ? `${window.location.origin}/login` : "https://the-olympiad-dashboard.web.app/login";

/** Adds one student to a class roster. Students sign in with name + roll number + class, so there is no password to hand out. */
export function AddStudentModal({ isOpen, onClose, onSuccess, defaultGrade = 6, defaultSection = "A", exams: initialExams }: AddStudentModalProps) {
  const viewer = getViewer();
  // A teacher adds only to her own classes; administrators and all-class teachers may start a new class.
  const myClasses = viewer && !seesAllClasses(viewer) ? viewer.classes : null;

  const [exams, setExams] = useState<Exam[]>(initialExams || []);
  const [name, setName] = useState("");
  const [roll, setRoll] = useState("");
  const [grade, setGrade] = useState(defaultGrade);
  const [section, setSection] = useState(defaultSection);
  const [classKey, setClassKey] = useState("");
  const [allowPaper, setAllowPaper] = useState(false);
  const [examId, setExamId] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [added, setAdded] = useState<{ name: string; rollNo: string; classKey: string; already: boolean; paper?: string } | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setName("");
    setRoll("");
    setGrade(defaultGrade || 6);
    setSection(defaultSection || "A");
    const preferred = classKeyOf(defaultGrade || 6, defaultSection);
    setClassKey(myClasses ? (myClasses.includes(preferred ?? "") ? preferred! : myClasses[0] ?? "") : "");
    setAllowPaper(false);
    setDueDate("");
    setError(null);
    setAdded(null);
    setCopied(false);
    if (!initialExams || initialExams.length === 0) {
      examRepository.listExams().then(setExams).catch(() => setExams([]));
    } else {
      setExams(initialExams);
    }
    // myClasses is derived from the signed-in account, which can't change while the modal is open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, defaultGrade, defaultSection, initialExams]);

  const target = myClasses ? (classKey ? { ...splitKey(classKey), key: classKey } : null) : { grade, section, key: classKeyOf(grade, section) ?? "" };
  const gradeExams = exams.filter((x) => !x.grade || Number(x.grade) === target?.grade);

  useEffect(() => {
    if (!gradeExams.some((x) => x.id === examId)) setExamId(gradeExams[0]?.id ?? "");
  }, [gradeExams, examId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const studentName = name.trim().replace(/\s+/g, " ");
    const rollNo = rollKey(roll);
    if (!studentName) return setError("Enter the student's full name.");
    if (!rollNo) return setError("Enter the student's roll number.");
    if (!target?.key) return setError(myClasses ? "You have no classes yet. Ask an administrator to add your classes." : "Choose a class.");

    setBusy(true);
    setError(null);
    try {
      const [result] = await provisionStudents([{ row: 1, name: studentName, rollNo, grade: target.grade, section: target.section }]);
      if (!result || result.status === "failed" || !result.uid) throw new Error(result?.message || "The student could not be added.");

      let paper: string | undefined;
      if (allowPaper && examId) {
        await ExamLockService.addStudents(
          examId,
          [{ id: result.uid, name: studentName, grade: target.grade, section: target.section, classKey: target.key }],
          undefined,
          undefined,
          dueDate || undefined
        );
        paper = exams.find((x) => x.id === examId)?.title || "the paper";
      }
      setAdded({ name: studentName, rollNo, classKey: target.key, already: result.status === "skipped", paper });
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "The student could not be added. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const signInText = added
    ? `${added.name} signs in at ${loginUrl()}: type the name "${added.name}" and roll number ${added.rollNo}, then choose ${classLabel(added.classKey)}. No password is needed.`
    : "";

  const copyInstructions = () => {
    navigator.clipboard
      .writeText(signInText)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      })
      .catch(() => setError("Couldn't copy. Select the text and copy it instead."));
  };

  if (!isOpen) return null;

  const field = "w-full h-11 px-3 rounded-xl border border-slate-200 bg-slate-50/50 text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2468B2]/20 focus:border-[#2468B2]";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in">
      <div role="dialog" aria-modal="true" aria-labelledby="add-student-title" className="bg-white rounded-3xl border border-slate-200/90 shadow-2xl w-full max-w-xl overflow-hidden animate-in zoom-in-95">
        <div className="bg-gradient-to-r from-[#1C5190] to-[#2468B2] p-5 sm:p-6 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/15 flex items-center justify-center">
              <UserPlus className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 id="add-student-title" className="text-lg font-black tracking-tight leading-snug">
                {added ? "Student added" : "Add a student"}
              </h3>
              <p className="text-xs text-blue-100 font-medium">Students sign in with their name, roll number and class. No password needed.</p>
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          {error && (
            <div role="alert" className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs font-semibold flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {!added ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="add-student-name" className="text-xs font-bold text-slate-700 block mb-1">
                  Full name, as the student will type it <span className="text-rose-500">*</span>
                </label>
                <input id="add-student-name" type="text" required autoFocus placeholder="e.g. Aarav Sharma" value={name} onChange={(e) => setName(e.target.value)} className={field} />
              </div>

              <div>
                <label htmlFor="add-student-roll" className="text-xs font-bold text-slate-700 block mb-1">
                  Roll number <span className="text-rose-500">*</span>
                </label>
                <input id="add-student-roll" type="text" required placeholder="e.g. 12" value={roll} onChange={(e) => setRoll(e.target.value)} className={field} />
              </div>

              {myClasses ? (
                <div>
                  <label htmlFor="add-student-class" className="text-xs font-bold text-slate-700 block mb-1">
                    Class <span className="text-rose-500">*</span>
                  </label>
                  <select id="add-student-class" value={classKey} onChange={(e) => setClassKey(e.target.value)} className={`${field} cursor-pointer`}>
                    {myClasses.length === 0 && <option value="">No classes assigned to you</option>}
                    {myClasses.map((k) => (
                      <option key={k} value={k}>
                        {classLabel(k)}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="add-student-grade" className="text-xs font-bold text-slate-700 block mb-1">
                      Class <span className="text-rose-500">*</span>
                    </label>
                    <select id="add-student-grade" value={grade} onChange={(e) => setGrade(Number(e.target.value))} className={`${field} cursor-pointer`}>
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((g) => (
                        <option key={g} value={g}>
                          Class {g}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="add-student-section" className="text-xs font-bold text-slate-700 block mb-1">
                      Section
                    </label>
                    <select id="add-student-section" value={section} onChange={(e) => setSection(e.target.value)} className={field}>
                      {SCHOOL_SECTIONS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {gradeExams.length > 0 && (
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-3">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={allowPaper} onChange={(e) => setAllowPaper(e.target.checked)} className="w-4 h-4 rounded text-[#2468B2] focus:ring-[#2468B2]" />
                    <span className="text-xs font-bold text-slate-800">Also allow this student on a paper</span>
                  </label>
                  {allowPaper && (
                    <div className="grid sm:grid-cols-2 gap-2.5 pl-6">
                      <div>
                        <label htmlFor="add-student-paper" className="text-[11px] font-bold text-slate-600 block mb-1">Paper</label>
                        <select id="add-student-paper" value={examId} onChange={(e) => setExamId(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-800 cursor-pointer">
                          {gradeExams.map((ex) => (
                            <option key={ex.id} value={ex.id}>
                              {ex.title}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label htmlFor="add-student-due" className="text-[11px] font-bold text-slate-600 block mb-1">Due date (optional)</label>
                        <input id="add-student-due" type="date" value={dueDate} min={new Date().toISOString().split("T")[0]} onChange={(e) => setDueDate(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-800" />
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button type="button" onClick={onClose} disabled={busy} className="h-10 px-4 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs cursor-pointer">
                  Cancel
                </button>
                <button type="submit" disabled={busy} className="h-10 px-5 rounded-xl bg-[#2468B2] hover:bg-[#1C5190] text-white font-bold text-xs flex items-center gap-1.5 shadow-md cursor-pointer disabled:opacity-50">
                  {busy ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <UserPlus className="w-3.5 h-3.5" />}
                  <span>{busy ? "Adding…" : "Add student"}</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="p-5 bg-blue-50/60 rounded-2xl border border-blue-200 space-y-2">
                <p className="text-sm font-black text-slate-900">
                  {added.name} <span className="text-[#2468B2]">· Roll {added.rollNo} · {classLabel(added.classKey)}</span>
                </p>
                {added.already && <p className="text-xs font-semibold text-amber-800">This student was already on the class list.</p>}
                <p className="text-xs text-slate-700 leading-relaxed">{signInText}</p>
                {added.paper && (
                  <p className="text-xs text-emerald-900 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> Allowed on <strong>{added.paper}</strong>
                  </p>
                )}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button type="button" onClick={() => { setAdded(null); setName(""); setRoll(""); }} className="h-10 px-4 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs cursor-pointer">
                  + Add another student
                </button>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={copyInstructions} className="h-10 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center gap-1.5 cursor-pointer">
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? "Copied" : "Copy sign-in steps"}</span>
                  </button>
                  <button type="button" onClick={onClose} className="h-10 px-5 rounded-xl bg-[#2468B2] hover:bg-[#1C5190] text-white font-bold text-xs cursor-pointer">
                    Done
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
