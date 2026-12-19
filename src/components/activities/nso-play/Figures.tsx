"use client";

import React, { useCallback, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Axe } from "lucide-react";
import type { ActivityComponentProps } from "../kit/types";
import type { Derived } from "../imo6a-play/engine";
import { C, Chip, Label, Workbench, cfgOf, ease, rise, spring, useNso } from "./Shell";
import type { PartPickCfg, PlainCfg } from "./types";
import { Plant3D, Tree3D } from "./Plant3D";

const LEAF = "#5B8C51";
const STEM = "#7A6A3A";
const SOIL = "#C9B08A";

const optByText = (props: ActivityComponentProps, text?: string) =>
  props.question?.multipleChoiceConfig?.options?.find((o) => o.text.toLowerCase() === text?.toLowerCase())?.id;

/** Keyboard + click handler for an SVG part. */
const tappable = (fn: () => void, disabled?: boolean) => ({
  role: "button" as const,
  tabIndex: disabled ? -1 : 0,
  onClick: () => !disabled && fn(),
  onKeyDown: (e: React.KeyboardEvent) => {
    if (!disabled && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      fn();
    }
  },
  style: { cursor: disabled ? "default" : "pointer", outline: "none" },
});

/* ───────────── Tree trunk: saw it, then name its hard outer layer ───────────── */

type TrunkW = { cut: boolean; word: string };

