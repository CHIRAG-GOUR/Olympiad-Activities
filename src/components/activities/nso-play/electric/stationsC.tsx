"use client";

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { Hammer, Layers, MoveHorizontal } from "lucide-react";
import type { ActivityComponentProps } from "../../kit/types";
import { Push, WorldFrame } from "../world/Frame";
import { BarMagnet, BoardSwitch, Bulb, Cell, Glass, Label3D, Matte, Metal, Wire, approach, type V3 } from "../world/parts";
import { SHOP, Post, Workshop } from "./Workshop";
import { useJudged, useStation } from "../world/useStation";
import { AIM, Board, CAM, CLOSE } from "./stationsA";
import * as L from "./logic";

/* ── Station 9: the magnet bench ──────────────────────────────── */

/** Steel paper clips that hang from `at` while `n` of them are held, and lie on the bench otherwise. */
function Clips({ at, n, max = 6, spread = 0.8 }: { at: V3; n: number; max?: number; spread?: number }) {
  const ref = useRef<THREE.Group>(null);
  const geo = useMemo(() => {
    const pts = [[0.05, -0.12], [0.05, 0.1], [0, 0.15], [-0.05, 0.1], [-0.05, -0.1], [-0.01, -0.14], [0.03, -0.1], [0.03, 0.06]].map(([x, y]) => new THREE.Vector3(x, y, 0));
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.013, 6);
  }, []);
  useEffect(() => () => geo.dispose(), [geo]);
  useFrame((c, dt) => {
    ref.current?.children.forEach((g, i) => {
      const held = i < n;
      const sway = held ? Math.sin(c.clock.elapsedTime * 2 + i) * 0.04 : 0;
      const to: V3 = held
        ? [at[0] + ((i % 3) - 1) * 0.15, at[1] - 0.14 - Math.floor(i / 3) * 0.24, at[2] + (Math.floor(i / 3) % 2) * 0.03]
        : [at[0] + (((i * 0.37) % 1) - 0.5) * spread, 0.04, at[2] + 0.35 + ((i * 0.61) % 1) * 0.6];
      const r = held ? 9 - i * 0.6 : 7;
      g.position.set(approach(g.position.x, to[0], r, dt), approach(g.position.y, to[1], r, dt), approach(g.position.z, to[2], r, dt));
      g.rotation.x = approach(g.rotation.x, held ? sway : Math.PI / 2, r, dt);
      g.rotation.z = approach(g.rotation.z, held ? sway : i * 1.3, r, dt);
    });
  });
  return (
    <group ref={ref}>
      {Array.from({ length: max }, (_, i) => (
        <mesh key={i} geometry={geo} position={[at[0], 0.04, at[2] + 0.6]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <meshStandardMaterial color="#CBD3DA" metalness={0.9} roughness={0.25} />
        </mesh>
      ))}
    </group>
  );
}

