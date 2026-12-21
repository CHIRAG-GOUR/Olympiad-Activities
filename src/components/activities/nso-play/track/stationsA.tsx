"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { ArrowRight, Camera, Minus, Plus, Undo2 } from "lucide-react";
import type { ActivityComponentProps } from "../../kit/types";
import { Bunting, Car, House } from "../../ieo_g6_seta-play/props3D";
import { GraphBoard, type Plot } from "../world/GraphBoard";
import { Meter, Push, WorldFrame, useTheme } from "../world/Frame";
import { Lane, Outdoors, Runner, Sign } from "../world/outdoors";
import { Halo, Label3D, Matte, Metal, Plastic, approach } from "../world/parts";
import { TimeBar, Ticker, useClock, useMoment, withClock, type Clock } from "../world/time";
import { useStation } from "../world/useStation";
import { BLUE, LOOK, Mover, Pendulum, RED, TRACK, VIEW } from "./Track";
import * as L from "./logic";

type Nothing = Record<string, never>;

/* ── Station 1: run the race on each graph ────────────────────── */

const RACE = 10;
const x1 = (m: number) => -4.7 + (m / 400) * 9.4;
const curve = (f: (u: number) => number) => Array.from({ length: 41 }, (_, i) => [i / 40, f(i / 40)] as [number, number]);
const Q_NAME: Record<L.Card, [number, number]> = { A: [0.72, 0.16], B: [0.5, 0.82], C: [0.72, 0.98], D: [0.3, 0.86] };

export function Station1(props: ActivityComponentProps) {
  const play = useStation<L.Q1World>(props, L.q1Initial);
  const { world, ro, patch } = play;
  const clock = useClock(RACE, 1.6);
  const plot = useMemo<Plot>(
    () => ({
      x: { min: 0, max: 1.08, ticks: [[0, "0"], [1, "t"]], name: "Time" },
      y: { min: 0, max: 1.12, ticks: [], name: "Speed" },
      lines: [
        { pts: curve((u) => u), color: RED, dash: true, name: "P", at: [0.36, 0.44] },
        { pts: curve(L.Q1_SPEED[world.card]), color: BLUE, name: "Q", at: Q_NAME[world.card] },
      ],
    }),
    [world.card]
  );
  const u = () => clock.t / RACE;
  return (
    <WorldFrame
      theme={TRACK}
      station={1}
      play={withClock(play, clock)}
      camera={VIEW}
      target={LOOK}
      title="Race by the graph"
      goal="Pick a graph and start the race. P and Q run exactly as that graph says. Look at the 200 m line when time t is up."
      scene={
        <Outdoors>
          <Ticker clock={clock} />
          <Lane z={0.5} width={0.95} />
          <Lane z={1.5} width={0.95} />
          <GraphBoard plot={plot} size={[4.6, 2.5]} position={[0, 0, -2.3]} clock={clock} dots={[() => [u(), u()], () => [u(), L.Q1_SPEED[world.card](u())]]} />
          {[0, 100, 200, 300, 400].map((m) => (
            <Sign key={m} text={`${m} m`} position={[x1(m), 0, 2.3]} color={m === 200 ? "#FFE08A" : "#FFFFFF"} />
          ))}
          {/* The finishing line: a chequered strip across both lanes. */}
          {Array.from({ length: 20 }, (_, i) => (
            <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[x1(200) + (i % 2 ? 0.06 : -0.06), 0.02, 0.1 + Math.floor(i / 2) * 0.2]}>
              <planeGeometry args={[0.12, 0.2]} />
              <meshBasicMaterial color={(i + Math.floor(i / 2)) % 2 ? "#FFFFFF" : "#1C2A3A"} />
            </mesh>
          ))}
          <Bunting from={[-6.6, 2.9, -3]} to={[-2.6, 3, -2.5]} />
          <Bunting from={[2.6, 3, -2.5]} to={[6.6, 2.9, -3]} />
          <Runner x={() => x1(L.q1P(u()))} z={0.5} shirt={RED} label="P" scale={0.82} />
          <Runner x={() => x1(L.q1Q(world.card, u()))} z={1.5} shirt={BLUE} skin="#E3B08A" label="Q" scale={0.82} />
        </Outdoors>
      }
      controls={
        <>
          <div role="group" aria-label="Graph" className="flex flex-wrap gap-2">
            {(["A", "B", "C", "D"] as const).map((c) => (
              <Push
                key={c}
                on={world.card === c}
                disabled={ro}
                onClick={() => {
                  clock.set(0);
                  patch({ card: c });
                }}
              >
                Graph {c}
              </Push>
            ))}
          </div>
          <TimeBar clock={clock} disabled={ro} start="Start the race" label={(t) => (t >= RACE ? "time t" : `${(t / RACE).toFixed(2)} t`)} />
        </>
      }
    />
  );
}

