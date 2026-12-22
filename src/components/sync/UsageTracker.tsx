"use client";

import { useEffect } from "react";
import { doc, getDoc, increment, setDoc, updateDoc } from "firebase/firestore";
import { db } from "@/services/firebase/config";
import { useAuth } from "@/context/AuthContext";
import { logWarn } from "@/lib/logger";
import { dayOf } from "@/lib/usage";

/** How often time on screen is added up. The rules accept at most 130 seconds per write. */
const BEAT_SECONDS = 120;

/**
 * Keeps a signed-in student's daily usage record (/usage/{uid}__{day}) for the super
 * administrator's usage sheet: one "open" per browser tab, plus the time the dashboard is
 * on screen. Staff are never tracked. Failures are ignored: this must never get in a
 * student's way.
 */
export function UsageTracker() {
  const { user, isReady } = useAuth();
  const uid = user?.role === "STUDENT" ? user.id : undefined;
  const classKey = user?.classKey ?? "";

  useEffect(() => {
    if (!isReady || !uid || !classKey || !db) return;
    const store = db;
    const made = new Set<string>();

    const log = async (opens: number, seconds: number) => {
      const now = new Date();
      const day = dayOf(now);
      const at = now.toISOString();
      const ref = doc(store, "usage", `${uid}__${day}`);
      try {
        if (!made.has(day)) {
          if (!(await getDoc(ref)).exists()) {
            try {
              await setDoc(ref, { uid, day, classKey, opens, activeSeconds: seconds, firstSeenAt: at, lastSeenAt: at });
              made.add(day);
              return;
            } catch {
              // Another tab made today's record first: add to it instead.
            }
          }
          made.add(day);
        }
        await updateDoc(ref, { classKey, opens: increment(opens), activeSeconds: increment(seconds), lastSeenAt: at });
      } catch (err) {
        logWarn("FIRESTORE_WRITE_FAILED", { operation: "usage.log" }, err);
      }
    };

    void log(1, 0);
    const beat = window.setInterval(() => {
      if (document.visibilityState === "visible") void log(0, BEAT_SECONDS);
    }, BEAT_SECONDS * 1000);
    return () => window.clearInterval(beat);
  }, [isReady, uid, classKey]);

  return null;
}
