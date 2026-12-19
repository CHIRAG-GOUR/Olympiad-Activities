"use client";

import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/services/firebase/config";
import { logWarn } from "@/lib/logger";

/** A school class, e.g. { key: "6A", grade: 6, section: "A" }. Built from the class roster. */
export interface SchoolClass {
  key: string;
  grade: number;
  section: string;
}

/** Grade 6, section "a" → "6A". Must match classKeyOf in functions/accounts.js. */
export function classKeyOf(grade: number | string, section?: string): string | null {
  const g = Number(grade);
  if (!Number.isInteger(g) || g < 1 || g > 12) return null;
  return `${g}${String(section ?? "").trim().toUpperCase().replace(/[^A-Z0-9]/g, "")}`;
}

/** " 07 " → "7", "a-12" → "A-12". Must match rollKey in functions/accounts.js. */
export function rollKey(s: unknown): string {
  const r = String(s ?? "").trim().toUpperCase().replace(/\s+/g, "");
  return /^\d+$/.test(r) ? r.replace(/^0+(?=\d)/, "") : r;
}

/** "  aarav   SHARMA " → "aarav sharma". Must match normName in functions/accounts.js. */
export function normName(s: unknown): string {
  return String(s ?? "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^\p{L}\p{N} ]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** The school's sections, in the order every picker shows them. */
export const SCHOOL_SECTIONS = ["Aura", "Neo", "Zen", "A", "B", "C", "D", "Nexa"];

/** "AURA" / "aura" → "Aura"; anything not on the list is returned as given. */
export const sectionLabel = (s: string) => SCHOOL_SECTIONS.find((x) => x.toUpperCase() === s.trim().toUpperCase()) ?? s;

/** "6AURA" → "Class 6 Aura". */
export const classLabel = (key: string) => {
  const m = /^(\d{1,2})(.*)$/.exec(key);
  return m ? `Class ${m[1]}${m[2] ? ` ${sectionLabel(m[2])}` : ""}` : key;
};

const sectionRank = (s: string) => {
  const i = SCHOOL_SECTIONS.findIndex((x) => x.toUpperCase() === s.toUpperCase());
  return i < 0 ? SCHOOL_SECTIONS.length : i;
};
const byClass = (a: SchoolClass, b: SchoolClass) =>
  a.grade - b.grade || sectionRank(a.section) - sectionRank(b.section) || a.section.localeCompare(b.section);

export async function fetchClasses(): Promise<SchoolClass[]> {
  if (!db) return [];
  const snap = await getDocs(collection(db, "classes"));
  return snap.docs
    .map((d) => {
      const data = d.data() as Partial<SchoolClass>;
      return { key: d.id, grade: Number(data.grade) || 0, section: String(data.section ?? "") };
    })
    .sort(byClass);
}

/** The school's classes, for pickers. `error` is a message the page can show. */
export function useClassList() {
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    fetchClasses()
      .then((list) => live && setClasses(list))
      .catch((err) => {
        logWarn("FIRESTORE_QUERY_FAILED", { operation: "classes.list" }, err);
        if (live) setError("Couldn't load the class list. Check your connection and refresh.");
      })
      .finally(() => live && setLoading(false));
    return () => {
      live = false;
    };
  }, []);
  return { classes, loading, error };
}
