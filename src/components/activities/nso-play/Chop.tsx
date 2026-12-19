"use client";

import React, { useCallback, useState } from "react";
import { motion } from "framer-motion";
import { Delete } from "lucide-react";
import type { ActivityComponentProps } from "../kit/types";
import type { Derived } from "../imo6a-play/engine";
import { C, Label, Toggle, Workbench, cfgOf, ease, rise, spring, useNso } from "./Shell";
import type { ChopCfg } from "./types";
import { Tiles3D } from "./Tiles3D";

type World = { seqs: Record<string, number[]>; active: string; joined: Record<string, boolean>; fit: Record<string, 0 | 1> };

const word = (boxes: string[], seq: number[] = []) => seq.map((n) => boxes[n - 1] ?? "").join("");

export function deriveChop(cfg: ChopCfg, w: World): Derived {
  if (cfg.mode === "build") {
    const asks = cfg.asks ?? [];
    const empty = asks.filter((a) => !(w.seqs[a.id] ?? []).length);
    if (empty.length) return { note: `Build a word for ${empty.map((a) => a.label.split(" ")[0]).join(" and ")}.` };
    const key = asks.map((a) => (w.seqs[a.id] ?? []).join(",")).join("|");
    const opt = (Object.entries(cfg.table ?? {}) as [string, string][]).find(([, v]) => v === key)?.[0];
    return {
      value: asks.map((a) => `${a.label.split(" ")[0]} ${word(cfg.boxes, w.seqs[a.id])} = ${(w.seqs[a.id] ?? []).join(", ")}`).join("; "),
      optionId: opt,
    };
  }
  const rows = cfg.rows ?? [];
  const judged = rows.filter((r) => w.fit[r.opt] !== undefined).length;
  if (judged < rows.length) return { note: `Join and check every row (${judged} of ${rows.length} done).` };
  const fits = rows.filter((r) => w.fit[r.opt] === 0);
  if (fits.length === 1) {
    const nums = fits[0].boxes.split(",").map(Number);
    return { value: `Only row ${fits[0].opt} fits: ${word(cfg.boxes, nums)}`, optionId: fits[0].opt };
  }
  return { value: `${fits.length} rows marked as fitting`, note: "The question asks for the one row that fits." };
}

