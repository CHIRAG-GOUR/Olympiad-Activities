"use client";

import React, { useCallback } from "react";
import { motion } from "framer-motion";
import type { ActivityComponentProps } from "../kit/types";
import type { Derived } from "../imo6a-play/engine";
import { C, Workbench, cfgOf, rise, spring, useNso } from "./Shell";
import type { CircleCfg } from "./types";
import { Tiles3D } from "./Tiles3D";

type World = { pick: Record<string, number> };

export function deriveCircle(cfg: CircleCfg, w: World): Derived {
  const { groups, rule } = cfg;
  const done = groups.filter((g) => w.pick[g.id] !== undefined).length;
  if (done < groups.length) return { note: `Circle one word in every group (${done} of ${groups.length} done).` };
  if (rule.type === "set") {
    const words = groups.map((g) => g.words[w.pick[g.id]]);
    const opt = (Object.entries(rule.table) as [string, string][]).find(([, v]) => v === words.join("|"))?.[0];
    return { value: `Odd ones: ${words.join(", ")}`, optionId: opt };
  }
  const differ = groups.filter((g) => g.printed !== undefined && w.pick[g.id] !== g.printed);
  if (differ.length === 1) return { value: `Only in ${differ[0].label} is your circle on a different word from the paper's`, optionId: differ[0].opt };
  return {
    value: differ.length ? `Your circle differs in ${differ.length} groups` : "Your circles match the paper's in every group",
    note: "The question asks for the one group circled differently.",
  };
}

export default function NsoCircle(props: ActivityComponentProps) {
  const cfg = cfgOf<CircleCfg>(props.question);
  const derive = useCallback((w: World) => deriveCircle(cfg, w), [cfg]);
  const play = useNso<World>(props, { pick: {} }, derive);
  const showPrinted = cfg.groups.some((g) => g.printed !== undefined);

  return (
    <Workbench title={cfg.title} task={cfg.task} play={play} question={props.question} three>
      {showPrinted && (
        <motion.div variants={rise} className="flex flex-wrap gap-4 mb-3 text-sm" style={{ color: C.muted }}>
          <span className="inline-flex items-center gap-2">
            <span className="w-7 h-4 rounded-full border-2" style={{ borderColor: C.ink }} /> Paper&apos;s circle
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="w-7 h-4 rounded-full border-[3px]" style={{ borderColor: C.blue }} /> Your circle
          </span>
        </motion.div>
      )}
      <motion.div variants={rise} className="mb-4">
        <Tiles3D
          rows={cfg.groups.map((g) => ({ id: g.id, label: g.label, cells: g.words.map((word, i) => ({ id: String(i), text: word })) }))}
          look={(row, cell) => {
            const g = cfg.groups.find((x) => x.id === row)!;
            return { on: play.world.pick[row] === Number(cell), mark: g.printed === Number(cell) };
          }}
          onCell={(row, cell) => play.act((w) => ({ pick: { ...w.pick, [row]: Number(cell) } }))}
          readOnly={play.readOnly}
          cell={[Math.min(2.4, 0.6 + Math.max(...cfg.groups.flatMap((g) => g.words.map((x) => x.length))) * 0.13), 0.75]}
          labelW={1.4}
          badge="3D board · tap the word to circle"
        />
      </motion.div>
      <div className="space-y-2.5">
        {cfg.groups.map((g) => (
          <motion.div key={g.id} variants={rise} className="flex flex-wrap items-center gap-2 rounded-2xl border px-4 py-2.5" style={{ borderColor: C.line }}>
            <span className="font-display font-extrabold w-20 shrink-0">{g.label}</span>
            {g.words.map((word, i) => {
              const mine = play.world.pick[g.id] === i;
              return (
                <button
                  key={word}
                  type="button"
                  disabled={play.readOnly}
                  aria-pressed={mine}
                  onClick={() => play.act((w) => ({ pick: { ...w.pick, [g.id]: i } }))}
                  className="relative h-12 px-4 text-[17px] font-semibold rounded-full"
                >
                  {g.printed === i && (
                    <span className="absolute inset-1 rounded-full border-2 -rotate-2 pointer-events-none" style={{ borderColor: C.ink }} />
                  )}
                  {mine && (
                    <motion.span
                      layoutId={`${props.questionId}-${g.id}-ring`}
                      className="absolute -inset-0.5 rounded-full border-[3px] pointer-events-none"
                      style={{ borderColor: C.blue }}
                      initial={{ scale: 0.7, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1, rotate: 2 }}
                      transition={spring}
                    />
                  )}
                  <span className="relative" style={{ color: mine ? C.blue : C.ink }}>{word}</span>
                </button>
              );
            })}
          </motion.div>
        ))}
      </div>
    </Workbench>
  );
}
