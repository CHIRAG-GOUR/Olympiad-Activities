"use client";

import React, { useCallback } from "react";
import { motion } from "framer-motion";
import type { ActivityComponentProps } from "../kit/types";
import type { Derived } from "../imo6a-play/engine";
import { C, Toggle, Workbench, cfgOf, rise, spring, useNso } from "./Shell";
import type { OptId, VennCfg } from "./types";
import { Stage3D } from "../kit/Stage3D";
import { Label3D } from "../imo6a-play/three";
import { Studio } from "../igko_g6_scitech-play/kit";
import { CameraFit, Tile, useReducedMotion } from "./Board3D";

/** in[subject][setId]: 0 = yes, 1 = no. */
type World = { in: Record<string, Record<string, number>> };

const subjectsOf = (cfg: VennCfg) => (cfg.mode === "region" ? [cfg.subject ?? ""] : (cfg.items ?? []).map((i) => i.label));
const done = (cfg: VennCfg, w: World, who: string) => cfg.sets.every((s) => w.in[who]?.[s.id] !== undefined);
export const regionKey = (cfg: VennCfg, w: World, who: string) =>
  cfg.sets.filter((s) => w.in[who]?.[s.id] === 0).map((s) => s.id).sort().join("+");

export function deriveVenn(cfg: VennCfg, opts: { id: string; text: string }[], w: World): Derived {
  const subs = subjectsOf(cfg);
  const n = subs.filter((x) => done(cfg, w, x)).length;
  if (n < subs.length) return { note: `Answer yes or no for every circle (${n} of ${subs.length} done).` };
  if (cfg.mode === "region") {
    const key = regionKey(cfg, w, subs[0]);
    const letter = cfg.letters[key];
    if (!key) return { value: `${subs[0]} is outside every circle` };
    if (!letter) return { value: `${subs[0]} sits in a part with no letter` };
    return { value: `${subs[0]} sits in the part marked ${letter}`, optionId: opts.find((o) => o.text.trim() === letter)?.id };
  }
  const there = (cfg.items ?? []).filter((it) => regionKey(cfg, w, it.label) === cfg.target);
  const where = cfg.letters[cfg.target ?? ""] ?? "the asked part";
  if (there.length === 1) return { value: `Only ${there[0].label} sits in ${where}`, optionId: there[0].opt as OptId };
  return { value: there.length ? `${there.map((t) => t.label).join(" and ")} sit in ${where}` : `Nothing sits in ${where}`, note: "The answer is the one that sits there." };
}

/* Geometry: viewBox 400 × 300. */
const CIRCLES: Record<number, { x: number; y: number; r: number; lx: number; ly: number; anchor: "start" | "middle" | "end" }[]> = {
  2: [
    { x: 150, y: 150, r: 100, lx: 4, ly: 34, anchor: "start" },
    { x: 250, y: 150, r: 100, lx: 396, ly: 34, anchor: "end" },
  ],
  3: [
    { x: 200, y: 105, r: 82, lx: 200, ly: 14, anchor: "middle" },
    { x: 152, y: 190, r: 82, lx: 4, ly: 292, anchor: "start" },
    { x: 248, y: 190, r: 82, lx: 396, ly: 292, anchor: "end" },
  ],
};
/** Where each region's letter and tokens sit, by which sets (in cfg order) it is inside. */
const SPOT: Record<number, Record<string, [number, number]>> = {
  2: { "0": [95, 150], "1": [305, 150], "0,1": [200, 150] },
  3: { "0": [200, 62], "1": [112, 222], "2": [288, 222], "0,1": [158, 140], "0,2": [242, 140], "1,2": [200, 238], "0,1,2": [200, 175] },
};

function spotFor(cfg: VennCfg, key: string): [number, number] | undefined {
  if (!key) return undefined;
  const idx = key.split("+").map((id) => cfg.sets.findIndex((s) => s.id === id)).sort().join(",");
  return SPOT[cfg.sets.length]?.[idx];
}