/** Eases its contents to a new place whenever `to` changes, starting from `from`. */
function Ease({ to, from, children }: { to: V3; from?: V3; children: React.ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  const start = useRef(from ?? to).current;
  useFrame((_, dt) => {
    const p = ref.current?.position;
    if (p) p.set(approach(p.x, to[0], 6, dt), approach(p.y, to[1], 6, dt), approach(p.z, to[2], 6, dt));
  });
  return (
    <group ref={ref} position={start}>
      {children}
    </group>
  );
}

/** The cord a magnet hangs by. */
function Cord({ x }: { x: number }) {
  return (
    <mesh position={[x, 2, 0]}>
      <cylinderGeometry args={[0.012, 0.012, 4, 6]} />
      <Matte color="#FFF9EC" />
    </mesh>
  );
}

function CutBench({ cut }: { cut: L.Cut }) {
  const n = L.q9Clips(cut);
  if (cut === "along")
    return (
      <>
        {[1.05, 2.4].map((y) => (
          <group key={y}>
            <Ease to={[0, y, 0]} from={[0, y > 2 ? 1.89 : 1.61, 0]}>
              <BarMagnet length={3.2} size={0.27} depth={0.5} />
              {y > 2 && [-0.8, 0.8].map((x) => <Cord key={x} x={x} />)}
            </Ease>
            {[-1.42, 1.42].map((x) => (
              <Clips key={x} at={[x, y - 0.13, 0.05]} n={n} max={3} />
            ))}
          </group>
        ))}
      </>
    );
  if (cut === "across")
    return (
      <>
        {[-1.35, 1.35].map((x) => (
          <group key={x}>
            <Ease to={[x, 1.75, 0]} from={[Math.sign(x) * 0.8, 1.75, 0]}>
              <BarMagnet length={1.6} size={0.54} />
              <Cord x={0} />
            </Ease>
            {[-0.6, 0.6].map((d) => (
              <Clips key={d} at={[x + d, 1.48, 0]} n={n} spread={0.5} />
            ))}
          </group>
        ))}
      </>
    );
  return (
    <>
      <group position={[0, 1.75, 0]}>
        <BarMagnet length={3.2} size={0.54} />
        {[-0.8, 0.8].map((x) => <Cord key={x} x={x} />)}
      </group>
      {[-1.42, 1.42].map((x) => (
        <Clips key={x} at={[x, 1.48, 0]} n={n} />
      ))}
    </>
  );
}

function NailBench({ near }: { near: boolean }) {
  const steel = <Metal color="#A7B0B8" roughness={0.36} />;
  return (
    <>
      <group position={[-1.7, 1.75, 0]}>
        <BarMagnet length={2.4} size={0.54} />
      </group>
      <Post position={[-2.4, 0, -0.3]} height={1.5} />
      <Ease to={[near ? 0.62 : 2.0, 1.75, 0]}>
        <mesh rotation={[0, 0, -Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.075, 0.075, 1.9, 22]} />
          {steel}
        </mesh>
        <mesh position={[-1.0, 0, 0]} rotation={[0, 0, -Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.2, 0.2, 0.09, 26]} />
          {steel}
        </mesh>
        <mesh position={[1.1, 0, 0]} rotation={[0, 0, -Math.PI / 2]} castShadow>
          <coneGeometry args={[0.075, 0.34, 22]} />
          {steel}
        </mesh>
      </Ease>
      <Clips at={[near ? 1.5 : 2.9, 1.68, 0.02]} n={near ? 5 : 0} max={5} />
    </>
  );
}

const SHEET: Record<Exclude<L.Sheet, "none">, { color: string; t: number }> = {
  paper: { color: "#F6EFE0", t: 0.02 },
  wood: { color: "#A9784A", t: 0.09 },
  glass: { color: "#BFE8F0", t: 0.06 },
};

function SheetBench({ sheet }: { sheet: L.Sheet }) {
  return (
    <>
      <group position={[0, 2.35, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <BarMagnet length={1.9} size={0.6} letters={false} />
      </group>
      {([["S", 2.82], ["N", 1.88]] as const).map(([p, y]) => (
        <Label3D key={p} text={p} position={[0, y, 0.32]} size={[0.46, 0.46]} style={{ bg: null, fg: "#FFFFFF", scale: 0.9 }} />
      ))}
      {sheet !== "none" && (
        <Ease key={sheet} to={[0, 1.33, 0]} from={[3.6, 1.33, 0]}>
          <RoundedBox args={[3.4, SHEET[sheet].t, 1.6]} radius={0.008} castShadow receiveShadow>
            {sheet === "glass" ? <Glass tint="#BFE8F0" opacity={0.35} /> : <Matte color={SHEET[sheet].color} />}
          </RoundedBox>
        </Ease>
      )}
      <Clips at={[0, sheet === "none" ? 1.4 : 1.29, 0]} n={6} />
    </>
  );
}

const GOALS = [
  "Break the magnet across, then along its length. Look at the poles and the clips each piece can hold.",
  "Bring the iron nail to the magnet and take it away. Watch the clips under the nail.",
  "Slide a sheet between the magnet and the clips. See whether the clips still come up.",
];

export function Station9(props: ActivityComponentProps) {
  const { play, verdicts } = useJudged<L.Q9World>(props, L.q9Initial);
  const { world, ro, patch } = play;
  const b = world.bench;
  return (
    <WorldFrame
      theme={SHOP}
      station={9}
      play={play}
     
      camera={CLOSE}
      target={AIM}
      title="Three things to try with a magnet"
      goal={GOALS[b]}
      scene={
        <Workshop>
          {b === 0 && <CutBench cut={world.cut} />}
          {b === 1 && <NailBench near={world.near} />}
          {b === 2 && <SheetBench sheet={world.sheet} />}
        </Workshop>
      }
      controls={
        <>
          <div role="group" aria-label="Choose what to try" className="flex w-full flex-wrap gap-2.5">
            {(["Break it", "Use a nail", "Block it"] as const).map((l, i) => (
              <Push key={l} on={b === i} disabled={ro} onClick={() => patch({ bench: i as 0 | 1 | 2 })}>{l}</Push>
            ))}
          </div>
          {b === 0 &&
            (["whole", "across", "along"] as const).map((c) => (
              <Push key={c} on={world.cut === c} disabled={ro} onClick={() => patch({ cut: c })} icon={<Hammer className="h-5 w-5" />}>
                {{ whole: "Whole magnet", across: "Break it across", along: "Break it along its length" }[c]}
              </Push>
            ))}
          {b === 1 && (
            <Push on={world.near} disabled={ro} onClick={() => patch({ near: !world.near })} icon={<MoveHorizontal className="h-5 w-5" />}>
              {world.near ? "Take the nail away" : "Bring the nail close"}
            </Push>
          )}
          {b === 2 &&
            (["none", "paper", "wood", "glass"] as const).map((s) => (
              <Push key={s} on={world.sheet === s} disabled={ro} onClick={() => patch({ sheet: s })} icon={<Layers className="h-5 w-5" />}>
                {s === "none" ? "No sheet" : s[0].toUpperCase() + s.slice(1)}
              </Push>
            ))}
        </>
      }
    >
      {verdicts}
    </WorldFrame>
  );
}

/* ── Station 10: the switchboard ──────────────────────────────── */

const X10 = { I: -2.7, II: -1.2, III: 0.3 } as const;
const RAIL = 2.95;
const FOOT = 0.42;

export function Station10(props: ActivityComponentProps) {
  const play = useStation<L.Q10World>(props, L.q10Initial);
  const { world, ro, patch } = play;
  const lit = L.q10Lit(world);
  const flip = (s: string) => patch({ closed: world.closed.includes(s) ? world.closed.filter((x) => x !== s) : [...world.closed, s] });
  const flow = (on: boolean) => (on ? 1.3 : 0);
  const [i1, i2, i3] = [flow(lit.I), flow(lit.II), flow(lit.III)];
  const lever = (s: string, at: V3, upright: boolean, label: V3) => (
    <group key={s}>
      <group position={at} rotation={[0, 0, upright ? Math.PI / 2 : 0]}>
        <BoardSwitch width={0.44} scale={0.92} closed={world.closed.includes(s)} disabled={ro} onPress={() => flip(s)} />
      </group>
      <Label3D text={s} position={label} size={[0.42, 0.3]} style={{ bg: null, fg: "#FFFFFF", scale: 0.95 }} />
    </group>
  );
  return (
    <WorldFrame
      theme={SHOP}
      station={10}
      play={play}
     
      camera={CAM}
      target={AIM}
      title="The switchboard"
      goal="Open and close the switches and watch where the current goes. Which ones do you need for bulb I alone?"
      scene={
        <Workshop shelf={false} lamp={lit.I || lit.II || lit.III ? 0.55 : 0.95}>
          <Board size={[7.6, 3.2]} color="#7E67B8" />
          {/* Top rail: cells, S1, then a branch for each bulb */}
          <Wire points={[[2.9, 2.25, 0], [2.9, RAIL, 0], [1.95, RAIL, 0]]} flow={i1 + i2 + i3} />
          <Wire points={[[1.35, RAIL, 0], [X10.III, RAIL, 0]]} flow={i1 + i2 + i3} />
          <Wire points={[[X10.III, RAIL, 0], [X10.II, RAIL, 0]]} flow={i1 + i2} />
          <Wire points={[[X10.II, RAIL, 0], [X10.I, RAIL, 0]]} flow={i1} />
          {(["I", "II", "III"] as const).map((b, k) => {
            const x = X10[b];
            const i = [i1, i2, i3][k];
            return (
              <group key={b}>
                <Wire points={[[x, RAIL, 0], [x, 2.62, 0]]} flow={i} />
                <Wire points={[[x, 2.08, 0], [x, 1.86, 0], [x + 0.42, 1.7, 0], [x + 0.42, 0.95, 0], [x, 0.9, 0], [x, FOOT, 0]]} flow={i} />
                <Bulb position={[x, 0.92, 0.06]} power={i ? 0.95 : 0} scale={0.86} />
                <Label3D text={b} position={[x - 0.52, 1.15, 0]} size={[0.4, 0.32]} style={{ bg: null, fg: "#FFFFFF", scale: 0.95 }} />
              </group>
            );
          })}
          {/* Bottom rail: I and II return through S5, III joins after it */}
          <Wire points={[[X10.I, FOOT, 0], [X10.II, FOOT, 0]]} flow={i1} />
          <Wire points={[[X10.II, FOOT, 0], [-0.75, FOOT, 0]]} flow={i1 + i2} />
          <Wire points={[[-0.15, FOOT, 0], [X10.III, FOOT, 0]]} flow={i1 + i2} />
          <Wire points={[[X10.III, FOOT, 0], [2.9, FOOT, 0], [2.9, 0.85, 0]]} flow={i1 + i2 + i3} />
          {[1.9, 1.2].map((y) => (
            <group key={y} position={[2.9, y, 0.06]} rotation={[0, 0, Math.PI / 2]}>
              <Cell length={0.7} />
            </group>
          ))}
          {lever("S1", [1.65, RAIL, 0], false, [1.65, RAIL - 0.34, 0])}
          {lever("S2", [X10.I, 2.35, 0], true, [X10.I + 0.46, 2.35, 0])}
          {lever("S3", [X10.II, 2.35, 0], true, [X10.II + 0.46, 2.35, 0])}
          {lever("S4", [X10.III, 2.35, 0], true, [X10.III + 0.46, 2.35, 0])}
          {lever("S5", [-0.45, FOOT, 0], false, [-0.45, FOOT - 0.3, 0.02])}
        </Workshop>
      }
      controls={L.Q10_SWITCHES.map((s) => (
        <Push key={s} on={world.closed.includes(s)} disabled={ro} onClick={() => flip(s)}>
          {s} {world.closed.includes(s) ? "closed" : "open"}
        </Push>
      ))}
    />
  );
}
