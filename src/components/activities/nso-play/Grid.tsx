"use client";

import React, { useCallback, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import type { ActivityComponentProps } from "../kit/types";
import type { Derived } from "../imo6a-play/engine";
import { C, Label, Workbench, cfgOf, ease, rise, useNso } from "./Shell";
import type { GridCfg } from "./types";
import { Tiles3D } from "./Tiles3D";

/** Found words keyed "r1,c1-r2,c2"; each carries a tag index (tag mode) or a clue letter (missing mode). */
type World = { found: Record<string, { tag?: number; desc?: string }> };

const CELL = 44;
const parse = (k: string) => k.split("-").map((p) => p.split(",").map(Number)) as [[number, number], [number, number]];

export function wordAt(rows: string[], k: string) {
  const [[r1, c1], [r2, c2]] = parse(k);
  let s = "";
  for (let r = r1, c = c1; r <= r2 && c <= c2; r1 === r2 ? c++ : r++) s += rows[r][c];
  return s;
}

export function deriveGrid(cfg: GridCfg, w: World): Derived {
  const keys = Object.keys(w.found);
  if (!keys.length) return { note: "Find a word: tap its first letter, then its last letter." };
  if (cfg.mode === "tag") {
    const tags = cfg.tags ?? [];
    const untagged = keys.filter((k) => w.found[k].tag === undefined).length;
    if (untagged) return { note: `Say what each word gives (${untagged} left).` };
    const counts = tags.map((_, i) => keys.filter((k) => w.found[k].tag === i).length);
    const opt = (Object.entries(cfg.table ?? {}) as [string, string][]).find(([, v]) => v === counts.join("|"))?.[0];
    return { value: tags.map((t, i) => `${t}: ${counts[i]}`).join(", "), optionId: opt };
  }
  const descs = cfg.descs ?? [];
  const unmatched = keys.filter((k) => !w.found[k].desc).length;
  if (unmatched) return { note: `Match each word to a clue (${unmatched} left).` };
  const missing = descs.filter((d) => !keys.some((k) => w.found[k].desc === d.opt));
  if (missing.length === 1) return { value: `No word in the grid for: ${missing[0].text}`, optionId: missing[0].opt };
  return { value: `${missing.length} clues have no word yet`, note: "Keep searching until only one clue is left without a word." };
}

export default function NsoGrid(props: ActivityComponentProps) {
  const cfg = cfgOf<GridCfg>(props.question);
  const derive = useCallback((w: World) => deriveGrid(cfg, w), [cfg]);
  const play = useNso<World>(props, { found: {} }, derive);
  const [start, setStart] = useState<[number, number] | null>(null);
  const { world, readOnly } = play;
  const rows = cfg.rows;
  const W = rows[0].length * CELL;
  const H = rows.length * CELL;

  const tapCell = (r: number, c: number) => {
    if (readOnly) return;
    if (!start) return setStart([r, c]);
    const [r0, c0] = start;
    const ok = (r === r0 && c > c0) || (c === c0 && r > r0);
    if (!ok) return setStart([r, c]);
    const k = `${r0},${c0}-${r},${c}`;
    setStart(null);
    if (!world.found[k]) play.act((w) => ({ found: { ...w.found, [k]: {} } }));
  };

  const keys = Object.keys(world.found);

  return (
    <Workbench
      title={cfg.title}
      task={cfg.task}
      play={play}
      question={props.question}
      three
      status={start ? `First letter “${rows[start[0]][start[1]]}” chosen. Now tap the last letter.` : undefined}
    >
      <motion.div variants={rise} className="mb-4">
        <Tiles3D
          rows={rows.map((row, r) => ({ id: String(r), cells: row.split("").map((ch, c) => ({ id: String(c), text: ch })) }))}
          look={(r, c) => ({ on: start?.[0] === Number(r) && start?.[1] === Number(c) })}
          onCell={(r, c) => tapCell(Number(r), Number(c))}
          bars={keys.map((k) => parse(k))}
          readOnly={readOnly}
          cell={[0.7, 0.7]}
          badge="3D board · tap the first letter, then the last"
        />
      </motion.div>
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        <motion.div variants={rise} className="overflow-x-auto max-w-full">
          <div className="relative" style={{ width: W, height: H }}>
            <svg width={W} height={H} className="absolute inset-0 pointer-events-none" aria-hidden>
              <AnimatePresence>
                {keys.map((k) => {
                  const [[r1, c1], [r2, c2]] = parse(k);
                  const x1 = c1 * CELL + CELL / 2, y1 = r1 * CELL + CELL / 2, x2 = c2 * CELL + CELL / 2, y2 = r2 * CELL + CELL / 2;
                  return (
                    <motion.line
                      key={k}
                      x1={x1} y1={y1} x2={x2} y2={y2}
                      stroke={C.blue} strokeOpacity={0.22} strokeWidth={CELL - 10} strokeLinecap="round"
                      initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} exit={{ opacity: 0 }}
                      transition={{ duration: 0.45, ease }}
                    />
                  );
                })}
              </AnimatePresence>
            </svg>
            <div className="grid relative border-2" style={{ gridTemplateColumns: `repeat(${rows[0].length}, ${CELL}px)`, borderColor: C.ink }} role="grid" aria-label="Word grid">
              {rows.map((row, r) =>
                row.split("").map((ch, c) => {
                  const isStart = start?.[0] === r && start?.[1] === c;
                  return (
                    <button
                      key={`${r}-${c}`}
                      type="button"
                      disabled={readOnly}
                      onClick={() => tapCell(r, c)}
                      aria-label={`Row ${r + 1}, column ${c + 1}: ${ch}`}
                      className="font-mono text-lg font-bold border"
                      style={{ width: CELL, height: CELL, borderColor: C.line, color: isStart ? "#fff" : C.ink, background: isStart ? C.blue : "transparent" }}
                    >
                      {ch}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </motion.div>

        <motion.div variants={rise} className="flex-1 w-full min-w-0">
          <Label>Words you found</Label>
          {!keys.length && <p className="text-[15px]" style={{ color: C.muted }}>None yet.</p>}
          <ul className="space-y-2">
            <AnimatePresence initial={false}>
              {keys.map((k) => {
                const f = world.found[k];
                return (
                  <motion.li
                    key={k}
                    layout
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 16, transition: { duration: 0.15 } }}
                    className="rounded-2xl border px-3 py-2 space-y-2"
                    style={{ borderColor: C.line }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-lg font-bold" style={{ color: C.blue }}>{wordAt(rows, k)}</span>
                      <button
                        type="button"
                        aria-label={`Remove ${wordAt(rows, k)}`}
                        disabled={readOnly}
                        onClick={() => play.act((w) => { const found = { ...w.found }; delete found[k]; return { found }; })}
                        className="w-11 h-11 grid place-items-center rounded-xl hover:bg-slate-100"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    {cfg.mode === "tag" ? (
                      <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="What does it give?">
                        {[...(cfg.tags ?? []), "Neither"].map((t, i, all) => {
                          const v = i === all.length - 1 ? -1 : i;
                          const on = f.tag === v;
                          return (
                            <button
                              key={t}
                              type="button"
                              role="radio"
                              aria-checked={on}
                              disabled={readOnly}
                              onClick={() => play.act((w) => ({ found: { ...w.found, [k]: { tag: v } } }))}
                              className="h-10 px-3 rounded-lg border-2 text-sm font-bold"
                              style={{ borderColor: on ? C.blue : C.line, background: on ? C.blue : "#fff", color: on ? "#fff" : C.ink }}
                            >
                              {t}
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <select
                        value={f.desc ?? ""}
                        disabled={readOnly}
                        onChange={(e) => play.act((w) => ({ found: { ...w.found, [k]: { desc: e.target.value } } }))}
                        className="w-full h-11 rounded-xl border px-2 text-[15px] bg-white"
                        style={{ borderColor: C.line }}
                        aria-label={`Which clue is ${wordAt(rows, k)}?`}
                      >
                        <option value="">Which clue is it?</option>
                        {(cfg.descs ?? []).map((d) => (
                          <option key={d.opt} value={d.opt}>{d.opt}. {d.text}</option>
                        ))}
                        <option value="-">None of the clues</option>
                      </select>
                    )}
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
        </motion.div>
      </div>
    </Workbench>
  );
}
