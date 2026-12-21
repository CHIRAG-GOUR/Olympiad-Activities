"use client";

import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { BatteryFull, Compass as CompassIcon, Magnet, MoveUp, Power, RefreshCw } from "lucide-react";
import type { ActivityComponentProps } from "../../kit/types";
import { usePlaneDrag } from "../../imo6a-play/three";
import { cfgOf } from "../Shell";
import type { JudgeCfg } from "../types";
import { Meter, Push, Verdicts, WorldFrame, useTheme } from "../world/Frame";
import { BoardSwitch, Bulb, Cell, Compass, Halo, Knife, Label3D, Matte, Metal, POLE_COLOR, Plastic, Wire, approach, cursor, press, type V3 } from "../world/parts";
import { SHOP, Post, Workshop } from "./Workshop";
import { useStation } from "./useStation";
import * as L from "./logic";

export const CAM = { position: [0, 2.1, 7.4] as V3, fov: 38 };
/** Nearer, for stations with one object to watch. */
export const CLOSE = { position: [0, 1.9, 6.3] as V3, fov: 38 };
export const AIM: V3 = [0, 1.45, 0];

/** A dark panel standing on the bench, with brass corners. */
export function Board({ position = [0, 0, 0], size, color = "#3F9C86", title }: { position?: V3; size: [number, number]; color?: string; title?: string }) {
  const [w, h] = size;
  return (
    <group position={position}>
      <RoundedBox args={[w + 0.16, h + 0.16, 0.1]} radius={0.04} position={[0, h / 2 + 0.08, -0.16]} castShadow receiveShadow>
        <meshPhysicalMaterial color="#9C6236" roughness={0.55} clearcoat={0.4} />
      </RoundedBox>
      <mesh position={[0, h / 2 + 0.08, -0.1]} receiveShadow>
        <planeGeometry args={[w, h]} />
        <meshStandardMaterial color={color} roughness={0.85} />
      </mesh>
      {[-1, 1].flatMap((x) => [-1, 1].map((y) => (
        <mesh key={`${x}${y}`} position={[(x * (w - 0.18)) / 2, h / 2 + 0.08 + (y * (h - 0.18)) / 2, -0.085]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.035, 0.035, 0.03, 14]} />
          <Metal color="#D9B25A" />
        </mesh>
      )))}
      {title && <Label3D text={title} position={[-w / 2 + 0.36, 0.42, -0.06]} size={[0.5, 0.36]} style={{ bg: null, fg: "#FFFFFF", scale: 0.95 }} />}
    </group>
  );
}

export function useJudged<W extends { v: Record<string, 0 | 1> }>(props: ActivityComponentProps, initial: W) {
  const cfg = cfgOf<JudgeCfg>(props.question);
  const play = useStation<W>(props, initial);
  const labels = cfg.labels ?? (["True", "False"] as [string, string]);
  const verdicts = (
    <Verdicts
      name={props.questionId ?? cfg.title}
      statements={cfg.statements}
      labels={labels}
      marks={play.world.v}
      disabled={play.ro}
      onMark={(id, v) => play.patch({ v: { ...play.world.v, [id]: v } } as Partial<W>)}
    />
  );
  return { play, verdicts };
}

/* ── Station 1: two boards of bulbs ───────────────────────────── */

const B1: Record<"I" | "II", { at: [number, number]; down: boolean }[]> = {
  I: [{ at: [-0.6, 1.42], down: false }, { at: [0.6, 1.42], down: false }, { at: [-0.6, 1.06], down: true }, { at: [0.6, 1.06], down: true }],
  II: [{ at: [-0.75, 1.82], down: false }, { at: [0.75, 1.82], down: false }, { at: [-0.75, 1.02], down: true }, { at: [0.75, 1.02], down: true }],
};

