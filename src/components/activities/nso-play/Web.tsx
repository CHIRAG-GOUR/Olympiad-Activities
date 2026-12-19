"use client";

import React, { useCallback, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import type { ActivityComponentProps } from "../kit/types";
import type { Derived } from "../imo6a-play/engine";
import { C, Label, Toggle, Workbench, cfgOf, ease, rise, spring, useNso } from "./Shell";
import type { EffectCfg, OptId, WebCfg } from "./types";
import { Web3D } from "./Web3D";

type Node = { id: string; x: number; y: number };
const VW = 720;
const VH = 290;
/** Half box size in viewBox units; the buttons are sized from the same numbers. */
const BOX = { hw: 26, hh: 22 };
const WIDE = { hw: 66, hh: 22 };

const parseEdges = (edges: string[]) => edges.map((e) => e.split(">") as [string, string]);

/** Arrow from box a to box b, trimmed to the box edges. */
function arrow(a: Node, b: Node, box: { hw: number; hh: number }) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const t = Math.min(dx ? box.hw / Math.abs(dx) : Infinity, dy ? box.hh / Math.abs(dy) : Infinity);
  const gap = 6 / Math.hypot(dx, dy); // a little air before the arrowhead
  return { x1: a.x + dx * t, y1: a.y + dy * t, x2: b.x - dx * (t + gap), y2: b.y - dy * (t + gap) };
}