function Diagram({ cfg, w, qid }: { cfg: VennCfg; w: World; qid: string }) {
  const circles = CIRCLES[cfg.sets.length] ?? CIRCLES[2];
  const subs = subjectsOf(cfg).filter((x) => done(cfg, w, x));
  const byKey = new Map<string, string[]>();
  for (const x of subs) {
    const k = regionKey(cfg, w, x);
    byKey.set(k, [...(byKey.get(k) ?? []), x]);
  }
  return (
    <svg viewBox="0 0 400 300" className="w-full max-w-[460px] h-auto mx-auto block" role="img" aria-label={`Venn diagram: ${cfg.sets.map((s) => s.label).join(", ")}`}>
      <defs>
        {circles.map((c, i) => (
          <clipPath key={i} id={`${qid}-c${i}`}>
            <circle cx={c.x} cy={c.y} r={c.r} />
          </clipPath>
        ))}
      </defs>
      {/* The student's region, shaded: inside its sets, outside the rest. */}
      {[...byKey.keys()].filter(Boolean).map((k) => {
        const ins = k.split("+").map((id) => cfg.sets.findIndex((s) => s.id === id));
        const outs = circles.map((_, i) => i).filter((i) => !ins.includes(i));
        let shade: React.ReactNode = (
          <g mask={`url(#${qid}-m-${k})`}>
            <rect width="400" height="300" fill={C.blue} opacity="0.14" />
          </g>
        );
        for (const i of ins) shade = <g clipPath={`url(#${qid}-c${i})`}>{shade}</g>;
        return (
          <motion.g key={k} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
            <mask id={`${qid}-m-${k}`}>
              <rect width="400" height="300" fill="#fff" />
              {outs.map((i) => (
                <circle key={i} cx={circles[i].x} cy={circles[i].y} r={circles[i].r} fill="#000" />
              ))}
            </mask>
            {shade}
          </motion.g>
        );
      })}
      {circles.map((c, i) => (
        <circle key={i} cx={c.x} cy={c.y} r={c.r} fill="none" stroke={C.ink} strokeWidth="2" />
      ))}
      {cfg.sets.map((s, i) => (
        <text key={s.id} x={circles[i].lx} y={circles[i].ly} textAnchor={circles[i].anchor} fontSize="14" fontWeight="700" fill={C.ink}>
          {s.label}
        </text>
      ))}
      {Object.entries(cfg.letters).map(([k, l]) => {
        const p = spotFor(cfg, k);
        return p ? (
          <text key={k} x={p[0]} y={p[1] - 12} textAnchor="middle" fontSize="18" fontWeight="800" fill={C.muted}>
            {l}
          </text>
        ) : null;
      })}
      {[...byKey.entries()].flatMap(([k, names]) => {
        const p = spotFor(cfg, k);
        // Outside every circle: a row along the empty bottom strip (2 sets) or down the top-left corner (3 sets).
        const at = (j: number): [number, number] =>
          p ? [p[0], p[1] + 8 + j * 22] : cfg.sets.length === 2 ? [70 + j * 88, 282] : [44, 40 + j * 22];
        return names.map((nm, j) => (
          <motion.g key={nm} initial={false} animate={{ x: at(j)[0], y: at(j)[1] }} transition={spring}>
            <rect x={-nm.length * 4 - 8} y={-10} width={nm.length * 8 + 16} height={20} rx={10} fill={C.blue} />
            <text textAnchor="middle" y={5} fontSize="12" fontWeight="700" fill="#fff">
              {nm}
            </text>
          </motion.g>
        ));
      })}
    </svg>
  );
}

/* The same diagram on a 3D table: hoops on the floor, cards that spring into their region. */
const S3 = 8 / 400;
const to3 = (x: number, y: number): [number, number, number] => [(x - 200) * S3, 0, (y - 150) * S3];

