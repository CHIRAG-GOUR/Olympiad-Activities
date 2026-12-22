"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { UserRole } from "@/lib/auth/rbac";
import { evaluateRouteAccess, homeFor } from "@/lib/auth/roleRoutes";
import { safeNextPath } from "@/lib/routes";
import { useClassList, classLabel, classKeyOf, sectionLabel, SCHOOL_SECTIONS } from "@/lib/classes";
import { SCHOOLS } from "@/lib/schools";
import { AmbientField } from "@/components/ui/AmbientField";
import { OlympiadBulb } from "@/components/auth/OlympiadBulb";
import { VectorEnvironment } from "@/components/auth/VectorEnvironment";
import { AppLoading } from "@/components/auth/AppLoading";
import { GraduationCap, Users, ArrowRight, AlertCircle, Eye, EyeOff, CheckCircle2, ArrowLeft } from "lucide-react";

type Mode = "STUDENT" | "STAFF" | "SIGN_UP" | "FORGOT";

/** Where to go after signing in: the page the person was on (`?next=`) if this role may open it, else home. */
function destinationFor(role: UserRole): string {
  if (typeof window === "undefined") return homeFor(role);
  const next = safeNextPath(new URLSearchParams(window.location.search).get("next"));
  if (next && evaluateRouteAccess(role, next.split("?")[0]).allowed) return next;
  return homeFor(role);
}

const input =
  "w-full h-11 px-3.5 bg-white/90 border border-slate-300 rounded-xl text-sm font-semibold text-[#182338] placeholder:text-slate-400 focus:outline-none focus:border-[#2468B2] focus:ring-2 focus:ring-[#2468B2]/20 transition-all";
const label = "block text-[12px] font-bold text-[#475569] mb-1 uppercase tracking-wider";
const primary =
  "w-full h-11 bg-[#2468B2] hover:bg-[#1C5190] active:bg-[#153E6F] text-white text-sm font-bold rounded-xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed";
const link = "text-[12px] font-bold text-[#2468B2] hover:text-[#1C5190] hover:underline cursor-pointer";

function Spinner() {
  return <span className="w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin" aria-hidden />;
}

function Alert({ tone, children }: { tone: "error" | "ok"; children: React.ReactNode }) {
  const cls = tone === "error" ? "text-rose-700 bg-rose-50 border-rose-200" : "text-emerald-800 bg-emerald-50 border-emerald-200";
  const Icon = tone === "error" ? AlertCircle : CheckCircle2;
  return (
    <div role={tone === "error" ? "alert" : "status"} className={`flex items-start gap-2 text-[13px] font-semibold border rounded-xl p-3 ${cls}`}>
      <Icon className="w-4 h-4 shrink-0 mt-0.5" />
      <span>{children}</span>
    </div>
  );
}

function PasswordField({ id, value, onChange, autoComplete }: { id: string; value: string; onChange: (v: string) => void; autoComplete: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input id={id} type={show ? "text" : "password"} autoComplete={autoComplete} required value={value} onChange={(e) => onChange(e.target.value)} className={`${input} pr-11`} />
      <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "Hide password" : "Show password"} className="absolute right-1 top-1 w-9 h-9 grid place-items-center rounded-lg text-slate-500 hover:text-slate-900 cursor-pointer">
        {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
      </button>
    </div>
  );
}