/** The web: arrows in SVG, organisms as real buttons laid over it. */
function WebFigure({
  nodes,
  edges,
  lit,
  soft,
  onTap,
  badge,
  selected,
  disabled,
  label,
  wide,
  tag,
}: {
  nodes: Node[];
  edges: [string, string][];
  /** Arrows drawn in the student's blue. */
  lit?: Set<string>;
  /** Arrows drawn in the hint amber. */
  soft?: Set<string>;
  onTap?: (id: string) => void;
  badge?: (id: string) => React.ReactNode;
  selected?: (id: string) => boolean;
  disabled?: boolean;
  label: string;
  /** Boxes sized for words (Sparrow, Caterpillar) instead of letters. */
  wide?: boolean;
  /** Word floated over a block on the 3D table (its group, or up/down). */
  tag?: (id: string) => string | undefined;
}) {
  const at = (id: string) => nodes.find((n) => n.id === id)!;
  const box = wide ? WIDE : BOX;
  return (
    <div className="space-y-3">
    <Web3D nodes={nodes} edges={edges} lit={lit} soft={soft} onTap={onTap} selected={selected} tag={tag} disabled={disabled} wide={wide} />
    <div className="relative w-full max-w-[720px] mx-auto" style={{ aspectRatio: `${VW} / ${VH}` }}>
      <svg viewBox={`0 0 ${VW} ${VH}`} className="absolute inset-0 w-full h-full" role="img" aria-label={label}>
        <defs>
          {[
            ["ink", "#98A2B3"],
            ["blue", C.blue],
            ["amber", C.amber],
          ].map(([k, c]) => (
            <marker key={k} id={`head-${k}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0 0 L10 5 L0 10 Z" fill={c} />
            </marker>
          ))}
        </defs>
        {edges.map(([a, b]) => {
          const k = `${a}>${b}`;
          const on = lit?.has(k);
          const hint = !on && soft?.has(k);
          const { x1, y1, x2, y2 } = arrow(at(a), at(b), box);
          return (
            <motion.line
              key={k}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              initial={false}
              animate={{ stroke: on ? C.blue : hint ? C.amber : "#98A2B3", strokeWidth: on ? 4 : hint ? 3 : 2 }}
              transition={{ duration: 0.25, ease }}
              markerEnd={`url(#head-${on ? "blue" : hint ? "amber" : "ink"})`}
            />
          );
        })}
      </svg>
      {nodes.map((n) => {
        const sel = selected?.(n.id);
        return (
          <motion.button
            key={n.id}
            type="button"
            disabled={disabled || !onTap}
            onClick={() => onTap?.(n.id)}
            aria-pressed={sel}
            whileTap={{ scale: 0.92 }}
            animate={{ scale: sel ? 1.08 : 1 }}
            transition={spring}
            className={`absolute min-h-11 rounded-xl border-2 font-display font-extrabold grid place-items-center ${wide ? "px-1 text-[13px] sm:text-[15px]" : "min-w-11 text-lg sm:text-xl"}`}
            style={{
              // Centred with motion's own x/y so the scale animation doesn't override it.
              left: `${(n.x / VW) * 100}%`,
              top: `${(n.y / VH) * 100}%`,
              x: "-50%",
              y: "-50%",
              width: `${((2 * box.hw) / VW) * 100}%`,
              height: `${((2 * box.hh) / VH) * 100}%`,
              borderColor: sel ? C.blue : C.ink,
              background: sel ? C.blueSoft : "#fff",
              color: C.ink,
            }}
          >
            {n.id}
            {badge && <span className="absolute -top-3 -right-3">{badge(n.id)}</span>}
          </motion.button>
        );
      })}
    </div>
    </div>
  );
}

/* ───────────── Food web: trace every chain, or name every group ───────────── */

type ChainW = { chains: string[]; path: string[] };
type TagW = { tag: Record<string, number> };
const GROUPS = ["Producer", "Herbivore", "Omnivore", "Carnivore"] as const;

export function deriveWebCount(cfg: WebCfg, opts: { id: string; text: string }[], w: ChainW): Derived {
  if (!w.chains.length) return { note: "Trace a food chain along the arrows and save it." };
  const n = w.chains.length;
  return {
    value: `${n} food ${n === 1 ? "chain" : "chains"} traced`,
    optionId: opts.find((o) => o.text.trim() === String(n))?.id,
  };
}

export function deriveWebTag(cfg: WebCfg, w: TagW): Derived {
  const done = cfg.nodes.filter((n) => w.tag[n.id] !== undefined).length;
  if (done < cfg.nodes.length) return { note: `Name the group of every organism (${done} of ${cfg.nodes.length} done).` };
  const groups = GROUPS.map((_, g) => cfg.nodes.filter((n) => w.tag[n.id] === g).map((n) => n.id).sort().join(","));
  const norm = (row: string) => row.split("|").map((g) => g.split(",").filter(Boolean).sort().join(",")).join("|");
  const key = groups.join("|");
  const opt = (Object.entries(cfg.table ?? {}) as [OptId, string][]).find(([, row]) => norm(row) === key)?.[0];
  return { value: GROUPS.map((g, i) => `${g}s: ${groups[i].replace(/,/g, ", ") || "none"}`).join(" · "), optionId: opt };
}

export function NsoWeb(props: ActivityComponentProps) {
  const cfg = cfgOf<WebCfg>(props.question);
  return cfg.mode === "tag" ? <WebTag {...props} /> : <WebCount {...props} />;
}

function WebCount(props: ActivityComponentProps) {
  const cfg = cfgOf<WebCfg>(props.question);
  const opts = props.question?.multipleChoiceConfig?.options ?? [];
  const derive = useCallback((w: ChainW) => deriveWebCount(cfg, opts, w), [cfg, opts]);
  const play = useNso<ChainW>(props, { chains: [], path: [] }, derive);
  const { world, readOnly } = play;
  const [msg, setMsg] = useState("");
  const edges = useMemo(() => parseEdges(cfg.edges), [cfg.edges]);
  const has = (a: string, b: string) => edges.some(([x, y]) => x === a && y === b);
  const isStart = (id: string) => !edges.some(([, y]) => y === id);
  const isEnd = (id: string) => !edges.some(([x]) => x === id);
  const path = world.path;
  const last = path[path.length - 1];
  const complete = path.length > 1 && isStart(path[0]) && isEnd(last);
  const lit = new Set(path.slice(1).map((id, i) => `${path[i]}>${id}`));

  const tap = (id: string) => {
    setMsg("");
    if (!path.length) return play.act((w) => ({ ...w, path: [id] }));
    if (id === last) return play.act((w) => ({ ...w, path: w.path.slice(0, -1) }));
    if (has(last, id)) return play.act((w) => ({ ...w, path: [...w.path, id] }));
    setMsg(`There is no arrow from ${last} to ${id}.`);
  };
  const save = () => {
    const key = path.join(" → ");
    if (world.chains.includes(key)) return setMsg("You have already saved this chain.");
    play.act((w) => ({ chains: [...w.chains, key], path: [] }));
  };

  const status = msg
    ? msg
    : !path.length
      ? "Tap an organism to start a chain."
      : complete
        ? "This chain is complete. Save it."
        : !isStart(path[0])
          ? `${path[0]} eats something in the web, so a chain does not start here. Tap ${path[0]} to clear it.`
          : `Tap what eats ${last}. Tap ${last} again to step back.`;

  return (
    <Workbench title={cfg.title} task={cfg.task} play={play} question={props.question} three
      status={<span aria-live="polite">{status}</span>}>
      <motion.div variants={rise} className="rounded-2xl border p-3 sm:p-4" style={{ borderColor: C.line, background: C.ground }}>
        <WebFigure nodes={cfg.nodes} edges={edges} lit={lit} onTap={tap} selected={(id) => path.includes(id)} disabled={readOnly} label="Food web with arrows from food to eater" />
      </motion.div>

      <motion.div variants={rise} className="mt-4 flex flex-wrap items-center gap-3">
        <div className="flex-1 min-h-[48px] rounded-xl px-3 flex items-center font-display font-bold text-lg" style={{ background: C.blueSoft, color: C.blue }}>
          {path.length ? path.join(" → ") : <span className="text-[15px] font-sans font-semibold" style={{ color: C.muted }}>Your chain shows here</span>}
        </div>
        <button
          type="button"
          onClick={save}
          disabled={readOnly || !complete}
          className="h-12 px-5 rounded-xl text-[15px] font-bold border-2 disabled:opacity-40"
          style={{ borderColor: C.blue, background: complete ? C.blue : "#fff", color: complete ? "#fff" : C.blue }}
        >
          Save chain
        </button>
      </motion.div>

      <div className="mt-4">
        <Label>Chains you saved ({world.chains.length})</Label>
        <ol className="mt-2 grid sm:grid-cols-2 gap-2">
          <AnimatePresence initial={false}>
            {world.chains.map((c, i) => (
              <motion.li
                key={c}
                layout
                initial={{ opacity: 0, y: 14, filter: "blur(6px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={spring}
                className="flex items-center gap-2 rounded-xl border pl-3 min-h-[44px]"
                style={{ borderColor: C.line }}
              >
                <span className="text-sm font-bold tabular-nums" style={{ color: C.muted }}>{i + 1}.</span>
                <span className="flex-1 font-semibold">{c}</span>
                <button
                  type="button"
                  disabled={readOnly}
                  aria-label={`Remove chain ${c}`}
                  onClick={() => play.act((w) => ({ ...w, chains: w.chains.filter((x) => x !== c) }))}
                  className="w-11 h-11 grid place-items-center rounded-lg"
                  style={{ color: C.muted }}
                >
                  <X className="w-4 h-4" />
                </button>
              </motion.li>
            ))}
          </AnimatePresence>
        </ol>
      </div>
    </Workbench>
  );
}

function WebTag(props: ActivityComponentProps) {
  const cfg = cfgOf<WebCfg>(props.question);
  const derive = useCallback((w: TagW) => deriveWebTag(cfg, w), [cfg]);
  const play = useNso<TagW>(props, { tag: {} }, derive);
  const { world, readOnly } = play;
  const [sel, setSel] = useState(cfg.nodes[0]?.id ?? "");
  const edges = useMemo(() => parseEdges(cfg.edges), [cfg.edges]);
  const eats = edges.filter(([, b]) => b === sel).map(([a]) => a);
  const soft = new Set(edges.filter(([, b]) => b === sel).map(([a, b]) => `${a}>${b}`));

  const pick = (g: number) => {
    play.act((w) => ({ tag: { ...w.tag, [sel]: g } }));
    const next = cfg.nodes.find((n) => n.id !== sel && world.tag[n.id] === undefined);
    if (next) setSel(next.id);
  };

  return (
    <Workbench
      title={cfg.title}
      task={cfg.task}
      play={play}
      question={props.question} three
      status={<span aria-live="polite">{eats.length ? `${sel} eats ${eats.join(", ")} (amber arrows).` : `Nothing in the web feeds ${sel}.`}</span>}
    >
      <motion.div variants={rise} className="rounded-2xl border p-3 sm:p-4" style={{ borderColor: C.line, background: C.ground }}>
        <WebFigure
          nodes={cfg.nodes}
          edges={edges}
          soft={soft}
          onTap={setSel}
          selected={(id) => id === sel}
          disabled={readOnly}
          label="Food web with arrows from food to eater"
          tag={(id) => (world.tag[id] !== undefined ? GROUPS[world.tag[id]] : undefined)}
          badge={(id) =>
            world.tag[id] !== undefined ? (
              <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={spring} className="grid place-items-center w-6 h-6 rounded-full text-[11px] font-bold text-white" style={{ background: C.blue }}>
                {GROUPS[world.tag[id]][0]}
              </motion.span>
            ) : null
          }
        />
      </motion.div>
      <motion.div variants={rise} className="mt-4 flex flex-wrap items-center gap-3">
        <span className="font-display font-extrabold text-lg">{sel} is a</span>
        <Toggle<number> name={`${props.questionId}-group-${sel}`} labels={GROUPS} value={world.tag[sel]} disabled={readOnly} onPick={pick} />
      </motion.div>
    </Workbench>
  );
}

/* ───────────── Food web: one population falls, what happens to the rest? ───────────── */

type EffectW = { dir: Record<string, number> };
const DIRS = ["up", "down", "same"] as const;
const DIR_LABEL = ["Goes up", "Goes down", "Stays same"] as const;
const DIR_MARK = ["↑", "↓", "="] as const;
/** Organisms the statements ask about, in the web's own order (food before eater). */
const asked = (cfg: EffectCfg) => cfg.nodes.map((n) => n.id).filter((id) => cfg.statements.some((s) => s.who === id));

export function deriveEffect(cfg: EffectCfg, w: EffectW): Derived {
  const who = asked(cfg);
  const done = who.filter((x) => w.dir[x] !== undefined).length;
  if (done < who.length) return { note: `Set an arrow for each one (${done} of ${who.length} done).` };
  const trues = cfg.statements.filter((s) => DIRS[w.dir[s.who]] === s.dir).map((s) => s.id);
  const opt = (Object.entries(cfg.table) as [OptId, string][]).find(([, v]) => v === trues.join(","))?.[0];
  return {
    value: trues.length ? `By your arrows, statement${trues.length > 1 ? "s" : ""} ${trues.join(" and ")} ${trues.length > 1 ? "come" : "comes"} true` : "By your arrows, no statement comes true",
    optionId: opt,
  };
}

export function NsoEffect(props: ActivityComponentProps) {
  const cfg = cfgOf<EffectCfg>(props.question);
  const derive = useCallback((w: EffectW) => deriveEffect(cfg, w), [cfg]);
  const play = useNso<EffectW>(props, { dir: {} }, derive);
  const { world, readOnly } = play;
  const edges = useMemo(() => parseEdges(cfg.edges), [cfg.edges]);
  const who = asked(cfg);
  const [sel, setSel] = useState("");
  const touching = new Set(edges.filter(([a, b]) => a === sel || b === sel).map(([a, b]) => `${a}>${b}`));

  return (
    <Workbench title={cfg.title} task={cfg.task} play={play} question={props.question} three
      status={sel ? `Amber arrows: what ${sel} eats and what eats it.` : "Tap any organism to see its arrows."}>
      <motion.div variants={rise} className="rounded-2xl border p-3 sm:p-4" style={{ borderColor: C.line, background: C.ground }}>
        <WebFigure
          wide
          nodes={cfg.nodes}
          edges={edges}
          soft={touching}
          onTap={(id) => setSel((s) => (s === id ? "" : id))}
          selected={(id) => id === sel}
          label="Food web with arrows from food to eater"
          tag={(id) => {
            const d = id === cfg.change.who ? (cfg.change.dir === "down" ? 1 : 0) : world.dir[id];
            return d === undefined ? undefined : DIR_LABEL[d];
          }}
          badge={(id) => {
            const fixed = id === cfg.change.who;
            const d = fixed ? (cfg.change.dir === "down" ? 1 : 0) : world.dir[id];
            if (d === undefined) return null;
            return (
              <motion.span
                key={`${id}-${d}`}
                initial={{ scale: 0, y: 6 }}
                animate={{ scale: 1, y: 0 }}
                transition={spring}
                className="grid place-items-center w-7 h-7 rounded-full text-sm font-black text-white"
                style={{ background: fixed ? C.amber : C.blue }}
              >
                {DIR_MARK[d]}
              </motion.span>
            );
          }}
        />
      </motion.div>
      <motion.p variants={rise} className="mt-3 text-[15px] font-semibold">
        <span className="font-bold" style={{ color: C.amber }}>{cfg.change.who} {cfg.change.dir === "down" ? "↓ goes down." : "↑ goes up."}</span> What happens to the others?
      </motion.p>
      <div className="mt-3 space-y-2">
        {who.map((x) => (
          <motion.div key={x} variants={rise} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-2" style={{ borderColor: C.line }}>
            <span className="font-display font-extrabold text-lg">{x}</span>
            <Toggle<number> name={`${props.questionId}-${x}`} labels={DIR_LABEL} value={world.dir[x]} disabled={readOnly} onPick={(i) => play.act((w) => ({ dir: { ...w.dir, [x]: i } }))} />
          </motion.div>
        ))}
      </div>
    </Workbench>
  );
}
