"use client";

import React, { Suspense, lazy } from "react";
import type { Question } from "@/types/question";
import type { ActivityComponentProps, ActivityComponentType } from "../kit/types";
import { NSO2_QUESTIONS } from "@/data/nso2";
import { NSO3_QUESTIONS } from "@/data/nso3";
import { NSO5_QUESTIONS } from "@/data/nso5";
import { NSO6_QUESTIONS } from "@/data/nso6";
import { NSO7_QUESTIONS } from "@/data/nso7";
import { NSO8_QUESTIONS } from "@/data/nso8";
import { NSO9_QUESTIONS } from "@/data/nso9";
import { IGKO6_QUESTIONS } from "@/data/igko6";
import { IGKO7_QUESTIONS } from "@/data/igko7";

/**
 * NSO activity registry. Each question carries its activity in
 * `customConfig.activity`: papers with hand-built stations use those, the rest are built from
 * the question's own data inside their paper's world.
 */

function Loading() {
  return (
    <div className="h-[260px] rounded-[20px] border border-[#E1E7EF] bg-white grid place-items-center" role="status">
      <span className="text-sm font-semibold text-[#475467]">Getting the activity ready…</span>
    </div>
  );
}

type Mod = Promise<{ default: React.ComponentType<ActivityComponentProps> }>;
function lazyKind(load: () => Mod): ActivityComponentType {
  const Lazy = lazy(load);
  function NsoActivity(props: ActivityComponentProps) {
    return (
      <Suspense fallback={<Loading />}>
        <Lazy {...props} />
      </Suspense>
    );
  }
  return NsoActivity;
}

/** Papers rebuilt as worlds: every question has its own station, by question id. */
const world = (load: () => Promise<unknown>, name: string) => lazyKind(() => load().then((m) => ({ default: (m as Record<string, React.ComponentType<ActivityComponentProps>>)[name] })));
/** One paper's stations, `Station1…N`, split over a few chunks: `[first question, module]` in order. */
const paper = (key: string, count: number, parts: [number, () => Promise<unknown>][]) =>
  Array.from({ length: count }, (_, i): [string, ActivityComponentType] => {
    const [, load] = parts.filter(([from]) => from <= i + 1).pop()!;
    return [`${key}_q${String(i + 1).padStart(2, "0")}`, world(load, `Station${i + 1}`)];
  });
const WORLDS: Record<string, ActivityComponentType> = Object.fromEntries([
  ...paper("nso2_ex", 20, [[1, () => import("./garden/stationsA")], [11, () => import("./garden/stationsB")]]),
  ...paper("nso2_y23", 10, [[1, () => import("./farm/stations")]]),
  ...paper("nso2_st", 10, [[1, () => import("./vineyard/stations")]]),
  ...paper("nso7_mt", 10, [[1, () => import("./track/stationsA")], [6, () => import("./track/stationsB")]]),
  ...paper("nso7_ec", 10, [[1, () => import("./electric/stationsA")], [6, () => import("./electric/stationsB")], [9, () => import("./electric/stationsC")]]),
]);

/** A station built from the question's own data, in its paper's world. */
const built = (q: Question) => lazyKind(() => import("./worlds/stations").then((m) => m.stationFor(q)));

export const NSO_ACTIVITY_MAP: Record<string, ActivityComponentType> = Object.fromEntries(
  [...NSO2_QUESTIONS, ...NSO3_QUESTIONS, ...NSO5_QUESTIONS, ...NSO6_QUESTIONS, ...NSO7_QUESTIONS, ...NSO8_QUESTIONS, ...NSO9_QUESTIONS, ...IGKO6_QUESTIONS, ...IGKO7_QUESTIONS].flatMap((q) => {
    const kind = WORLDS[q.id] ?? built(q);
    return [[q.id, kind], [q.questionId, kind]];
  })
);