export function LoginExperience() {
  const { signIn, signInStudent, signUp, sendPasswordReset, isAuthenticated, isReady, role: sessionRole } = useAuth();
  const router = useRouter();
  const { classes, loading: classesLoading, error: classesError } = useClassList();

  const [mode, setMode] = useState<Mode>("STUDENT");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [studentName, setStudentName] = useState("");
  const [studentRoll, setStudentRoll] = useState("");
  const [studentGrade, setStudentGrade] = useState("");
  const [studentClass, setStudentClass] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [school, setSchool] = useState(SCHOOLS[0]);
  const [teachClasses, setTeachClasses] = useState<string[]>([]);
  const [newGrade, setNewGrade] = useState("6");
  const [newSection, setNewSection] = useState(SCHOOL_SECTIONS[0]);

  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const engaged = hovered || focused;

  // Fetch the student dashboard's code while the student types, so "Start" lands at once.
  useEffect(() => {
    router.prefetch(destinationFor("STUDENT"));
  }, [router]);

  useEffect(() => {
    if (isReady && isAuthenticated) router.replace(destinationFor(sessionRole));
  }, [isReady, isAuthenticated, sessionRole, router]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const queryEmail = params.get("email");
    if (queryEmail) setEmail(queryEmail);
    if (params.get("action") === "forgot") setMode("FORGOT");
    else if (params.get("action") === "signup") setMode("SIGN_UP");
    else if (params.get("as") === "staff" || queryEmail) setMode("STAFF");
  }, []);

  const go = (next: Mode) => {
    setMode(next);
    setError(null);
    setNotice(null);
  };

  /** Runs one form action; any unexpected failure becomes a message instead of a frozen button. */
  const run = useCallback(
    async (action: () => Promise<void>) => {
      if (busy) return;
      setBusy(true);
      setError(null);
      setNotice(null);
      try {
        await action();
      } catch {
        setError("Something went wrong. Check your connection and try again.");
      } finally {
        setBusy(false);
      }
    },
    [busy]
  );

  const onStudent = (e: React.FormEvent) => {
    e.preventDefault();
    void run(async () => {
      const outcome = await signInStudent(studentName, studentRoll, studentClass);
      if (outcome.ok) router.replace(destinationFor("STUDENT"));
      else setError(outcome.message);
    });
  };

  const onStaff = (e: React.FormEvent) => {
    e.preventDefault();
    void run(async () => {
      const outcome = await signIn(email, password);
      if (outcome.ok) router.replace(destinationFor(outcome.activeRole));
      else setError(outcome.message);
    });
  };

  const onSignUp = (e: React.FormEvent) => {
    e.preventDefault();
    void run(async () => {
      const outcome = await signUp({ email, password, name, schoolName: school, classes: teachClasses });
      if (!outcome.ok) return setError(outcome.message);
      setPassword("");
      setMode("STAFF");
      setNotice("Request sent. An administrator will review it, and you'll get an email when your account is approved.");
    });
  };

  const onForgot = (e: React.FormEvent) => {
    e.preventDefault();
    void run(async () => {
      const result = await sendPasswordReset(email);
      if (result.ok) setNotice(result.message);
      else setError(result.message);
    });
  };

  if (!isReady || isAuthenticated) return <AppLoading label="Opening your dashboard" />;

  const noClasses = !classesLoading && !classesError && classes.length === 0;
  const grades = [...new Set(classes.map((c) => c.grade))];
  const gradeSections = classes.filter((c) => String(c.grade) === studentGrade);
  const pickGrade = (g: string) => {
    setStudentGrade(g);
    const only = classes.filter((c) => String(c.grade) === g);
    setStudentClass(only.length === 1 ? only[0].key : "");
  };
  // Classes on the list plus any the teacher typed in; an administrator confirms them on approval.
  const signUpClassKeys = [...new Set([...classes.map((c) => c.key), ...teachClasses])];
  const addTeachClass = () => {
    const key = classKeyOf(newGrade, newSection);
    if (key && !teachClasses.includes(key)) setTeachClasses((list) => [...list, key]);
  };

  return (
    <div className="min-h-dvh flex flex-col font-sans text-[#182338] antialiased">
      <AmbientField />

      <div className="flex-1 flex items-center justify-center p-3 sm:p-6 my-auto">
        <div className="w-full max-w-[1120px] grid lg:grid-cols-[1fr_1.1fr] overflow-hidden bg-white/60 backdrop-blur-2xl border border-white/75 rounded-[24px] lg:rounded-[32px] shadow-[0_1px_0_0_rgba(255,255,255,0.75)_inset,0_24px_60px_-16px_rgba(38,45,90,0.26)] animate-panel-in my-4">
          <div className="relative order-2 lg:order-1 min-h-[220px] sm:min-h-[300px] lg:min-h-[620px] overflow-hidden bg-gradient-to-br from-[#8067D9]/[0.14] via-white/35 to-[#59B6DE]/[0.18] border-t lg:border-t-0 lg:border-r border-white/70">
            <VectorEnvironment engaged={engaged} />
            <div className="relative h-full flex flex-col items-center justify-center p-6 sm:p-8 text-center">
              <OlympiadBulb lit={engaged} className={`w-[120px] sm:w-[150px] lg:w-[180px] h-auto transition-transform duration-500 ease-out ${engaged ? "scale-[1.03]" : "scale-100"}`} />
              <div className="mt-5 sm:mt-7 max-w-[320px]">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#2468B2] mb-1">Grade 6 Digital Olympiad</p>
                <p className="mt-2 text-[13px] text-[#667085] leading-relaxed">Hands-on Olympiad papers with instant, detailed reports.</p>
              </div>
            </div>
          </div>

          <div
            className="order-1 lg:order-2 p-6 sm:p-9 lg:p-10 flex flex-col justify-center"
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            onFocusCapture={() => setFocused(true)}
            onBlurCapture={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node)) setFocused(false);
            }}
          >
            <div className="flex items-center gap-2.5 pb-2">
              <span className="w-10 h-10 rounded-xl bg-[#2468B2] text-white grid place-items-center font-display font-black text-lg shadow-subtle" aria-hidden>
                &Omega;
              </span>
              <span className="leading-tight">
                <span className="block text-[15px] font-black tracking-[-0.01em]">Olympiad</span>
                <span className="block text-[11px] font-bold text-[#77839A]">Examination Portal</span>
              </span>
            </div>

            {(mode === "STUDENT" || mode === "STAFF") && (
              <div className="mt-5 grid grid-cols-2 gap-2 bg-[#F1F5F9] p-1 rounded-xl border border-[#E2E8F0]" role="tablist" aria-label="Who is signing in">
                {([
                  ["STUDENT", "I'm a student", GraduationCap],
                  ["STAFF", "Teacher / Admin", Users],
                ] as const).map(([id, text, Icon]) => (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={mode === id}
                    onClick={() => go(id)}
                    className={`h-10 rounded-lg text-[13px] font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${mode === id ? "bg-white text-[#2468B2] shadow-sm" : "text-[#64748B] hover:text-[#182338]"}`}
                  >
                    <Icon className="w-4 h-4" />
                    {text}
                  </button>
                ))}
              </div>
            )}

            {mode === "STUDENT" && (
              <form onSubmit={onStudent} className="mt-6 space-y-4" noValidate>
                <div>
                  <h1 className="text-[24px] font-black tracking-[-0.02em] text-[#182338]">Ready for your Olympiad?</h1>
                  <p className="mt-1 text-[13px] text-[#667085] font-medium">Type your name and roll number the way your teacher wrote them, then choose your class and section.</p>
                </div>
                <div>
                  <label htmlFor="student-name" className={label}>Your full name</label>
                  <input id="student-name" autoComplete="name" required value={studentName} onChange={(e) => setStudentName(e.target.value)} placeholder="e.g. Aarav Sharma" className={input} />
                </div>
                <div>
                  <label htmlFor="student-roll" className={label}>Roll number</label>
                  <input id="student-roll" autoComplete="off" required value={studentRoll} onChange={(e) => setStudentRoll(e.target.value)} placeholder="e.g. 12" className={input} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="student-grade" className={label}>Class</label>
                    <select id="student-grade" required value={studentGrade} onChange={(e) => pickGrade(e.target.value)} className={input} disabled={classesLoading || noClasses}>
                      <option value="">{classesLoading ? "Loading…" : noClasses ? "No classes yet" : "Choose class"}</option>
                      {grades.map((g) => (
                        <option key={g} value={g}>Class {g}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="student-section" className={label}>Section</label>
                    <select id="student-section" required value={studentClass} onChange={(e) => setStudentClass(e.target.value)} className={input} disabled={!studentGrade}>
                      <option value="">{studentGrade ? "Choose section" : "Choose class first"}</option>
                      {gradeSections.map((c) => (
                        <option key={c.key} value={c.key}>{c.section ? sectionLabel(c.section) : "No section"}</option>
                      ))}
                    </select>
                  </div>
                </div>
                {classesError && <Alert tone="error">{classesError}</Alert>}
                {noClasses && <Alert tone="error">Your school hasn&apos;t added its class lists yet. Ask your teacher.</Alert>}
                {error && <Alert tone="error">{error}</Alert>}
                <button type="submit" disabled={busy || !studentName.trim() || !studentRoll.trim() || !studentClass} className={primary}>
                  {busy ? <><Spinner /> Finding you…</> : <>Start <ArrowRight className="w-4 h-4" /></>}
                </button>
              </form>
            )}

            {mode === "STAFF" && (
              <form onSubmit={onStaff} className="mt-6 space-y-4" noValidate>
                <div>
                  <h1 className="text-[24px] font-black tracking-[-0.02em] text-[#182338]">Welcome back</h1>
                  <p className="mt-1 text-[13px] text-[#667085] font-medium">Sign in with your school email and password.</p>
                </div>
                {notice && <Alert tone="ok">{notice}</Alert>}
                <div>
                  <label htmlFor="staff-email" className={label}>Email</label>
                  <input id="staff-email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} className={input} />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label htmlFor="staff-password" className="text-[12px] font-bold text-[#475569] uppercase tracking-wider">Password</label>
                    <button type="button" onClick={() => go("FORGOT")} className={link}>Forgot password?</button>
                  </div>
                  <PasswordField id="staff-password" value={password} onChange={setPassword} autoComplete="current-password" />
                </div>
                {error && <Alert tone="error">{error}</Alert>}
                <button type="submit" disabled={busy} className={primary}>
                  {busy ? <><Spinner /> Signing in…</> : <>Sign in <ArrowRight className="w-4 h-4" /></>}
                </button>
                <p className="text-center text-[13px] text-[#667085]">
                  New teacher? <button type="button" onClick={() => go("SIGN_UP")} className={link}>Request an account</button>
                </p>
              </form>
            )}

            {mode === "SIGN_UP" && (
              <form onSubmit={onSignUp} className="mt-4 space-y-3.5" noValidate>
                <button type="button" onClick={() => go("STAFF")} className={`${link} inline-flex items-center gap-1`}>
                  <ArrowLeft className="w-3.5 h-3.5" /> Back to sign in
                </button>
                <div>
                  <h1 className="text-[22px] font-black tracking-[-0.02em] text-[#182338]">Request a teacher account</h1>
                  <p className="mt-1 text-[13px] text-[#667085] font-medium">An administrator approves every new teacher. You&apos;ll get an email when you can sign in.</p>
                </div>
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="su-name" className={label}>Full name</label>
                    <input id="su-name" autoComplete="name" required value={name} onChange={(e) => setName(e.target.value)} className={input} />
                  </div>
                  <div>
                    <label htmlFor="su-school" className={label}>School</label>
                    <select id="su-school" value={school} onChange={(e) => setSchool(e.target.value)} className={input}>
                      {SCHOOLS.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label htmlFor="su-email" className={label}>School email</label>
                  <input id="su-email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={input} />
                </div>
                <div>
                  <label htmlFor="su-password" className={label}>Password (8+ characters)</label>
                  <PasswordField id="su-password" value={password} onChange={setPassword} autoComplete="new-password" />
                </div>
                <fieldset>
                  <legend className={label}>Classes you teach</legend>
                  {classesLoading ? (
                    <p className="text-[13px] text-[#667085]">Loading classes…</p>
                  ) : (
                    <div className="space-y-2.5">
                      {signUpClassKeys.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {signUpClassKeys.map((key) => {
                            const on = teachClasses.includes(key);
                            return (
                              <label key={key} className={`h-9 px-3 rounded-lg border text-[13px] font-bold flex items-center gap-2 cursor-pointer transition-all focus-within:ring-2 focus-within:ring-[#2468B2]/40 ${on ? "bg-[#2468B2] border-[#1C5190] text-white" : "bg-white border-slate-300 text-[#475569] hover:border-[#2468B2]"}`}>
                                <input type="checkbox" className="sr-only" checked={on} onChange={() => setTeachClasses((list) => (on ? list.filter((k) => k !== key) : [...list, key]))} />
                                {classLabel(key)}
                              </label>
                            );
                          })}
                        </div>
                      ) : (
                        <p className="text-[13px] text-[#667085] font-medium">No classes are set up yet. Add the classes you teach below.</p>
                      )}
                      <div className="flex items-end gap-2">
                        <div className="w-24">
                          <label htmlFor="su-grade" className="block text-[11px] font-bold text-[#667085] mb-1">Class</label>
                          <select id="su-grade" value={newGrade} onChange={(e) => setNewGrade(e.target.value)} className={input}>
                            {Array.from({ length: 12 }, (_, i) => String(i + 1)).map((g) => (
                              <option key={g} value={g}>{g}</option>
                            ))}
                          </select>
                        </div>
                        <div className="w-24">
                          <label htmlFor="su-section" className="block text-[11px] font-bold text-[#667085] mb-1">Section</label>
                          <select id="su-section" value={newSection} onChange={(e) => setNewSection(e.target.value)} className={input}>
                            {SCHOOL_SECTIONS.map((s) => (
                              <option key={s} value={s}>{s}</option>
                            ))}
                          </select>
                        </div>
                        <button type="button" onClick={addTeachClass} className="h-11 px-4 rounded-xl border border-[#2468B2] text-[#2468B2] text-[13px] font-bold hover:bg-[#EAF2FC] transition-all cursor-pointer">
                          + Add class
                        </button>
                      </div>
                    </div>
                  )}
                </fieldset>
                {error && <Alert tone="error">{error}</Alert>}
                <button type="submit" disabled={busy} className={primary}>
                  {busy ? <><Spinner /> Sending request…</> : <>Send request <ArrowRight className="w-4 h-4" /></>}
                </button>
              </form>
            )}

            {mode === "FORGOT" && (
              <form onSubmit={onForgot} className="mt-4 space-y-4" noValidate>
                <button type="button" onClick={() => go("STAFF")} className={`${link} inline-flex items-center gap-1`}>
                  <ArrowLeft className="w-3.5 h-3.5" /> Back to sign in
                </button>
                <div>
                  <h1 className="text-[22px] font-black tracking-[-0.02em] text-[#182338]">Reset your password</h1>
                  <p className="mt-1 text-[13px] text-[#667085] font-medium">Enter your account email and we&apos;ll send you a link to choose a new password.</p>
                </div>
                <div>
                  <label htmlFor="reset-email" className={label}>Email</label>
                  <input id="reset-email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={input} />
                </div>
                {notice && <Alert tone="ok">{notice}</Alert>}
                {error && <Alert tone="error">{error}</Alert>}
                <button type="submit" disabled={busy} className={primary}>
                  {busy ? <><Spinner /> Sending…</> : <>Send reset link</>}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
