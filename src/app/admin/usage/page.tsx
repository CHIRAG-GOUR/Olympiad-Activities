"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { collection, getDocs, query, where } from "firebase/firestore";
import { AlertCircle, CalendarCheck, Download, RefreshCw, Search } from "lucide-react";
import { db } from "@/services/firebase/config";
import { userService } from "@/services/userService";
import { classLabel, useClassList } from "@/lib/classes";
import { logWarn, userMessageFor } from "@/lib/logger";
import { buildUsageRows, dayOf, dayRange, minutes, usageCsv, type AttemptLite, type SittingLite, type UsageDay, type UsageRow } from "@/lib/usage";

type Show = "all" | "opened" | "absent" | "papers";

const clock = (iso?: string) => (iso ? new Date(iso).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" }) : "");
const rollOrder = (a?: string, b?: string) => (Number(a) || 1e9) - (Number(b) || 1e9) || String(a ?? "").localeCompare(String(b ?? ""));

/** Super Admin only: one row per student for a chosen day. */
export default function UsagePage() {
  const today = dayOf(new Date());
  const [day, setDay] = useState(today);
  const [classKey, setClassKey] = useState("");
  const [search, setSearch] = useState("");
  const [show, setShow] = useState<Show>("all");
  const [rows, setRows] = useState<UsageRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { classes } = useClassList();

  const load = useCallback(async () => {
    if (!db) return;
    const store = db;
    setLoading(true);
    setError(null);
    try {
      const [start, end] = dayRange(day);
      const [students, usage, sittings, attempts] = await Promise.all([
        userService.listStudents(),
        getDocs(query(collection(store, "usage"), where("day", "==", day))),
        getDocs(query(collection(store, "examSessions"), where("startedAt", ">=", start), where("startedAt", "<", end))),
        getDocs(query(collection(store, "attempts"), where("submittedAt", ">=", start), where("submittedAt", "<", end))),
      ]);
      setRows(
        buildUsageRows(
          students.map((s) => ({ id: s.id, name: s.name, classKey: s.classKey, rollNo: s.rollNo })),
          usage.docs.map((d) => d.data() as UsageDay),
          sittings.docs.map((d) => d.data() as SittingLite),
          attempts.docs.map((d) => d.data() as AttemptLite),
        ),
      );
    } catch (err) {
      logWarn("FIRESTORE_QUERY_FAILED", { operation: "usage.sheet" }, err);
      setError(userMessageFor(err, "the usage sheet"));
    } finally {
      setLoading(false);
    }
  }, [day]);

  useEffect(() => {
    void load();
  }, [load]);

  const inClass = useMemo(() => rows.filter((r) => !classKey || r.student.classKey === classKey), [rows, classKey]);
  const shown = useMemo(() => {
    const q = search.trim().toLowerCase();
    return inClass
      .filter((r) => (show === "opened" ? r.opened : show === "absent" ? !r.opened : show === "papers" ? r.papers.length > 0 : true))
      .filter((r) => !q || r.student.name.toLowerCase().includes(q) || String(r.student.rollNo ?? "").toLowerCase() === q)
      .sort((a, b) => (a.student.classKey ?? "").localeCompare(b.student.classKey ?? "", undefined, { numeric: true }) || rollOrder(a.student.rollNo, b.student.rollNo) || a.student.name.localeCompare(b.student.name));
  }, [inClass, search, show]);

  const totals = useMemo(() => ({
    students: inClass.length,
    opened: inClass.filter((r) => r.opened).length,
    papers: inClass.filter((r) => r.papers.length).length,
    seconds: inClass.reduce((n, r) => n + r.activeSeconds, 0),
  }), [inClass]);

  /** How many children sat each paper today. */
  const byPaper = useMemo(() => {
    const m = new Map<string, { title: string; submitted: number; open: number; seconds: number }>();
    for (const r of inClass) for (const p of r.papers) {
      const e = m.get(p.examId) ?? { title: p.title, submitted: 0, open: 0, seconds: 0 };
      if (p.submitted) e.submitted += 1;
      else e.open += 1;
      e.seconds += p.seconds;
      m.set(p.examId, e);
    }
    return [...m.values()].sort((a, b) => b.submitted + b.open - (a.submitted + a.open));
  }, [inClass]);

  const download = () => {
    const csv = usageCsv(day, shown, classLabel, clock);
    const url = URL.createObjectURL(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `daily-usage-${day}${classKey ? `-${classKey}` : ""}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const field = "h-9 px-3 text-xs bg-[#F4F7FB]/60 border border-[#E1E7EF] rounded-xl font-semibold focus:outline-none focus:border-[#2468B2] focus:bg-white";
  const tile = (label: string, value: React.ReactNode, note: string) => (
    <div className="bg-white border border-[#E1E7EF] rounded-2xl p-4 space-y-1">
      <p className="text-[10px] font-bold uppercase tracking-wider text-[#667085]">{label}</p>
      <p className="text-2xl font-bold font-mono">{value}</p>
      <p className="text-[11px] text-[#667085]">{note}</p>
    </div>
  );

  return (
    <div className="space-y-6 animate-rise-in font-sans text-[#182338]">
      <div className="bg-white/80 border border-white/80 shadow-[0_2px_10px_-4px_rgba(38,45,90,0.10)] rounded-2xl px-6 sm:px-7 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-[#2468B2]">Super Administrator</p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mt-1">Daily Usage</h1>
          <p className="text-xs sm:text-sm text-[#667085] mt-1 font-medium max-w-2xl">
            Every student, every day: who opened the dashboard, which papers they took and how long they spent. It fills in by
            itself as students work. Only super administrators can see this page.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button type="button" onClick={() => void load()} disabled={loading} className="h-10 px-3.5 bg-white border border-[#E1E7EF] hover:bg-slate-50 text-[#1C5190] rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-60">
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
          <button type="button" onClick={download} disabled={loading || !shown.length} className="h-10 px-4 bg-[#2468B2] hover:bg-[#1C5190] text-white rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer disabled:opacity-60">
            <Download className="w-3.5 h-3.5" /> Download sheet
          </button>
        </div>
      </div>

      <div className="bg-white border border-[#E1E7EF] rounded-2xl p-3 flex flex-wrap items-end gap-3">
        <label className="space-y-1">
          <span className="block text-[10px] font-bold uppercase tracking-wider text-[#667085]">Day</span>
          <input type="date" value={day} max={today} onChange={(e) => e.target.value && setDay(e.target.value)} className={field} />
        </label>
        <label className="space-y-1">
          <span className="block text-[10px] font-bold uppercase tracking-wider text-[#667085]">Class</span>
          <select value={classKey} onChange={(e) => setClassKey(e.target.value)} className={field}>
            <option value="">All classes</option>
            {classes.map((c) => <option key={c.key} value={c.key}>{classLabel(c.key)}</option>)}
          </select>
        </label>
        <label className="space-y-1">
          <span className="block text-[10px] font-bold uppercase tracking-wider text-[#667085]">Show</span>
          <select value={show} onChange={(e) => setShow(e.target.value as Show)} className={field}>
            <option value="all">Everyone</option>
            <option value="opened">Opened the dashboard</option>
            <option value="absent">Did not open it</option>
            <option value="papers">Took a paper</option>
          </select>
        </label>
        <label className="relative flex-1 min-w-[200px] max-w-sm">
          <span className="sr-only">Search students</span>
          <Search className="w-4 h-4 text-[#667085] absolute left-3 bottom-2.5" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or roll no" className={`${field} w-full pl-9`} />
        </label>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {tile("Students", totals.students, classKey ? classLabel(classKey) : "All classes")}
        {tile("Opened the dashboard", totals.opened, `${totals.students - totals.opened} did not`)}
        {tile("Took a paper", totals.papers, `${byPaper.reduce((n, p) => n + p.submitted, 0)} papers submitted`)}
        {tile("Time on the dashboard", minutes(totals.seconds), "All students together")}
      </div>

      {error ? (
        <div role="alert" className="bg-rose-50 border border-rose-200 rounded-2xl p-4 text-sm text-rose-900 flex items-center justify-between gap-3">
          <span className="flex items-center gap-2"><AlertCircle className="w-4 h-4" /> {error}</span>
          <button type="button" onClick={() => void load()} className="h-8 px-3 rounded-lg bg-white border border-rose-200 text-xs font-bold cursor-pointer inline-flex items-center gap-1.5">
            <RefreshCw className="w-3.5 h-3.5" /> Try again
          </button>
        </div>
      ) : (
        <div className="bg-white border border-[#E1E7EF] rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-left text-xs font-semibold">
              <caption className="sr-only">Daily usage for {day}</caption>
              <thead className="bg-[#F4F7FB] text-[#667085] uppercase text-[10px] tracking-wider">
                <tr>
                  <th scope="col" className="py-3 px-4">Student</th>
                  <th scope="col" className="py-3 px-3">Class</th>
                  <th scope="col" className="py-3 px-3">Roll no</th>
                  <th scope="col" className="py-3 px-3">Opened dashboard</th>
                  <th scope="col" className="py-3 px-3">Time on dashboard</th>
                  <th scope="col" className="py-3 px-3">Papers taken</th>
                  <th scope="col" className="py-3 px-4">Time in papers</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E1E7EF]">
                {loading ? (
                  <tr><td colSpan={7} className="py-10 text-center text-[#667085]" role="status">Loading the sheet…</td></tr>
                ) : shown.length === 0 ? (
                  <tr><td colSpan={7} className="py-10 text-center text-[#667085]">No students match.</td></tr>
                ) : (
                  shown.map((r) => (
                    <tr key={r.student.id} className={r.opened ? "" : "bg-slate-50/60"}>
                      <td className="py-3 px-4 font-bold">{r.student.name}</td>
                      <td className="py-3 px-3 whitespace-nowrap text-slate-700">{r.student.classKey ? classLabel(r.student.classKey) : "—"}</td>
                      <td className="py-3 px-3 font-mono">{r.student.rollNo ?? "—"}</td>
                      <td className="py-3 px-3">
                        {r.opened ? (
                          <span className="inline-flex flex-col">
                            <span className="text-emerald-700">Yes{r.opens > 1 ? ` · ${r.opens} times` : ""}</span>
                            {r.firstSeenAt && <span className="text-[10.5px] text-[#667085] font-medium">{clock(r.firstSeenAt)} – {clock(r.lastSeenAt)}</span>}
                          </span>
                        ) : (
                          <span className="text-slate-500">No</span>
                        )}
                      </td>
                      <td className="py-3 px-3 font-mono">{r.opened ? minutes(r.activeSeconds) : "—"}</td>
                      <td className="py-3 px-3 max-w-[340px]">
                        {r.papers.length ? (
                          <ul className="space-y-0.5">
                            {r.papers.map((p) => (
                              <li key={p.examId}>
                                {p.title}{" "}
                                <span className={`text-[10.5px] font-bold ${p.submitted ? "text-[#1C5190]" : "text-amber-700"}`}>
                                  {p.submitted ? `submitted${p.score ? ` · ${p.score}` : ""}` : "in progress"}
                                </span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <span className="text-slate-500">None</span>
                        )}
                      </td>
                      <td className="py-3 px-4 font-mono">{r.papers.length ? minutes(r.paperSeconds) : "—"}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {!loading && byPaper.length > 0 && (
        <div className="bg-white border border-[#E1E7EF] rounded-2xl overflow-hidden">
          <div className="px-4 py-3 border-b border-[#E1E7EF] flex items-center gap-2">
            <CalendarCheck className="w-4 h-4 text-[#2468B2]" />
            <h2 className="text-sm font-bold">Papers this day</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-xs font-semibold">
              <thead className="bg-[#F4F7FB] text-[#667085] uppercase text-[10px] tracking-wider">
                <tr>
                  <th scope="col" className="py-3 px-4">Paper</th>
                  <th scope="col" className="py-3 px-3">Submitted</th>
                  <th scope="col" className="py-3 px-3">Still in progress</th>
                  <th scope="col" className="py-3 px-4">Total time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E1E7EF]">
                {byPaper.map((p) => (
                  <tr key={p.title}>
                    <td className="py-3 px-4 font-bold">{p.title}</td>
                    <td className="py-3 px-3 font-mono">{p.submitted}</td>
                    <td className="py-3 px-3 font-mono">{p.open}</td>
                    <td className="py-3 px-4 font-mono">{minutes(p.seconds)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