function Venn3D({ cfg, w, readOnly }: { cfg: VennCfg; w: World; readOnly?: boolean }) {
  const reduced = useReducedMotion();
  const circles = CIRCLES[cfg.sets.length] ?? CIRCLES[2];
  const subs = subjectsOf(cfg);
  const size: [number, number] = [Math.min(2, 0.5 + Math.max(...subs.map((x) => x.length)) * 0.12), 0.5];
  const byKey = new Map<string, number>();
  let bench = 0;
  const spots = subs.map((who) => {
    if (done(cfg, w, who)) {
      const k = regionKey(cfg, w, who);
      const p = spotFor(cfg, k);
      if (p) {
        const j = byKey.get(k) ?? 0;
        byKey.set(k, j + 1);
        const [x, , z] = to3(p[0], p[1] + 10 + j * 24);
        return [x, 0.32, z] as [number, number, number];
      }
    }
    const i = bench++;
    return [(i - (subs.length - 1) / 2) * (size[0] + 0.25), 0.32, cfg.sets.length === 3 ? 3.6 : 2.9] as [number, number, number];
  });
  return (
    <Stage3D zoom={false}
      camera={{ position: [0, 8, 5], fov: 40 }}
      target={[0, 0, 0.35]}
      height="clamp(280px, 34vw, 420px)"
      background="#F4F7FB"
      readOnly={readOnly}
      badge="3D diagram · answer yes or no and each card walks to its part"
      lighting="studio"
      orbit={{ minDistance: 3, maxDistance: 16, maxPolarAngle: 1.25 }}
    >
      <CameraFit width={8.4} depth={cfg.sets.length === 3 ? 7.2 : 6.4} target={[0, 0, 0.35]} reduced={reduced} />
      <Studio shadowScale={20} shadowOpacity={0.28} intensity={1.6} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
        <planeGeometry args={[60, 60]} />
        <meshBasicMaterial color="#F4F7FB" toneMapped={false} />
      </mesh>
      {circles.map((c, i) => {
        const [x, , z] = to3(c.x, c.y);
        return (
          <group key={i} position={[x, 0, z]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005 + i * 0.002, 0]}>
              <circleGeometry args={[c.r * S3, 64]} />
              <meshBasicMaterial color={C.blue} transparent opacity={0.08} toneMapped={false} depthWrite={false} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]} castShadow>
              <torusGeometry args={[c.r * S3, 0.05, 12, 96]} />
              <meshStandardMaterial color={C.ink} roughness={0.4} />
            </mesh>
          </group>
        );
      })}
      {cfg.sets.map((st, i) => {
        const c = circles[i];
        const wdt = Math.max(1.4, st.label.length * 0.16);
        const [x, , z] = to3(c.lx, c.ly);
        const dx = c.anchor === "start" ? wdt / 2 : c.anchor === "end" ? -wdt / 2 : 0;
        return <Label3D key={st.id} text={st.label} position={[x + dx, 0.45, z]} size={[wdt, 0.42]} billboard style={{ bg: "#FFFFFF", fg: C.ink, border: "#94A3B8", scale: 0.55, weight: 800 }} />;
      })}
      {Object.entries(cfg.letters).map(([k, l]) => {
        const p = spotFor(cfg, k);
        if (!p) return null;
        const [x, , z] = to3(p[0], p[1] - 24);
        return <Label3D key={k} text={l} position={[x, 0.02, z]} rotation={[-Math.PI / 2, 0, 0]} size={[0.7, 0.7]} style={{ bg: null, fg: C.ink, border: null, scale: 0.8, weight: 900 }} />;
      })}
      {subs.map((who, i) => (
        <Tile key={who} t={{ id: who, label: who }} size={size} at={spots[i]} tilt={-0.9} scale={1} held={false} disabled delay={0.3 + i * 0.06} reduced={reduced} onClick={() => {}} />
      ))}
    </Stage3D>
  );
}

export default function NsoVenn(props: ActivityComponentProps) {
  const cfg = cfgOf<VennCfg>(props.question);
  const opts = props.question?.multipleChoiceConfig?.options ?? [];
  const derive = useCallback((w: World) => deriveVenn(cfg, opts, w), [cfg, opts]);
  const play = useNso<World>(props, { in: {} }, derive);
  const { world, readOnly } = play;

  return (
    <Workbench title={cfg.title} task={cfg.task} play={play} question={props.question} three>
      <motion.div variants={rise} className="mb-4">
        <Venn3D cfg={cfg} w={world} readOnly={readOnly} />
      </motion.div>
      <div className="grid md:grid-cols-[1fr_1.1fr] gap-5 items-start">
        <motion.div variants={rise} className="rounded-2xl border p-3" style={{ borderColor: C.line, background: C.ground }}>
          <Diagram cfg={cfg} w={world} qid={props.questionId} />
        </motion.div>
        {cfg.mode === "items" ? (
          <motion.div variants={rise} className="overflow-x-auto">
            <table className="w-full border-separate border-spacing-y-2 text-[15px]">
              <thead>
                <tr>
                  <th />
                  {cfg.sets.map((s) => (
                    <th key={s.id} className="px-2 text-left text-sm font-bold" style={{ color: C.muted }}>{s.label}?</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {subjectsOf(cfg).map((who) => (
                  <tr key={who}>
                    <th scope="row" className="pr-3 text-left font-display font-extrabold text-[16px]">{who}</th>
                    {cfg.sets.map((s) => (
                      <td key={s.id} className="px-2">
                        <Toggle
                          name={`${props.questionId}-${who}-${s.id}`}
                          labels={["Yes", "No"]}
                          value={world.in[who]?.[s.id]}
                          disabled={readOnly}
                          onPick={(i) => play.act((w) => ({ in: { ...w.in, [who]: { ...w.in[who], [s.id]: i } } }))}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </motion.div>
        ) : (
        <div className="space-y-3">
          {subjectsOf(cfg).map((who) => (
            <motion.div key={who} variants={rise} className="rounded-2xl border px-4 py-3 space-y-2" style={{ borderColor: C.line }}>
              <p className="font-display font-extrabold text-lg">{who}</p>
              {cfg.sets.map((s) => (
                <div key={s.id} className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[15px] font-semibold">{s.label}?</span>
                  <Toggle
                    name={`${props.questionId}-${who}-${s.id}`}
                    labels={["Yes", "No"]}
                    value={world.in[who]?.[s.id]}
                    disabled={readOnly}
                    onPick={(i) => play.act((w) => ({ in: { ...w.in, [who]: { ...w.in[who], [s.id]: i } } }))}
                  />
                </div>
              ))}
            </motion.div>
          ))}
        </div>
        )}
      </div>
    </Workbench>
  );
}