function BulbBoard({ id, x, world, onBulb, disabled }: { id: "I" | "II"; x: number; world: L.Q1World; onBulb: (k: string) => void; disabled: boolean }) {
  const V = (i: number) => L.q1Volts(world, id, i) / 50;
  const one = id === "I";
  const [a, b] = one ? [V(0), V(2)] : [V(0), V(1)];
  return (
    <group position={[x, 0, 0]}>
      <Board size={[3.3, 2.9]} title={id} />
      {/* One shared glow per board, centred, so no bulb looks brighter than its neighbour. */}
      <pointLight position={[0, 1.4, 1.6]} color="#FFB257" distance={6} decay={1.6} intensity={(a + b) * 1.6} />
      {one ? (
        <>
          <Wire points={[[0.4, 2.55, 0], [1.4, 2.55, 0], [1.4, 1.42, 0]]} flow={a + b} />
          <Wire points={[[1.4, 1.42, 0], [-1.4, 1.42, 0]]} flow={a} />
          <Wire points={[[1.4, 1.42, 0], [1.4, 1.06, 0], [-1.4, 1.06, 0], [-1.4, 1.42, 0]]} flow={b} />
          <Wire points={[[-1.4, 1.42, 0], [-1.4, 2.55, 0], [-0.4, 2.55, 0]]} flow={a + b} />
          <Cell position={[0, 2.55, 0.05]} length={0.8} />
        </>
      ) : (
        <>
          <Wire points={[[0, 1.7, 0], [0, 1.82, 0], [-1.4, 1.82, 0], [-1.4, 1.02, 0], [0, 1.02, 0], [0, 1.14, 0]]} flow={a} />
          <Wire points={[[0, 1.7, 0], [0, 1.82, 0], [1.4, 1.82, 0], [1.4, 1.02, 0], [0, 1.02, 0], [0, 1.14, 0]]} flow={b} />
          <group position={[0, 1.42, 0.05]} rotation={[0, 0, Math.PI / 2]}>
            <Cell length={0.56} />
          </group>
        </>
      )}
      {B1[id].map((s, i) => {
        const k = `${id}${i}`;
        const out = world.out.includes(k);
        return (
          <group key={k} position={[s.at[0], s.at[1], out ? 0.55 : 0.02]} rotation={[out ? 0.5 : 0, 0, s.down ? Math.PI : 0]} {...press(() => onBulb(k), disabled)}>
            <Bulb power={V(i) * 0.8} scale={0.78} light={false} />
          </group>
        );
      })}
    </group>
  );
}

export function Station1(props: ActivityComponentProps) {
  const { play, verdicts } = useJudged<L.Q1World>(props, L.q1Initial);
  const { world, ro, patch } = play;
  return (
    <WorldFrame
      theme={SHOP} station={1} play={play} camera={CAM} target={AIM}
      title="Light up both boards"
      goal="Switch on the power and compare the bulbs. Tap any bulb to unscrew it and see what happens to the others. Mark each statement as you test it."
      scene={
        <Workshop lamp={world.on ? 0.55 : 1} shelf={false}>
          {(["I", "II"] as const).map((id, i) => (
            <BulbBoard key={id} id={id} x={i ? 1.95 : -1.95} world={world} disabled={ro} onBulb={(k) => patch({ out: world.out.includes(k) ? world.out.filter((o) => o !== k) : [...world.out, k] })} />
          ))}
        </Workshop>
      }
      controls={
        <>
          <Push on={world.on} disabled={ro} onClick={() => patch({ on: !world.on })} icon={<Power className="h-5 w-5" />}>{world.on ? "Power is on" : "Switch on the power"}</Push>
          <Push disabled={ro || !world.out.length} onClick={() => patch({ out: [] })}>Put every bulb back</Push>
        </>
      }
    >
      {verdicts}
    </WorldFrame>
  );
}

/* ── Station 2: two iron bars in one winding ──────────────────── */

