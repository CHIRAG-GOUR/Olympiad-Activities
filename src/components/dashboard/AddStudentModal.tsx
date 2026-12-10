"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  UserPlus,
  Check,
  Copy,
  Printer,
  RefreshCw,
  Key,
  ShieldCheck,
  Mail,
  BookOpen,
  Calendar,
  AlertCircle,
  Sparkles,
  GraduationCap,
  CheckCircle2,
} from "lucide-react";
import { userRepository, examRepository } from "@/repositories";
import { ExamLockService } from "@/services/exam/ExamLockService";
import { provisionStudents } from "@/services/students/StudentProvisioningService";
import { generateStudentPassword } from "@/lib/students/roster";
import { Exam } from "@/types/exam";
import { UserProfile } from "@/lib/auth/rbac";

interface AddStudentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  defaultGrade?: number;
  defaultSection?: string;
  exams?: Exam[];
}

function generateRandomId(grade: number, section: string): string {
  const hex = Math.random().toString(36).substring(2, 6).toUpperCase();
  const sec = (section || "A").toUpperCase().replace(/[^A-Z0-9]/g, "");
  return `C${grade}${sec}-${hex}`;
}

export function AddStudentModal({
  isOpen,
  onClose,
  onSuccess,
  defaultGrade = 6,
  defaultSection = "A",
  exams: initialExams,
}: AddStudentModalProps) {
  const [exams, setExams] = useState<Exam[]>(initialExams || []);
  const [grade, setGrade] = useState<number>(defaultGrade);
  const [section, setSection] = useState<string>(defaultSection || "A");
  const [name, setName] = useState<string>("");
  const [rollId, setRollId] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [autoAssignPaper, setAutoAssignPaper] = useState<boolean>(true);
  const [selectedExamId, setSelectedExamId] = useState<string>("");
  const [dueDate, setDueDate] = useState<string>("");

  const [busy, setBusy] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  // Result card state
  const [createdStudent, setCreatedStudent] = useState<{
    name: string;
    rollId: string;
    email: string;
    password: string;
    grade: number;
    section: string;
    assignedExamTitle?: string;
  } | null>(null);

  // Initialize or regenerate fields when opening
  useEffect(() => {
    if (isOpen) {
      const g = defaultGrade || 6;
      const s = defaultSection || "A";
      setGrade(g);
      setSection(s);
      const generatedId = generateRandomId(g, s);
      setRollId(generatedId);
      setEmail(`${generatedId.toLowerCase()}@student.olympiad.org`);
      setPassword(generateStudentPassword());
      setName("");
      setError(null);
      setCreatedStudent(null);
      setCopied(false);

      if (!initialExams || initialExams.length === 0) {
        examRepository.listExams().then((list) => {
          setExams(list);
          if (list.length > 0) setSelectedExamId(list[0].id);
        }).catch(() => {});
      } else if (initialExams.length > 0) {
        setSelectedExamId(initialExams[0].id);
      }
    }
  }, [isOpen, defaultGrade, defaultSection, initialExams]);

  const handleGradeSectionChange = (newGrade: number, newSection: string) => {
    setGrade(newGrade);
    setSection(newSection);
    const generatedId = generateRandomId(newGrade, newSection);
    setRollId(generatedId);
    setEmail(`${generatedId.toLowerCase()}@student.olympiad.org`);
  };

  const handleRegenerateCredentials = () => {
    const generatedId = generateRandomId(grade, section);
    setRollId(generatedId);
    setEmail(`${generatedId.toLowerCase()}@student.olympiad.org`);
    setPassword(generateStudentPassword());
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Please enter the candidate's full name.");
      return;
    }
    if (!rollId.trim()) {
      setError("Please provide a candidate / roll identifier.");
      return;
    }
    if (!email.trim()) {
      setError("Please provide an email address.");
      return;
    }
    if (!password || password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setBusy(true);
    setError(null);

    const candidateName = name.trim();
    const candidateEmail = email.trim().toLowerCase();
    const candidateRoll = rollId.trim().toUpperCase();
    const cleanSection = (section || "A").trim().toUpperCase();

    try {
      let createdUid = candidateRoll.replace(/[^a-zA-Z0-9]/g, "_");

      // 1. Try Firebase Auth provisioning
      try {
        const results = await provisionStudents([
          {
            row: 1,
            name: candidateName,
            email: candidateEmail,
            grade,
            section: cleanSection,
            password,
            schoolName: "Cambridge Court International School",
          },
        ]);
        if (results && results[0] && results[0].uid) {
          createdUid = results[0].uid;
        }
      } catch (authErr) {
        console.warn("Provisioning fallback to direct user repository:", authErr);
      }

      // 2. Ensure profile exists in userRepository
      const userProfile: UserProfile = {
        id: createdUid,
        name: candidateName,
        email: candidateEmail,
        role: "STUDENT",
        grade,
        section: cleanSection,
        status: "active",
        schoolName: "Cambridge Court International School",
        createdAt: new Date().toISOString(),
        metadata: {
          studentCode: candidateRoll,
          studentId: candidateRoll,
          addedBy: "teacher",
        },
      };

      await userRepository.saveUser(userProfile);

      // 3. Auto-assign paper if requested
      let assignedTitle: string | undefined;
      if (autoAssignPaper && selectedExamId) {
        const matchedExam = exams.find((x) => x.id === selectedExamId);
        assignedTitle = matchedExam?.title || "Assigned Olympiad Paper";

        await ExamLockService.assignStudents(
          selectedExamId,
          [
            {
              id: createdUid,
              email: candidateEmail,
              name: candidateName,
              grade,
              section: cleanSection,
            },
          ],
          10,
          [`Class ${grade}-${cleanSection}`],
          dueDate || null
        );
      }

      // 4. Show success pass
      setCreatedStudent({
        name: candidateName,
        rollId: candidateRoll,
        email: candidateEmail,
        password,
        grade,
        section: cleanSection,
        assignedExamTitle: assignedTitle,
      });

      onSuccess();
    } catch (err: any) {
      setError(err?.message || "Failed to create candidate. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const loginUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/login?email=${encodeURIComponent(createdStudent?.email || "")}`
      : `https://the-olympiad-dashboard.web.app/login?email=${encodeURIComponent(createdStudent?.email || "")}`;

  const handleCopyCredentials = () => {
    if (!createdStudent) return;
    const text = `🎓 National Olympiad Examination - Candidate Login Card
Name: ${createdStudent.name}
Class & Section: Class ${createdStudent.grade}-${createdStudent.section}
Candidate / Roll ID: ${createdStudent.rollId}
Login Email: ${createdStudent.email}
Password: ${createdStudent.password}
Direct Login Link: ${loginUrl}
${createdStudent.assignedExamTitle ? `Assigned Paper: ${createdStudent.assignedExamTitle}` : ""}`;

    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xl w-full max-w-xl overflow-hidden animate-in zoom-in-95">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-[#1C5190] to-[#2468B2] p-5 sm:p-6 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/15 flex items-center justify-center backdrop-blur-sm">
              <UserPlus className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-black tracking-tight leading-snug">
                {createdStudent ? "Candidate Examination Pass" : "Add Student Candidate"}
              </h3>
              <p className="text-xs text-blue-100 font-medium">
                {createdStudent
                  ? "Account created & ready for examination login"
                  : "Quick 1-click candidate onboarding & paper alignment"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Area */}
        <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          {error && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs font-semibold flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {!createdStudent ? (
            /* Creation Form */
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Full Name */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Candidate Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Aarav Sharma"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2468B2]/20 focus:border-[#2468B2]"
                />
              </div>

              {/* Class & Section */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Class / Grade <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={grade}
                    onChange={(e) => handleGradeSectionChange(Number(e.target.value), section)}
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 bg-slate-50/50 text-sm font-bold text-slate-800 focus:bg-white cursor-pointer"
                  >
                    {[3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((g) => (
                      <option key={g} value={g}>
                        Class {g}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Section <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={section}
                    onChange={(e) => handleGradeSectionChange(grade, e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 bg-slate-50/50 text-sm font-bold text-slate-800 focus:bg-white cursor-pointer"
                  >
                    {["A", "B", "C", "D", "E"].map((s) => (
                      <option key={s} value={s}>
                        Section {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Candidate Roll ID & Password with Auto-Regenerate */}
              <div className="p-4 bg-blue-50/60 rounded-2xl border border-blue-100 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase tracking-wider text-[#2468B2] flex items-center gap-1.5">
                    <Key className="w-3.5 h-3.5" /> Generated Login Credentials
                  </span>
                  <button
                    type="button"
                    onClick={handleRegenerateCredentials}
                    className="text-[11px] font-bold text-[#2468B2] hover:underline flex items-center gap-1"
                  >
                    <RefreshCw className="w-3 h-3" /> Regenerate
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-bold text-slate-600 block mb-1">Candidate / Roll ID</label>
                    <input
                      type="text"
                      value={rollId}
                      onChange={(e) => setRollId(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-white text-xs font-mono font-bold text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-600 block mb-1">Temporary Password</label>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full h-10 px-3 pr-10 rounded-lg border border-slate-200 bg-white text-xs font-mono font-bold text-slate-900"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400 hover:text-slate-700"
                      >
                        {showPassword ? "Hide" : "Show"}
                      </button>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">Login Email Address</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-800"
                  />
                </div>
              </div>

              {/* Automatic Olympiad Paper Assignment */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-3">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoAssignPaper}
                    onChange={(e) => setAutoAssignPaper(e.target.checked)}
                    className="w-4 h-4 rounded text-[#2468B2] focus:ring-[#2468B2]"
                  />
                  <span className="text-xs font-bold text-slate-800">
                    Assign Olympiad Exam Paper Immediately
                  </span>
                </label>

                {autoAssignPaper && (
                  <div className="space-y-2.5 pt-1 pl-6">
                    <div>
                      <label className="text-[11px] font-bold text-slate-600 block mb-1">Select Paper</label>
                      <select
                        value={selectedExamId}
                        onChange={(e) => setSelectedExamId(e.target.value)}
                        className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-800 cursor-pointer"
                      >
                        {exams.map((ex) => (
                          <option key={ex.id} value={ex.id}>
                            {ex.title} ({ex.code || ex.subjectName || "Olympiad"})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-[11px] font-bold text-slate-600 block mb-1">Due Date (Optional)</label>
                      <input
                        type="date"
                        value={dueDate}
                        min={new Date().toISOString().split("T")[0]}
                        onChange={(e) => setDueDate(e.target.value)}
                        className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-800"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Submit Buttons */}
              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={busy}
                  className="h-10 px-4 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="h-10 px-5 rounded-xl bg-[#2468B2] hover:bg-[#1C5190] text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-blue-500/20 transition-all cursor-pointer disabled:opacity-50"
                >
                  {busy ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <UserPlus className="w-3.5 h-3.5" />}
                  <span>{busy ? "Creating Account…" : "Create Candidate Account"}</span>
                </button>
              </div>
            </form>
          ) : (
            /* Created Credentials Card / Pass */
            <div className="space-y-5">
              <div className="p-6 bg-gradient-to-br from-blue-50 via-white to-amber-50/30 rounded-2xl border-2 border-[#2468B2]/40 shadow-sm relative overflow-hidden space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200/80 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="w-7 h-7 rounded-lg bg-[#2468B2] text-white font-black text-xs flex items-center justify-center">
                      CC
                    </span>
                    <div>
                      <h4 className="text-xs font-black uppercase tracking-wider text-[#2468B2]">
                        Cambridge Court International School
                      </h4>
                      <span className="text-[11px] text-slate-500 font-medium">Official Olympiad Examination Card</span>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded-full font-black text-[10.5px]">
                    ✓ Active
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-[10.5px] font-bold text-slate-500 block uppercase">Candidate Name</span>
                    <span className="font-black text-slate-900 text-sm">{createdStudent.name}</span>
                  </div>
                  <div>
                    <span className="text-[10.5px] font-bold text-slate-500 block uppercase">Class & Section</span>
                    <span className="font-black text-[#2468B2] text-sm">
                      Class {createdStudent.grade}-{createdStudent.section}
                    </span>
                  </div>
                </div>

                <div className="p-3 bg-white rounded-xl border border-slate-200 space-y-2 font-mono text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Roll / Candidate ID:</span>
                    <strong className="text-slate-900">{createdStudent.rollId}</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Login Email:</span>
                    <strong className="text-slate-900">{createdStudent.email}</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Password:</span>
                    <strong className="text-[#2468B2] bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                      {createdStudent.password}
                    </strong>
                  </div>
                </div>

                {createdStudent.assignedExamTitle && (
                  <div className="p-2.5 bg-emerald-50 rounded-xl border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>
                      Assigned: <strong>{createdStudent.assignedExamTitle}</strong>
                    </span>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCreatedStudent(null)}
                  className="h-10 px-4 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs transition-colors cursor-pointer"
                >
                  + Add Another Student
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyCredentials}
                    className="h-10 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? "Copied!" : "Copy Pass"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={onClose}
                    className="h-10 px-5 rounded-xl bg-[#2468B2] hover:bg-[#1C5190] text-white font-bold text-xs transition-colors cursor-pointer"
                  >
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
