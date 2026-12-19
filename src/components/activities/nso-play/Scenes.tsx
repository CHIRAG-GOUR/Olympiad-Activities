"use client";

import React, { useCallback, useState } from "react";
import { motion } from "framer-motion";
import { Wind } from "lucide-react";
import type { ActivityComponentProps } from "../kit/types";
import type { Derived } from "../imo6a-play/engine";
import { C, Label, Toggle, Workbench, cfgOf, ease, rise, useNso } from "./Shell";
import type { PlainCfg } from "./types";
import { LightBox3D, Sign3D, Wind3D } from "./Scenes3D";

const opts = (props: ActivityComponentProps) => props.question?.multipleChoiceConfig?.options ?? [];

/* ───────────── Moving air: kite, sailing boat, windmill ───────────── */

type WindW = { need: Record<string, 0 | 1> };
const THINGS = [
  { id: "A", name: "Kite", on: "The kite flies up high.", off: "The kite drops down." },
  { id: "B", name: "Sailing boat", on: "The boat sails along.", off: "The boat stays still." },
  { id: "C", name: "Windmill", on: "The blades turn.", off: "The blades stop." },
];

function Streaks({ on }: { on: boolean }) {
  return (
    <g stroke="#9DB7D5" strokeWidth="2" strokeLinecap="round" opacity={on ? 1 : 0}>
      {[30, 62, 94].map((y, i) => (
        <motion.line
          key={y}
          y1={y}
          y2={y}
          initial={false}
          animate={on ? { x1: [-40, 200], x2: [-10, 230] } : { x1: -40, x2: -10 }}
          transition={on ? { duration: 1.4, repeat: Infinity, ease: "linear", delay: i * 0.35 } : { duration: 0 }}
        />
      ))}
    </g>
  );
}

function Scene({ id, blowing }: { id: string; blowing: boolean }) {
  if (id === "A")
    return (
      <svg viewBox="0 0 200 150" className="w-full h-[150px]" aria-hidden>
        <rect width="200" height="150" fill="#F4F9FF" />
        <Streaks on={blowing} />
        <line x1="0" y1="140" x2="200" y2="140" stroke={C.ink} strokeWidth="2" />
        <motion.g initial={false} animate={blowing ? { x: 0, y: 0, rotate: [-6, 6, -6] } : { x: -70, y: 85, rotate: 40 }} transition={{ duration: 1.6, ease: [0.45, 0, 0.2, 1], rotate: blowing ? { duration: 1.6, repeat: Infinity, ease: "easeInOut" } : { duration: 1.6 } }} style={{ transformOrigin: "140px 40px" }}>
          <path d="M140 18 L158 40 L140 66 L122 40 Z" fill="#7CC36E" stroke={C.ink} strokeWidth="2" />
          <path d="M140 66 q-6 10 2 18 q-8 8 0 16" fill="none" stroke={C.ink} strokeWidth="1.5" />
        </motion.g>
        <motion.line x1="30" y1="138" initial={false} animate={blowing ? { x2: 140, y2: 66 } : { x2: 70, y2: 150 }} transition={{ duration: 1.6 }} stroke={C.ink} strokeWidth="1.2" />
      </svg>
    );
  if (id === "B")
    return (
      <svg viewBox="0 0 200 150" className="w-full h-[150px]" aria-hidden>
        <rect width="200" height="150" fill="#F4F9FF" />
        <Streaks on={blowing} />
        <rect y="112" width="200" height="38" fill="#9CC9EC" />
        <motion.g initial={false} animate={{ x: blowing ? 50 : 0 }} transition={{ duration: 2.2, ease: [0.45, 0, 0.2, 1] }}>
          <path d="M40 110 H120 L108 124 H52 Z" fill="#8B5A2B" stroke={C.ink} strokeWidth="2" />
          <line x1="80" y1="110" x2="80" y2="34" stroke={C.ink} strokeWidth="2.5" />
          <motion.path initial={false} animate={{ d: blowing ? "M82 36 Q118 70 82 104 Z" : "M82 36 Q90 70 82 104 Z" }} transition={{ duration: 0.8 }} fill="#FFF7E6" stroke={C.ink} strokeWidth="2" />
        </motion.g>
      </svg>
    );
  return (
    <svg viewBox="0 0 200 150" className="w-full h-[150px]" aria-hidden>
      <rect width="200" height="150" fill="#F4F9FF" />
      <Streaks on={blowing} />
      <line x1="0" y1="140" x2="200" y2="140" stroke={C.ink} strokeWidth="2" />
      <path d="M88 140 L94 62 H106 L112 140 Z" fill="#A47148" stroke={C.ink} strokeWidth="2" />
      <motion.g
        style={{ transformOrigin: "100px 60px" }}
        animate={blowing ? { rotate: 360 } : { rotate: 0 }}
        transition={blowing ? { duration: 2.4, repeat: Infinity, ease: "linear" } : { duration: 0 }}
      >
        {[0, 90, 180, 270].map((a) => (
          <rect key={a} x="96" y="8" width="8" height="52" fill="#E8D7B5" stroke={C.ink} strokeWidth="1.5" transform={`rotate(${a} 100 60)`} />
        ))}
      </motion.g>
      <circle cx="100" cy="60" r="5" fill={C.ink} />
    </svg>
  );
}

