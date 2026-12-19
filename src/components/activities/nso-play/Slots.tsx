"use client";

import React, { useCallback, useState } from "react";
import { motion } from "framer-motion";
import type { ActivityComponentProps } from "../kit/types";
import type { Derived } from "../imo6a-play/engine";
import { C, Chip, Label, Workbench, cfgOf, picUrl, rise, spring, useNso } from "./Shell";
import type { SlotsCfg } from "./types";
import { Board3D } from "./Board3D";

type World = { fill: Record<string, string> };

export function deriveSlots(cfg: SlotsCfg, w: World): Derived {
  const { slots, rule, tiles } = cfg;
  const done = slots.filter((s) => w.fill[s.id]).length;
  if (done < slots.length) return { note: `Fill every space (${done} of ${slots.length} done).` };
  const name = (id: string) => tiles.find((t) => t.id === id)?.label ?? id;
  const vals = slots.map((s) => w.fill[s.id]);

  if (rule.type === "sameAsGiven") {
    const rows = [...new Set(slots.map((s) => s.row ?? ""))];
    const rowVals = (r: string) => slots.filter((s) => s.row === r).map((s) => w.fill[s.id]).join("|");
    const given = rowVals(rule.given);
    const same = rows.filter((r) => r !== rule.given && rowVals(r) === given);
    const pair = given.split("|").map(name).join(" : ");
    if (same.length === 1) return { value: `Only pair ${same[0]} is ${pair}, like the box`, optionId: same[0] };
    return { value: `The box is ${pair}`, note: same.length ? `Pairs ${same.join(", ")} all match it.` : "No pair matches the box." };
  }

  if (rule.type === "agrees") {
    const ok = (Object.entries(rule.table) as [string, string][]).filter(([, v]) => {
      const [slot, tile] = v.split("=");
      return w.fill[slot] === tile;
    });
    const value = slots.map((s) => `${s.label}: ${name(w.fill[s.id])}`).join(", ");
    if (ok.length === 1) return { value, optionId: ok[0][0] };
    return { value, note: ok.length ? `Options ${ok.map(([o]) => o).join(", ")} all agree with you.` : "None of the printed matches agrees with yours." };
  }
  if (rule.type === "pairEqual") {
    const rows = [...new Set(slots.map((s) => s.row ?? ""))];
    const same = rows.filter((r) => {
      const v = slots.filter((s) => s.row === r).map((s) => w.fill[s.id]);
      return v.length === 2 && v[0] === v[1];
    });
    const value = rows.map((r) => slots.filter((s) => s.row === r).map((s) => `${s.label} (${name(w.fill[s.id])})`).join(" : ")).join(" · ");
    if (same.length === 1) {
      const both = name(w.fill[slots.find((s) => s.row === same[0])!.id]);
      return { value: `Only pair ${same[0]} has the same on both sides: ${both}`, optionId: same[0] };
    }
    return { value, note: same.length ? `Pairs ${same.join(", ")} all match.` : "No pair matches." };
  }

  const key = vals.join("|");
  const value =
    cfg.variant === "sentence" && cfg.text
      ? cfg.text.replace(/\{(\w+)\}/g, (_, id) => name(w.fill[id]).toLowerCase())
      : cfg.variant === "steps"
        ? slots.map((s) => `${s.label}: ${name(w.fill[s.id])}`).join(", ")
        : slots.map((s) => `${s.id}: ${name(w.fill[s.id])}`).join(", ");
  const opt =
    rule.type === "lookup" ? rule.table[key] : (Object.entries(rule.table) as [string, string][]).find(([, v]) => v === key)?.[0];
  return { value, optionId: opt };
}