/* ── Station 2: drive by the velocity graph ───────────────────── */

const x2 = (m: number) => -4.4 + (m / 200) * 8.6;
const PLOT2: Plot = {
  x: { min: 0, max: 42, ticks: [[10, "10"], [20, "20"], [30, "30"], [40, "40"]], name: "Time (s)" },
  y: { min: -22, max: 24, ticks: [[-20, "−20"], [-10, "−10"], [0, "0"], [10, "10"], [20, "20"]], name: "Velocity (m/s)" },
  lines: [{ pts: [[0, 20], [40, -20]], color: RED }],
};

function VelocityMeter({ clock }: { clock: Clock }) {
  const v = useMoment(clock, (t) => Math.round(L.q2V(t)));
  return <Meter label="Velocity" value={`${v < 0 ? "−" : ""}${Math.abs(v)} m/s`} />;
}

export function Station2(props: ActivityComponentProps) {
  const play = useStation<Nothing>(props, {});
  const clock = useClock(40, 4.5);
  return (
    <WorldFrame
      theme={TRACK}
      station={2}
      play={withClock(play, clock)}
      camera={VIEW}
      target={LOOK}
      title="Drive the graph"
      goal="The buggy starts at 0 m and follows the graph. Run it for the full 40 s. When the velocity is negative, which way does it go?"
      readout={<VelocityMeter clock={clock} />}
      scene={
        <Outdoors>
          <Ticker clock={clock} />
          <Lane z={0.9} width={1.5} color="#8B949C" />
          <GraphBoard plot={PLOT2} size={[4.8, 2.7]} position={[0, 0, -2.3]} clock={clock} dots={[(t) => [t, L.q2V(t)]]} />
          {[0, 50, 100, 150, 200].map((m) => (
            <Sign key={m} text={`${m} m`} position={[x2(m), 0, 2.1]} color={m ? "#FFFFFF" : "#FFE08A"} />
          ))}
          <Mover x={() => x2(L.q2X(clock.t))} position={[x2(0), 0, 0.9]}>
            <group scale={0.72}>
              <Car c="#F59E0B" />
            </group>
          </Mover>
        </Outdoors>
      }
      controls={<TimeBar clock={clock} disabled={play.ro} start="Drive" label={(t) => `${t.toFixed(0)} s`} />}
    />
  );
}

/* ── Station 3: read the odometer to school ───────────────────── */

const x3 = (step: number) => -4.2 + step * 1.75;
const SET_OFF = 7 * 60 + 30;

function StepCar({ step }: { step: number }) {
  const ref = useRef<THREE.Group>(null);
  const start = useRef(x3(step));
  useFrame((_, dt) => {
    if (ref.current) ref.current.position.x = approach(ref.current.position.x, x3(step), 2.4, dt);
  });
  return (
    <group ref={ref} position={[start.current, 0, 0.9]} scale={0.72}>
      <Car c="#2F7FD6" />
    </group>
  );
}