const K2 = 1.5;
const to2 = (p: L.Vec2): V3 => [p[0] * K2, p[1] * K2 + 1.55, 0];

/** The winding: one way round PQ, the other way round XY, joined between them. */
const COIL2: V3[] = (() => {
  const pts: V3[] = [[-2.75, 0.05, 0.7], [-2.5, 0.9, 0.55]];
  const turn = (x0: number, x1: number, y: number, dir: number, turns: number, start: number) => {
    const n = turns * 16;
    for (let i = 0; i <= n; i++) {
      const a = start + dir * (i / n) * turns * Math.PI * 2;
      pts.push([x0 + ((x1 - x0) * i) / n, y + Math.cos(a) * 0.37, Math.sin(a) * 0.37]);
    }
  };
  turn(-2.15, -0.35, 1.55 + 0.42 * K2, L.Q2_TURN.PQ, 6, Math.PI);
  turn(0.35, 2.15, 1.55 - 0.42 * K2, L.Q2_TURN.XY, 6, 0);
  pts.push([2.5, 1.6, 0.55], [2.75, 2.7, 0.7]);
  return pts;
})();

export function Probe({ at, bounds, angle, onDrop, disabled, radius = 0.34 }: { at: V3; bounds: [number, number, number, number]; angle: (x: number, y: number) => number; onDrop: (x: number, y: number) => void; disabled: boolean; radius?: number }) {
  const ref = useRef<THREE.Group>(null);
  const drag = useRef<V3 | null>(null);
  const [x0, x1, y0, y1] = bounds;
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 0, 1), -at[2]), [at]);
  const hold = usePlaneDrag({
    plane,
    disabled,
    onDrag: (p) => (drag.current = [THREE.MathUtils.clamp(p.x, x0, x1), THREE.MathUtils.clamp(p.y, y0, y1), at[2]]),
    onEnd: () => {
      if (drag.current) onDrop(drag.current[0], drag.current[1]);
      drag.current = null;
    },
  });
  useFrame((_, dt) => {
    const g = ref.current;
    if (!g) return;
    const to = drag.current ?? at;
    g.position.set(approach(g.position.x, to[0], 14, dt), approach(g.position.y, to[1], 14, dt), at[2]);
  });
  return (
    <group ref={ref} position={at} {...hold} onPointerOver={() => !disabled && cursor(true, "grab")} onPointerOut={() => cursor(false)}>
      <Compass radius={radius} angle={() => (ref.current ? angle(ref.current.position.x, ref.current.position.y) : 0)} />
      <Halo size={radius * 5} color="#FFB02E" power={0.18} />
    </group>
  );
}

function PoleEnd({ at, side, letter, pole, onPress, disabled }: { at: V3; side: number; letter: string; pole?: string; onPress: () => void; disabled: boolean }) {
  return (
    <group position={at} {...press(onPress, disabled)}>
      <RoundedBox args={[0.42, 0.44, 0.44]} radius={0.05} position={[-side * 0.21, 0, 0]} castShadow>
        {pole ? <meshPhysicalMaterial color={POLE_COLOR[pole as "N" | "S"]} emissive={POLE_COLOR[pole as "N" | "S"]} emissiveIntensity={0.35} roughness={0.3} clearcoat={1} /> : <Metal color="#8E979F" roughness={0.42} />}
      </RoundedBox>
      <Label3D text={pole ?? "?"} position={[-side * 0.21, 0, 0.235]} size={[0.32, 0.32]} style={{ bg: null, fg: "#FFFFFF", scale: 0.95 }} />
      <Label3D text={letter} position={[-side * 0.21, letter === "X" || letter === "Y" ? -0.42 : 0.42, 0.1]} size={[0.36, 0.36]} billboard style={{ bg: "#FFF3DC", fg: "#3B2412", scale: 0.8, radius: 0.5 }} />
    </group>
  );
}

