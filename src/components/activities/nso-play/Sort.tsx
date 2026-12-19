"use client";

import React, { useCallback, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Scissors } from "lucide-react";
import type { ActivityComponentProps } from "../kit/types";
import type { Derived } from "../imo6a-play/engine";
import { C, Chip, Label, Workbench, Zone, cfgOf, ease, rise, spring, useNso } from "./Shell";
import type { Item, SortCfg } from "./types";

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

/** A fruit cut across: a pale disc with its seeds laid round the centre. */
function CrossSection({ seeds }: { seeds: number }) {
  const dots = Array.from({ length: seeds }, (_, i) => {
    const rings = seeds > 12 ? 3 : 1;
    const perRing = Math.ceil(seeds / rings);
    const ring = Math.floor(i / perRing);
    const a = ((i % perRing) / perRing) * 2 * Math.PI + ring * 0.4;
    const r = rings > 1 ? 10 + ring * 8.5 : 13;
    return { x: 40 + Math.cos(a) * r, y: 40 + Math.sin(a) * r, rot: (a * 180) / Math.PI };
  });
  return (
    <svg viewBox="0 0 80 80" className="w-[84px] h-[72px]" role="img" aria-label={`Cut fruit showing ${seeds} seeds`}>
      <circle cx="40" cy="40" r="36" fill="#FDF6E3" stroke={C.ink} strokeWidth="2" />
      <circle cx="40" cy="40" r="31" fill="none" stroke="#E7D9B5" strokeWidth="1.5" />
      {dots.map((d, i) => (
        <motion.ellipse
          key={i}
          cx={d.x}
          cy={d.y}
          rx="2.4"
          ry="4"
          fill={C.ink}
          transform={`rotate(${d.rot} ${d.x} ${d.y})`}
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ ...spring, delay: 0.15 + i * 0.012 }}
        />
      ))}
    </svg>
  );
}

export default function NsoSort(props: ActivityComponentProps) {
  const cfg = cfgOf<SortCfg>(props.question);
  const options = props.question?.multipleChoiceConfig?.options ?? [];
  const qid = props.questionId;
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

  const card = (it: Item, small = false) => {
    const needsCut = !!seeds && !world.cut[it.id];
    return (
      <Chip
        key={it.id}
        layoutId={`${qid}-${it.id}`}
        label={it.label}
        pic={it.pic}
        caption={it.caption}
        size={small ? "sm" : "md"}
        selected={held === it.id}
        placed={world.place[it.id] !== undefined}
        disabled={readOnly || needsCut}
        onClick={() => setHeld((h) => (h === it.id ? null : it.id))}
      />
    );
  };

  const tray = cfg.items.filter((it) => world.place[it.id] === undefined);

  return (
    <Workbench
      title={cfg.title}
      task={cfg.task}
      play={play}
      question={props.question}
      status={held ? `Holding “${cfg.items.find((i) => i.id === held)?.label}”. Now tap a box.` : undefined}
    >
      <motion.div variants={rise} className="mb-4">
        <Label>Cards</Label>
        <div
          className="min-h-[56px] rounded-2xl p-2 flex flex-wrap gap-2.5 items-start"
          style={{ background: held && world.place[held] !== undefined ? C.blueSoft : "transparent" }}
          onClick={() => world.place[held ?? ""] !== undefined && placeIn(undefined)}
        >
          <AnimatePresence initial={false}>
            {tray.map((it) => (
              <motion.div key={it.id} layout className="flex flex-col items-center gap-1.5" exit={{ opacity: 0, transition: { duration: 0.15 } }}>
                {card(it)}
                {seeds && (
                  <div className="flex flex-col items-center gap-1">
                    <AnimatePresence mode="wait">
                      {world.cut[it.id] ? (
                        <motion.div key="cut" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4, ease }}>
                          <CrossSection seeds={seeds[it.id] ?? 0} />
                        </motion.div>
                      ) : (
                        <motion.button
                          key="knife"
                          type="button"
                          disabled={readOnly}
                          onClick={() => play.act((w) => ({ ...w, cut: { ...w.cut, [it.id]: true } }))}
                          className="h-10 px-3 rounded-xl border-2 text-sm font-bold inline-flex items-center gap-1.5"
                          style={{ borderColor: C.ink, color: C.ink }}
                          whileTap={{ scale: 0.95 }}
                        >
                          <Scissors className="w-4 h-4" /> Cut open
                        </motion.button>
                      )}
                    </AnimatePresence>
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
          {!tray.length && <span className="text-[15px] self-center" style={{ color: C.muted }}>All cards are in boxes. Tap a card to move it again.</span>}
        </div>
      </motion.div>

      <div className={`grid gap-3 ${cfg.bins.length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
        {cfg.bins.map((b, i) => (
          <Zone key={b} label={b} active={!!held} onPlace={() => placeIn(i)} disabled={readOnly} empty="Empty">
            {cfg.items.filter((it) => world.place[it.id] === i).map((it) => (
              <div key={it.id} className="flex flex-col items-center gap-1">
                {card(it, true)}
                {seeds && world.cut[it.id] && <CrossSection seeds={seeds[it.id] ?? 0} />}
              </div>
            ))}
          </Zone>
        ))}
      </div>
    </Workbench>
  );
}
