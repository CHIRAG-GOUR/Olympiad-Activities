"use client";

import React, { useCallback } from "react";
import { motion } from "framer-motion";
import type { ActivityComponentProps } from "../kit/types";
import type { Derived } from "../imo6a-play/engine";
import { C, Workbench, cfgOf, ease, rise, useNso } from "./Shell";
import type { CluesCfg } from "./types";
import { Tiles3D } from "./Tiles3D";

type World = { tick: Record<string, boolean> };

export function deriveClues(cfg: CluesCfg, w: World): Derived {
  if (!Object.values(w.tick).some(Boolean)) return { note: "Tick the clues that fit." };
  const full = cfg.rows.filter((r) => cfg.clues.every((_, i) => w.tick[`${r.opt}:${i}`]));
  if (full.length === 1) return { value: `Only ${full[0].label} fits every clue`, optionId: full[0].opt };
  return {
    value: full.length ? `${full.map((r) => r.label).join(" and ")} fit every clue` : "None fits every clue yet",
    note: "The answer is the one that fits every clue.",
  };
}

export default function NsoClues(props: ActivityComponentProps) {
  const cfg = cfgOf<CluesCfg>(props.question);
  const derive = useCallback((w: World) => deriveClues(cfg, w), [cfg]);
  const play = useNso<World>(props, { tick: {} }, derive);

  return (
    <Workbench title={cfg.title} task={cfg.task} play={play} question={props.question} three>
      {cfg.quote && (
        <motion.blockquote
          variants={rise}
          className="relative mb-5 rounded-2xl border-2 px-5 py-3 text-[17px] leading-relaxed max-w-xl"
          style={{ borderColor: C.ink, background: C.ground }}
        >
          “{cfg.quote}”
          <span className="absolute -bottom-[11px] left-8 w-5 h-5 rotate-45 border-r-2 border-b-2" style={{ borderColor: C.ink, background: C.ground }} />
        </motion.blockquote>
      )}
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_400px] items-start">
      <motion.div variants={rise}>
        <Tiles3D
          rows={cfg.rows.map((r) => ({ id: r.opt, label: `${r.opt}  ${r.label}`, cells: cfg.clues.map((_, i) => ({ id: String(i) })) }))}
          headers={cfg.clues}
          look={(row, cell) => ({ on: !!play.world.tick[`${row}:${cell}`], text: "✓" })}
          onCell={(row, cell) => {
            const k = `${row}:${cell}`;
            play.act((w) => ({ tick: { ...w.tick, [k]: !w.tick[k] } }));
          }}
          readOnly={play.readOnly}
          cell={[1.6, 0.75]}
          labelW={2.6}
          badge="3D board · tap a key to tick a clue"
        />
      </motion.div>
      <motion.div variants={rise} className="overflow-x-auto">
        <table className="w-full border-separate border-spacing-y-2 text-[16px]">
          <thead>
            <tr>
              <th className="text-left text-xs font-bold tracking-[0.06em] uppercase pb-1" style={{ color: C.muted }}>
                Option
              </th>
              {cfg.clues.map((c) => (
                <th key={c} className="px-2 pb-1 text-sm font-bold text-center align-bottom max-w-[150px]" style={{ color: C.ink }}>
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {cfg.rows.map((r) => (
              <tr key={r.opt}>
                <td className="rounded-l-xl border-y border-l px-3 py-2 font-semibold whitespace-nowrap" style={{ borderColor: C.line }}>
                  <strong className="mr-2">{r.opt}</strong>
                  {r.label}
                </td>
                {cfg.clues.map((_, i) => {
                  const k = `${r.opt}:${i}`;
                  const on = !!play.world.tick[k];
                  return (
                    <td key={k} className={`border-y px-2 py-1.5 text-center ${i === cfg.clues.length - 1 ? "rounded-r-xl border-r" : ""}`} style={{ borderColor: C.line }}>
                      <motion.button
                        type="button"
                        role="checkbox"
                        aria-checked={on}
                        aria-label={`${r.label}: ${cfg.clues[i]}`}
                        disabled={play.readOnly}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => play.act((w) => ({ tick: { ...w.tick, [k]: !on } }))}
                        className="w-11 h-11 rounded-xl border-2 inline-grid place-items-center"
                        style={{ borderColor: on ? C.blue : "#98A2B3", background: on ? C.blueSoft : "#fff" }}
                      >
                        <svg viewBox="0 0 24 24" className="w-6 h-6" aria-hidden>
                          <motion.path
                            d="M5 12.5l4.5 4.5L19 7.5"
                            fill="none"
                            stroke={C.blue}
                            strokeWidth="3"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            initial={false}
                            animate={{ pathLength: on ? 1 : 0, opacity: on ? 1 : 0 }}
                            transition={{ duration: 0.3, ease }}
                          />
                        </svg>
                      </motion.button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </motion.div>
      </div>
    </Workbench>
  );
}