export function Station2(props: ActivityComponentProps) {
  const play = useStation<L.Q2World>(props, L.q2Initial);
  const { world, ro, patch } = play;
  const ends = ["P", "Q", "X", "Y"] as const;
  const out = { P: -1, Q: 1, X: -1, Y: 1 };
  const set = (e: string, p: string) => patch({ fill: { ...world.fill, [e]: p } });
  return (
    <WorldFrame
      theme={SHOP} station={2} play={play} camera={CAM} target={AIM}
      title="Name the poles of the coil"
      goal="Send current through the winding and carry the compass to each end of the bars. Its red tip is a north pole. Tap an end to note down N or S."
      scene={
        <Workshop>
          {([["P", "Q"], ["X", "Y"]] as const).map(([a, b]) => {
            const A = to2(L.Q2_ENDS[a]);
            const B = to2(L.Q2_ENDS[b]);
            return (
              <group key={a}>
                <RoundedBox args={[B[0] - A[0] - 0.4, 0.36, 0.36]} radius={0.04} position={[(A[0] + B[0]) / 2, A[1], 0]} castShadow>
                  <Metal color="#6F7880" roughness={0.45} />
                </RoundedBox>
                {([[a, A], [b, B]] as const).map(([e, at]) => (
                  <PoleEnd key={e} at={at} side={out[e]} letter={e} pole={world.fill[e]} disabled={ro} onPress={() => set(e, world.fill[e] === "N" ? "S" : "N")} />
                ))}
              </group>
            );
          })}
          <Post position={[-1.05, 0, -0.35]} height={2.1} />
          <Post position={[1.05, 0, -0.35]} height={0.9} />
          <Wire points={COIL2} curved radius={0.042} color="#D9793A" flow={world.on ? 2.2 : 0} beads={64} />
          <Probe at={[world.at[0] * K2, world.at[1] * K2 + 1.55, 0.75]} bounds={[-3.4, 3.4, 0.4, 3]} disabled={ro} angle={(x, y) => { const f = L.q2Field({ ...world, at: [x / K2, (y - 1.55) / K2] }); return Math.atan2(f[1], f[0]); }} onDrop={(x, y) => patch({ at: [x / K2, (y - 1.55) / K2] })} />
        </Workshop>
      }
      controls={
        <>
          <Push on={world.on} disabled={ro} onClick={() => patch({ on: !world.on })} icon={<Power className="h-5 w-5" />}>{world.on ? "Current is flowing" : "Send the current"}</Push>
          {ends.map((e) => (
            <Push key={e} disabled={ro} onClick={() => patch({ at: [L.Q2_ENDS[e][0] + out[e] * 0.3, L.Q2_ENDS[e][1]] })} icon={<CompassIcon className="h-5 w-5" />}>To {e}</Push>
          ))}
        </>
      }
    >
      <PoleRow ends={ends} fill={world.fill} disabled={ro} onSet={set} />
    </WorldFrame>
  );
}

function PoleRow({ ends, fill, onSet, disabled }: { ends: readonly string[]; fill: Record<string, string>; onSet: (e: string, p: string) => void; disabled: boolean }) {
  const t = useTheme();
  return (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
      {ends.map((e) => (
        <div key={e} className="flex items-center justify-between gap-2 rounded-2xl border p-3" style={{ background: t.panel, borderColor: t.line }}>
          <span className="font-display text-[22px] font-extrabold">{e}</span>
          <span role="radiogroup" aria-label={`Pole at ${e}`} className="flex gap-1.5">
            {(["N", "S"] as const).map((p) => (
              <button key={p} type="button" role="radio" aria-checked={fill[e] === p} aria-label={p === "N" ? "North" : "South"} disabled={disabled} onClick={() => onSet(e, p)} className="h-11 w-11 rounded-full border-2 text-[17px] font-extrabold" style={{ background: fill[e] === p ? POLE_COLOR[p] : "transparent", borderColor: fill[e] === p ? POLE_COLOR[p] : t.line, color: fill[e] === p ? "#fff" : t.ink }}>
                {p}
              </button>
            ))}
          </span>
        </div>
      ))}
    </div>
  );
}