export function NsoWind(props: ActivityComponentProps) {
  const cfg = cfgOf<PlainCfg>(props.question);
  const derive = useCallback(
    (w: WindW): Derived => {
      const done = THINGS.filter((t) => w.need[t.id] !== undefined).length;
      if (done < THINGS.length) return { note: `Sort all three (${done} of 3 done).` };
      const no = THINGS.filter((t) => w.need[t.id] === 1);
      if (no.length === 1) return { value: `Only the ${no[0].name.toLowerCase()} works without moving air`, optionId: no[0].id };
      if (!no.length) return { value: "All three need moving air", optionId: opts(props).find((o) => /none of these/i.test(o.text))?.id };
      return { value: `${no.length} work without moving air`, note: "The question asks for one, or none." };
    },
    [props]
  );
  const play = useNso<WindW>(props, { need: {} }, derive);
  const [blowing, setBlowing] = useState(false);

  return (
    <Workbench title={cfg.title} task={cfg.task} play={play} question={props.question} three>
      <motion.div variants={rise} className="mb-4">
        <Wind3D blowing={blowing} readOnly={play.readOnly} />
      </motion.div>
      <motion.div variants={rise} className="mb-4">
        <button
          type="button"
          aria-pressed={blowing}
          onClick={() => setBlowing((b) => !b)}
          className="h-12 px-5 rounded-xl border-2 text-base font-bold inline-flex items-center gap-2"
          style={{ borderColor: blowing ? C.blue : C.ink, background: blowing ? C.blue : "#fff", color: blowing ? "#fff" : C.ink }}
        >
          <Wind className="w-5 h-5" /> {blowing ? "Stop the wind" : "Blow the wind"}
        </button>
      </motion.div>
      <div className="grid sm:grid-cols-3 gap-3">
        {THINGS.map((t) => (
          <motion.div key={t.id} variants={rise} className="rounded-2xl border overflow-hidden" style={{ borderColor: C.line }}>
            <Scene id={t.id} blowing={blowing} />
            <div className="p-3 space-y-2">
              <p className="font-semibold"><strong className="mr-1.5">{t.id}</strong>{t.name}</p>
              <p className="text-sm" style={{ color: C.muted }} aria-live="polite">{blowing ? t.on : t.off}</p>
              <Toggle
                name={`${props.questionId}-${t.id}`}
                labels={["Needs moving air", "Doesn't"]}
                value={play.world.need[t.id]}
                disabled={play.readOnly}
                onPick={(i) => play.act((w) => ({ need: { ...w.need, [t.id]: i } }))}
              />
            </div>
          </motion.div>
        ))}
      </div>
    </Workbench>
  );
}

/* ───────────── Road sign: make the road look like the sign ───────────── */

type SignW = { tilt: number; face: "right" | "left"; moved: boolean };

function Car({ face }: { face: "right" | "left" }) {
  return (
    <g transform={face === "left" ? "scale(-1 1)" : undefined}>
      <path d="M-30 -4 H28 Q32 -4 32 2 V8 H-32 V2 Q-32 -4 -30 -4 Z M-16 -4 L-10 -16 H12 L20 -4 Z" fill={C.ink} />
      <circle cx="-18" cy="9" r="6" fill="#fff" stroke={C.ink} strokeWidth="3" />
      <circle cx="18" cy="9" r="6" fill="#fff" stroke={C.ink} strokeWidth="3" />
    </g>
  );
}

