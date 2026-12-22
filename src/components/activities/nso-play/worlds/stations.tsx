"use client";

import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { RoundedBox } from "@react-three/drei";
import type { Question } from "@/types/question";
import type { ActivityComponentProps } from "../../kit/types";
import { cfgOf, picUrl } from "../Shell";
import type { CircleCfg, CluesCfg, EffectCfg, JudgeCfg, NsoActivity, SlotsCfg, SortCfg, UnscrambleCfg, VennCfg, WebCfg } from "../types";
import { SwapRow, plain } from "../world/blocks";
import { Meter, Push } from "../world/Frame";
import { Glide, Live, span, worldOf, type StationSpec } from "../world/make";
import { press, type V3 } from "../world/parts";
import { Piece, Tag, Thing, type Solid } from "../world/things";
import type { Demo } from "./demos";
import { EXPERIMENTS } from "./experiments";
import { FAIR } from "./funfair";
import { REASON } from "./reasoning";
import { WORLD, placeOf, type World } from "./places";

/** Builds the station for one question from its own data, inside its paper's world. */

const VIEW = { position: [0, 2.9, 10.6] as V3, target: [0, 1.35, 0] as V3, aspect: 2.7 };
type Spec = StationSpec<never>;
const make = <W,>(s: StationSpec<W>) => s as unknown as Spec;