function Stepper({ label, value, unit, step, max, made, onSet, disabled }: { label: string; value: number; unit: string; step: number; max: number; made: string; onSet: (v: number) => void; disabled: boolean }) {
  const t = useTheme();
  const btn = "grid h-11 w-11 place-items-center rounded-xl border-2 disabled:opacity-40";
  return (
    <div role="group" aria-label={label} className="flex flex-1 basis-[300px] flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl border p-1.5 pl-4" style={{ background: t.panel, borderColor: t.line }}>
      <span className="text-[16px] font-bold">{label}</span>
      <span className="flex items-center gap-2">
        <button type="button" aria-label={`Less ${label.toLowerCase()}`} disabled={disabled || value <= 0} onClick={() => onSet(value - step)} className={btn} style={{ borderColor: t.line }}>
          <Minus className="h-5 w-5" />
        </button>
        <output className="min-w-[74px] text-center text-[18px] font-extrabold tabular-nums">
          {value} {unit}
        </output>
        <button type="button" aria-label={`More ${label.toLowerCase()}`} disabled={disabled || value >= max} onClick={() => onSet(value + step)} className={btn} style={{ borderColor: t.line }}>
          <Plus className="h-5 w-5" />
        </button>
      </span>
      <span className="text-[16px] font-semibold tabular-nums" style={{ color: t.muted }}>
        = {made}
      </span>
    </div>
  );
}

export function Station3(props: ActivityComponentProps) {
  const play = useStation<L.Q3World>(props, L.q3Initial);
  const { world, ro, patch } = play;
  return (
    <WorldFrame
      theme={TRACK}
      station={3}
      play={play}
      camera={VIEW}
      target={LOOK}
      title="Rohan's ride to school"
      goal="Drive five minutes at a time and read the clock and the odometer. Set how far the car went and how long it took, to see them in metres and seconds."
      scene={
        <Outdoors>
          <Lane z={0.9} width={1.6} color="#7C858D" dashed />
          <House p={[4.4, 0, -1.7]} w={2.6} h={1.6} d={1.7} wall="#FFF1D0" roof="#C2452D" />
          <Sign text="SCHOOL" position={[4.4, 0, -0.45]} size={[1.2, 0.4]} height={0.5} color="#FFE08A" />
          <House p={[-5.2, 0, -2]} w={1.8} h={1.2} d={1.4} wall="#E9F3FB" roof="#4B79A8" />
          {/* Clock and odometer, side by side on one board. */}
          <group position={[-0.5, 0, -1.9]}>
            {[-1.9, 1.9].map((x) => (
              <mesh key={x} position={[x, 0.5, 0]} castShadow>
                <boxGeometry args={[0.14, 1, 0.12]} />
                <Matte color="#8A5A34" />
              </mesh>
            ))}
            <mesh position={[0, 1.75, 0]} castShadow>
              <boxGeometry args={[4.9, 1.75, 0.18]} />
              <Plastic color="#2F6F8F" />
            </mesh>
            <Label3D text="Time" position={[-1.5, 2.36, 0.1]} size={[1, 0.3]} style={{ bg: null, fg: "#FFFFFF", scale: 0.9 }} />
            <Label3D text={L.clockTime(world.step * 5, SET_OFF)} position={[-1.5, 1.65, 0.1]} size={[1.5, 0.86]} style={{ bg: "#FFFFFF", fg: "#1C2A3A", scale: 0.72, radius: 0.1 }} />
            <Label3D text="Odometer (km)" position={[0.92, 2.36, 0.1]} size={[2, 0.3]} style={{ bg: null, fg: "#FFFFFF", scale: 0.9 }} />
            {String(L.Q3_KM[world.step])
              .split("")
              .map((d, i) => (
                <Label3D key={i} text={d} position={[-0.14 + i * 0.53, 1.65, 0.1]} size={[0.48, 0.86]} style={{ bg: "#FFF3D6", fg: "#1C2A3A", scale: 0.8, radius: 0.12 }} />
              ))}
          </group>
          {L.Q3_KM.map((_, i) => (
            <Sign key={i} text={L.clockTime(i * 5, SET_OFF)} position={[x3(i), 0, 2.15]} size={[0.72, 0.34]} color={i <= world.step ? "#FFE08A" : "#FFFFFF"} />
          ))}
          <StepCar step={world.step} />
        </Outdoors>
      }
      controls={
        <>
          <Push disabled={ro || world.step >= 4} onClick={() => patch({ step: world.step + 1 })} icon={<ArrowRight className="h-5 w-5" />}>
            Drive 5 minutes
          </Push>
          <Push disabled={ro || world.step <= 0} onClick={() => patch({ step: world.step - 1 })} icon={<Undo2 className="h-5 w-5" />}>
            Back 5 minutes
          </Push>
          <Stepper label="Distance" value={world.km} unit="km" step={1} max={20} made={`${(world.km * 1000).toLocaleString("en-IN")} m`} disabled={ro} onSet={(km) => patch({ km })} />
          <Stepper label="Time taken" value={world.min} unit="min" step={5} max={60} made={`${(world.min * 60).toLocaleString("en-IN")} s`} disabled={ro} onSet={(min) => patch({ min })} />
        </>
      }
    />
  );
}

