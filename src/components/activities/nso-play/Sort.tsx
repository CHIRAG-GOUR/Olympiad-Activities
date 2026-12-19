"use client";

import React, { useCallback, useState } from "react";
import { motion } from "framer-motion";
import { Scissors } from "lucide-react";
import type { ActivityComponentProps } from "../kit/types";
import type { Derived } from "../imo6a-play/engine";
import { C, Label, Workbench, cfgOf, picUrl, rise, useNso } from "./Shell";
import { Board3D, type Tile3D } from "./Board3D";
import type { SortCfg } from "./types";

interface World {
  place: Record<string, number>;
  cut: Record<string, boolean>;
}

export function deriveSort(cfg: SortCfg, options: { id: string; text: string }[], w: World): Derived {
  const { items, bins, rule } = cfg;
  const placed = items.filter((it) => w.place[it.id] !== undefined);
  if (placed.length < items.length) {
    return { note: `Put every card in a box (${placed.length} of ${items.length} done).` };
  }
  const inBin = (b: number) => items.filter((it) => w.place[it.id] === b);

  if (rule.type === "count") {
    const n = inBin(rule.bin).length;
    const opt = options.find((o) => o.text.trim() === String(n))?.id;
    return { value: `${n} in “${bins[rule.bin]}”`, optionId: opt, result: { count: n } };
  }
  if (rule.type === "inBin") {
    const here = inBin(rule.bin);
    if (here.length === 1) return { value: `${here[0].label} is the only one in “${bins[rule.bin]}”`, optionId: here[0].opt };
    return {
      value: here.length ? `${here.length} cards are in “${bins[rule.bin]}”` : `No card is in “${bins[rule.bin]}”`,
      note: "One card on its own there would point to one option.",
    };
  }
  if (rule.type === "odd") {
    const used = bins.map((_, b) => inBin(b)).filter((g) => g.length);
    const lone = used.length === 2 ? used.find((g) => g.length === 1) : undefined;
    if (lone && items.length > 2) return { value: `${lone[0].label} is the odd one out`, optionId: lone[0].opt };
    return { value: "No card stands alone", note: "The odd one out is the card that ends up on its own." };
  }
  if (rule.type === "where") {
    const it = items.find((x) => x.label === rule.item);
    const b = it ? w.place[it.id] : undefined;
    if (b === undefined) return {};
    return { value: `${rule.item} is in “${bins[b]}”`, optionId: "ABCD"[b] };
  }
  if (rule.type === "split") {
    const binOf = (label: string) => w.place[items.find((x) => x.label === label)?.id ?? ""];
    const fits = (Object.entries(rule.table) as [string, string][]).filter(([, v]) => {
      const [x, y] = v.split("|");
      return binOf(x) === 0 && binOf(y) === 1;
    });
    if (fits.length === 1) {
      const [x, y] = fits[0][1].split("|");
      return { value: `${x} is in “${bins[0]}” and ${y} is in “${bins[1]}”`, optionId: fits[0][0] };
    }
    return { value: `${inBin(0).length} in “${bins[0]}”, ${inBin(1).length} in “${bins[1]}”`, note: fits.length ? "More than one option fits." : "No option's pair fits your boxes." };
  }
  const here = new Set(inBin(rule.bin).map((it) => it.label));
  if (rule.type === "set") {
    const list = [...here].sort().join("|");
    const opt = (Object.entries(rule.table) as [string, string][]).find(([, v]) => v.split("|").sort().join("|") === list)?.[0];
    return {
      value: here.size ? `In “${bins[rule.bin]}”: ${inBin(rule.bin).map((it) => it.label).join(", ")}` : `Nothing is in “${bins[rule.bin]}”`,
      optionId: opt,
    };
  }
  const fits = (Object.entries(rule.table) as [string, string][]).filter(([, pair]) => pair.split("|").every((x) => here.has(x)));
  if (fits.length === 1) {
    const [a, b] = fits[0][1].split("|");
    return { value: `${a} and ${b} are both in “${bins[rule.bin]}”`, optionId: fits[0][0] };
  }
  return {
    value: `${here.size} in “${bins[rule.bin]}”`,
    note: fits.length ? "More than one option fits these boxes." : "No option has both its words in that box.",
  };
}