/* ── Station 3: the rod under the foils ───────────────────────── */

function Foil({ y, i }: { y: number; i: number }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((c) => {
    if (ref.current) ref.current.rotation.y = Math.sin(c.clock.elapsedTime * 0.8 + i) * 0.22;
  });
  return (
    <group ref={ref} position={[-1.05, y, 0]}>
      <mesh scale={[0.3, 0.21, 0.06]} castShadow>
        <octahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color="#D5DCE2" metalness={0.95} roughness={0.22} flatShading />
      </mesh>
    </group>
  );
}

function Rod({ world, onEnd, disabled }: { world: L.Q3World; onEnd: (e: "P" | "Q") => void; disabled: boolean }) {
  const ref = useRef<THREE.Group>(null);
  const push = L.q3Push(world);
  useFrame((c, dt) => {
    const g = ref.current;
    if (!g) return;
    const wob = world.near ? Math.sin(c.clock.elapsedTime * 5) * (push === "repel" ? 0.02 : 0.004) : 0;
    const y = !world.near ? 0.26 : push === "repel" ? 0.44 : 0.78;
    const tilt = !world.near ? 0 : push === "repel" ? 0.3 : -0.2;
    g.position.y = approach(g.position.y, y + wob, push === "attract" && world.near ? 11 : 6, dt);
    g.rotation.z = approach(g.rotation.z, tilt + wob, 7, dt);
  });
  return (
    <group ref={ref} position={[-0.25, 0.26, 0]}>
      {(["P", "Q"] as const).map((e, i) => {
        const pole = world[e];
        return (
          <group key={e} position={[i ? 0.5 : -0.5, 0, 0]} {...press(() => onEnd(e), disabled)}>
            <RoundedBox args={[1, 0.34, 0.4]} radius={0.05} castShadow>
              {pole ? <meshPhysicalMaterial color={POLE_COLOR[pole]} emissive={POLE_COLOR[pole]} emissiveIntensity={0.3} roughness={0.3} clearcoat={1} /> : <Metal color="#7B848C" roughness={0.45} />}
            </RoundedBox>
            <Label3D text={pole ? `${e}: ${pole}` : e} position={[0, 0, 0.215]} size={[0.66, 0.3]} style={{ bg: null, fg: "#FFFFFF", scale: 0.95 }} />
          </group>
        );
      })}
    </group>
  );
}