/* ── Station 4: a swinging clock for the car ──────────────────── */

const x4 = (m: number) => -4.7 + (m / 300) * 9.4;
const PLOT4: Plot = {
  x: { min: 0, max: 4.4, ticks: [[1, "1"], [2, "2"], [3, "3"], [4, "4"]], name: "Time (s)" },
  y: { min: -1.2, max: 1.35, ticks: [], name: "Velocity of the bob" },
  lines: [{ pts: Array.from({ length: 81 }, (_, i) => [i / 20, L.q4V(i / 20)] as [number, number]), color: RED }],
};

export function Station4(props: ActivityComponentProps) {
  const play = useStation<Nothing>(props, {});
  const clock = useClock(15, 1);
  return (
    <WorldFrame
      theme={TRACK}
      station={4}
      play={withClock(play, clock)}
      camera={VIEW}
      target={LOOK}
      title="Five swings, one car"
      goal="The bob and the car set off together, and the car drives at a steady 20 m/s. Count the oscillations, pause after five, and see where the car is."
      scene={
        <Outdoors>
          <Ticker clock={clock} />
          <Lane z={1.2} width={1.3} color="#7C858D" dashed />
          <Pendulum side={() => L.q4Side(clock.t)} position={[-2.9, 0, -1.4]} />
          <GraphBoard plot={PLOT4} size={[4.4, 2.2]} position={[2.1, 0, -1.9]} clock={clock} dots={[(t) => [t > 4 ? t % 2 : t, L.q4V(t)]]} />
          {[0, 50, 100, 150, 200, 250, 300].map((m) => (
            <Sign key={m} text={`${m} m`} position={[x4(m), 0, 2.25]} color={m ? "#FFFFFF" : "#FFE08A"} />
          ))}
          <Mover x={() => x4(L.q4Car(clock.t))} position={[x4(0), 0, 1.2]}>
            <group scale={0.62}>
              <Car c={BLUE} />
            </group>
          </Mover>
        </Outdoors>
      }
      controls={<TimeBar clock={clock} disabled={play.ro} start="Let go" label={(t) => `${t.toFixed(1)} s`} />}
    />
  );
}

/* ── Station 5: photograph a falling ball ─────────────────────── */

const y5 = (m: number) => 3.75 - (m / 6) * 3.5;

function Falling({ shots }: { shots: number }) {
  const ball = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (ball.current) ball.current.position.y = approach(ball.current.position.y, y5(L.q5Fall(shots)), 9, dt);
  });
  return (
    <>
      {Array.from({ length: shots - 1 }, (_, i) => (
        <mesh key={i} position={[0, y5(L.q5Fall(i + 1)), 0]}>
          <sphereGeometry args={[0.2, 28, 20]} />
          <meshPhysicalMaterial color="#F0836C" transparent opacity={0.6} roughness={0.5} depthWrite={false} />
        </mesh>
      ))}
      <group ref={ball} position={[0, y5(0), 0]}>
        <mesh castShadow>
          <sphereGeometry args={[0.2, 32, 24]} />
          <meshPhysicalMaterial color={RED} roughness={0.35} clearcoat={0.8} />
        </mesh>
      </group>
    </>
  );
}

