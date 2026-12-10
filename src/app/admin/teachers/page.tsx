"use client";

import React, { useEffect, useState } from "react";
import { Users, UserCheck, Search, Copy, Check, X, RefreshCw, AlertCircle } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { userRepository } from "@/repositories";
import type { UserProfile, UserStatus } from "@/lib/auth/rbac";
import { classLabel, useClassList } from "@/lib/classes";
import { userMessageFor } from "@/lib/logger";

type Tab = "approvals" | "teachers";

const signUpUrl = () =>
  `${typeof window !== "undefined" ? window.location.origin : "https://the-olympiad-dashboard.web.app"}/login?action=signup`;

const STATUS_STYLE: Record<string, string> = {
  active: "bg-emerald-100 text-emerald-800",
  pending: "bg-amber-100 text-amber-800",
  suspended: "bg-slate-200 text-slate-700",
  rejected: "bg-rose-100 text-rose-800",
};

const classesText = (u: UserProfile) =>
  u.role === "SUPER_ADMIN" ? "Everything" : u.allClasses ? "All classes" : (u.classes ?? []).map(classLabel).join(", ") || "None yet";

/**
 * Teacher accounts. A teacher requests an account from the sign-in page; it waits here until an
 * administrator approves it (the teacher is emailed either way). Administrators also set which
 * classes each teacher covers, and can suspend an account.
 */
