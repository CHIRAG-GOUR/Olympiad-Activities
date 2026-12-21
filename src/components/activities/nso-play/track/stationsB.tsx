"use client";

import React, { useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import type { ActivityComponentProps } from "../../kit/types";
import { Bicycle, Car } from "../../ieo_g6_seta-play/props3D";
import { GraphBoard, type Plot } from "../world/GraphBoard";
import { WorldFrame } from "../world/Frame";
import { Lane, Outdoors, Runner, Sign } from "../world/outdoors";
import { Label3D, Matte, type V3 } from "../world/parts";
import { TimeBar, Ticker, useClock, withClock, type Clock } from "../world/time";
import { useJudged, useStation } from "../world/useStation";
import { BLUE, Dial, Drop, LOOK, Mover, Pendulum, Pennant, RED, TRACK, VIEW } from "./Track";
import * as L from "./logic";

type Nothing = Record<string, never>;

/* ── Station 6: down the runway ───────────────────────────────── */

const TOP: [number, number] = [-4.5, 2.55];
const FOOT: [number, number] = [-1.1, 0.35];
const SLOPE = Math.hypot(FOOT[0] - TOP[0], FOOT[1] - TOP[1]);
const R = 0.3;
const k6 = (s: number) => (s / L.Q6_SLOPE) * SLOPE;
/** Centre of the ball after rolling `s` along the track. */
function at6(s: number): [number, number] {
  const k = k6(s);
  const nx = ((TOP[1] - FOOT[1]) / SLOPE) * R;
  const ny = ((FOOT[0] - TOP[0]) / SLOPE) * R;
  if (k > SLOPE) return [Math.max(FOOT[0] + nx, FOOT[0] + k - SLOPE), FOOT[1] + R];
  const f = k / SLOPE;
  return [TOP[0] + (FOOT[0] - TOP[0]) * f + nx, Math.max(FOOT[1] + R, TOP[1] + (FOOT[1] - TOP[1]) * f + ny)];
}
const END6 = 3.25;

function RollingBall({ clock }: { clock: Clock }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(() => {
    if (!ref.current) return;
    const { s } = L.q6(clock.t);
    const [x, y] = at6(s);
    ref.current.position.set(x, y, 0.4);
    ref.current.rotation.z = -k6(s) / R;
  });
  return (
    <group ref={ref}>
      <mesh castShadow>
        <sphereGeometry args={[R, 36, 28]} />
        <meshPhysicalMaterial color="#B3261E" roughness={0.4} clearcoat={0.7} />
      </mesh>
      {[0, Math.PI / 2].map((a) => (
        <mesh key={a} rotation={[0, a, 0]}>
          <torusGeometry args={[R * 1.005, 0.014, 8, 40]} />
          <meshBasicMaterial color="#FFF3DC" />
        </mesh>
      ))}
    </group>
  );
}

export function Station6(props: ActivityComponentProps) {
  const play = useStation<Nothing>(props, {});
  const clock = useClock(END6, 0.8);
  const tilt = Math.atan2(FOOT[1] - TOP[1], FOOT[0] - TOP[0]);
  const top = L.q6(L.Q6_SLOPE_TIME).v;
  const block = (x: number, h: number) => (
    <mesh key={x} position={[x, h / 2, 0.4]} castShadow>
      <boxGeometry args={[0.16, h, 1]} />
      <Matte color="#A66F3F" />
    </mesh>
  );
  return (
    <WorldFrame
      theme={TRACK}
      station={6}
      play={withClock(play, clock)}
      camera={VIEW}
      target={LOOK}
      title="Down the runway"
      goal="Let the ball go and watch the speed dial. A mark is left every quarter of a second. What does the speed do on the slope, and what on the smooth flat part?"
      scene={
        <Outdoors>
          <Ticker clock={clock} />
          <mesh position={[(TOP[0] + FOOT[0]) / 2, (TOP[1] + FOOT[1]) / 2 - 0.05, 0.4]} rotation={[0, 0, tilt]} castShadow receiveShadow>
            <boxGeometry args={[SLOPE, 0.1, 1.2]} />
            <Matte color="#E3A857" />
          </mesh>
          <mesh position={[2.2, FOOT[1] - 0.05, 0.4]} castShadow receiveShadow>
            <boxGeometry args={[6.62, 0.1, 1.2]} />
            <Matte color="#F2D9A8" />
          </mesh>
          {[[-4.3, 2.3], [-2.9, 1.4], [-0.6, 0.3], [2, 0.3], [5, 0.3]].map(([x, h]) => block(x, h))}
          {Array.from({ length: 14 }, (_, i) => {
            const [x, y] = at6(L.q6(i * 0.25).s);
            return (
              <Drop key={i} clock={clock} at={i * 0.25} position={[x, y, 1.02]}>
                <mesh>
                  <sphereGeometry args={[0.07, 16, 12]} />
                  <meshBasicMaterial color={BLUE} toneMapped={false} />
                </mesh>
              </Drop>
            );
          })}
          <RollingBall clock={clock} />
          <mesh position={[1.6, 0.7, -1.3]} castShadow>
            <boxGeometry args={[0.18, 1.4, 0.1]} />
            <Matte color="#8A5A34" />
          </mesh>
          <Dial value={() => (L.q6(clock.t).v / top) * 0.8} position={[1.6, 2.3, -1.2]} label="Speed" />
        </Outdoors>
      }
      controls={<TimeBar clock={clock} disabled={play.ro} start="Let it go" label={(t) => `${t.toFixed(2)} s`} />}
    />
  );
}

/* ── Station 7: run the distance graph ────────────────────────── */

const x7 = (m: number) => -4.4 + (m / 40) * 8.8;
const PLOT7: Plot = {
  x: { min: 0, max: 21, ticks: [[5, "5"], [10, "10"], [15, "15"], [20, "20"]], name: "Time (s)" },
  y: { min: 0, max: 34, ticks: [[10, "10"], [20, "20"], [30, "30"]], name: "Distance (m)" },
  lines: [{ pts: L.Q7_LINE, color: RED }],
};
const FLAGS = ["#7C3AED", "#0E7490", "#B45309", "#BE185D", "#15803D"];

export function Station7(props: ActivityComponentProps) {
  const play = useStation<Nothing>(props, {});
  const clock = useClock(20, 2.4);
  const at = (t: number) => L.along(L.Q7_LINE, t);
  return (
    <WorldFrame
      theme={TRACK}
      station={7}
      play={withClock(play, clock)}
      camera={VIEW}
      target={LOOK}
      title="Run the distance graph"
      goal="Start the runner and compare the graph with the track. A flag is planted every 5 seconds, so you can see the ground covered in each interval."
      scene={
        <Outdoors>
          <Ticker clock={clock} />
          <Lane z={0.9} width={1.2} />
          <GraphBoard plot={PLOT7} size={[4.8, 2.6]} position={[0, 0, -2.2]} clock={clock} dots={[(t) => [t, at(t)]]} />
          {[0, 10, 20, 30, 40].map((m) => (
            <Sign key={m} text={`${m} m`} position={[x7(m), 0, 2.15]} />
          ))}
          {FLAGS.map((c, i) => (
            <Drop key={c} clock={clock} at={i * 5} position={[x7(at(i * 5)), 0, i % 2 ? 0.05 : -0.45]}>
              <Pennant text={`${i * 5} s`} color={c} height={i % 2 ? 1 : 1.5} />
            </Drop>
          ))}
          <Runner x={() => x7(at(clock.t))} z={0.95} shirt="#F59E0B" scale={0.85} />
        </Outdoors>
      }
      controls={<TimeBar clock={clock} disabled={play.ro} start="Run" label={(t) => `${t.toFixed(1)} s`} />}
    />
  );
}

/* ── Station 8: two friends, two starts ───────────────────────── */

const x8 = (km: number) => -4.6 + (km / 60) * 9.2;
const PLOT8: Plot = {
  x: { min: 0, max: 124, ticks: [[0, "9:00"], [60, "10:00"], [120, "11:00"]], name: "Time (am)" },
  y: { min: 0, max: 66, ticks: [[20, "20"], [40, "40"], [60, "60"]], name: "Distance (km)" },
  lines: [
    { pts: L.Q8_X, color: RED, name: "X", at: [98, 62] },
    { pts: L.Q8_Y, color: BLUE, name: "Y", at: [116, 42] },
  ],
};

export function Station8(props: ActivityComponentProps) {
  const { play, verdicts } = useJudged<L.Judged>(props, L.judged);
  const clock = useClock(105, 12);
  const badge = { fg: "#FFFFFF", scale: 0.8, radius: 0.5 };
  return (
    <WorldFrame
      theme={TRACK}
      station={8}
      play={withClock(play, clock)}
      camera={VIEW}
      target={LOOK}
      title="Two friends on the road"
      goal="Start the morning at 9:00. Watch when each friend sets off, how fast each one goes and where they are together, then mark each statement."
      scene={
        <Outdoors>
          <Ticker clock={clock} />
          <Lane z={0.35} width={1} color="#7C858D" dashed />
          <Lane z={1.4} width={1} color="#8B949C" dashed />
          <GraphBoard
            plot={PLOT8}
            size={[4.8, 2.6]}
            position={[0, 0, -2.4]}
            clock={clock}
            dots={[(t) => [Math.max(60, t), L.along(L.Q8_X, t)], (t) => [t, L.along(L.Q8_Y, t)]]}
          />
          {[0, 20, 40, 60].map((m) => (
            <Sign key={m} text={`${m} km`} position={[x8(m), 0, 2.3]} size={[0.9, 0.36]} />
          ))}
          <Mover x={() => x8(L.along(L.Q8_X, clock.t))} position={[x8(0), 0, 0.35]}>
            <group scale={0.6}>
              <Car c={RED} />
            </group>
            <Label3D text="X" position={[0, 0.98, 0]} size={[0.38, 0.38]} billboard style={{ bg: RED, ...badge }} />
          </Mover>
          <Mover x={() => x8(L.along(L.Q8_Y, clock.t))} position={[x8(0), 0, 1.4]}>
            <Bicycle frame={BLUE} spin={0} s={0.85} />
            <Label3D text="Y" position={[0, 1.02, 0]} size={[0.38, 0.38]} billboard style={{ bg: BLUE, ...badge }} />
          </Mover>
        </Outdoors>
      }
      controls={<TimeBar clock={clock} disabled={play.ro} start="Start" label={(t) => `${L.clockTime(t)} am`} />}
    >
      {verdicts}
    </WorldFrame>
  );
}

/* ── Station 9: time the great pendulum ───────────────────────── */

const P9: V3 = [0, 0, -0.2];
const H9 = 3.7;
const S9 = 0.68;
const REACH = (H9 - 0.75) * Math.sin(S9);

export function Station9(props: ActivityComponentProps) {
  const play = useStation<Nothing>(props, {});
  const clock = useClock(20, 1);
  return (
    <WorldFrame
      theme={TRACK}
      station={9}
      play={withClock(play, clock)}
      camera={{ position: [0, 2.6, 12.6], fov: 22 }}
      target={[0, 1.95, 0]}
      title="Time the great pendulum"
      goal="The bob leaves Y and moves towards W. Follow it until it has made one full oscillation, then keep going for two. Pause whenever you like."
      scene={
        <Outdoors aspect={1.6}>
          <Ticker clock={clock} />
          <Lane z={0} width={2.4} color="#E8C48A" line="#FFF3D6" />
          <Pendulum side={() => L.q9Side(clock.t)} position={P9} height={H9} swing={S9} color="#C7651F" />
          {([["W", -1], ["Y", 0], ["X", 1]] as const).map(([n, s]) => (
            <group key={n} position={[s * REACH, 0, 0.75]}>
              <mesh position={[0, 0.04, 0]} receiveShadow>
                <cylinderGeometry args={[0.38, 0.42, 0.08, 36]} />
                <Matte color={s ? "#4B79A8" : "#D9402F"} />
              </mesh>
              <Label3D text={n} position={[0, 0.3, 0.3]} size={[0.46, 0.46]} billboard style={{ bg: "#FFFFFF", fg: "#1C3322", scale: 0.8, radius: 0.5 }} />
            </group>
          ))}
        </Outdoors>
      }
      controls={<TimeBar clock={clock} disabled={play.ro} start="Let it swing" label={(t) => `${t.toFixed(1)} s`} />}
    />
  );
}

/* ── Station 10: the toy car's tape ───────────────────────────── */

const x10 = (m: number) => -4.2 + (m / 10) * 8.4;
const PLOT10: Plot = {
  x: { min: 0, max: 42, ticks: [[10, "10"], [20, "20"], [30, "30"], [40, "40"]], name: "Time (s)" },
  y: { min: 0, max: 11.4, ticks: [[5, "5"], [7, "7"], [10, "10"]], name: "Displacement (m)" },
  lines: [{ pts: L.Q10_LINE, color: RED }],
};
const TAPE = ["#7C3AED", "#0E9488", "#E08A00", "#DB2777"];

/** The strip the car lays down during one 10 s stretch; it grows as the car moves. */
function Tape({ clock, i }: { clock: Clock; i: number }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(() => {
    const m = ref.current;
    if (!m) return;
    const from = x10(L.along(L.Q10_LINE, i * 10));
    const now = x10(L.along(L.Q10_LINE, Math.min(clock.t, (i + 1) * 10)));
    m.visible = clock.t > i * 10 + 0.01;
    m.scale.x = Math.max(0.001, Math.abs(now - from));
    m.position.x = (from + now) / 2;
  });
  return (
    <mesh ref={ref} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, i === 3 ? 1.58 : 1.32]} visible={false}>
      <planeGeometry args={[1, 0.18]} />
      <meshBasicMaterial color={TAPE[i]} toneMapped={false} />
    </mesh>
  );
}