export default function NsoChop(props: ActivityComponentProps) {
  const cfg = cfgOf<ChopCfg>(props.question);
  const derive = useCallback((w: World) => deriveChop(cfg, w), [cfg]);
  const play = useNso<World>(props, { seqs: {}, active: cfg.asks?.[0]?.id ?? "", joined: {}, fit: {} }, derive);
  const [flash, setFlash] = useState<number[]>([]);
  const { world, readOnly } = play;
  const build = cfg.mode === "build";
  const lit = new Set(build ? world.seqs[world.active] ?? [] : flash);

  const grid = (
    <motion.div variants={rise} className="grid grid-cols-4 w-full max-w-[360px] border-2 rounded-xl overflow-hidden" style={{ borderColor: C.ink }} role="grid" aria-label="Word chop table">
      {cfg.boxes.map((syl, i) => {
        const n = i + 1;
        const on = lit.has(n);
        return (
          <motion.button
            key={n}
            type="button"
            disabled={readOnly || !build}
            onClick={() => play.act((w) => ({ ...w, seqs: { ...w.seqs, [w.active]: [...(w.seqs[w.active] ?? []), n] } }))}
            className="relative h-16 border text-left px-2 pt-1 disabled:cursor-default"
            style={{ borderColor: C.line, background: on ? C.blueSoft : "#fff" }}
            animate={{ scale: on && !build ? [1, 1.06, 1] : 1 }}
            transition={{ duration: 0.4, ease }}
            whileTap={build ? { scale: 0.94 } : undefined}
            aria-label={`Box ${n}: ${syl}`}
          >
            <span className="text-xs font-semibold" style={{ color: C.muted }}>{n}</span>
            <span className="block text-center font-mono text-lg font-bold" style={{ color: on ? C.blue : C.ink }}>{syl}</span>
          </motion.button>
        );
      })}
    </motion.div>
  );

  const board = (
    <motion.div variants={rise} className="mb-4">
      <Tiles3D
        rows={Array.from({ length: Math.ceil(cfg.boxes.length / 4) }, (_, r) => ({
          id: String(r),
          cells: cfg.boxes.slice(r * 4, r * 4 + 4).map((syl, j) => ({ id: String(r * 4 + j + 1), text: `${r * 4 + j + 1} · ${syl}` })),
        }))}
        look={(_, n) => ({ on: lit.has(Number(n)) })}
        onCell={build ? (_, n) => play.act((w) => ({ ...w, seqs: { ...w.seqs, [w.active]: [...(w.seqs[w.active] ?? []), Number(n)] } })) : undefined}
        readOnly={readOnly}
        cell={[1.5, 0.85]}
        badge={build ? "3D board · tap boxes in order" : "3D board · join a row to light its boxes"}
      />
    </motion.div>
  );

  if (build) {
    return (
      <Workbench title={cfg.title} task={cfg.task} play={play} question={props.question} three>
        {board}
        <div className="flex flex-col lg:flex-row gap-5 items-start">
          {grid}
          <div className="flex-1 w-full space-y-3">
            {(cfg.asks ?? []).map((a) => {
              const seq = world.seqs[a.id] ?? [];
              const active = world.active === a.id;
              return (
                <motion.div
                  key={a.id}
                  variants={rise}
                  role="button"
                  tabIndex={0}
                  onClick={() => !readOnly && play.set((w) => ({ ...w, active: a.id }))}
                  onKeyDown={(e) => e.key === "Enter" && !readOnly && play.set((w) => ({ ...w, active: a.id }))}
                  className="rounded-2xl border-2 px-4 py-3 cursor-pointer"
                  style={{ borderColor: active ? C.blue : C.line, background: active ? C.blueSoft : "#fff" }}
                >
                  <Label>{a.label}{active ? " · tap boxes now" : ""}</Label>
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <motion.p key={seq.join()} initial={{ opacity: 0.4 }} animate={{ opacity: 1 }} className="font-mono text-2xl font-bold tracking-wide" style={{ color: seq.length ? C.blue : C.muted }}>
                        {seq.length ? word(cfg.boxes, seq) : "—"}
                      </motion.p>
                      <p className="text-sm" style={{ color: C.muted }}>Boxes: {seq.length ? seq.join(", ") : "none yet"}</p>
                    </div>
                    <button
                      type="button"
                      disabled={readOnly || !seq.length}
                      onClick={(e) => {
                        e.stopPropagation();
                        play.act((w) => ({ ...w, seqs: { ...w.seqs, [a.id]: seq.slice(0, -1) } }));
                      }}
                      className="h-11 px-3 rounded-xl border inline-flex items-center gap-1.5 text-sm font-semibold disabled:opacity-40"
                      style={{ borderColor: "#D0D5DD" }}
                    >
                      <Delete className="w-4 h-4" /> Remove last
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </Workbench>
    );
  }

  return (
    <Workbench title={cfg.title} task={cfg.task} play={play} question={props.question} three>
      {board}
      <div className="flex flex-col lg:flex-row gap-5 items-start">
        {grid}
        <div className="flex-1 w-full space-y-2.5">
          {(cfg.rows ?? []).map((r) => {
            const nums = r.boxes.split(",").map(Number);
            const joined = world.joined[r.opt];
            return (
              <motion.div key={r.opt} variants={rise} className="rounded-2xl border px-4 py-3 space-y-2" style={{ borderColor: C.line }}>
                <p className="text-[15px] leading-snug"><strong className="mr-1.5">{r.opt}</strong>{r.label} · <span style={{ color: C.muted }}>boxes {nums.join(", ")}</span></p>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  {joined ? (
                    <span className="font-mono text-xl font-bold" style={{ color: C.blue }} aria-label={word(cfg.boxes, nums)}>
                      {nums.map((n, k) => (
                        <motion.span key={n} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ ...spring, delay: k * 0.12 }}>
                          {cfg.boxes[n - 1]}
                        </motion.span>
                      ))}
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={readOnly}
                      onClick={() => {
                        setFlash(nums);
                        setTimeout(() => setFlash([]), 700);
                        play.act((w) => ({ ...w, joined: { ...w.joined, [r.opt]: true } }));
                      }}
                      className="h-11 px-4 rounded-xl border-2 text-[15px] font-bold"
                      style={{ borderColor: C.ink }}
                    >
                      Join boxes {nums.join(" + ")}
                    </button>
                  )}
                  <Toggle
                    name={`${props.questionId}-${r.opt}`}
                    labels={["Fits", "Doesn't fit"]}
                    value={world.fit[r.opt]}
                    disabled={readOnly || !joined}
                    onPick={(i) => play.act((w) => ({ ...w, fit: { ...w.fit, [r.opt]: i } }))}
                  />
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </Workbench>
  );
}