export function NsoTrunk(props: ActivityComponentProps) {
  const cfg = cfgOf<PlainCfg>(props.question);
  const opts = props.question?.multipleChoiceConfig?.options ?? [];
  const derive = useCallback(
    (w: TrunkW): Derived =>
      !w.cut ? { note: "Saw through the trunk first." } : !w.word ? { note: "Put a word on the hard outer layer." } : { value: `You named the hard outer layer “${w.word}”`, optionId: optByText(props, w.word) },
    [props]
  );
  const play = useNso<TrunkW>(props, { cut: false, word: "" }, derive);
  const [held, setHeld] = useState<string | null>(null);
  const { world, readOnly } = play;

  return (
    <Workbench title={cfg.title} task={cfg.task} play={play} question={props.question} three status={held ? `Holding “${held}”. Tap the label on the outer layer.` : undefined}>
      <motion.div variants={rise} className="mb-4">
        <Tree3D
          cut={world.cut}
          onSaw={() => play.act((w) => ({ ...w, cut: true }))}
          word={world.word}
          active={!!held}
          readOnly={readOnly}
          onLabel={() => {
            if (!held) return;
            play.act((w) => ({ ...w, word: held }));
            setHeld(null);
          }}
        />
      </motion.div>
      <div className="flex flex-col md:flex-row gap-6 items-center">
        <motion.svg variants={rise} viewBox="0 0 240 300" className="w-[220px] h-[275px] shrink-0" role="img" aria-label="A tree with its trunk">
          <g fill={LEAF} stroke={C.ink} strokeWidth="2">
            <circle cx="90" cy="80" r="46" />
            <circle cx="150" cy="70" r="50" />
            <circle cx="120" cy="40" r="38" />
          </g>
          <rect x="102" y="110" width="36" height="170" fill={STEM} stroke={C.ink} strokeWidth="2" />
          {[130, 160, 190, 240].map((y) => (
            <path key={y} d={`M106 ${y} q6 -6 10 0 M124 ${y + 12} q6 -6 10 0`} stroke={C.ink} strokeWidth="1.2" fill="none" />
          ))}
          <line x1="40" y1="280" x2="200" y2="280" stroke={C.ink} strokeWidth="2" />
          <AnimatePresence>
            {world.cut && (
              <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
                <line x1="92" y1="205" x2="148" y2="205" stroke={C.blue} strokeWidth="3" strokeDasharray="5 4" />
              </motion.g>
            )}
          </AnimatePresence>
        </motion.svg>

        <div className="flex-1 w-full space-y-4">
          {!world.cut ? (
            <motion.button
              variants={rise}
              type="button"
              disabled={readOnly}
              onClick={() => play.act((w) => ({ ...w, cut: true }))}
              whileTap={{ scale: 0.96 }}
              className="h-12 px-5 rounded-xl border-2 text-base font-bold inline-flex items-center gap-2"
              style={{ borderColor: C.ink }}
            >
              <Axe className="w-5 h-5" /> Saw through the trunk
            </motion.button>
          ) : (
            <motion.div initial={{ opacity: 0, scale: 0.85, rotateX: 50 }} animate={{ opacity: 1, scale: 1, rotateX: 0 }} transition={{ ...spring }} className="flex items-center gap-4 flex-wrap">
              <svg viewBox="0 0 180 180" className="w-[170px] h-[170px]" role="img" aria-label="The cut face of the trunk: a rough outer ring around rings of wood">
                <circle cx="90" cy="90" r="84" fill="#6B4F2A" stroke={C.ink} strokeWidth="2" />
                <circle cx="90" cy="90" r="68" fill="#E9D3A8" stroke={C.ink} strokeWidth="1.5" />
                {[56, 44, 32, 20, 9].map((r, i) => (
                  <motion.circle key={r} cx="90" cy="90" r={r} fill="none" stroke="#B9935A" strokeWidth="2" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6, ease, delay: 0.2 + i * 0.08 }} />
                ))}
                <path d="M160 40 L178 22" stroke={C.ink} strokeWidth="2" />
              </svg>
              <div
                {...tappable(() => {
                  if (!held) return;
                  play.act((w) => ({ ...w, word: held }));
                  setHeld(null);
                }, readOnly)}
                className="rounded-xl border-2 px-4 py-3 min-w-[170px]"
                aria-label="Name of the hard outer layer"
              >
                <Label>Hard outer layer</Label>
                <div
                  className="h-11 rounded-lg border-2 grid place-items-center text-lg font-bold"
                  style={{ borderStyle: world.word ? "solid" : "dashed", borderColor: world.word || held ? C.blue : "#98A2B3", color: C.blue, background: held ? C.blueSoft : "#fff" }}
                >
                  {world.word ? (
                    <motion.span key={world.word} initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={spring}>{world.word}</motion.span>
                  ) : (
                    <span className="text-[15px] font-semibold" style={{ color: C.muted }}>Drop a word</span>
                  )}
                </div>
              </div>
            </motion.div>
          )}
          <motion.div variants={rise}>
            <Label>Words</Label>
            <div className="flex flex-wrap gap-2">
              {opts.map((o) => (
                <Chip key={o.id} layoutId={`${props.questionId}-${o.id}`} label={o.text} size="sm" selected={held === o.text} disabled={readOnly || !world.cut} onClick={() => setHeld((h) => (h === o.text ? null : o.text))} />
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </Workbench>
  );
}

/* ───────────── Plant figure: name P, Q, R, S, then mark the wrong statement ───────────── */

type PartsW = { name: Record<string, string>; wrong: string };
const PARTS = ["Flower", "Leaf", "Stem", "Root"];
const LETTERS = ["P", "S", "Q", "R"];

function PlantSvg({ active, onTap, readOnly, names }: { active?: boolean; onTap: (l: string) => void; readOnly?: boolean; names: Record<string, string> }) {
  // Leader lines end at the letters on the right, as in the paper's figure.
  const label = (l: string, y: number, x0: number, y0: number) => (
    <g {...tappable(() => onTap(l), readOnly)} aria-label={`Part ${l}${names[l] ? `, named ${names[l]}` : ""}`}>
      <line x1={x0} y1={y0} x2="218" y2={y} stroke={C.ink} strokeWidth="1.5" />
      <rect x="220" y={y - 17} width="34" height="34" rx="8" fill={active ? C.blueSoft : "#fff"} stroke={active || names[l] ? C.blue : C.ink} strokeWidth="2" />
      <text x="237" y={y + 6} textAnchor="middle" fontSize="18" fontWeight="800" fill={C.ink} fontFamily="Manrope, Inter, sans-serif">{l}</text>
    </g>
  );
  return (
    <svg viewBox="0 0 270 320" className="w-[250px] h-[296px] shrink-0" role="img" aria-label="A plant with parts marked P, Q, R and S">
      <rect x="0" y="210" width="210" height="110" fill={SOIL} opacity="0.55" />
      <line x1="0" y1="210" x2="210" y2="210" stroke={C.ink} strokeWidth="2" />
      <g stroke="#8A6A3A" strokeWidth="2.2" fill="none" strokeLinecap="round">
        <path d="M105 210 V262 M105 230 L80 262 M105 236 L132 266 M85 252 L70 285 M128 258 L142 292 M105 262 L100 300" />
      </g>
      <path d="M105 210 C104 170 106 130 105 70" stroke={LEAF} strokeWidth="6" fill="none" strokeLinecap="round" />
      <g fill={LEAF} stroke={C.ink} strokeWidth="1.5">
        {[[-1, 175], [1, 150], [-1, 125], [1, 100]].map(([s, y], i) => (
          <ellipse key={i} cx={105 + s * 26} cy={y} rx="26" ry="11" transform={`rotate(${s * -28} ${105 + s * 26} ${y})`} />
        ))}
      </g>
      <g stroke={C.ink} strokeWidth="1.5">
        {[0, 72, 144, 216, 288].map((a) => (
          <ellipse key={a} cx="105" cy="50" rx="9" ry="17" fill="#F4C2C2" transform={`rotate(${a} 105 62) translate(0 -2)`} />
        ))}
        <circle cx="105" cy="62" r="7" fill="#F2C94C" />
      </g>
      {label("P", 40, 118, 52)}
      {label("S", 100, 140, 104)}
      {label("Q", 160, 107, 160)}
      {label("R", 262, 134, 264)}
    </svg>
  );
}

export function NsoPlantParts(props: ActivityComponentProps) {
  const cfg = cfgOf<PlainCfg>(props.question);
  const opts = props.question?.multipleChoiceConfig?.options ?? [];
  const derive = useCallback((w: PartsW): Derived => {
    const named = LETTERS.filter((l) => w.name[l]).length;
    if (named < 4) return { note: `Name every part first (${named} of 4 done).` };
    if (!w.wrong) return { note: "Now mark the statement that is wrong." };
    return { value: `Statement ${w.wrong} is the wrong one`, optionId: w.wrong };
  }, []);
  const play = useNso<PartsW>(props, { name: {}, wrong: "" }, derive);
  const [held, setHeld] = useState<string | null>(null);
  const { world, readOnly } = play;
  const allNamed = LETTERS.every((l) => world.name[l]);

  const tapLetter = (l: string) => {
    if (!held) return;
    play.act((w) => {
      const name = { ...w.name };
      for (const k of LETTERS) if (name[k] === held) delete name[k];
      name[l] = held;
      return { ...w, name };
    });
    setHeld(null);
  };

  return (
    <Workbench title={cfg.title} task={cfg.task} play={play} question={props.question} three status={held ? `Holding “${held}”. Tap P, Q, R or S.` : undefined}>
      <motion.div variants={rise} className="mb-4">
        <Plant3D
          flags={(["P", "S", "Q", "R"] as const).map((l, i) => ({ letter: l, part: (["Flower", "Leaf", "Stem", "Root"] as const)[i], name: world.name[l] }))}
          onFlag={tapLetter}
          active={!!held}
          readOnly={readOnly}
          badge="3D plant · hold a name, then tap a letter"
        />
      </motion.div>
      <div className="flex flex-col md:flex-row gap-6 items-start">
        <motion.div variants={rise}>
          <PlantSvg active={!!held} onTap={tapLetter} readOnly={readOnly} names={world.name} />
        </motion.div>
        <div className="flex-1 w-full space-y-4">
          <motion.div variants={rise}>
            <Label>Part names</Label>
            <div className="flex flex-wrap gap-2">
              {PARTS.map((p) => (
                <Chip key={p} layoutId={`${props.questionId}-${p}`} label={p} size="sm" selected={held === p} placed={Object.values(world.name).includes(p)} disabled={readOnly} onClick={() => setHeld((h) => (h === p ? null : p))} />
              ))}
            </div>
            <div className="grid grid-cols-4 gap-2 mt-3">
              {["P", "Q", "R", "S"].map((l) => (
                <div key={l} className="rounded-xl border-2 px-2 py-1.5 text-center" style={{ borderColor: world.name[l] ? C.blue : C.line }}>
                  <span className="font-display font-extrabold">{l}</span>
                  <span className="block text-sm font-semibold" style={{ color: world.name[l] ? C.blue : C.muted }}>{world.name[l] ?? "?"}</span>
                </div>
              ))}
            </div>
          </motion.div>
          <motion.div variants={rise} className="space-y-2" style={{ opacity: allNamed ? 1 : 0.45 }}>
            <Label>Which statement is wrong?</Label>
            {opts.map((o) => {
              const on = world.wrong === o.id;
              const text = o.text.replace(/Part ([PQRS])/, (m, l) => (world.name[l] ? `${m} (${world.name[l]})` : m));
              return (
                <button
                  key={o.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  disabled={readOnly || !allNamed}
                  onClick={() => play.act((w) => ({ ...w, wrong: on ? "" : o.id }))}
                  className="w-full text-left rounded-xl border-2 px-3 py-2.5 text-[15px] leading-snug"
                  style={{ borderColor: on ? C.blue : C.line, background: on ? C.blueSoft : "#fff" }}
                >
                  <strong className="mr-1.5">{o.id}</strong>
                  {text}
                </button>
              );
            })}
          </motion.div>
        </div>
      </div>
    </Workbench>
  );
}

/* ───────────── Chilli plant: tap the part a product comes from ───────────── */

type PickW = { part: string };

export function NsoPartPick(props: ActivityComponentProps) {
  const cfg = cfgOf<PartPickCfg>(props.question);
  const derive = useCallback(
    (w: PickW): Derived => (w.part ? { value: `${cfg.product} : ${w.part}  ::  ${cfg.example.product} : ${cfg.example.part}`, optionId: optByText(props, w.part) } : { note: "Tap a part of the plant." }),
    [cfg, props]
  );
  const play = useNso<PickW>(props, { part: "" }, derive);
  const { world, readOnly } = play;
  const pick = (part: string) => play.act({ part });
  const ring = (part: string) => (world.part === part ? { stroke: C.blue, strokeWidth: 3.5 } : { stroke: C.ink, strokeWidth: 1.5 });

  return (
    <Workbench title={cfg.title} task={cfg.task} play={play} question={props.question} three>
      <motion.div variants={rise} className="mb-4">
        <Plant3D fruit picked={world.part} onPart={pick} readOnly={readOnly} badge="3D chilli plant · tap a part" />
      </motion.div>
      <div className="flex flex-col md:flex-row gap-6 items-center">
        <motion.svg variants={rise} viewBox="0 0 260 320" className="w-[240px] h-[296px] shrink-0" role="group" aria-label="A chilli plant. Tap a part.">
          <rect x="0" y="236" width="260" height="84" fill={SOIL} opacity="0.55" />
          <line x1="0" y1="236" x2="260" y2="236" stroke={C.ink} strokeWidth="2" />
          <g {...tappable(() => pick("Root"), readOnly)} aria-label="Root">
            <rect x="80" y="238" width="100" height="70" fill="transparent" />
            <path d="M130 236 V282 M130 250 L104 280 M130 256 L158 284 M112 268 L98 298 M150 272 L164 302" fill="none" strokeLinecap="round" {...ring("Root")} stroke={world.part === "Root" ? C.blue : "#8A6A3A"} strokeWidth={world.part === "Root" ? 3.5 : 2.2} />
          </g>
          <g {...tappable(() => pick("Stem"), readOnly)} aria-label="Stem">
            <path d="M130 236 C129 190 131 140 130 70 M130 160 C150 140 170 128 190 120 M130 130 C112 112 94 104 74 98" fill="none" strokeLinecap="round" stroke={world.part === "Stem" ? C.blue : "#6B8E4E"} strokeWidth={world.part === "Stem" ? 8 : 6} />
          </g>
          <g {...tappable(() => pick("Leaf"), readOnly)} aria-label="Leaf">
            {[[96, 200, -30], [164, 190, 30], [86, 150, -25], [176, 146, 25], [110, 86, -35], [152, 80, 35], [62, 100, -10], [198, 116, 15]].map(([x, y, r], i) => (
              <ellipse key={i} cx={x} cy={y} rx="22" ry="9" transform={`rotate(${r} ${x} ${y})`} fill={LEAF} {...ring("Leaf")} />
            ))}
          </g>
          <g {...tappable(() => pick("Flower"), readOnly)} aria-label="Flower">
            {[[130, 62], [74, 90]].map(([x, y], i) => (
              <g key={i}>
                {[0, 72, 144, 216, 288].map((a) => (
                  <ellipse key={a} cx={x} cy={y - 7} rx="4.5" ry="8" fill="#fff" transform={`rotate(${a} ${x} ${y})`} {...ring("Flower")} />
                ))}
                <circle cx={x} cy={y} r="3.5" fill="#F2C94C" />
              </g>
            ))}
          </g>
          <g {...tappable(() => pick("Fruit"), readOnly)} aria-label="Fruit">
            {[[188, 128, 18], [150, 168, 10], [110, 170, -12], [200, 150, 25]].map(([x, y, r], i) => (
              <path key={i} d={`M${x} ${y} q 6 22 -2 44 q -10 -18 -6 -40 z`} transform={`rotate(${r} ${x} ${y})`} fill="#C0392B" {...ring("Fruit")} />
            ))}
          </g>
        </motion.svg>

        <motion.div variants={rise} className="flex-1 w-full space-y-3">
          <div className="rounded-2xl border px-4 py-3 text-[18px]" style={{ borderColor: C.line }}>
            <Label>The relationship</Label>
            <p className="leading-loose">
              {cfg.product} :{" "}
              <motion.span
                key={world.part}
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={spring}
                className="inline-block min-w-[90px] text-center rounded-lg border-2 px-2 font-bold"
                style={{ borderStyle: world.part ? "solid" : "dashed", borderColor: world.part ? C.blue : "#98A2B3", color: C.blue }}
              >
                {world.part || "?"}
              </motion.span>{" "}
              :: {cfg.example.product} : {cfg.example.part}
            </p>
          </div>
          <p className="text-[15px]" style={{ color: C.muted }}>
            Tap the roots, the stem, a leaf, a flower or a fruit on the plant.
          </p>
        </motion.div>
      </div>
    </Workbench>
  );
}
