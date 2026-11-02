"use client";

import React, { Suspense, lazy } from "react";
import { Loader2 } from "lucide-react";
import type { ActivityComponentProps, ActivityComponentType } from "../kit/types";

/**
 * IGKO Class 6 India and the World — activity registry.
 *
 * Each investigation is its own chunk, loaded on demand when its question is opened.
 */

function Loading() {
  return (
    <div
      className="h-[clamp(260px,46vw,420px)] rounded-2xl border-2 border-amber-100 bg-amber-50/40 grid place-items-center"
      role="status"
    >
      <span className="flex items-center gap-2 text-sm font-bold text-amber-900">
        <Loader2 className="w-4 h-4 animate-spin text-amber-600" /> Preparing the investigation station…
      </span>
    </div>
  );
}

function lazyActivity(load: () => Promise<{ default: React.ComponentType<ActivityComponentProps> }>): ActivityComponentType {
  const Lazy = lazy(load);
  function LazyActivity(props: ActivityComponentProps) {
    return (
      <Suspense fallback={<Loading />}>
        <Lazy {...props} />
      </Suspense>
    );
  }
  return LazyActivity;
}

const Q01 = lazyActivity(() => import("./q01_bri").then((m) => ({ default: m.IgkoQ01Bri })));
const Q02 = lazyActivity(() => import("./q02_unsc").then((m) => ({ default: m.IgkoQ02Unsc })));
const Q03 = lazyActivity(() => import("./q03_meso").then((m) => ({ default: m.IgkoQ03Meso })));
const Q04 = lazyActivity(() => import("./q04_sdg").then((m) => ({ default: m.IgkoQ04Sdg })));
const Q05 = lazyActivity(() => import("./q05_tectonic").then((m) => ({ default: m.IgkoQ05Tectonic })));
const Q06 = lazyActivity(() => import("./q06_ship").then((m) => ({ default: m.IgkoQ06Ship })));
const Q07 = lazyActivity(() => import("./q07_zero").then((m) => ({ default: m.IgkoQ07Zero })));
const Q08 = lazyActivity(() => import("./q08_acteast").then((m) => ({ default: m.IgkoQ08ActEast })));
const Q09 = lazyActivity(() => import("./q09_suez").then((m) => ({ default: m.IgkoQ09Suez })));
const Q10 = lazyActivity(() => import("./q10_crisis").then((m) => ({ default: m.IgkoQ10Crisis })));
const Q11 = lazyActivity(() => import("./q11_flight").then((m) => ({ default: m.IgkoQ11Flight })));
const Q12 = lazyActivity(() => import("./q12_brexit").then((m) => ({ default: m.IgkoQ12Brexit })));
const Q13 = lazyActivity(() => import("./q13_veda").then((m) => ({ default: m.IgkoQ13Veda })));
const Q14 = lazyActivity(() => import("./q14_continent").then((m) => ({ default: m.IgkoQ14Continent })));
const Q15 = lazyActivity(() => import("./q15_cyclone").then((m) => ({ default: m.IgkoQ15Cyclone })));

export const IGKO_G6_INDIAWORLD_ACTIVITY_MAP: Record<string, ActivityComponentType> = {
  igko_g6_iw_q01: Q01,
  "IGKO-G6-IW-Q01": Q01,
  igko_g6_iw_q02: Q02,
  "IGKO-G6-IW-Q02": Q02,
  igko_g6_iw_q03: Q03,
  "IGKO-G6-IW-Q03": Q03,
  igko_g6_iw_q04: Q04,
  "IGKO-G6-IW-Q04": Q04,
  igko_g6_iw_q05: Q05,
  "IGKO-G6-IW-Q05": Q05,
  igko_g6_iw_q06: Q06,
  "IGKO-G6-IW-Q06": Q06,
  igko_g6_iw_q07: Q07,
  "IGKO-G6-IW-Q07": Q07,
  igko_g6_iw_q08: Q08,
  "IGKO-G6-IW-Q08": Q08,
  igko_g6_iw_q09: Q09,
  "IGKO-G6-IW-Q09": Q09,
  igko_g6_iw_q10: Q10,
  "IGKO-G6-IW-Q10": Q10,
  igko_g6_iw_q11: Q11,
  "IGKO-G6-IW-Q11": Q11,
  igko_g6_iw_q12: Q12,
  "IGKO-G6-IW-Q12": Q12,
  igko_g6_iw_q13: Q13,
  "IGKO-G6-IW-Q13": Q13,
  igko_g6_iw_q14: Q14,
  "IGKO-G6-IW-Q14": Q14,
  igko_g6_iw_q15: Q15,
  "IGKO-G6-IW-Q15": Q15,
};