/** A card with a picture or wrapped words. */
export function Card({ text, pic, w, h, c, big }: { text: string; pic?: string; w: number; h: number; c: string; big?: boolean }) {
  const tex = useMemo(() => {
    const cv = document.createElement("canvas");
    cv.width = Math.round(w * 220);
    cv.height = Math.round(h * 220);
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, [w, h]);
  useEffect(() => {
    let alive = true;
    const cv = tex.image as HTMLCanvasElement;
    const g = cv.getContext("2d")!;
    const [W, H] = [cv.width, cv.height];
    const draw = (img?: HTMLImageElement) => {
      g.fillStyle = "#FFFFFF";
      g.fillRect(0, 0, W, H);
      g.fillStyle = "#1D2733";
      g.textAlign = "center";
      g.textBaseline = "middle";
      const room = img ? H * 0.2 : H;
      if (img) {
        const k = Math.min((W * 0.94) / img.width, (H * 0.78) / img.height);
        g.drawImage(img, (W - img.width * k) / 2, (H * 0.8 - img.height * k) / 2, img.width * k, img.height * k);
      }
      // The largest size at which the words fit.
      for (let size = img ? room * 0.82 : big ? 64 : 48; size > 12; size -= 2) {
        g.font = `700 ${size}px Inter, system-ui, sans-serif`;
        const lines: string[] = [];
        for (const word of text.split(" ")) {
          const last = lines[lines.length - 1];
          if (last !== undefined && g.measureText(`${last} ${word}`).width <= W * 0.9) lines[lines.length - 1] = `${last} ${word}`;
          else lines.push(word);
        }
        if (lines.length * size * 1.16 > room * 0.94 || lines.some((l) => g.measureText(l).width > W * 0.92)) continue;
        lines.forEach((l, i) => g.fillText(l, W / 2, H - room / 2 + (i - (lines.length - 1) / 2) * size * 1.16));
        break;
      }
      tex.needsUpdate = true;
    };
    draw();
    if (pic) {
      const img = new Image();
      img.onload = () => alive && draw(img);
      img.src = picUrl(pic);
    }
    return () => { alive = false; };
  }, [tex, text, pic, big]);
  useEffect(() => () => tex.dispose(), [tex]);
  return (
    <>
      <RoundedBox args={[w + 0.1, h + 0.1, 0.1]} radius={0.05} smoothness={3} castShadow>
        <meshStandardMaterial color={c} roughness={0.5} />
      </RoundedBox>
      <mesh position={[0, 0, 0.056]}>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
    </>
  );
}

const TINTS = ["#E4572E", "#2E86AB", "#3A9D5D", "#8E5EA2", "#D98E04", "#D1437F", "#4A6FA5", "#7A8B2E", "#B0563A", "#2A9D8F"];
const mid = (n: number, i: number, gap: number) => (i - (n - 1) / 2) * gap;

/* ── put things on stands ── */

interface Pile { id: string; label: string; pic?: string; caption?: string }
function sorter(w: World, title: string, goal: string, bins: string[], items: Pile[], notes?: React.ReactNode): Spec {
  const B = bins.length, n = items.length, pics = items.some((i) => i.pic);
  const bw = Math.min(3.6, 10.6 / B), sw = bw - 0.35;
  const cw = Math.min(pics ? 1.35 : 1.95, 9 / n - 0.16), ch = pics ? 1.05 : 0.66;
  const cols = Math.max(1, Math.min(n, Math.floor((sw + 0.4) / (cw * 0.72))));
  return make<{ at: Record<string, string> }>({
    title, goal, start: { at: {} },
    ui: ({ world, patch }) => ({
      scene: bins.map((b, i) => (
        <group key={b} position={[mid(B, i, bw), -0.05, -0.9]}>
          <Thing solids={w.stand(sw)} />
          <group position={[0, 0.76, 0.86]}><Card text={b} w={sw * 0.92} h={0.62} c={w.theme.accent} big /></group>
        </group>
      )),
      carry: {
        items: items.map((it, i) => ({ id: it.id, name: it.label, home: [mid(n, i, cw + 0.18), ch / 2 + 0.02, 1.6] as V3, node: <Card text={it.caption ?? it.label} pic={it.pic} w={cw} h={ch} c={TINTS[i % 10]} /> })),
        spots: bins.map((b, i) => ({ id: `${i}`, name: b, at: [mid(B, i, bw), 1.32 + ch / 2, -0.85] as V3, cols, gap: cols > 1 ? Math.min(cw + 0.12, (sw + 0.3 - cw) / (cols - 1)) : 0, row: [0, ch * 0.92, -0.06] as V3, hit: [bw, 3, 1.4] as V3 })),
        at: world.at,
        onPlace: (at) => patch({ at }),
      },
      notes,
    }),
  });
}

/* ── fill the blanks ── */

function slots(w: World, c: SlotsCfg): Spec {
  const m = c.slots.length;
  const roman = (i: number) => `Blank ${i + 1}`;
  const name = (i: number) => (c.variant === "sentence" ? roman(i) : [c.slots[i].row, c.slots[i].label].filter(Boolean).join(". "));
  const sentence = (get: (id: string) => string | undefined) =>
    c.variant === "sentence" && c.text ? (
      <p className="rounded-2xl border bg-white p-4 text-[18px] font-semibold leading-relaxed" style={{ borderColor: w.theme.line }}>
        {c.text.split(/(\{\w+\})/).map((part, k) => {
          const i = c.slots.findIndex((s) => `{${s.id}}` === part);
          return i < 0 ? part : <b key={k} className="mx-1 inline-block rounded-lg px-2" style={{ background: `${w.theme.accent}1F`, color: w.theme.accent }}>{get(c.slots[i].id) ?? `${roman(i)} ____`}</b>;
        })}
      </p>
    ) : null;
  // Few cards that can be used again: carry the blanks to the cards instead.
  if (c.reuse && c.tiles.length <= 4) {
    const s = sorter(w, c.title, `${c.variant === "sentence" ? "Put each blank on the word that fits it." : "Put each card on the stand it belongs to."} You can move them as often as you like.`, c.tiles.map((t) => t.label), c.slots.map((s, i) => ({ id: s.id, label: name(i), pic: s.pic }))) as unknown as StationSpec<{ at: Record<string, string> }>;
    return make({ ...s, ui: (t) => ({ ...s.ui(t), notes: sentence((id) => c.tiles[Number(t.world.at[id])]?.label) }) });
  }
  const n = c.tiles.length, two = m > 4, cols = two ? Math.ceil(m / 2) : m, cell = Math.min(3.8, 10.6 / cols);
  const rows = n > 5 ? 2 : 1, per = Math.ceil(n / rows);
  const cw = Math.min(two ? cell / 2 - 0.2 : 2.3, 9.4 / per - 0.2), ch = 0.56;
  const spot = (i: number): V3 => (two ? [mid(cols, i % cols, cell) + cell / 4, 2.75 - Math.floor(i / cols) * 0.85, -0.7] : [mid(cols, i, cell), 1.85, -0.7]);
  const lab = (i: number): V3 => (two ? [mid(cols, i % cols, cell) - cell / 4, spot(i)[1], -0.75] : [mid(cols, i, cell), 2.65, -0.75]);
  return make<{ at: Record<string, string> }>({
    title: c.title,
    goal: c.variant === "sentence" ? "Carry a word card into each blank and read the sentence below. Try other words until it makes sense." : c.variant === "steps" ? "Carry one card to each step. Follow it through in your mind, then change it if a step would fail." : `${c.text ? `${c.text}: ` : ""}carry a card to each empty frame. You can swap them as often as you like.`,
    start: { at: {} },
    ui: ({ world, patch }) => ({
      scene: (
        <>
          <Piece d={["r", 0, two ? 2.33 : 2.2, -1, Math.min(11, cell * cols + 0.3), two ? 1.85 : 1.75, 0.14, `${w.theme.accent}`]} />
          <Piece d={["r", 0, two ? 2.33 : 2.2, -0.96, Math.min(10.8, cell * cols + 0.1), two ? 1.67 : 1.57, 0.14, w.theme.bg]} />
          {[-1, 1].map((s) => <Piece key={s} d={["b", s * cell * cols * 0.36, 0.65, -1.1, 0.16, 1.4, 0.16, w.theme.accent]} />)}
          {c.slots.map((s, i) => (
            <group key={s.id}>
              <group position={lab(i)}><Card text={name(i)} pic={s.pic} w={two ? cell / 2 - 0.22 : Math.min(cell - 0.35, 2.7)} h={0.6} c={w.theme.accent} big /></group>
              <Piece d={["r", ...([spot(i)[0], spot(i)[1], -0.86] as V3), cw + 0.2, ch + 0.2, 0.06, "#FFFFFF"]} />
            </group>
          ))}
        </>
      ),
      carry: {
        items: c.tiles.map((t, i) => ({ id: t.id, name: t.label, home: [mid(Math.min(per, n - Math.floor(i / per) * per), i % per, cw + 0.2), rows === 2 && i < per ? 0.85 : 0.22, rows === 2 && i < per ? 1 : 1.6] as V3, node: <Card text={t.label} w={cw} h={ch} c={TINTS[i % 10]} big /> })),
        spots: c.slots.map((s, i) => ({ id: s.id, name: name(i), at: [spot(i)[0], spot(i)[1], -0.72] as V3, one: true, hit: [cell * (two ? 0.95 : 0.9), 0.8, 0.8] as V3 })),
        at: world.at,
        onPlace: (at) => patch({ at }),
      },
      notes: sentence((id) => c.tiles.find((t) => world.at[t.id] === id)?.label),
    }),
  });
}

/* ── run an experiment ── */

type Ran = { m: number; v: Record<string, 0 | 1>; out: string[] };
const timed = (d: Demo) => ({ end: 1, rate: 0.2, start: d.start, label: (t: number) => (t <= 0 ? "ready" : t >= 1 ? "done" : `${Math.round(t * 100)}%`) });

function judge(w: World, c: JudgeCfg, demo?: Demo): Spec {
  const labels = c.labels ?? ["True", "False"];
  if (!demo) {
    const ids = c.statements.map((s, i) => s.opt ?? /^\(?([ivx]+|[P-S])[).]/i.exec(s.text)?.[1] ?? `${i + 1}`);
    return sorter(w, c.title, `Read each statement below. Carry its token to the ${labels[0]} or the ${labels[1]} stand.`, [...labels], c.statements.map((s, i) => ({ id: s.id, label: `Statement ${ids[i]}`, caption: ids[i] })), (
      <ul className="grid gap-2.5 lg:grid-cols-2">
        {c.statements.map((s, i) => (
          <li key={s.id} className="flex gap-3 rounded-2xl border bg-white p-4 text-[16px] font-semibold leading-snug" style={{ borderColor: w.theme.line }}>
            <span className="grid h-8 min-w-8 shrink-0 place-items-center rounded-lg px-1.5 font-extrabold text-white" style={{ background: w.theme.accent }}>{ids[i]}</span>
            {s.text.replace(/^(\([ivx]+\)|[P-S]\.|[IVX]+\.)\s*/, "")}
          </li>
        ))}
      </ul>
    ));
  }
  return make<Ran>({
    title: c.title, goal: demo.goal, start: { m: 0, v: {}, out: [] }, judged: !!c.statements?.length, time: timed(demo),
    ui: ({ world, ro, patch, clock }) => ({ scene: demo.scene(() => clock.t, world.m), controls: modes(demo, world.m, ro, (m) => { clock.set(0); patch({ m }); }) }),
  });
}
const modes = (d: Demo, m: number, ro: boolean, set: (m: number) => void) => d.modes?.map((label, i) => <Push key={label} on={m === i} disabled={ro} onClick={() => set(i)}>{label}</Push>);

function clues(w: World, c: CluesCfg, demo?: Demo): Spec {
  return make<Ran>({
    title: c.title,
    goal: demo?.goal ?? "Read the clues one by one. Rule out every name that does not fit and watch its stand sink.",
    start: { m: 0, v: {}, out: [] },
    time: demo && timed(demo),
    ui: ({ world, ro, patch, clock }) => {
      const flip = (o: string) => patch({ out: world.out.includes(o) ? world.out.filter((x) => x !== o) : [...world.out, o] });
      return {
        scene: demo ? demo.scene(() => clock.t, world.m) : c.rows.map((r, i) => {
          const gone = world.out.includes(r.opt);
          return (
            <Glide key={r.opt} p={[mid(c.rows.length, i, 2.6), gone ? -1.05 : 0, 0]} rate={4}>
              <Thing solids={w.stand(2)} />
              <group {...press(() => flip(r.opt), ro)} position={[0, 1.95, 0]} rotation={[gone ? -0.35 : 0, 0, 0]}><Card text={r.label} w={2.1} h={1} c={gone ? "#A9B4C0" : TINTS[i]} big /></group>
              <Tag text={r.opt} p={[0, 0.7, 0.88]} h={0.42} />
            </Glide>
          );
        }),
        controls: demo && modes(demo, world.m, ro, (m) => { clock.set(0); patch({ m }); }),
        notes: (
          <>
            <ol className="grid gap-2.5 lg:grid-cols-2">
              {c.clues.map((q, i) => <li key={q} className="rounded-2xl border bg-white p-4 text-[17px] font-semibold leading-snug" style={{ borderColor: w.theme.line }}><b style={{ color: w.theme.accent }}>Clue {i + 1}. </b>{q}</li>)}
            </ol>
            <div className="flex flex-wrap gap-2.5">{c.rows.map((r) => <Push key={r.opt} on={world.out.includes(r.opt)} disabled={ro} onClick={() => flip(r.opt)}>{world.out.includes(r.opt) ? "Ruled out" : "Rule out"}: {r.label}</Push>)}</div>
          </>
        ),
      };
    },
  });
}

/* ── circles, odd words, food webs, letters ── */

function venn(w: World, c: VennCfg): Spec {
  const three = c.sets.length === 3, R = three ? 1.12 : 1.5;
  const O: V3 = [-1, 1.7, -0.6];
  const at = Object.fromEntries(c.sets.map((s, i) => [s.id, (three ? [[0, 0.62], [-0.68, -0.5], [0.68, -0.5]] : [[-0.95, 0], [0.95, 0]])[i]]));
  const all = c.sets.map((s) => s.id);
  const subsets = Array.from({ length: 2 ** all.length - 1 }, (_, i) => all.filter((_, k) => (i + 1) & (1 << k)));
  const spotOf = (ids: string[]): V3 => {
    const mean = (xs: string[]) => [0, 1].map((k) => xs.reduce((a, s) => a + at[s][k], 0) / Math.max(1, xs.length));
    const [x, y] = mean(ids), [ox, oy] = mean(all.filter((s) => !ids.includes(s)));
    const d = ids.length === all.length ? 0 : three ? (ids.length === 1 ? 0.3 : 0.32) : 0.3;
    return [O[0] + x + (x - ox) * d, O[1] + y + (y - oy) * d, O[2] + 0.2];
  };
  const list = c.mode === "region" ? [c.subject ?? "It"] : (c.items ?? []).map((i) => i.label);
  return make<{ at: Record<string, string> }>({
    title: c.title, goal: `Carry ${list.length > 1 ? "each card" : "the card"} to its part of the rings. Where rings cross, both facts must be true.`, start: { at: {} },
    ui: ({ world, patch }) => ({
      scene: (
        <>
          <Piece d={["r", O[0], O[1], O[2] - 0.3, 6.6, 3.7, 0.12, "#FFFFFF"]} />
          {c.sets.map((s, i) => (
            <group key={s.id} position={[O[0] + at[s.id][0], O[1] + at[s.id][1], O[2] - 0.15 + i * 0.03]}>
              <mesh><circleGeometry args={[R, 48]} /><meshBasicMaterial color={TINTS[i]} transparent opacity={0.22} depthWrite={false} /></mesh>
              <mesh><torusGeometry args={[R, 0.045, 10, 60]} /><meshStandardMaterial color={TINTS[i]} /></mesh>
              <Tag text={s.label} p={three ? [[2, 0.2, 0.2], [-1.5, -1, 0.2], [1.6, -1, 0.2]][i] as V3 : [i ? 0.75 : -0.75, 1.62, 0.2]} h={0.25} bg={TINTS[i]} fg="#FFFFFF" />
            </group>
          ))}
          {Object.entries(c.letters).map(([k, l]) => { const p = spotOf(k.split("+")); return <Tag key={k} text={l} p={[p[0], p[1] + 0.3, p[2] - 0.1]} h={0.3} bg="#1D2733" fg="#FFFFFF" />; })}
        </>
      ),
      carry: {
        items: list.map((n, i) => ({ id: n, name: n, home: [4, 2.6 - i * 0.72, 0.4] as V3, node: <Card text={n} w={list.length > 1 ? 1.9 : 1.6} h={0.46} c={TINTS[(i + 3) % 10]} big /> })),
        spots: subsets.map((ids) => ({ id: ids.join("+"), name: c.sets.filter((s) => ids.includes(s.id)).map((s) => s.label).join(" and ") + (ids.length === 1 ? " only" : ""), at: spotOf(ids), row: [0, -0.4, 0.05] as V3, hit: [0.7, 0.7, 0.4] as V3 })).concat([{ id: "none", name: "Outside the rings", at: [4, 0.1, 0.4], row: [0, 0.4, 0.05], hit: [2, 0.8, 0.8] }]),
        at: world.at,
        onPlace: (at2) => patch({ at: at2 }),
      },
    }),
  });
}

function circle(w: World, c: CircleCfg): Spec {
  return make<{ at: Record<string, string> }>({
    title: c.title, goal: "In each row three things belong together. Carry the odd one out to the end of its row.", start: { at: {} },
    ui: ({ world, patch }) => ({
      scene: c.groups.map((g, r) => (
        <group key={g.id} position={[0, 2.75 - r * 0.95, -0.4]}>
          <Piece d={["r", -0.9, -0.36, 0, 7.8, 0.1, 0.7, w.theme.accent]} />
          <Tag text={g.label} p={[-4.9, 0, 0.1]} h={0.34} />
          <Piece d={["r", 4, 0, -0.1, 2.1, 0.8, 0.08, "#FFFFFF"]} /><Tag text="odd one" p={[4, 0, -0.04]} h={0.26} />
        </group>
      )),
      carry: {
        items: c.groups.flatMap((g, r) => g.words.map((x, i) => ({ id: `${g.id}-${x}`, name: x, home: [-3.7 + i * 1.85, 2.75 - r * 0.95, -0.2] as V3, node: <Card text={x} w={1.6} h={0.55} c={TINTS[i]} big /> }))),
        spots: c.groups.map((g, r) => ({ id: g.id, name: `Odd one in ${g.label}`, at: [4, 2.75 - r * 0.95, -0.15] as V3, one: true, hit: [2.1, 0.85, 0.6] as V3 })),
        at: world.at,
        onPlace: (at) => patch({ at }),
      },
    }),
  });
}

function web(w: World, c: WebCfg | EffectCfg): Spec {
  const tags = c.type === "effect" ? ["Goes up", "Goes down", "No change"] : c.mode === "tag" ? ["Producer", "Herbivore", "Omnivore", "Carnivore"] : [];
  const TAGC = c.type === "effect" ? ["#2E9E5B", "#D1422F", "#6E7780"] : ["#3A9D5D", "#D98E04", "#8E5EA2", "#C0392B"];
  const pos = Object.fromEntries(c.nodes.map((n) => [n.id, [(n.x - 340) / 72, 0.55 + ((245 - n.y) / 200) * 2.4, 0] as V3]));
  const wide = c.type === "effect";
  return make<{ path: string; saved: string[]; tag: Record<string, string> }>({
    title: c.title,
    goal: c.type === "effect" ? `${c.change.who}s become fewer. Tap a living thing, follow its arrows, then say what happens to it.` : c.mode === "tag" ? "Tap a letter to light up its food and the ones that eat it. Then give it a group." : "Tap along the arrows to walk one food chain from its start to its end, then save it. Find every chain.",
    start: { path: "", saved: [], tag: {} },
    ui: ({ world, ro, patch }) => {
      const steps = world.path ? world.path.split(">") : [], last = steps[steps.length - 1];
      const tap = (id: string) => patch({ path: !tags.length && last && c.edges.includes(`${last}>${id}`) ? `${world.path}>${id}` : id });
      return {
        scene: (
          <>
            {c.edges.map((e) => {
              const [a, b] = e.split(">"), [p, q] = [pos[a], pos[b]];
              const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy), gap = wide ? 0.62 : 0.42;
              const lit = tags.length ? last === a || last === b : steps.some((s, i) => s === a && steps[i + 1] === b);
              const col = lit ? (tags.length && last === b ? "#D98E04" : w.theme.accent) : "#8C99A8";
              return (
                <group key={e} position={[p[0], p[1], -0.1]} rotation={[0, 0, Math.atan2(dy, dx)]}>
                  <Piece d={["b", L / 2, 0, 0, L - gap * 2, lit ? 0.1 : 0.05, 0.05, col]} />
                  <Piece d={["k", L - gap, 0, 0, 0.22, 0.26, 0.1, col, 0, 0, -1.5708]} />
                  {lit && <Live move={(g, t) => { g.position.x = gap + ((t * 0.9) % 1) * (L - gap * 2); }}><Piece d={["s", 0, 0, 0.08, 0.17, 0.17, 0.17, "#FFD23F"]} /></Live>}
                </group>
              );
            })}
            {c.nodes.map((n) => {
              const on = steps.includes(n.id), t = tags.indexOf(world.tag[n.id]);
              return (
                <Glide key={n.id} p={[pos[n.id][0], pos[n.id][1], on ? 0.3 : 0.05]} {...press(() => tap(n.id), ro)}>
                  <Card text={n.id} w={wide ? 1.5 : 0.62} h={wide ? 0.5 : 0.56} c={t >= 0 ? TAGC[t] : on ? w.theme.accent : "#5B6B7A"} big />
                </Glide>
              );
            })}
          </>
        ),
        readout: tags.length ? last && <Meter label={last} value={world.tag[last] ?? "not marked yet"} /> : <Meter label={steps.length ? steps.join(" → ") : "Chains saved"} value={world.saved.length} />,
        controls: (
          <>
            {c.nodes.map((n) => <Push key={n.id} on={last === n.id} disabled={ro} onClick={() => tap(n.id)}>{n.id}</Push>)}
            {tags.map((g) => <Push key={g} on={!!last && world.tag[last] === g} disabled={ro || !last} onClick={() => patch({ tag: { ...world.tag, [last]: g } })}>{g}</Push>)}
            {!tags.length && <Push on disabled={ro || steps.length < 2 || world.saved.includes(world.path)} onClick={() => patch({ saved: [...world.saved, world.path], path: "" })}>Save this chain</Push>}
          </>
        ),
        notes: !tags.length && world.saved.length ? <p className="text-[16px] font-semibold">{world.saved.map((s) => s.replaceAll(">", " → ")).join(",  ")}</p> : null,
      };
    },
  });
}