function Flash({ n }: { n: number }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (n <= 1) return;
    setOn(true);
    const id = setTimeout(() => setOn(false), 130);
    return () => clearTimeout(id);
  }, [n]);
  return <Halo position={[0, 1.5, 0.35]} size={3.2} color="#FFFFFF" power={on ? 1 : 0} />;
}

export function Station5(props: ActivityComponentProps) {
  const play = useStation<L.Q5World>(props, L.q5Initial);
  const { world, ro, patch } = play;
  const landed = world.shots >= L.Q5_SHOTS;
  return (
    <WorldFrame
      theme={TRACK}
      station={5}
      play={play}
      camera={{ position: [0.2, 2.6, 12.6], fov: 22 }}
      target={[0.2, 2.05, 0]}
      title="Catch the falling ball"
      goal="The camera takes 12 images every second. Take one image after another and see how far the ball falls between them."
      readout={<Meter label="Images taken" value={world.shots} />}
      scene={
        <Outdoors aspect={2}>
          {/* Drop tower with a 6 m scale. */}
          {[-1.15, 1.15].map((x) => (
            <mesh key={x} position={[x, 2.1, -0.5]} castShadow>
              <boxGeometry args={[0.14, 4.2, 0.14]} />
              <Matte color="#4B79A8" />
            </mesh>
          ))}
          <mesh position={[0, 4.2, -0.4]} castShadow>
            <boxGeometry args={[2.6, 0.16, 0.5]} />
            <Matte color="#4B79A8" />
          </mesh>
          <mesh position={[0, 2.1, -0.62]} receiveShadow>
            <boxGeometry args={[2.3, 4.1, 0.05]} />
            <Matte color="#F3FAFE" />
          </mesh>
          <mesh position={[0, 0.02, 0]} receiveShadow>
            <boxGeometry args={[2.6, 0.06, 1.2]} />
            <Matte color="#E8D9B8" />
          </mesh>
          {Array.from({ length: 13 }, (_, i) => (
            <mesh key={i} position={[0.98 - (i % 2 ? 0.07 : 0.13), y5(i / 2), -0.58]}>
              <planeGeometry args={[i % 2 ? 0.14 : 0.26, 0.025]} />
              <meshBasicMaterial color="#26384A" />
            </mesh>
          ))}
          {Array.from({ length: 7 }, (_, i) => (
            <Label3D key={i} text={`${i} m`} position={[1.6, y5(i), -0.4]} size={[0.6, 0.32]} style={{ bg: "#FFFFFF", fg: "#26384A", scale: 0.85 }} />
          ))}
          <Falling shots={world.shots} />
          {/* The camera on its tripod. */}
          <group position={[-3.1, 0, 0.9]} rotation={[0, 1.15, 0]}>
            {[0, 2.1, 4.2].map((a) => (
              <mesh key={a} position={[Math.cos(a) * 0.24, 0.6, Math.sin(a) * 0.24]} rotation={[Math.sin(a) * -0.35, 0, Math.cos(a) * 0.35]} castShadow>
                <cylinderGeometry args={[0.03, 0.03, 1.3, 10]} />
                <Matte color="#2B3A4A" />
              </mesh>
            ))}
            <mesh position={[0, 1.42, 0]} castShadow>
              <boxGeometry args={[0.8, 0.52, 0.42]} />
              <Plastic color="#2B3A4A" />
            </mesh>
            <mesh position={[0, 1.42, 0.32]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.18, 0.2, 0.3, 28]} />
              <Metal color="#93A1AF" />
            </mesh>
            <Flash n={world.shots} />
          </group>
          <Sign text="12 images each second" position={[3.5, 0, 0.6]} size={[2.4, 0.44]} height={0.8} color="#FFE08A" />
        </Outdoors>
      }
      controls={
        <>
          <Push disabled={ro || landed} onClick={() => patch({ shots: world.shots + 1 })} icon={<Camera className="h-5 w-5" />}>
            {landed ? "The ball has landed" : "Take the next image"}
          </Push>
          <Push disabled={ro || world.shots <= 1} onClick={() => patch({ shots: 1 })}>
            Drop it again
          </Push>
        </>
      }
    />
  );
}
