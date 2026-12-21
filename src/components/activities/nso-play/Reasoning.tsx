"use client";

import React, { useCallback, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Stage3D } from "../kit/Stage3D";
import { Label3D, cursor } from "../imo6a-play/three";
import { Studio } from "../igko_g6_scitech-play/kit";
import { AnimatePresence, motion } from "framer-motion";
import type { ActivityComponentProps } from "../kit/types";
import type { Derived } from "../imo6a-play/engine";
import { C, Chip, Label, Workbench, Zone, cfgOf, rise, spring, useNso } from "./Shell";
import type { PlainCfg } from "./types";
import { Tiles3D } from "./Tiles3D";
import { Board3D, CameraFit, useReducedMotion } from "./Board3D";

const optByText = (props: ActivityComponentProps, text: string) =>
  props.question?.multipleChoiceConfig?.options?.find((o) => o.text.trim().toLowerCase() === text.toLowerCase())?.id;

/* ───────────── Walk the week ───────────── */

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const STEPS = ["Day before yesterday", "Yesterday", "Today", "Tomorrow"];

type DaysW = { marks: number[] };

export function NsoDays(props: ActivityComponentProps) {
  const cfg = cfgOf<PlainCfg>(props.question);
  const derive = useCallback(
    (w: DaysW): Derived => {
      if (w.marks.length < STEPS.length) return { note: `Tap the day for “${STEPS[w.marks.length]}”.` };
      const day = DAYS[w.marks[3] % 7];
      return { value: STEPS.map((s, i) => `${s}: ${DAYS[w.marks[i] % 7]}`).join(" → "), optionId: optByText(props, day) };
    },
    [props]
  );
  const play = useNso<DaysW>(props, { marks: [] }, derive);
  const { world, readOnly } = play;
  const next = world.marks.length;

  return (
    <Workbench title={cfg.title} task={cfg.task} play={play} question={props.question} three status={next < STEPS.length ? `Tap the day for: ${STEPS[next]}` : undefined}>
      <motion.div variants={rise} className="mb-4">
        <Tiles3D
          rows={[0, 1].map((wk) => ({ id: String(wk), label: `Week ${wk + 1}`, cells: DAYS.map((d, j) => ({ id: String(wk * 7 + j), text: d.slice(0, 3) })) }))}
          look={(_, c) => {
            const at = world.marks.indexOf(Number(c));
            return at >= 0 ? { on: true, text: `${DAYS[Number(c) % 7].slice(0, 3)} · ${STEPS[at]}` } : {};
          }}
          onCell={(_, c) => {
            if (next < STEPS.length && !world.marks.includes(Number(c))) play.act((w) => ({ marks: [...w.marks, Number(c)] }));
          }}
          readOnly={readOnly}
          cell={[1.25, 0.95]}
          labelW={1.4}
          badge="3D calendar · tap the days in order"
        />
      </motion.div>
      <motion.div variants={rise} className="overflow-x-auto pb-2">
        <div className="grid grid-cols-7 gap-1.5 min-w-[640px]">
          {Array.from({ length: 14 }, (_, i) => {
            const at = world.marks.indexOf(i);
            return (
              <button
                key={i}
                type="button"
                disabled={readOnly || next >= STEPS.length || at >= 0}
                onClick={() => play.act((w) => ({ marks: [...w.marks, i] }))}
                className="relative h-24 rounded-xl border-2 flex flex-col items-center justify-start pt-2 disabled:cursor-default"
                style={{ borderColor: at >= 0 ? C.blue : C.line, background: at >= 0 ? C.blueSoft : "#fff" }}
              >
                <span className="text-xs font-semibold" style={{ color: C.muted }}>Week {i < 7 ? 1 : 2}</span>
                <span className="text-[15px] font-bold">{DAYS[i % 7].slice(0, 3)}</span>
                <AnimatePresence>
                  {at >= 0 && (
                    <motion.span
                      initial={{ opacity: 0, y: 8, scale: 0.8 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={spring}
                      className="absolute bottom-1.5 left-1 right-1 text-[11px] leading-tight font-bold rounded-md px-1 py-0.5 text-white"
                      style={{ background: C.blue }}
                    >
                      {STEPS[at]}
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>
            );
          })}
        </div>
      </motion.div>
      <motion.ol variants={rise} className="flex flex-wrap gap-2 mt-3">
        {STEPS.map((s, i) => (
          <li
            key={s}
            className="rounded-full border-2 px-3 h-9 inline-flex items-center text-sm font-semibold"
            style={{ borderColor: i < next ? C.blue : i === next ? C.ink : C.line, color: i < next ? C.blue : C.ink }}
          >
            {i + 1}. {s}
            {i < next ? `: ${DAYS[world.marks[i] % 7]}` : ""}
          </li>
        ))}
      </motion.ol>
    </Workbench>
  );
}

/* ───────────── Make the queue ───────────── */

const NAMES = ["Anu", "Tina", "John", "Ravi"];
type QueueW = { spot: Record<string, string> };

export function NsoQueue(props: ActivityComponentProps) {
  const cfg = cfgOf<PlainCfg>(props.question);
  const derive = useCallback(
    (w: QueueW): Derived => {
      const filled = [1, 2, 3, 4].filter((n) => w.spot[n]).length;
      if (filled < 4) return { note: `Put all four children in the queue (${filled} of 4 done).` };
      return { value: `Front to back: ${[1, 2, 3, 4].map((n) => w.spot[n]).join(", ")}. ${w.spot[1]} is at the front.`, optionId: optByText(props, w.spot[1]) };
    },
    [props]
  );
  const play = useNso<QueueW>(props, { spot: {} }, derive);
  const [held, setHeld] = useState<string | null>(null);
  const { world, readOnly } = play;
  const placed = new Set(Object.values(world.spot));

  const put = (n: number) => {
    if (!held || readOnly) return;
    play.act((w) => {
      const spot = { ...w.spot };
      for (const k of Object.keys(spot)) if (spot[k] === held) delete spot[k];
      spot[n] = held;
      return { spot };
    });
    setHeld(null);
  };

  const chip = (name: string) => (
    <Chip key={name} layoutId={`${props.questionId}-${name}`} label={name} size="sm" selected={held === name} placed={placed.has(name)} disabled={readOnly} onClick={() => setHeld((h) => (h === name ? null : name))} />
  );

  return (
    <Workbench title={cfg.title} task={cfg.task} play={play} question={props.question} three status={held ? `Holding ${held}. Tap a place in the queue.` : undefined}>
      <motion.div variants={rise} className="mb-4">
        <Board3D
          tiles={NAMES.map((n) => ({ id: n, label: n }))}
          stations={[1, 2, 3, 4].map((n) => ({ id: String(n), label: n === 1 ? "1 · Front" : n === 4 ? "4 · Last" : String(n) }))}
          at={Object.fromEntries(NAMES.map((nm) => [nm, Object.keys(world.spot).find((k) => world.spot[k] === nm)]))}
          held={held}
          readOnly={readOnly}
          single
          low
          onTile={(id) => !readOnly && setHeld((h) => (h === id ? null : id))}
          onStation={(id) => {
            if (id !== null) return put(Number(id));
            if (!held || readOnly) return;
            play.act((w) => ({ spot: Object.fromEntries(Object.entries(w.spot).filter(([, v]) => v !== held)) }));
            setHeld(null);
          }}
          badge="3D queue · tap a child, then a place"
        />
      </motion.div>
      <motion.div variants={rise} className="mb-4">
        <Label>Children</Label>
        <div className="flex flex-wrap gap-2 min-h-[44px]">{NAMES.filter((n) => !placed.has(n)).map(chip)}</div>
      </motion.div>
      <motion.div variants={rise} className="flex items-stretch gap-2 overflow-x-auto pb-1">
        <div className="shrink-0 rounded-xl px-3 grid place-items-center text-sm font-bold text-white" style={{ background: C.ink }}>
          Stage
        </div>
        {[1, 2, 3, 4].map((n) => (
          <Zone key={n} label={n === 1 ? "1 · Front" : n === 4 ? "4 · Last" : String(n)} active={!!held} onPlace={() => put(n)} disabled={readOnly} empty="Empty" className="min-w-[130px] flex-1">
            {world.spot[n] ? chip(world.spot[n]) : null}
          </Zone>
        ))}
      </motion.div>
    </Workbench>
  );
}

/* ───────────── Count the squares in the castle ───────────── */

/** The sample paper's castle, redrawn in its own coordinates (420 × 240). */
const SHAPES: { id: string; kind: "rect" | "tri"; d: number[]; fill: string }[] = [
  { id: "bl1", kind: "rect", d: [18, 58, 27, 29], fill: "#8B4A2B" },
  { id: "bl2", kind: "rect", d: [73, 58, 27, 29], fill: "#8B4A2B" },
  { id: "bl3", kind: "rect", d: [128, 58, 27, 29], fill: "#8B4A2B" },
  { id: "br1", kind: "rect", d: [263, 58, 27, 29], fill: "#8B4A2B" },
  { id: "br2", kind: "rect", d: [318, 58, 27, 29], fill: "#8B4A2B" },
  { id: "br3", kind: "rect", d: [373, 58, 27, 29], fill: "#8B4A2B" },
  { id: "tl", kind: "rect", d: [12, 87, 146, 145], fill: "#E5E7EB" },
  { id: "mid", kind: "rect", d: [158, 110, 102, 122], fill: "#E5E7EB" },
  { id: "tr", kind: "rect", d: [260, 87, 146, 145], fill: "#E5E7EB" },
  { id: "door", kind: "rect", d: [185, 173, 48, 59], fill: "#F07A22" },
  { id: "t1", kind: "tri", d: [37, 120, 52, 95, 68, 120], fill: "#F5D90A" },
  { id: "t2", kind: "tri", d: [97, 180, 113, 155, 130, 180], fill: "#F5D90A" },
  { id: "t3", kind: "tri", d: [350, 120, 366, 95, 383, 120], fill: "#F5D90A" },
  { id: "t4", kind: "tri", d: [287, 180, 303, 155, 320, 180], fill: "#F5D90A" },
  { id: "flag", kind: "tri", d: [57, 10, 95, 30, 57, 50], fill: "#E11D2E" },
];

const shapeName = (id: string) =>
  id.startsWith("bl") ? `Small block ${id[2]} on the left tower`
  : id.startsWith("br") ? `Small block ${id[2]} on the right tower`
  : /^t\d$/.test(id) ? `Yellow triangle ${id[1]}`
  : ({ tl: "Left tower", mid: "Middle wall", tr: "Right tower", door: "Door", flag: "Flag" } as Record<string, string>)[id] ?? id;

/* The castle in 3D: every shape is a block on a wall; tapped ones slide forward in blue with their count. */
const CX = (x: number) => ((x - 210) / 420) * 8;
const CY = (y: number) => ((240 - y) / 240) * 4.6;

function CastleBlock({ s, on, n, disabled, reduced, onTap }: { s: (typeof SHAPES)[number]; on: boolean; n: number; disabled: boolean; reduced: boolean; onTap: () => void }) {
  const ref = useRef<THREE.Group>(null);
  const geo = useMemo(() => {
    const sh = new THREE.Shape();
    if (s.kind === "rect") {
      const [x, y, w, h] = s.d;
      sh.moveTo(CX(x), CY(y));
      sh.lineTo(CX(x + w), CY(y));
      sh.lineTo(CX(x + w), CY(y + h));
      sh.lineTo(CX(x), CY(y + h));
    } else {
      sh.moveTo(CX(s.d[0]), CY(s.d[1]));
      sh.lineTo(CX(s.d[2]), CY(s.d[3]));
      sh.lineTo(CX(s.d[4]), CY(s.d[5]));
    }
    // Layered by size so small shapes sit in front of the walls they are drawn on.
    return new THREE.ExtrudeGeometry(sh, { depth: 0.16, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 1 });
  }, [s]);
  const layer = s.id === "tl" || s.id === "tr" || s.id === "mid" ? 0 : 0.2;
  useFrame((_, dt) => {
    if (!ref.current) return;
    const goal = layer + (on ? 0.35 : 0);
    ref.current.position.z += (goal - ref.current.position.z) * (reduced ? 1 : Math.min(1, dt * 10));
  });
  const label = s.kind === "rect" ? [CX(s.d[0] + s.d[2]) - 0.1, CY(s.d[1]) - 0.1] : [CX(s.d[2]), CY(s.d[3]) - 0.15];
  return (
    <group ref={ref} position={[0, 0, layer]}>
      <mesh
        geometry={geo}
        castShadow
        onClick={(e) => {
          e.stopPropagation();
          if (!disabled) onTap();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          if (!disabled) cursor(true);
        }}
        onPointerOut={() => cursor(false)}
      >
        <meshStandardMaterial color={on ? C.blue : s.fill} roughness={0.55} />
      </mesh>
      {on && <Label3D text={String(n)} position={[label[0], label[1], 0.25]} size={[0.34, 0.34]} style={{ bg: C.blue, fg: "#FFFFFF", border: "#FFFFFF", scale: 0.6, radius: 0.5 }} />}
    </group>
  );
}

function Castle3D({ marked, onTap, readOnly }: { marked: Record<string, boolean>; onTap: (id: string) => void; readOnly?: boolean }) {
  const reduced = useReducedMotion();
  const order = SHAPES.filter((x) => marked[x.id]).map((x) => x.id);
  return (
    <Stage3D zoom={false}
      camera={{ position: [0, 2.3, 8], fov: 40 }}
      target={[0, 2.3, 0]}
      height="clamp(280px, 34vw, 420px)"
      background="#F4F7FB"
      readOnly={readOnly}
      badge="3D castle · tap every square you can see"
      lighting="studio"
      orbit={{ minDistance: 3, maxDistance: 14, maxPolarAngle: 1.7 }}
    >
      <CameraFit width={9} depth={5.6} target={[0, 2.3, 0]} reduced={reduced} elev={0.12} />
      <Studio shadowScale={14} shadowOpacity={0.25} intensity={1.6} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, CY(232), 1]}>
        <planeGeometry args={[14, 4]} />
        <meshStandardMaterial color="#D9E4D0" roughness={1} />
      </mesh>
      <mesh position={[CX(57), CY(30), 0.25]}>
        <cylinderGeometry args={[0.025, 0.025, CY(8) - CY(58), 8]} />
        <meshStandardMaterial color={C.ink} />
      </mesh>
      {SHAPES.map((x) => (
        <CastleBlock key={x.id} s={x} on={!!marked[x.id]} n={order.indexOf(x.id) + 1} disabled={!!readOnly} reduced={reduced} onTap={() => onTap(x.id)} />
      ))}
    </Stage3D>
  );
}

type SqW = { marked: Record<string, boolean> };

export function NsoSquares(props: ActivityComponentProps) {
  const cfg = cfgOf<PlainCfg>(props.question);
  const derive = useCallback(
    (w: SqW): Derived => {
      const n = Object.values(w.marked).filter(Boolean).length;
      return n ? { value: `${n} shapes tapped as squares`, optionId: optByText(props, String(n)) } : { note: "Tap each square you can see." };
    },
    [props]
  );
  const play = useNso<SqW>(props, { marked: {} }, derive);
  const { world, readOnly } = play;
  const order = SHAPES.filter((s) => world.marked[s.id]).map((s) => s.id);

  return (
    <Workbench title={cfg.title} task={cfg.task} play={play} question={props.question} three>
      <motion.div variants={rise} className="mb-4">
        <Castle3D marked={world.marked} readOnly={readOnly} onTap={(id) => play.act((w) => ({ marked: { ...w.marked, [id]: !w.marked[id] } }))} />
      </motion.div>
      <motion.svg variants={rise} viewBox="0 0 420 240" className="w-full max-w-[520px] mx-auto block" role="group" aria-label="A castle made of shapes. Tap the squares.">
        <line x1="57" y1="8" x2="57" y2="58" stroke={C.ink} strokeWidth="2.5" />
        {SHAPES.map((s) => {
          const on = !!world.marked[s.id];
          const common = {
            fill: s.fill,
            stroke: on ? C.blue : C.ink,
            strokeWidth: on ? 4 : 1.5,
            role: "checkbox",
            "aria-checked": on,
            "aria-label": shapeName(s.id),
            tabIndex: readOnly ? -1 : 0,
            style: { cursor: readOnly ? "default" : "pointer", outline: "none" },
            onClick: () => !readOnly && play.act((w) => ({ marked: { ...w.marked, [s.id]: !on } })),
            onKeyDown: (e: React.KeyboardEvent) => {
              if (!readOnly && (e.key === "Enter" || e.key === " ")) {
                e.preventDefault();
                play.act((w) => ({ marked: { ...w.marked, [s.id]: !on } }));
              }
            },
          };
          return s.kind === "rect" ? (
            <rect key={s.id} x={s.d[0]} y={s.d[1]} width={s.d[2]} height={s.d[3]} {...common} />
          ) : (
            <polygon key={s.id} points={`${s.d[0]},${s.d[1]} ${s.d[2]},${s.d[3]} ${s.d[4]},${s.d[5]}`} {...common} />
          );
        })}
        {order.map((id, i) => {
          const s = SHAPES.find((x) => x.id === id)!;
          const cx = s.kind === "rect" ? s.d[0] + s.d[2] - 4 : s.d[2];
          const cy = s.kind === "rect" ? s.d[1] + 4 : s.d[3] - 4;
          return (
            <motion.g key={id} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={spring} style={{ transformOrigin: `${cx}px ${cy}px`, pointerEvents: "none" }}>
              <circle cx={cx} cy={cy} r="10" fill={C.blue} />
              <text x={cx} y={cy + 4} textAnchor="middle" fontSize="12" fontWeight="800" fill="#fff">{i + 1}</text>
            </motion.g>
          );
        })}
      </motion.svg>
    </Workbench>
  );
}