function unscramble(q: Question, c: UnscrambleCfg): Spec {
  const words = c.word ? [c.word] : (q.multipleChoiceConfig?.options ?? []).map((o) => (o.text ?? "").replace(/[^A-Z]/gi, "").toUpperCase()).filter(Boolean);
  return make<{ row: number; order: Record<string, number[]> }>({
    title: c.title, goal: "Tap two blocks to swap them until the letters spell a word. Then think about what that word means.", start: { row: 0, order: {} },
    ui: ({ world, ro, patch }) => {
      const word = words[world.row] ?? words[0], order = world.order[`r${world.row}`] ?? plain(word.length);
      return {
        scene: <><Piece d={["r", 0, 0.75, -0.2, word.length * 1.08 + 0.7, 0.18, 1.4, "#FFFFFF"]} /><SwapRow key={world.row} letters={word} order={order} disabled={ro} p={[0, 1.4, 0]} size={0.95} onOrder={(o) => patch({ order: { ...world.order, [`r${world.row}`]: o } })} /></>,
        controls: words.length > 1 && words.map((x, i) => <Push key={x} on={world.row === i} disabled={ro} onClick={() => patch({ row: i })}>{"ABCD"[i]}. {x}</Push>),
      };
    },
  });
}

/** A plant in a dark box: open one flap, then let days pass. */
const lightBox = (): Spec =>
  make<{ flap: number }>({
    title: "A plant in a dark box", goal: "Open a flap in the box and let the days pass. Move the flap and try again. Then look at the box in the question.", start: { flap: 1 },
    time: { end: 1, rate: 0.2, start: "Let the days pass", label: (t) => `day ${Math.round(t * 10)}` },
    ui: ({ world, ro, patch, clock }) => {
      const side = [-1, 0, 1][world.flap];
      return {
        scene: (
          <>
            <Piece d={["b", 0, 1.6, -1, 4.4, 3.1, 0.12, "#5B5470"]} /><Piece d={["b", 0, 0.05, 0, 4.4, 0.12, 2, "#5B5470"]} />
            {([[-1, 0], [1, 2]] as const).map(([s, k]) => <group key={s}><Piece d={["b", s * 2.2, 0.75, 0, 0.12, 1.4, 2, "#6D6585"]} /><Piece d={["b", s * 2.2, 2.75, 0, 0.12, 0.8, 2, "#6D6585"]} />{world.flap !== k && <Piece d={["b", s * 2.2, 1.9, 0, 0.12, 0.92, 2, "#6D6585"]} />}</group>)}
            <Piece d={["b", -1.35, 3.1, 0, 1.7, 0.12, 2, "#6D6585"]} /><Piece d={["b", 1.35, 3.1, 0, 1.7, 0.12, 2, "#6D6585"]} />{world.flap !== 1 && <Piece d={["b", 0, 3.1, 0, 1.1, 0.12, 2, "#6D6585"]} />}
            <mesh position={side ? [side * 2.3, 1.7, 0] : [0, 2.6, 0]} rotation={[0, 0, side ? side * -1.35 : 0]}><coneGeometry args={[0.7, side ? 3 : 2.2, 24, 1, true]} /><meshBasicMaterial color="#FFE27A" transparent opacity={0.35} depthWrite={false} side={THREE.DoubleSide} /></mesh>
            <Piece d={["k", 0, 0.4, 0, 0.9, 0.7, 0.9, "#CF6B40", 3.1416]} />
            {Array.from({ length: 12 }, (_, i) => (
              <Live key={i} move={(g) => { const u = 0.35 + clock.t * 0.65, s = (i / 11) * u, bend = side * span(clock.t, 0.1, 1) * s * s; g.position.set(bend * 1.5, 0.75 + s * 1.55 * (1 - Math.abs(bend) * 0.35), 0); g.rotation.z = -side * span(clock.t, 0.1, 1) * s * 1.2; }}>
                <Piece d={["c", 0, 0, 0, 0.12, 0.2, 0.12, "#6BAA48"]} />{i % 3 === 2 && ([-1, 1] as const).map((k) => <Piece key={k} d={["s", k * 0.24, 0.04, 0, 0.46, 0.16, 0.2, "#4FA85A", 0, 0, k * 0.4]} />)}
              </Live>
            ))}
          </>
        ),
        controls: ["Left flap", "Top flap", "Right flap"].map((l, i) => <Push key={l} on={world.flap === i} disabled={ro} onClick={() => { clock.set(0); patch({ flap: i }); }}>{l}</Push>),
      };
    },
  });