export function Station3(props: ActivityComponentProps) {
  const play = useStation<L.Q3World>(props, L.q3Initial);
  const { world, ro, patch } = play;
  const cycle = (e: "P" | "Q") => patch({ [e]: world[e] === null ? "N" : world[e] === "N" ? "S" : null, near: false } as Partial<L.Q3World>);
  const name = (p: L.Pole | null) => (p === "N" ? "north" : p === "S" ? "south" : "plain");
  return (
    <WorldFrame
      theme={SHOP} station={3} play={play} camera={CAM} target={AIM}
      title="The foils and the rod"
      goal="Tap the ends of the rod to try different poles, then lift it to the last foil and watch how it moves. Which rod behaves like the one in the question?"
      scene={
        <Workshop>
          <group position={[0, 0.15, 0]}>
            <mesh position={[0, 2.6, 0]} castShadow>
              <torusGeometry args={[1.05, 0.25, 24, 64, Math.PI]} />
              <meshPhysicalMaterial color="#B3261E" roughness={0.35} clearcoat={0.9} />
            </mesh>
            {[-1.05, 1.05].map((x) => (
              <group key={x}>
                <mesh position={[x, 2.38, 0]} castShadow>
                  <cylinderGeometry args={[0.25, 0.25, 0.46, 32]} />
                  <Plastic color="#B3261E" />
                </mesh>
                <mesh position={[x, 2.0, 0]} castShadow>
                  <cylinderGeometry args={[0.25, 0.25, 0.34, 32]} />
                  <Metal color="#C9D0D6" roughness={0.25} />
                </mesh>
                <Label3D text={x < 0 ? "N" : "S"} position={[x, 2.38, 0.27]} size={[0.36, 0.36]} style={{ bg: null, fg: "#FFFFFF", scale: 0.95 }} />
              </group>
            ))}
            {[1.6, 1.2, 0.8].map((y, i) => (
              <Foil key={y} y={y} i={i} />
            ))}
          </group>
          <mesh position={[0, 3.8, -0.9]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.05, 0.05, 5, 12]} />
            <Metal color="#7D858C" />
          </mesh>
          <mesh position={[0, 3.8, -0.45]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.05, 0.05, 1, 12]} />
            <Metal color="#7D858C" />
          </mesh>
          {world.near && L.q3Push(world) === "attract" && <Halo position={[-1.05, 0.78, 0.2]} size={1} color="#8FC7FF" power={0.8} />}
          {world.near && L.q3Push(world) === "repel" && <Halo position={[-1.05, 0.68, 0.2]} size={1.3} color="#FF7A45" power={0.8} />}
          <Rod world={world} disabled={ro} onEnd={cycle} />
        </Workshop>
      }
      controls={
        <>
          <Push disabled={ro} onClick={() => cycle("P")} icon={<Magnet className="h-5 w-5" />}>P end: {name(world.P)}</Push>
          <Push disabled={ro} onClick={() => cycle("Q")} icon={<Magnet className="h-5 w-5" />}>Q end: {name(world.Q)}</Push>
          <Push on={world.near} disabled={ro} onClick={() => patch({ near: !world.near })} icon={<MoveUp className="h-5 w-5" />}>{world.near ? "Lower the rod" : "Lift it to the foil"}</Push>
        </>
      }
    />
  );
}

/* ── Station 4: the electromagnet ─────────────────────────────── */

const FILINGS = 260;
const BAR4: V3 = [1.5, 1.05, 0]; // tip of the iron bar
const rnd = (n: number) => {
  const s = Math.sin(n * 91.7) * 43758.5453;
  return s - Math.floor(s);
};

function Filings({ pull }: { pull: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const bits = useMemo(
    () =>
      Array.from({ length: FILINGS }, (_, i) => {
        const a = rnd(i) * Math.PI * 2;
        const r = Math.sqrt(rnd(i + 0.4)) * 0.92;
        const u = rnd(i + 0.8) * Math.PI * 2;
        const up = -1 + rnd(i + 0.2) * 1.35;
        const side = Math.sqrt(Math.max(0, 1 - Math.min(1, up * up)));
        const reach = 0.24 + rnd(i + 0.6) * 0.24;
        const dir = new THREE.Vector3(Math.cos(u) * side, up, Math.sin(u) * side).normalize();
        return {
          rest: new THREE.Vector3(BAR4[0] + Math.cos(a) * r, 0.1 + rnd(i + 0.9) * 0.05 * (1.2 - r), Math.sin(a) * r),
          restQ: new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, rnd(i + 0.1) * 6)),
          stuck: new THREE.Vector3(...BAR4).add(dir.clone().multiplyScalar(reach)),
          stuckQ: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir),
          p: 0,
          rate: 3 + rnd(i + 0.5) * 6,
        };
      }),
    []
  );
  const tmp = useMemo(() => ({ m: new THREE.Matrix4(), p: new THREE.Vector3(), q: new THREE.Quaternion(), s: new THREE.Vector3(1, 1, 1) }), []);
  useFrame((_, dt) => {
    const g = ref.current;
    if (!g) return;
    bits.forEach((b, i) => {
      b.p = approach(b.p, i / FILINGS < pull ? 1 : 0, b.rate, dt);
      tmp.p.lerpVectors(b.rest, b.stuck, b.p);
      tmp.q.slerpQuaternions(b.restQ, b.stuckQ, b.p);
      g.setMatrixAt(i, tmp.m.compose(tmp.p, tmp.q, tmp.s));
    });
    g.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, FILINGS]} castShadow frustumCulled={false}>
      <boxGeometry args={[0.014, 0.13, 0.014]} />
      <meshStandardMaterial color="#AAB3BB" metalness={0.8} roughness={0.35} />
    </instancedMesh>
  );
}