export default function TeachersPage() {
  const { user } = useAuth();
  const { classes: schoolClasses, error: classError } = useClassList();
  const [staff, setStaff] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("approvals");
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const [editing, setEditing] = useState<UserProfile | null>(null);
  const [copied, setCopied] = useState(false);

  const load = async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const list = await userRepository.listUsers();
      setStaff(list.filter((u) => u.role === "TEACHER" || u.role === "SUPER_ADMIN"));
    } catch (err) {
      setLoadError(userMessageFor(err, "the teacher list"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("tab") === "teachers") setTab("teachers");
    void load();
  }, []);

  const pending = staff.filter((u) => u.role === "TEACHER" && u.status === "pending");
  const q = search.trim().toLowerCase();
  const directory = staff
    .filter((u) => u.status !== "pending")
    .filter((u) => !q || u.name?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q))
    .sort((a, b) => (a.role === b.role ? (a.name || "").localeCompare(b.name || "") : a.role === "SUPER_ADMIN" ? -1 : 1));

  const update = async (t: UserProfile, patch: Partial<UserProfile>, done: string) => {
    setBusyId(t.id);
    setNotice(null);
    try {
      await userRepository.updateUser(t.id, patch);
      setStaff((list) => list.map((u) => (u.id === t.id ? { ...u, ...patch } : u)));
      setNotice({ tone: "ok", text: done });
      return true;
    } catch (err) {
      setNotice({ tone: "error", text: `${t.name}'s account was not changed. ${userMessageFor(err, "the server")}` });
      return false;
    } finally {
      setBusyId(null);
    }
  };

  const setStatus = (t: UserProfile, status: UserStatus) => {
    const done: Record<string, string> = {
      active: t.status === "pending" ? `${t.name} is approved and has been emailed.` : `${t.name} can sign in again.`,
      rejected: `${t.name}'s request was declined and they have been emailed.`,
      suspended: `${t.name} can no longer sign in.`,
    };
    if (status === "rejected" && !window.confirm(`Decline ${t.name}'s request? They will be emailed.`)) return;
    if (status === "suspended" && !window.confirm(`Suspend ${t.name}? They won't be able to sign in until reactivated.`)) return;
    void update(t, { status, metadata: { ...(t.metadata ?? {}), decidedBy: user?.id, decidedAt: new Date().toISOString() } }, done[status] ?? "Saved.");
  };

  const copyLink = () => {
    navigator.clipboard
      .writeText(signUpUrl())
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      })
      .catch(() => setNotice({ tone: "error", text: `Couldn't copy. The link is ${signUpUrl()}` }));
  };

  const tabButton = (id: Tab, label: string, Icon: typeof Users) => (
    <button
      type="button"
      role="tab"
      aria-selected={tab === id}
      onClick={() => setTab(id)}
      className={`h-9 px-4 rounded-xl font-bold text-xs flex items-center gap-2 border cursor-pointer ${
        tab === id ? "bg-[#2468B2] text-white border-[#2468B2]" : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
      }`}
    >
      <Icon className="w-3.5 h-3.5" />
      {label}
    </button>
  );

  return (
    <div className="space-y-6 animate-rise-in font-sans text-[#182338]">
      <div className="bg-white/80 border border-white/80 shadow-[0_2px_10px_-4px_rgba(38,45,90,0.10)] rounded-2xl px-6 sm:px-7 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-[#2468B2]">Super Administrator</p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mt-1">Teachers</h1>
          <p className="text-xs sm:text-sm text-[#667085] mt-1 font-medium max-w-2xl">
            Teachers request an account from the sign-in page. Approve them here and choose the classes they teach; each teacher
            sees only those classes and the results of the papers they give.
          </p>
        </div>
        <button type="button" onClick={copyLink} className="h-10 px-4 bg-[#2468B2] hover:bg-[#1C5190] text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm cursor-pointer shrink-0">
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? "Link copied" : "Copy sign-up link"}
        </button>
      </div>

      {notice && (
        <div
          role={notice.tone === "error" ? "alert" : "status"}
          className={`border rounded-2xl p-3.5 flex items-center justify-between gap-3 text-xs font-bold ${
            notice.tone === "error" ? "bg-rose-50 border-rose-200 text-rose-900" : "bg-emerald-50 border-emerald-200 text-emerald-900"
          }`}
        >
          <span>{notice.text}</span>
          <button type="button" onClick={() => setNotice(null)} aria-label="Dismiss" className="p-1 rounded-lg hover:bg-black/5 cursor-pointer">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div role="tablist" className="bg-white border border-[#E1E7EF] rounded-2xl p-2 flex items-center gap-2">
        {tabButton("approvals", `Waiting for approval (${pending.length})`, UserCheck)}
        {tabButton("teachers", `All staff (${staff.length - pending.length})`, Users)}
      </div>

      {loading ? (
        <p className="text-sm text-[#667085] px-2" role="status">Loading teachers…</p>
      ) : loadError ? (
        <div role="alert" className="bg-rose-50 border border-rose-200 rounded-2xl p-4 text-sm text-rose-900 flex items-center justify-between gap-3">
          <span className="flex items-center gap-2"><AlertCircle className="w-4 h-4" /> {loadError}</span>
          <button type="button" onClick={() => void load()} className="h-8 px-3 rounded-lg bg-white border border-rose-200 text-xs font-bold cursor-pointer inline-flex items-center gap-1.5">
            <RefreshCw className="w-3.5 h-3.5" /> Try again
          </button>
        </div>
      ) : tab === "approvals" ? (
        pending.length === 0 ? (
          <div className="bg-white border border-[#E1E7EF] rounded-2xl py-14 px-6 text-center space-y-2">
            <UserCheck className="w-8 h-8 text-[#2468B2] mx-auto" />
            <h2 className="text-base font-bold">No requests waiting</h2>
            <p className="text-xs text-[#667085] max-w-md mx-auto">
              Share the sign-up link with a teacher. When they request an account you&rsquo;ll get an email, and the request appears here.
            </p>
          </div>
        ) : (
          <ul className="space-y-3">
            {pending.map((t) => (
              <li key={t.id} className="bg-white border border-[#E1E7EF] rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1 min-w-0">
                  <p className="text-sm font-black truncate">{t.name}</p>
                  <p className="text-xs font-mono text-[#667085] truncate">{t.email}</p>
                  <p className="text-xs text-slate-700">
                    {t.schoolName ? `${t.schoolName} · ` : ""}Asked for: <strong>{classesText(t)}</strong>
                  </p>
                  <p className="text-[11px] text-[#667085]">Requested {t.createdAt ? new Date(t.createdAt).toLocaleString([], { dateStyle: "medium", timeStyle: "short" }) : ""}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button type="button" disabled={busyId === t.id} onClick={() => setEditing(t)} className="h-9 px-3.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer disabled:opacity-50">
                    Change classes
                  </button>
                  <button type="button" disabled={busyId === t.id} onClick={() => setStatus(t, "rejected")} className="h-9 px-3.5 rounded-xl border border-rose-200 bg-rose-50 text-xs font-bold text-rose-800 hover:bg-rose-100 cursor-pointer disabled:opacity-50">
                    Decline
                  </button>
                  <button
                    type="button"
                    disabled={busyId === t.id || (!t.allClasses && !(t.classes ?? []).length)}
                    title={!t.allClasses && !(t.classes ?? []).length ? "Choose at least one class first" : undefined}
                    onClick={() => setStatus(t, "active")}
                    className="h-9 px-4 rounded-xl bg-[#2468B2] hover:bg-[#1C5190] text-white text-xs font-bold cursor-pointer disabled:opacity-50 inline-flex items-center gap-1.5"
                  >
                    <Check className="w-3.5 h-3.5" /> {busyId === t.id ? "Saving…" : "Approve"}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )
      ) : (
        <div className="bg-white border border-[#E1E7EF] rounded-2xl overflow-hidden">
          <div className="p-3 border-b border-[#E1E7EF]">
            <label className="relative block max-w-sm">
              <span className="sr-only">Search staff</span>
              <Search className="w-4 h-4 text-[#667085] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name or email"
                className="w-full h-9 pl-9 pr-3 text-xs bg-[#F4F7FB]/60 border border-[#E1E7EF] rounded-xl font-semibold focus:outline-none focus:border-[#2468B2] focus:bg-white"
              />
            </label>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-xs font-semibold">
              <thead className="bg-[#F4F7FB] text-[#667085] uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="py-3 px-4">Name</th>
                  <th className="py-3 px-3">Classes</th>
                  <th className="py-3 px-3">Role</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E1E7EF]">
                {directory.map((t) => {
                  const status = t.status ?? "active";
                  return (
                    <tr key={t.id}>
                      <td className="py-3 px-4">
                        <div className="font-bold">{t.name}</div>
                        <div className="text-[11px] font-mono text-[#667085]">{t.email}</div>
                      </td>
                      <td className="py-3 px-3 max-w-[260px] text-slate-700">{classesText(t)}</td>
                      <td className="py-3 px-3">{t.role === "SUPER_ADMIN" ? "Super admin" : "Teacher"}</td>
                      <td className="py-3 px-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold capitalize ${STATUS_STYLE[status] ?? STATUS_STYLE.active}`}>{status}</span>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        {t.role === "TEACHER" && (
                          <div className="inline-flex gap-1.5">
                            <button type="button" disabled={busyId === t.id} onClick={() => setEditing(t)} className="h-7 px-2.5 rounded-lg bg-[#EAF2FC] text-[#1C5190] text-[11px] font-bold cursor-pointer disabled:opacity-50">
                              Classes
                            </button>
                            {status === "active" ? (
                              <button type="button" disabled={busyId === t.id} onClick={() => setStatus(t, "suspended")} className="h-7 px-2.5 rounded-lg bg-slate-100 text-slate-700 text-[11px] font-bold cursor-pointer disabled:opacity-50">
                                Suspend
                              </button>
                            ) : (
                              <button type="button" disabled={busyId === t.id} onClick={() => setStatus(t, "active")} className="h-7 px-2.5 rounded-lg bg-emerald-50 text-emerald-800 text-[11px] font-bold cursor-pointer disabled:opacity-50">
                                Reactivate
                              </button>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {directory.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-[#667085]">No staff match that search.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {editing && (
        <ClassEditor
          teacher={editing}
          schoolClasses={schoolClasses.map((c) => c.key)}
          classError={classError}
          onClose={() => setEditing(null)}
          onSave={async (classes, allClasses) => {
            if (await update(editing, { classes, allClasses }, `${editing.name}'s classes are saved.`)) setEditing(null);
          }}
        />
      )}
    </div>
  );
}

function ClassEditor({
  teacher,
  schoolClasses,
  classError,
  onClose,
  onSave,
}: {
  teacher: UserProfile;
  schoolClasses: string[];
  classError: string | null;
  onClose: () => void;
  onSave: (classes: string[], allClasses: boolean) => Promise<void>;
}) {
  const [picked, setPicked] = useState<string[]>(teacher.classes ?? []);
  const [all, setAll] = useState(Boolean(teacher.allClasses));
  const [saving, setSaving] = useState(false);
  // Classes the teacher already has stay listed even if no student is on them yet.
  const options = [...new Set([...schoolClasses, ...(teacher.classes ?? [])])];
  const toggle = (k: string) => setPicked((p) => (p.includes(k) ? p.filter((x) => x !== k) : [...p, k]));

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div role="dialog" aria-modal="true" aria-labelledby="class-editor-title" className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <h2 id="class-editor-title" className="text-lg font-black">Classes for {teacher.name}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
        <label className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-200 cursor-pointer">
          <input type="checkbox" checked={all} onChange={(e) => setAll(e.target.checked)} className="mt-0.5 w-4 h-4" />
          <span className="text-xs">
            <strong className="block text-slate-900">All classes</strong>
            For a coordinator: sees every class and can add classes.
          </span>
        </label>
        {!all && (
          <fieldset className="space-y-2">
            <legend className="text-xs font-bold text-slate-700 mb-1">Or choose classes</legend>
            {classError && <p role="alert" className="text-xs text-rose-700">{classError}</p>}
            {options.length === 0 ? (
              <p className="text-xs text-[#667085]">No classes yet. Upload a class list from the Students page to create them.</p>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {options.map((k) => (
                  <label key={k} className={`h-9 rounded-lg border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${picked.includes(k) ? "bg-[#2468B2] text-white border-[#2468B2]" : "bg-slate-50 text-slate-700 border-slate-200"}`}>
                    <input type="checkbox" className="sr-only" checked={picked.includes(k)} onChange={() => toggle(k)} />
                    {classLabel(k)}
                  </label>
                ))}
              </div>
            )}
          </fieldset>
        )}
        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
          <button type="button" onClick={onClose} className="h-10 px-4 rounded-xl border border-slate-200 text-xs font-bold cursor-pointer">
            Cancel
          </button>
          <button
            type="button"
            disabled={saving || (!all && picked.length === 0)}
            onClick={async () => {
              setSaving(true);
              await onSave(picked, all);
              setSaving(false);
            }}
            className="h-10 px-5 rounded-xl bg-[#2468B2] hover:bg-[#1C5190] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
          >
            {saving ? "Saving…" : "Save classes"}
          </button>
        </div>
      </div>
    </div>
  );
}