const BIN_GOAL = ["Carry each card to the stand where it belongs. You can move them as often as you like.", "Sort the cards onto the stands. Say why each one belongs there.", "Look closely at each card, then carry it to its stand."];

function specOf(q: Question, w: World): Spec | null {
  const c = cfgOf<NsoActivity>(q), demo = EXPERIMENTS[q.id];
  const k = Number(q.id.slice(-2));
  if (FAIR[c.type]) return FAIR[c.type](c as never, w);
  // An experiment replaces the cards for any kind except clues, which keeps its rule-out chips.
  if (demo && c.type !== "clues") return judge(w, c as JudgeCfg, demo);
  switch (c.type) {
    case "sort": return sorter(w, (c as SortCfg).title, BIN_GOAL[k % 3], c.bins, c.items);
    case "slots": return slots(w, c);
    case "judge": return judge(w, c, demo);
    case "clues": return clues(w, c, demo);
    case "venn": return venn(w, c);
    case "circle": return circle(w, c);
    case "web": case "effect": return web(w, c);
    case "unscramble": return unscramble(q, c);
    case "lightBox": return lightBox();
    case "reason": return REASON[c.game](w);
    default: return null;
  }
}

const kits = new Map<string, ReturnType<typeof worldOf>>();
export function stationFor(q: Question): { default: React.ComponentType<ActivityComponentProps> } {
  const [paper, n] = [q.id.slice(0, q.id.lastIndexOf("_q")), Number(q.id.slice(-2))];
  const w = WORLD[paper];
  if (!kits.has(paper)) kits.set(paper, worldOf(w.theme, VIEW, placeOf(w)));
  return { default: kits.get(paper)!(n, specOf(q, w)!) };
}
export type { Solid };