const COIL4: V3[] = (() => {
  const pts: V3[] = [[0.2, 0.18, 0.75], [0.75, 0.3, 0.7], [1.0, 1.2, 0.5]];
  for (let i = 0; i <= 160; i++) {
    const a = (i / 160) * Math.PI * 20 + 2.4;
    pts.push([BAR4[0] + Math.cos(a) * 0.3, 1.4 + (i / 160) * 1.15, Math.sin(a) * 0.3]);
  }
  pts.push([1.1, 2.75, 0.3], [0.2, 2.6, 0.1], [-0.8, 1.6, 0], [-1.35, 0.55, 0]);
  return pts;
})();

export function Station4(props: ActivityComponentProps) {
  const { play, verdicts } = useJudged<L.Q4World>(props, L.q4Initial);
  const { world, ro, patch } = play;
  const pull = L.q4Pull(world);
  return (
    <WorldFrame
      theme={SHOP} station={4} play={play} camera={CLOSE} target={AIM}
      title="The coil and the iron filings"
      goal="Close the switch, open it, and drain the cells. Watch the iron filings each time, and mark each statement as you test it."
      scene={
        <Workshop>
          <mesh position={[BAR4[0], 0.03, 0]} receiveShadow castShadow>
            <cylinderGeometry args={[1.12, 1.0, 0.08, 56]} />
            <Matte color="#EFE6D6" />
          </mesh>
          <mesh position={[BAR4[0], 0.08, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.12, 0.03, 12, 72]} />
            <Metal color="#C99A3E" />
          </mesh>
          <mesh position={[BAR4[0], 1.95, 0]} castShadow>
            <cylinderGeometry args={[0.23, 0.23, 1.8, 36]} />
            <Metal color="#7F8890" roughness={0.38} />
          </mesh>
          <Post position={[3.1, 0, -0.5]} height={3.0} radius={0.05} />
          <mesh position={[2.3, 2.75, -0.25]} rotation={[0, 0.3, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.05, 0.05, 1.7, 14]} />
            <Metal color="#C99A3E" />
          </mesh>
          <Halo position={BAR4} size={2.4} color="#7FB2FF" power={pull * 0.5} />
          <Filings pull={pull} />
          <RoundedBox args={[2.3, 0.16, 0.62]} radius={0.05} position={[-2.35, 0.1, 0]} castShadow>
            <Plastic color="#2B3E45" />
          </RoundedBox>
          <Cell position={[-2.88, 0.4, 0]} fill={world.life / 100} />
          <Cell position={[-1.86, 0.4, 0]} fill={world.life / 100} />
          <Wire points={[[-3.42, 0.4, 0], [-3.62, 0.2, 0.3], [-3.1, 0.07, 0.95], [-1.4, 0.07, 1.05], [-0.95, 0.16, 0.85]]} curved flow={-pull * 1.6} />
          <Knife position={[-0.4, 0.05, 0.85]} closed={world.on} disabled={ro} onPress={() => patch({ on: !world.on })} />
          <Wire points={COIL4} curved radius={0.034} color="#D9793A" flow={-pull * 1.6} beads={70} />
        </Workshop>
      }
      controls={
        <>
          <Push on={world.on} disabled={ro} onClick={() => patch({ on: !world.on })} icon={<Power className="h-5 w-5" />}>{world.on ? "Open the switch" : "Close the switch"}</Push>
          <label className="flex min-h-[48px] flex-1 basis-[260px] items-center gap-3 rounded-2xl border-2 px-4 text-[16px] font-bold" style={{ borderColor: SHOP.line, background: SHOP.panel }}>
            <BatteryFull className="h-5 w-5 shrink-0" /> Energy in the cells
            <input type="range" min={0} max={100} step={5} value={world.life} disabled={ro} onChange={(e) => patch({ life: Number(e.target.value) })} className="min-w-0 flex-1 cursor-pointer accent-[#C2410C]" />
          </label>
        </>
      }
    >
      {verdicts}
    </WorldFrame>
  );
}

