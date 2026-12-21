"use client";

import React, { useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import type { ActivityComponentProps } from "../../kit/types";
import type { JudgeCfg } from "../types";
import { cfgOf } from "../Shell";
import { Carry, CarryKeys, type CarryProps } from "./carry";
import { Verdicts, WorldFrame, type WorldTheme } from "./Frame";
import { approach, type V3 } from "./parts";
import { TimeBar, Ticker, useClock, withClock, type Clock } from "./time";
import { useStation } from "./useStation";

/** What one station puts on screen, worked out from the student's saved play. */
export interface StationUi {
  scene: React.ReactNode;
  /** Things to pick up and put somewhere: drawn in the scene, and as plain menus for the keyboard. */
  carry?: Omit<CarryProps, "disabled">;
  controls?: React.ReactNode;
  readout?: React.ReactNode;
  notes?: React.ReactNode;
}
export interface StationTools<W> {
  world: W;
  ro: boolean;
  patch: (p: Partial<W>) => void;
  clock: Clock;
}
export interface View {
  position: V3;
  target: V3;
  fov?: number;
  /** Narrower frames than this get a wider lens, so nothing is cut off on a phone. */
  aspect?: number;
}
export interface StationSpec<W> {
  title: string;
  goal: string;
  start: W;
  /** Length in scene seconds, and scene seconds per real second. Adds the time slider. */
  time?: { end: number; rate: number; start: string; label: (t: number) => string };
  /** Show the question's own statements for the student to mark. Needs `v: {}` in `start`. */
  judged?: boolean;
  view?: Partial<View>;
  ui: (s: StationTools<W>) => StationUi;
}

/** One paper's world: a theme, a camera and the place around every station. */
export function worldOf(theme: WorldTheme, view: View, Place: React.ComponentType<{ fov: number; aspect: number; children: React.ReactNode }>) {
  return function station<W extends object>(n: number, spec: StationSpec<W>): React.ComponentType<ActivityComponentProps> {
    const v = { fov: 22, aspect: 2.3, ...view, ...spec.view };
    function Station(props: ActivityComponentProps) {
      const play = useStation<W>(props, spec.start);
      const clock = useClock(spec.time?.end ?? 1, spec.time?.rate ?? 1);
      const { world, ro, patch } = play;
      const ui = spec.ui({ world, ro, patch, clock });
      const marks = (world as { v?: Record<string, 0 | 1> }).v ?? {};
      const cfg = cfgOf<JudgeCfg>(props.question);
      return (
        <WorldFrame
          theme={theme}
          station={n}
          play={spec.time ? withClock(play, clock) : play}
          camera={{ position: v.position, fov: v.fov }}
          target={v.target}
          title={spec.title}
          goal={spec.goal}
          readout={ui.readout}
          scene={
            <Place fov={v.fov} aspect={v.aspect}>
              {spec.time && <Ticker clock={clock} />}
              {ui.scene}
              {ui.carry && <Carry {...ui.carry} disabled={ro} />}
            </Place>
          }
          controls={
            (ui.controls || spec.time || ui.carry) && (
              <>
                {ui.controls}
                {spec.time && <TimeBar clock={clock} disabled={ro} start={spec.time.start} label={spec.time.label} />}
                {ui.carry && <CarryKeys {...ui.carry} disabled={ro} />}
              </>
            )
          }
        >
          {spec.judged && (
            <Verdicts name={props.questionId ?? cfg.title} statements={cfg.statements} labels={cfg.labels ?? ["True", "False"]} marks={marks} disabled={ro} onMark={(id, val) => patch({ v: { ...marks, [id]: val } } as unknown as Partial<W>)} />
          )}
          {ui.notes}
        </WorldFrame>
      );
    }
    return Station;
  };
}

/** Eases its children to a place, turn and size. It starts there, so nothing flies in on load. */
export function Glide({ p = [0, 0, 0], r = [0, 0, 0], s = 1, rate = 5, children, ...rest }: { p?: V3; r?: V3; s?: number; rate?: number; children?: React.ReactNode } & Record<string, unknown>) {
  const ref = useRef<THREE.Group>(null);
  const from = useRef({ p, r, s });
  useFrame((_, dt) => {
    const g = ref.current;
    if (!g) return;
    g.position.set(approach(g.position.x, p[0], rate, dt), approach(g.position.y, p[1], rate, dt), approach(g.position.z, p[2], rate, dt));
    g.rotation.set(approach(g.rotation.x, r[0], rate, dt), approach(g.rotation.y, r[1], rate, dt), approach(g.rotation.z, r[2], rate, dt));
    g.scale.setScalar(Math.max(0.0001, approach(g.scale.x, s, rate, dt)));
  });
  return (
    <group ref={ref} position={from.current.p} rotation={from.current.r} scale={Math.max(0.0001, from.current.s)} {...rest}>
      {children}
    </group>
  );
}

/** Runs `move(group, seconds, dt)` every frame. */
export function Live({ move, children, p = [0, 0, 0] }: { move: (g: THREE.Group, t: number, dt: number) => void; children: React.ReactNode; p?: V3 }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }, dt) => {
    if (ref.current) move(ref.current, clock.elapsedTime, dt);
  });
  return (
    <group ref={ref} position={p}>
      {children}
    </group>
  );
}

const hold = (v: number) => Math.min(1, Math.max(0.001, v));
/** Grows its children from nothing as `by()` goes from 0 to 1; `up` stretches them upwards only. */
export function Swell({ by, p, up, children }: { by: () => number; p?: V3; up?: boolean; children: React.ReactNode }) {
  return (
    <Live p={p} move={(g) => (up ? g.scale.set(1, hold(by()), 1) : g.scale.setScalar(hold(by())))}>
      {children}
    </Live>
  );
}
/** How far time `t` is through the stretch `from`…`to`, 0 to 1. */
export const span = (t: number, from: number, to: number) => Math.min(1, Math.max(0, (t - from) / (to - from)));