export default function NsoSlots(props: ActivityComponentProps) {
  const cfg = cfgOf<SlotsCfg>(props.question);
  const qid = props.questionId;
  const derive = useCallback((w: World) => deriveSlots(cfg, w), [cfg]);
  const play = useNso<World>(props, { fill: {} }, derive);
  const [held, setHeld] = useState<{ tile: string; from?: string } | null>(null);
  const { world, readOnly } = play;
  const label = (id: string) => cfg.tiles.find((t) => t.id === id)?.label ?? id;
  const used = new Set(Object.values(world.fill));

  const tapSlot = (slot: string) => {
    if (readOnly) return;
    if (held) {
      play.act((w) => {
        const fill = { ...w.fill };
        if (held.from && held.from !== slot) delete fill[held.from];
        if (!cfg.reuse) for (const [k, v] of Object.entries(fill)) if (v === held.tile && k !== slot) delete fill[k];
        fill[slot] = held.tile;
        return { fill };
      });
      setHeld(null);
    } else if (world.fill[slot]) {
      setHeld({ tile: world.fill[slot], from: slot });
    }
  };

  const returnToTray = () => {
    if (!held?.from || readOnly) return setHeld(null);
    play.act((w) => {
      const fill = { ...w.fill };
      delete fill[held.from!];
      return { fill };
    });
    setHeld(null);
  };

  const slot = (id: string, wide?: boolean) => {
    const t = world.fill[id];
    const isHeld = held?.from === id;
    return (
      <motion.button
        type="button"
        layout
        onClick={() => tapSlot(id)}
        disabled={readOnly}
        aria-label={t ? `${label(t)} in space ${id}` : `Empty space ${id}`}
        className={`inline-flex items-center justify-center align-middle rounded-xl border-2 h-11 px-3 text-[16px] font-bold ${wide ? "min-w-[150px]" : "min-w-[110px]"}`}
        style={{
          borderStyle: t ? "solid" : "dashed",
          borderColor: isHeld || held ? C.blue : t ? C.blue : "#98A2B3",
          background: held ? C.blueSoft : "#fff",
          color: t ? C.blue : C.muted,
        }}
        whileTap={{ scale: 0.96 }}
      >
        {t ? (
          <motion.span key={t} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={spring}>
            {label(t)}
          </motion.span>
        ) : (
          <span className="font-semibold text-[15px]">{cfg.variant === "sentence" ? "____" : "Drop here"}</span>
        )}
      </motion.button>
    );
  };

  const tray = cfg.tiles.filter((t) => cfg.reuse || !used.has(t.id) || held?.tile === t.id);

  // On the 3D table a card used in several spaces shows one copy per space.
  const slotOf = (tile: string) => Object.keys(world.fill).find((k) => world.fill[k] === tile);
  const tiles3 = cfg.reuse
    ? [...cfg.tiles.map((t) => ({ id: `t:${t.id}`, label: t.label })), ...Object.entries(world.fill).map(([k, t]) => ({ id: `@${k}`, label: label(t) }))]
    : cfg.tiles.map((t) => ({ id: t.id, label: t.label }));
  const at3: Record<string, string | undefined> = cfg.reuse
    ? Object.fromEntries(Object.keys(world.fill).map((k) => [`@${k}`, k]))
    : Object.fromEntries(cfg.tiles.map((t) => [t.id, slotOf(t.id)]));
  const tapTile3 = (id: string) => {
    if (readOnly) return;
    if (id.startsWith("@")) return tapSlot(id.slice(1));
    const tile = id.startsWith("t:") ? id.slice(2) : id;
    const from = cfg.reuse ? undefined : slotOf(tile);
    if (held && from && !(held.tile === tile)) return tapSlot(from);
    setHeld((h) => (h?.tile === tile ? null : { tile, from }));
  };

  let body: React.ReactNode;
  if (cfg.variant === "sentence" && cfg.text) {
    const parts = cfg.text.split(/(\{\w+\})/);
    body = (
      <motion.p variants={rise} className="text-[19px] leading-[2.6] rounded-2xl border px-5 py-3" style={{ borderColor: C.line }}>
        {parts.map((p, i) => {
          const m = /^\{(\w+)\}$/.exec(p);
          return m ? <React.Fragment key={i}>{slot(m[1])}</React.Fragment> : <span key={i}>{p}</span>;
        })}
      </motion.p>
    );
  } else if (cfg.variant === "chart") {
    body = (
      <motion.div variants={rise} className="flex flex-col items-center">
        <div className="rounded-xl border-2 px-6 py-3 text-[17px] font-bold" style={{ borderColor: C.ink }}>{cfg.text}</div>
        <svg width="320" height="34" viewBox="0 0 320 34" aria-hidden className="max-w-full">
          <path d="M160 0 V14 M70 14 H250 M70 14 V34 M250 14 V34" stroke={C.ink} strokeWidth="2" fill="none" />
        </svg>
        <div className="grid grid-cols-2 gap-6 sm:gap-24">
          {cfg.slots.map((s) => (
            <div key={s.id} className="flex flex-col items-center gap-2">
              <div className="rounded-xl border-2 px-5 py-2 text-[16px] font-semibold" style={{ borderColor: C.ink }}>{s.label}</div>
              <div className="w-0.5 h-5" style={{ background: C.ink }} />
              <div className="flex items-center gap-2">
                <span className="font-display font-extrabold text-lg">{s.id}</span>
                {slot(s.id)}
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    );
  } else if (cfg.variant === "steps") {
    body = (
      <motion.div variants={rise} className="flex items-end justify-center gap-3 sm:gap-6 pt-2">
        {cfg.slots.map((s, i) => (
          <div key={s.id} className="flex flex-col items-center gap-2">
            {slot(s.id)}
            <motion.div
              className="w-24 sm:w-32 rounded-t-xl border-2 border-b-0 flex items-end justify-center pb-2"
              style={{ borderColor: C.ink, background: C.ground }}
              initial={{ height: 0 }}
              animate={{ height: 50 + i * 55 }}
              transition={{ ...spring, delay: 0.1 * i }}
            >
              <span className="text-sm font-bold" style={{ color: C.muted }}>{s.label}</span>
            </motion.div>
          </div>
        ))}
      </motion.div>
    );
  } else {
    // match and pairs: one row per label
    const rows = cfg.variant === "pairs" ? [...new Set(cfg.slots.map((s) => s.row ?? ""))] : cfg.slots.map((s) => s.id);
    body = (
      <div className="space-y-2.5">
        {rows.map((r) => {
          const here = cfg.variant === "pairs" ? cfg.slots.filter((s) => s.row === r) : cfg.slots.filter((s) => s.id === r);
          const isGiven = cfg.rule.type === "sameAsGiven" && r === cfg.rule.given;
          return (
            <motion.div
              key={r}
              variants={rise}
              className="flex flex-wrap items-center gap-3 rounded-2xl border px-4 py-2.5"
              style={{ borderColor: isGiven ? C.ink : C.line, background: isGiven ? C.ground : "#fff" }}
            >
              {cfg.variant === "pairs" && (
                <span className="font-display font-extrabold w-16 shrink-0">{isGiven ? "The box" : r}</span>
              )}
              {here.map((s, i) => (
                <React.Fragment key={s.id}>
                  {i > 0 && <span className="text-xl font-bold">:</span>}
                  <span className="inline-flex items-center gap-2">
                    {s.pic && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={picUrl(s.pic)} alt="The two plants in the box" className="h-14 w-auto rounded-lg border" style={{ borderColor: C.line }} />
                    )}
                    {!s.pic && <span className="text-[16px] font-semibold min-w-[96px]">{s.label}</span>}
                    {s.pic && <span className="text-sm" style={{ color: C.muted }}>{s.label}</span>}
                    {slot(s.id, cfg.variant === "match")}
                  </span>
                </React.Fragment>
              ))}
            </motion.div>
          );
        })}
      </div>
    );
  }

  return (
    <Workbench
      title={cfg.title}
      task={cfg.task}
      play={play}
      question={props.question}
      three
      status={held ? `Holding “${label(held.tile)}”. Tap a space.` : undefined}
    >
      <motion.div variants={rise} className="mb-4">
        <Board3D
          tiles={tiles3}
          stations={cfg.slots.map((s) => ({
            id: s.id,
            label: cfg.variant === "pairs" ? `${s.row ?? ""} · ${s.label}` : cfg.variant === "chart" ? `${s.id}: ${s.label}` : s.label || s.id,
          }))}
          at={at3}
          held={held ? (held.from && cfg.reuse ? `@${held.from}` : cfg.reuse ? `t:${held.tile}` : held.tile) : null}
          readOnly={readOnly}
          onTile={tapTile3}
          onStation={(id) => (id === null ? returnToTray() : tapSlot(id))}
          single
          badge="3D table · tap a card, then its space"
        />
      </motion.div>
      <motion.div variants={rise} className="mb-4">
        <Label>Cards</Label>
        <div className="flex flex-wrap gap-2.5 rounded-2xl p-1" onClick={returnToTray}>
          {tray.map((t) => (
            <Chip
              key={t.id}
              layoutId={`${qid}-tile-${t.id}`}
              label={t.label}
              size="sm"
              selected={held?.tile === t.id && !held.from}
              disabled={readOnly}
              onClick={() => setHeld((h) => (h?.tile === t.id && !h.from ? null : { tile: t.id }))}
            />
          ))}
        </div>
      </motion.div>
      {body}
    </Workbench>
  );
}