export default function NsoSort(props: ActivityComponentProps) {
  const cfg = cfgOf<SortCfg>(props.question);
  const options = props.question?.multipleChoiceConfig?.options ?? [];
  const derive = useCallback((w: World) => deriveSort(cfg, options, w), [cfg, options]);
  const play = useNso<World>(props, { place: {}, cut: {} }, derive);
  const [held, setHeld] = useState<string | null>(null);
  const { world, readOnly } = play;
  const seeds = cfg.seeds;

  const placeIn = (bin: number | undefined) => {
    if (!held || readOnly) return;
    play.act((w) => {
      const place = { ...w.place };
      if (bin === undefined) delete place[held];
      else place[held] = bin;
      return { ...w, place };
    });
    setHeld(null);
  };

  const tiles: Tile3D[] = cfg.items.map((it) => ({
    id: it.id,
    label: it.label,
    pic: it.pic,
    caption: it.caption,
    seeds: seeds && world.cut[it.id] ? seeds[it.id] ?? 0 : undefined,
  }));
  const at = Object.fromEntries(cfg.items.map((it) => [it.id, world.place[it.id] === undefined ? undefined : String(world.place[it.id])]));
  const pick = (id: string) => {
    if (readOnly) return;
    if (seeds && !world.cut[id]) return;
    setHeld((h) => (h === id ? null : id));
  };

  return (
    <Workbench
      title={cfg.title}
      task={cfg.task}
      play={play}
      question={props.question}
      three
      status={held ? `Holding “${cfg.items.find((i) => i.id === held)?.label}”. Now tap a crate.` : undefined}
    >
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
        <motion.div variants={rise}>
          <Board3D
            tiles={tiles}
            stations={cfg.bins.map((b, i) => ({ id: String(i), label: b }))}
            at={at}
            held={held}
            readOnly={readOnly}
            onTile={pick}
            onStation={(id) => placeIn(id === null ? undefined : Number(id))}
            badge={seeds ? "3D table · cut a fruit open, then sort it" : "3D table · tap a card, then a crate"}
          />
        </motion.div>

        <motion.div variants={rise} className="space-y-3">
          <div className="rounded-2xl border p-3" style={{ borderColor: C.line }}>
            <Label>Cards</Label>
            <div className="flex flex-wrap gap-2">
              {cfg.items.map((it) => {
                const needsCut = !!seeds && !world.cut[it.id];
                const where = world.place[it.id];
                return (
                  <div key={it.id} className="flex items-center gap-1">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.95 }}
                      disabled={readOnly || needsCut}
                      aria-pressed={held === it.id}
                      onClick={() => pick(it.id)}
                      className="min-h-[44px] px-3 rounded-xl border-2 bg-white text-[15px] font-semibold inline-flex items-center gap-2 disabled:opacity-60"
                      style={{ borderColor: held === it.id || where !== undefined ? C.blue : C.ink, color: where !== undefined ? C.blue : C.ink }}
                    >
                      {it.pic && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={picUrl(it.pic)} alt="" className="h-8 w-9 object-contain" draggable={false} />
                      )}
                      {it.caption ?? it.label}
                    </motion.button>
                    {needsCut && (
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.95 }}
                        disabled={readOnly}
                        onClick={() => play.act((w) => ({ ...w, cut: { ...w.cut, [it.id]: true } }))}
                        className="h-11 px-2.5 rounded-xl border-2 text-sm font-bold inline-flex items-center gap-1"
                        style={{ borderColor: C.ink, color: C.ink }}
                        aria-label={`Cut open ${it.label}`}
                      >
                        <Scissors className="w-4 h-4" /> Cut
                      </motion.button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
          <div className="rounded-2xl border p-3 space-y-2" style={{ borderColor: C.line }}>
            <Label>Crates</Label>
            {cfg.bins.map((b, i) => {
              const n = cfg.items.filter((it) => world.place[it.id] === i).length;
              return (
                <button
                  key={b}
                  type="button"
                  disabled={readOnly || !held}
                  onClick={() => placeIn(i)}
                  className="w-full min-h-[44px] px-3 rounded-xl border-2 text-left text-[15px] font-semibold flex items-center justify-between gap-2 disabled:cursor-default"
                  style={{ borderColor: held ? C.blue : C.line, background: held ? C.blueSoft : "#fff", color: C.ink }}
                >
                  <span>{b}</span>
                  <span className="text-sm font-bold" style={{ color: C.muted }}>{n}</span>
                </button>
              );
            })}
            {held && world.place[held] !== undefined && (
              <button type="button" onClick={() => placeIn(undefined)} className="w-full min-h-[44px] rounded-xl border-2 text-[15px] font-semibold" style={{ borderColor: C.line, color: C.muted }}>
                Back to the table
              </button>
            )}
          </div>
        </motion.div>
      </div>
    </Workbench>
  );
}