export function Station10(props: ActivityComponentProps) {
  const { play, verdicts } = useJudged<L.Judged>(props, L.judged);
  const clock = useClock(40, 4.5);
  const at = (t: number) => L.along(L.Q10_LINE, t);
  return (
    <WorldFrame
      theme={TRACK}
      station={10}
      play={withClock(play, clock)}
      camera={VIEW}
      target={LOOK}
      title="Follow the toy car"
      goal="The car lays a new colour of tape for every 10 seconds. Read the metre marks, compare the pieces of tape and mark each statement."
      scene={
        <Outdoors>
          <Ticker clock={clock} />
          <Lane z={0.95} width={1.7} color="#F3E3C0" line="#A66F3F" />
          <GraphBoard plot={PLOT10} size={[4.8, 2.6]} position={[0, 0, -2.2]} clock={clock} dots={[(t) => [t, at(t)]]} />
          {Array.from({ length: 11 }, (_, m) => (
            <group key={m} position={[x10(m), 0.02, 0]}>
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 1.45]}>
                <planeGeometry args={[0.035, 0.6]} />
                <meshBasicMaterial color="#6B4A2A" />
              </mesh>
              <Label3D text={m === 10 ? "10 m" : `${m}`} position={[0, 0.06, 2.08]} rotation={[-0.9, 0, 0]} size={[m === 10 ? 0.8 : 0.42, 0.42]} style={{ bg: null, fg: "#1C3322", scale: 0.95 }} />
            </group>
          ))}
          {TAPE.map((c, i) => (
            <Tape key={c} clock={clock} i={i} />
          ))}
          <Mover x={() => x10(at(clock.t))} position={[x10(0), 0, 0.72]}>
            <group scale={0.46}>
              <Car c={RED} />
            </group>
          </Mover>
        </Outdoors>
      }
      controls={<TimeBar clock={clock} disabled={play.ro} start="Wind it up" label={(t) => `${t.toFixed(0)} s`} />}
    >
      {verdicts}
    </WorldFrame>
  );
}