export function NsoSign(props: ActivityComponentProps) {
  const cfg = cfgOf<PlainCfg>(props.question);
  const derive = useCallback(
    (w: SignW): Derived => {
      if (!w.moved) return { note: "Tilt the road and turn the car to match the sign." };
      const down = (w.face === "right" && w.tilt >= 12) || (w.face === "left" && w.tilt <= -12);
      const up = (w.face === "right" && w.tilt <= -12) || (w.face === "left" && w.tilt >= 12);
      if (down) return { value: "The car drives down a steep slope: a steep descent", optionId: opts(props).find((o) => /descent/i.test(o.text))?.id };
      if (up) return { value: "The car drives up a steep slope: a steep climb" };
      return { value: "The road is flat" };
    },
    [props]
  );
  const play = useNso<SignW>(props, { tilt: 0, face: "left", moved: false }, derive);
  const { world, readOnly } = play;

  return (
    <Workbench title={cfg.title} task={cfg.task} play={play} question={props.question} three>
      <motion.div variants={rise} className="mb-4">
        <Sign3D tilt={world.tilt} face={world.face} readOnly={readOnly} />
      </motion.div>
      <div className="flex flex-col md:flex-row gap-6 items-center">
        <motion.div variants={rise} className="text-center">
          <Label>The sign</Label>
          <svg viewBox="0 0 160 140" className="w-[170px] h-[150px]" role="img" aria-label="A red triangle road sign showing a car on a slope">
            <path d="M80 8 L152 132 H8 Z" fill="#fff" stroke="#E11D2E" strokeWidth="12" strokeLinejoin="round" />
            <path d="M36 92 L124 122 H36 Z" fill={C.ink} />
            <g transform="translate(84 92) rotate(18)">
              <g transform="scale(0.55)"><Car face="right" /></g>
            </g>
          </svg>
        </motion.div>

        <motion.div variants={rise} className="flex-1 w-full space-y-3">
          <Label>Your road</Label>
          <svg viewBox="0 0 300 160" className="w-full max-w-[360px] h-[160px] rounded-2xl border" style={{ borderColor: C.line, background: C.ground }} role="img" aria-label={`Road tilted ${world.tilt} degrees, car facing ${world.face}`}>
            <motion.g initial={false} animate={{ rotate: world.tilt }} transition={{ type: "spring", stiffness: 160, damping: 18 }} style={{ transformOrigin: "150px 100px" }}>
              <rect x="20" y="100" width="260" height="40" fill={C.ink} />
              <g transform="translate(150 86)"><Car face={world.face} /></g>
            </motion.g>
          </svg>
          <label className="block">
            <span className="text-sm font-semibold" style={{ color: C.muted }}>Tilt the road</span>
            <input
              type="range"
              min={-30}
              max={30}
              step={1}
              value={world.tilt}
              disabled={readOnly}
              onChange={(e) => play.set((w) => ({ ...w, tilt: Number(e.target.value), moved: true }))}
              className="w-full max-w-[360px] h-11 accent-[#2468B2] block"
              aria-valuetext={world.tilt === 0 ? "flat" : world.tilt > 0 ? `right side ${world.tilt} degrees lower` : `left side ${-world.tilt} degrees lower`}
            />
          </label>
          <div className="flex items-center gap-3">
            <span className="text-sm font-semibold" style={{ color: C.muted }}>The car faces</span>
            <Toggle name={`${props.questionId}-face`} labels={["Left", "Right"]} value={world.face === "left" ? 0 : 1} disabled={readOnly} onPick={(i) => play.act((w) => ({ ...w, face: i ? "right" : "left", moved: true }))} />
          </div>
        </motion.div>
      </div>
    </Workbench>
  );
}

/* ───────────── Plant in a dark box: which way will the shoot grow? ───────────── */

type BoxW = { dir: number; days: number };
const TIP = { x: 150, y: 150 };
/** Where each printed arrow points, from the shoot tip. */
const AIM: Record<number, { x: number; y: number }> = {
  1: { x: 104, y: 188 },
  2: { x: 100, y: 104 },
  3: { x: 150, y: 84 },
  4: { x: 202, y: 108 },
};