/* ── Station 5: the circuit that will not glow ────────────────── */

export function Station5(props: ActivityComponentProps) {
  const { play, verdicts } = useJudged<L.Q5World>(props, L.q5Initial);
  const { world, ro, patch } = play;
  const I = L.q5Current(world);
  const cy = 1.5;
  const pt = (x: number, y: number): V3 => [x, y + cy, 0];
  return (
    <WorldFrame
      theme={SHOP} station={5} play={play} camera={CAM} target={AIM}
      title="Test this circuit"
      goal="Close the switch, then drag the compass over the wires. Try turning one cell round to see what changes. Mark each statement for the printed circuit."
      scene={
        <Workshop shelf={false} lamp={I ? 0.7 : 1}>
          <group position={[-0.7, 0, 0]}>
            <Board size={[4.7, 2.95]} color="#3E7CC9" />
          </group>
          <Wire points={[pt(-1.75, -0.95), pt(-2.6, -0.95), pt(-2.6, 0.95), pt(-1.45, 0.95)]} flow={-I * 2} />
          <Wire points={[pt(-0.65, 0.95), pt(1.2, 0.95), pt(1.2, -0.95), pt(0.35, -0.95)]} flow={-I * 2} />
          <Cell position={[-1.22, cy - 0.95, 0.06]} />
          <Cell position={[-0.18, cy - 0.95, 0.06]} flip={world.turned ? 0 : 1} />
          <group position={[-1.05, cy + 0.95, 0.02]}>
            <BoardSwitch closed={world.closed} width={0.62} disabled={ro} onPress={() => patch({ closed: !world.closed })} />
          </group>
          <Bulb position={[0.45, cy + 0.9, 0.05]} power={I * 0.95} scale={0.75} />
          <Probe at={[world.at[0], world.at[1] + cy, 0.5]} bounds={[-3.2, 3.3, 0.35, 3]} radius={0.4} disabled={ro} angle={(x, y) => { const f = L.q5Needle({ ...world, at: [x, y - cy] }); return Math.atan2(f[1], f[0]); }} onDrop={(x, y) => patch({ at: [x, y - cy] })} />
        </Workshop>
      }
      readout={world.turned ? <Meter label="Trial only:" value="one cell turned round" /> : <Meter label="Circuit:" value="as printed" />}
      controls={
        <>
          <Push on={world.closed} disabled={ro} onClick={() => patch({ closed: !world.closed })} icon={<Power className="h-5 w-5" />}>{world.closed ? "Open the switch" : "Close the switch"}</Push>
          <Push on={world.turned} disabled={ro} onClick={() => patch({ turned: !world.turned })} icon={<RefreshCw className="h-5 w-5" />}>{world.turned ? "Put the cell back" : "Turn one cell round"}</Push>
          <Push disabled={ro} onClick={() => patch({ at: [-2.6, 0.1] })} icon={<CompassIcon className="h-5 w-5" />}>Compass on the wire</Push>
          <Push disabled={ro} onClick={() => patch({ at: [2.45, 0.2] })}>Compass away</Push>
        </>
      }
    >
      {verdicts}
    </WorldFrame>
  );
}
