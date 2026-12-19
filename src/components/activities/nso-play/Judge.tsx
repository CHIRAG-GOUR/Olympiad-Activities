"use client";

import React, { useCallback } from "react";
import { motion } from "framer-motion";
import type { ActivityComponentProps } from "../kit/types";
import type { Derived } from "../imo6a-play/engine";
import { C, Toggle, Workbench, cfgOf, rise, useNso } from "./Shell";
import type { JudgeCfg } from "./types";

/** verdict per statement id: 0 = first label (true/correct), 1 = second (false/incorrect). */
type World = { v: Record<string, 0 | 1> };

export function deriveJudge(cfg: JudgeCfg, w: World): Derived {
  const { statements, rule } = cfg;
  const [yes, no] = cfg.labels ?? ["True", "False"];
  const done = statements.filter((s) => w.v[s.id] !== undefined).length;
  if (done < statements.length) return { note: `Mark every statement (${done} of ${statements.length} done).` };
  const falses = statements.filter((s) => w.v[s.id] === 1);
  const trues = statements.filter((s) => w.v[s.id] === 0);

  if (rule.type === "pattern") {
    const row = statements.map((s) => (w.v[s.id] === 0 ? "T" : "F")).join("");
    const opt = (Object.entries(rule.table) as [string, string][]).find(([, r]) => r === row)?.[0];
    return { value: statements.map((s, i) => `(${s.id}) ${row[i]}`).join(", "), optionId: opt };
  }
  if (rule.type === "falseSet") {
    const ids = falses.map((s) => s.id).join(",");
    const opt = (Object.entries(rule.table) as [string, string][]).find(([, r]) => r === ids)?.[0];
    return { value: falses.length ? `${no}: ${falses.map((s) => `(${s.id})`).join(", ")}` : `Every statement is ${yes.toLowerCase()}`, optionId: opt };
  }
  if (rule.type === "pickFalse") {
    if (falses.length === 1) return { value: `Only one is marked ${no.toLowerCase()}: ${falses[0].text}`, optionId: falses[0].opt };
    if (!falses.length && rule.none) return { value: `No statement is marked ${no.toLowerCase()}`, optionId: rule.none };
    return { value: `${falses.length} are marked ${no.toLowerCase()}`, note: "The question asks for one." };
  }
  if (trues.length === statements.length && rule.all) return { value: `Every statement is marked ${yes.toLowerCase()}`, optionId: rule.all };
  if (trues.length === 1) return { value: `Only one is marked ${yes.toLowerCase()}: ${trues[0].text}`, optionId: trues[0].opt };
  if (!trues.length && rule.type === "pickTrue" && rule.none) return { value: `No statement is marked ${yes.toLowerCase()}`, optionId: rule.none };
  return { value: `${trues.length} are marked ${yes.toLowerCase()}`, note: "The question asks for one." };
}

export default function NsoJudge(props: ActivityComponentProps) {
  const cfg = cfgOf<JudgeCfg>(props.question);
  const derive = useCallback((w: World) => deriveJudge(cfg, w), [cfg]);
  const play = useNso<World>(props, { v: {} }, derive);
  const labels = cfg.labels ?? ["True", "False"];

  return (
    <Workbench title={cfg.title} task={cfg.task} play={play} question={props.question}>
      <ol className="space-y-2.5">
        {cfg.statements.map((s) => {
          const v = play.world.v[s.id];
          return (
            <motion.li
              key={s.id}
              variants={rise}
              className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 rounded-2xl border px-4 py-3"
              style={{ borderColor: v === undefined ? C.line : C.blue, background: "#fff" }}
            >
              <span className="text-[16px] leading-snug">
                {s.opt && <strong className="mr-1.5">{s.opt}</strong>}
                {s.text}
              </span>
              <Toggle
                name={`${props.questionId}-${s.id}`}
                labels={labels}
                value={v}
                disabled={play.readOnly}
                onPick={(i) => play.act((w) => ({ v: { ...w.v, [s.id]: i } }))}
              />
            </motion.li>
          );
        })}
      </ol>
    </Workbench>
  );
}