export function NsoLightBox(props: ActivityComponentProps) {
  const cfg = cfgOf<PlainCfg>(props.question);
  const derive = useCallback(
    (w: BoxW): Derived => {
      if (!w.dir) return { note: "Tap the arrow you think the shoot will grow towards." };
      return { value: `The shoot bends towards arrow ${w.dir}`, optionId: opts(props).find((o) => o.text.trim() === String(w.dir))?.id };
    },
    [props]
  );
  const play = useNso<BoxW>(props, { dir: 0, days: 0 }, derive);
  const { world, readOnly } = play;
  const aim = AIM[world.dir] ?? TIP;
  const k = world.dir ? Math.min(world.days, 5) / 5 : 0;
  const end = { x: TIP.x + (aim.x - TIP.x) * k, y: TIP.y + (aim.y - TIP.y) * k };
  const stem = `M150 226 Q150 ${170 - k * 10} ${end.x} ${end.y}`;

  return (
    <Workbench
      title={cfg.title}
      task={cfg.task}
      play={play}
      question={props.question}
      status={world.dir ? `Day ${Math.min(world.days, 5)} of 5` : "Pick an arrow first."}
      three
    >
      <motion.div variants={rise} className="mb-4">
        <LightBox3D dir={world.dir} days={world.days} readOnly={readOnly} onPick={(n) => play.act((w) => ({ dir: n, days: w.dir === n ? w.days : 0 }))} />
      </motion.div>
      <div className="flex flex-col md:flex-row gap-6 items-center">
        <motion.div variants={rise} className="w-full max-w-[340px]">
          <svg viewBox="0 0 320 290" className="w-full h-auto" role="img" aria-label="A plant in a pot inside a black box. The box has a small opening in the upper part of its left wall. The sun is outside, top right.">
            <rect x="0" y="0" width="320" height="290" fill="#fff" />
            <g transform="translate(292 26)" aria-hidden>
              {Array.from({ length: 8 }, (_, i) => (
                <line key={i} x1="0" y1="-13" x2="0" y2="-20" stroke="#E8A317" strokeWidth="2.5" strokeLinecap="round" transform={`rotate(${i * 45})`} />
              ))}
              <circle r="10" fill="#F5C518" stroke="#E8A317" strokeWidth="2" />
            </g>
            <rect x="44" y="34" width="202" height="232" fill="#F4F7FB" />
            <g stroke={C.ink} strokeWidth="9" strokeLinecap="square" fill="none">
              <path d="M40 30 H250 V270 H40 V126" />
              <path d="M40 30 V72" />
            </g>
            <text x="8" y="104" fontSize="11" fontWeight="700" fill={C.muted}>opening</text>
            <path d="M126 228 H174 L166 266 H134 Z" fill={C.ink} />
            <motion.path initial={false} animate={{ d: stem }} transition={{ duration: 0.9, ease }} stroke="#3F7D3A" strokeWidth="5" fill="none" strokeLinecap="round" />
            <motion.g initial={false} animate={{ x: end.x - TIP.x, y: end.y - TIP.y }} transition={{ duration: 0.9, ease }}>
              <path d="M150 150 q-14 -6 -20 -20 q16 2 20 20 Z" fill="#5FA052" stroke="#2F6A2B" strokeWidth="1.5" />
              <path d="M150 150 q14 -6 20 -20 q-16 2 -20 20 Z" fill="#5FA052" stroke="#2F6A2B" strokeWidth="1.5" />
            </motion.g>
            <path d="M150 200 q-22 -4 -30 -18 q20 0 30 18 Z M150 188 q22 -4 30 -18 q-20 0 -30 18 Z" fill="#5FA052" stroke="#2F6A2B" strokeWidth="1.5" />
            {[1, 2, 3, 4].map((n) => {
              const a = AIM[n];
              const on = world.dir === n;
              const dx = a.x - TIP.x;
              const dy = a.y - TIP.y;
              return (
                <g key={n} opacity={world.days > 0 && !on ? 0.35 : 1}>
                  <line x1={TIP.x + dx * 0.45} y1={TIP.y + dy * 0.45} x2={a.x} y2={a.y} stroke={on ? C.blue : C.ink} strokeWidth={on ? 3.5 : 2} markerEnd={on ? "url(#lb-blue)" : "url(#lb-ink)"} />
                  <text x={a.x + dx * 0.32} y={a.y + dy * 0.32 + 5} textAnchor="middle" fontSize="16" fontWeight="800" fill={on ? C.blue : C.ink}>{n}</text>
                </g>
              );
            })}
            <defs>
              <marker id="lb-ink" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill={C.ink} /></marker>
              <marker id="lb-blue" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill={C.blue} /></marker>
            </defs>
          </svg>
        </motion.div>

        <motion.div variants={rise} className="flex-1 w-full space-y-4">
          <div>
            <Label>The shoot grows towards</Label>
            <div role="radiogroup" aria-label="Direction" className="mt-2 flex gap-2">
              {[1, 2, 3, 4].map((n) => {
                const on = world.dir === n;
                return (
                  <motion.button
                    key={n}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    disabled={readOnly}
                    whileTap={{ scale: 0.92 }}
                    onClick={() => play.act((w) => ({ dir: n, days: w.dir === n ? w.days : 0 }))}
                    className="w-14 h-14 rounded-xl border-2 font-display text-xl font-extrabold"
                    style={{ borderColor: on ? C.blue : C.ink, background: on ? C.blue : "#fff", color: on ? "#fff" : C.ink }}
                  >
                    {n}
                  </motion.button>
                );
              })}
            </div>
          </div>
          <button
            type="button"
            disabled={readOnly || !world.dir || world.days >= 5}
            onClick={() => play.act((w) => ({ ...w, days: w.days + 1 }))}
            className="h-12 px-5 rounded-xl border-2 text-base font-bold disabled:opacity-40"
            style={{ borderColor: C.ink, color: C.ink, background: "#fff" }}
          >
            Water it and let a day pass
          </button>
          <p className="text-sm" style={{ color: C.muted }}>The box stays in a sunny place. The shoot follows the arrow you picked, so you can see your idea grow.</p>
        </motion.div>
      </div>
    </Workbench>
  );
}
