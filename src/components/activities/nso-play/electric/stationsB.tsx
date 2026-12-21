"use client";

import React, { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { ArrowDown, ArrowUp, Compass as CompassIcon, Flag, Lightbulb, Minus, Plug, Power, Wrench } from "lucide-react";
import type { ActivityComponentProps } from "../../kit/types";
import { Meter, Push, WorldFrame, useTheme } from "../world/Frame";
import { BarMagnet, BoardSwitch, Bulb, Compass, Glass, Halo, Label3D, Metal, Plastic, Wire, approach, press } from "../world/parts";
import { SHOP, Workshop } from "./Workshop";
import { useStation } from "../world/useStation";
import { AIM, Board, CAM, Probe } from "./stationsA";
import * as L from "./logic";

const PQR = ["P", "Q", "R"] as const;

/* ── Station 6: the field of needles ──────────────────────────── */

const GRID = { nx: 35, ny: 21, step: 0.21 };

/** Hundreds of tiny compass needles, each following the field where it stands. */
function Needles({ left, right }: { left: boolean; right: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const cells = useMemo(() => {
    const out: { x: number; y: number; a: number; s: number }[] = [];
    for (let i = 0; i < GRID.nx; i++)
      for (let j = 0; j < GRID.ny; j++) {
        const x = (i - (GRID.nx - 1) / 2) * GRID.step;
        const y = (j - (GRID.ny - 1) / 2) * GRID.step;
        if (Math.abs(Math.abs(x) - 1.1) < 0.42 && Math.abs(y) < 1.45) continue;
        out.push({ x, y, a: 0.4, s: 0 });
      }
    return out;
  }, []);
  const t = useMemo(() => ({ o: new THREE.Object3D(), c: new THREE.Color(), lo: new THREE.Color("#D9C09B"), hi: new THREE.Color("#E8590C"), top: new THREE.Color("#8F1D0A") }), []);
  useFrame((_, dt) => {
    const g = ref.current;
    if (!g) return;
    const poles = L.Q6_POLES.filter((p) => (p.at[0] < 0 ? left : right));
    cells.forEach((c, i) => {
      const f = L.poleField([c.x, c.y], poles);
      const s = Math.min(1, L.strength(f) / 1.1);
      if (s > 1e-4) {
        const d = Math.atan2(f[1], f[0]) - c.a;
        c.a += Math.atan2(Math.sin(d), Math.cos(d)) * (1 - Math.exp(-7 * dt));
      }
      c.s = approach(c.s, s, 6, dt);
      t.o.position.set(c.x, c.y, 0.02);
      t.o.rotation.set(0, 0, c.a);
      t.o.scale.set(0.35 + Math.min(1, c.s * 1.8) * 0.65, 0.7 + c.s * 0.6, 1);
      t.o.updateMatrix();
      g.setMatrixAt(i, t.o.matrix);
      t.c.copy(t.lo).lerp(t.hi, Math.min(1, c.s * 2.4));
      if (c.s > 0.5) t.c.lerp(t.top, (c.s - 0.5) * 1.2);
      g.setColorAt(i, t.c);
    });
    g.instanceMatrix.needsUpdate = true;
    if (g.instanceColor) g.instanceColor.needsUpdate = true;
  });
  const shape = useMemo(
    () => new THREE.Shape([[-0.095, -0.012], [0.03, -0.012], [0.03, -0.034], [0.1, 0], [0.03, 0.034], [0.03, 0.012], [-0.095, 0.012]].map(([x, y]) => new THREE.Vector2(x, y))),
    []
  );
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, cells.length]} frustumCulled={false}>
      <shapeGeometry args={[shape]} />
      <meshBasicMaterial toneMapped={false} side={THREE.DoubleSide} />
    </instancedMesh>
  );
}

function Spot({ id, at, flagged, onPress, disabled }: { id: string; at: L.Vec2; flagged: boolean; onPress: () => void; disabled: boolean }) {
  const flag = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (flag.current) flag.current.scale.setScalar(approach(flag.current.scale.x, flagged ? 1 : 0.001, 12, dt));
  });
  return (
    <group position={[at[0], at[1], 0.05]} {...press(onPress, disabled)}>
      <mesh>
        <circleGeometry args={[0.24, 40]} />
        <meshBasicMaterial color="#FFFFFF" transparent opacity={0.85} />
      </mesh>
      <mesh position={[0, 0, 0.01]}>
        <ringGeometry args={[0.2, 0.25, 48]} />
        <meshBasicMaterial color="#3B2412" toneMapped={false} />
      </mesh>
      <Label3D text={id} position={[-0.42, 0, 0.03]} size={[0.32, 0.32]} style={{ bg: "#3B2412", fg: "#FFFFFF", scale: 0.8, radius: 0.5 }} />
      <group ref={flag} scale={0.001}>
        {/* Planted at the rim, so it still shows with the compass on the spot. */}
        <mesh position={[0.2, 0.32, 0.5]}>
          <boxGeometry args={[0.03, 0.64, 0.03]} />
          <Metal color="#F4E9D8" />
        </mesh>
        <mesh position={[0.41, 0.52, 0.5]}>
          <planeGeometry args={[0.4, 0.25]} />
          <meshStandardMaterial color="#22C07A" emissive="#22C07A" emissiveIntensity={0.7} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0, 0.012]}>
          <circleGeometry args={[0.19, 32]} />
          <meshBasicMaterial color="#22C07A" toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}

/** Looking down on a sheet of paper in a wooden tray. */
function PaperTray({ children }: { children: React.ReactNode }) {
  return (
    <Workshop bare lamp={0}>
      <pointLight position={[-2.5, 2, 4]} intensity={12} color="#FFF1DE" decay={1.8} />
      <pointLight position={[3, -1, 3.5]} intensity={8} color="#FFFFFF" decay={1.8} />
      <RoundedBox args={[8.1, 5, 0.24]} radius={0.08} position={[0, 0, -0.17]}>
        <meshPhysicalMaterial color="#B9773F" roughness={0.5} clearcoat={0.5} />
      </RoundedBox>
      <mesh position={[0, 0, -0.04]}>
        <planeGeometry args={[7.7, 4.6]} />
        <meshStandardMaterial color="#FFF9EC" roughness={1} />
      </mesh>
      {children}
    </Workshop>
  );
}

function SlideMagnet({ s, on }: { s: number; on: boolean }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (ref.current) ref.current.position.x = approach(ref.current.position.x, s * (on ? 1.1 : 7), 5, dt);
  });
  return (
    <group ref={ref} position={[s * 1.1, 0, 0.2]}>
      <group rotation={[0, 0, s < 0 ? Math.PI / 2 : -Math.PI / 2]}>
        <BarMagnet length={2.7} size={0.72} depth={0.4} letters={false} />
      </group>
      {([1, -1] as const).map((y) => (
        <Label3D key={y} text={y * s < 0 ? "N" : "S"} position={[0, y * 0.67, 0.22]} size={[0.5, 0.5]} style={{ bg: null, fg: "#FFFFFF", scale: 0.9 }} />
      ))}
    </group>
  );
}

export function Station6(props: ActivityComponentProps) {
  const play = useStation<L.Q6World>(props, L.q6Initial);
  const { world, ro, patch } = play;
  const [mags, setMags] = useState({ left: true, right: true });
  const flag = (p: string) => patch({ flags: world.flags.includes(p) ? world.flags.filter((x) => x !== p) : [...world.flags, p] });
  const live = (p: L.Vec2) => L.poleField(p, L.Q6_POLES.filter((m) => (m.at[0] < 0 ? mags.left : mags.right)));
  return (
    <WorldFrame
      theme={SHOP}
      station={6}
      play={play}
     
      camera={{ position: [0, -2.4, 6.6], fov: 38 }}
      target={[0, 0, 0]}
      title="Two magnets side by side"
      goal="Every tiny needle shows the field where it stands. Slide a magnet away and back, and drag the compass around. Flag the points you think have no field."
      scene={
        <PaperTray>
          <Needles {...mags} />
          <SlideMagnet s={-1} on={mags.left} />
          <SlideMagnet s={1} on={mags.right} />
          {PQR.map((p) => (
            <Spot key={p} id={p} at={L.Q6_POINTS[p]} flagged={world.flags.includes(p)} disabled={ro} onPress={() => flag(p)} />
          ))}
          <Probe
            at={[world.at[0], world.at[1], 0.45]}
            bounds={[-3.3, 3.3, -1.95, 1.95]}
            radius={0.24}
            disabled={ro}
            angle={(x, y) => {
              const f = live([x, y]);
              // With nothing to hold it, a real needle drifts.
              return L.strength(f) < 0.02 ? performance.now() / 900 : Math.atan2(f[1], f[0]);
            }}
            onDrop={(x, y) => patch({ at: [x, y] })}
          />
        </PaperTray>
      }
      controls={
        <>
          <Push on={mags.left} onClick={() => setMags((m) => ({ ...m, left: !m.left }))}>Left magnet</Push>
          <Push on={mags.right} onClick={() => setMags((m) => ({ ...m, right: !m.right }))}>Right magnet</Push>
          {PQR.map((p) => (
            <div key={p} role="group" aria-label={`Point ${p}`} className="flex items-center gap-2 rounded-2xl border p-2" style={{ background: SHOP.panel, borderColor: SHOP.line }}>
              <span className="px-1.5 font-display text-[20px] font-extrabold">{p}</span>
              <Push disabled={ro} onClick={() => patch({ at: L.Q6_POINTS[p] })} icon={<CompassIcon className="h-5 w-5" />}>Test</Push>
              <Push on={world.flags.includes(p)} disabled={ro} onClick={() => flag(p)} icon={<Flag className="h-5 w-5" />}>Flag</Push>
            </div>
          ))}
        </>
      }
    />
  );
}

/* ── Station 7: two wires, three compasses ────────────────────── */

const TABLE = 0.75; // height of the glass table

/** Rings of field round a wire, with arrowheads running the way the field turns. */
function FieldRings({ x, flow }: { x: number; flow: L.Flow }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    // Current going up turns the field anticlockwise seen from above.
    ref.current?.children.forEach((c, i) => (c.rotation.y += (flow * dt * 1.5) / (1 + i * 0.7)));
  });
  return (
    <group ref={ref} position={[x, TABLE + 0.05, 0]} visible={flow !== 0}>
      {[0.26, 0.46, 0.68].map((r, i) => (
        <group key={r}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[r, 0.007, 8, 80]} />
            <meshBasicMaterial color="#1D6FD8" transparent opacity={0.65 - i * 0.16} toneMapped={false} />
          </mesh>
          {Array.from({ length: 3 + i * 2 }, (_, k) => (
            <group key={k} rotation={[0, (k / (3 + i * 2)) * Math.PI * 2, 0]}>
              <mesh position={[r, 0, 0]} rotation={[-(Math.PI / 2) * (flow || 1), 0, 0]}>
                <coneGeometry args={[0.032, 0.1, 10]} />
                <meshBasicMaterial color="#1D4ED8" toneMapped={false} />
              </mesh>
            </group>
          ))}
        </group>
      ))}
    </group>
  );
}

export function Station7(props: ActivityComponentProps) {
  const play = useStation<L.Q7World>(props, L.q7Initial);
  const { world, ro, patch } = play;
  const wires = [["a", "Left wire"], ["b", "Right wire"]] as const;
  return (
    <WorldFrame
      theme={SHOP}
      station={7}
      play={play}
     
      camera={{ position: [0, 4.5, 6], fov: 38 }}
      target={[0, 0.95, 0]}
      title="Two wires, three compasses"
      goal="Send current up or down each wire, just as the figure shows, and see how the three needles settle. Turn the view to look from above."
      scene={
        <Workshop lamp={0.75} shelf={false}>
          <RoundedBox args={[6.6, 0.07, 2.7]} radius={0.03} position={[0, TABLE, 0]}>
            <Glass tint="#9FD8E8" opacity={0.28} />
          </RoundedBox>
          {[[-3.1, -1.15], [3.1, -1.15], [-3.1, 1.15], [3.1, 1.15]].map(([x, z]) => (
            <mesh key={`${x}${z}`} position={[x, TABLE / 2, z]} castShadow>
              <cylinderGeometry args={[0.06, 0.08, TABLE, 18]} />
              <Metal color="#C99A3E" />
            </mesh>
          ))}
          {wires.map(([k], i) => {
            const x = L.Q7_WIRES[i];
            return (
              <group key={k}>
                <Wire points={[[x, 0.02, 0], [x, 3.6, 0]]} radius={0.05} color="#D9793A" flow={world[k] * 2} beads={12} />
                <Halo position={[x, 1.7, 0]} size={2.4} color="#FF9A3C" power={world[k] ? 0.35 : 0} />
                <FieldRings x={x} flow={world[k]} />
                {world[k] !== 0 && (
                  <mesh position={[x, 2.35, 0]} rotation={[world[k] > 0 ? 0 : Math.PI, 0, 0]}>
                    <coneGeometry args={[0.15, 0.34, 24]} />
                    <meshBasicMaterial color="#FFE08A" toneMapped={false} />
                  </mesh>
                )}
              </group>
            );
          })}
          {PQR.map((p) => (
            <group key={p} position={[L.Q7_COMPASS[p], TABLE + 0.11, 0]}>
              <group rotation={[-Math.PI / 2, 0, 0]}>
                <Compass radius={0.42} angle={() => Math.atan2(-L.q7Out(world, L.Q7_COMPASS[p]) * 1.5, 0.05)} />
              </group>
              <Label3D text={p} position={[0, 0.12, 0.74]} rotation={[-0.7, 0, 0]} size={[0.36, 0.36]} style={{ bg: "#FFF3DC", fg: "#3B2412", scale: 0.8, radius: 0.5 }} />
            </group>
          ))}
        </Workshop>
      }
      controls={wires.map(([k, label]) => (
        <div key={k} role="group" aria-label={label} className="flex flex-wrap items-center gap-2 rounded-2xl border p-2.5" style={{ background: SHOP.panel, borderColor: SHOP.line }}>
          <span className="px-1.5 text-[16px] font-bold">{label}</span>
          <Push on={world[k] === 1} disabled={ro} onClick={() => patch({ [k]: 1 })} icon={<ArrowUp className="h-5 w-5" />}>Up</Push>
          <Push on={world[k] === 0} disabled={ro} onClick={() => patch({ [k]: 0 })} icon={<Minus className="h-5 w-5" />}>Off</Push>
          <Push on={world[k] === -1} disabled={ro} onClick={() => patch({ [k]: -1 })} icon={<ArrowDown className="h-5 w-5" />}>Down</Push>
        </div>
      ))}
    />
  );
}

/* ── Station 8: make the lamp safe ────────────────────────────── */

const LIVE = "#D9401F";
const NEUTRAL = "#1F4FB8";
const TOP = 2.55;
const LOW = 0.75;
const tag = { bg: null, fg: "#FFFFFF", scale: 0.85 } as const;

/** The switch, sliding between the two wires when it is moved. */
function MovingSwitch({ y, ...rest }: { y: number; closed: boolean; disabled: boolean; onPress: () => void }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (ref.current) ref.current.position.y = approach(ref.current.position.y, y, 6, dt);
  });
  return (
    <group ref={ref} position={[0.45, y, 0]}>
      <BoardSwitch width={0.78} {...rest} />
      <Label3D text="Switch" position={[0, -0.36, 0.04]} size={[0.8, 0.24]} style={tag} />
    </group>
  );
}

function Tester({ touch, glow }: { touch: boolean; glow: boolean }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    const g = ref.current;
    if (!g) return;
    const to = touch ? [1.41, 2.72, 0.2] : [2.6, 0.2, 1.35];
    g.position.set(approach(g.position.x, to[0], 7, dt), approach(g.position.y, to[1], 7, dt), approach(g.position.z, to[2], 7, dt));
    g.rotation.z = approach(g.rotation.z, touch ? 0.5 : 1.5, 7, dt);
  });
  return (
    <group ref={ref} position={[2.6, 0.2, 1.35]} rotation={[0, 0, 1.5]}>
      <mesh position={[0, 0.18, 0]}>
        <cylinderGeometry args={[0.022, 0.018, 0.36, 12]} />
        <Metal />
      </mesh>
      <mesh position={[0, 0.62, 0]}>
        <capsuleGeometry args={[0.075, 0.42, 8, 20]} />
        <meshPhysicalMaterial color={glow ? "#FF6A2B" : "#F2C14B"} emissive="#FF5A1F" emissiveIntensity={glow ? 2.6 : 0} transparent opacity={0.9} roughness={0.2} clearcoat={1} toneMapped={false} />
      </mesh>
      <Halo position={[0, 0.62, 0]} size={1.5} color="#FF6A2B" power={glow ? 1 : 0} />
    </group>
  );
}

function RepairRow({ fix, onPick, disabled }: { fix: L.Fix; onPick: (f: L.Fix) => void; disabled: boolean }) {
  const t = useTheme();
  return (
    <div className="rounded-2xl border p-3.5" style={{ background: t.panel, borderColor: t.line }}>
      <p className="mb-2.5 text-[15px] font-semibold" style={{ color: t.muted }}>Try a change to the wiring</p>
      <div role="radiogroup" aria-label="Wiring" className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {(Object.keys(L.Q8_FIX) as L.Fix[]).map((k) => (
          <button
            key={k}
            type="button"
            role="radio"
            aria-checked={fix === k}
            disabled={disabled}
            onClick={() => onPick(k)}
            className="flex min-h-[52px] items-center gap-2 rounded-xl border-2 px-3 text-left text-[15px] font-bold leading-tight transition-colors disabled:cursor-not-allowed"
            style={{ background: fix === k ? t.accent : "transparent", color: fix === k ? t.onAccent : t.ink, borderColor: fix === k ? t.accent : t.line }}
          >
            <Wrench className="h-4 w-4 shrink-0" /> {L.Q8_FIX[k]}
          </button>
        ))}
      </div>
    </div>
  );
}

export function Station8(props: ActivityComponentProps) {
  const play = useStation<L.Q8World>(props, L.q8Initial);
  const { world, ro, patch } = play;
  const [touch, setTouch] = useState(false);
  const { runs, hot } = L.q8State(world);
  const moved = world.fix === "moveSwitch";
  const swap = world.fix === "swap";
  const top = swap ? NEUTRAL : LIVE;
  const low = swap ? LIVE : NEUTRAL;
  const f = runs ? (swap ? -1.6 : 1.6) : 0;
  const line = { radius: 0.04, flow: f };
  return (
    <WorldFrame
      theme={SHOP}
      station={8}
      play={play}
     
      camera={CAM}
      target={AIM}
      title="Check the house wiring"
      goal="Touch the lamp with the tester: it glows on a live part. Try the switch and the fuse, then change the wiring and test again."
      scene={
        <Workshop shelf={false} lamp={runs ? 0.5 : 0.85}>
          <Board size={[8.2, 3.15]} color="#6FA24A" />
          <RoundedBox args={[0.85, 2.35, 0.24]} radius={0.05} position={[-2.75, (TOP + LOW) / 2, 0.02]} castShadow>
            <Plastic color="#5B6B7C" />
          </RoundedBox>
          <Label3D text="Meter" position={[-2.75, (TOP + LOW) / 2, 0.16]} size={[0.8, 0.26]} style={tag} />
          {([[TOP, swap ? "Neutral" : "Live", top, 1], [LOW, swap ? "Live" : "Neutral", low, -1]] as const).map(([y, name, color, dir]) => (
            <group key={y}>
              <mesh position={[-3.85, y, 0]}>
                <sphereGeometry args={[0.09, 20, 16]} />
                <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.7} />
              </mesh>
              <Label3D text={name} position={[-3.62, y + 0.28, 0]} size={[0.78, 0.22]} style={tag} />
              <Wire points={[[-3.85, y, 0], [-3.17, y, 0]]} color={color} radius={0.04} flow={f * dir} />
            </group>
          ))}

          <Wire points={[[-2.33, TOP, 0], [-1.55, TOP, 0]]} color={top} {...line} />
          <group position={[-1.1, TOP, world.fuse ? 0.02 : 0.55]} {...press(() => patch({ fuse: !world.fuse }), ro)}>
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.13, 0.13, 0.66, 28, 1, true]} />
              <Glass opacity={0.35} />
            </mesh>
            {[-0.36, 0.36].map((x) => (
              <mesh key={x} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
                <cylinderGeometry args={[0.15, 0.15, 0.18, 28]} />
                <Metal color="#C99A3E" />
              </mesh>
            ))}
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.012, 0.012, 0.6, 8]} />
              <Metal />
            </mesh>
          </group>
          <Label3D text="Fuse" position={[-1.1, TOP - 0.34, 0.02]} size={[0.7, 0.24]} style={tag} />

          {/* The gap for the switch is on whichever wire holds it. */}
          <Wire points={[[-0.65, TOP, 0], [moved ? -0.02 : 0.45, TOP, 0]]} color={top} {...line} />
          <Wire points={[[moved ? 0.92 : 0.45, TOP, 0], [1.4, TOP, 0]]} color={top} {...line} />
          <Wire points={[[2.35, TOP, 0], [3.5, TOP, 0], [3.5, LOW, 0], [moved ? 0.45 : 0.92, LOW, 0]]} color={low} {...line} />
          <Wire points={[[moved ? 0.45 : -0.02, LOW, 0], [-2.33, LOW, 0]]} color={low} {...line} />
          <MovingSwitch y={moved ? TOP : LOW} closed={world.on} disabled={ro} onPress={() => patch({ on: !world.on })} />

          <group position={[1.85, TOP - 0.02, 0.1]}>
            <RoundedBox args={[1, 0.3, 0.34]} radius={0.05} castShadow>
              <Plastic color="#2F3947" />
            </RoundedBox>
            <Label3D text="Lamp (load)" position={[0, 0, 0.18]} size={[0.9, 0.22]} style={tag} />
            <Bulb position={[0, -0.12, 0.05]} rotation={[Math.PI, 0, 0]} power={runs ? 0.95 : 0} scale={0.95} />
            <mesh position={[-0.44, 0.17, 0.1]}>
              <cylinderGeometry args={[0.06, 0.06, 0.08, 18]} />
              <Metal color="#E7C66A" />
            </mesh>
          </group>

          {world.fix === "earth" && (
            <>
              <Wire points={[[2.2, TOP - 0.18, 0.12], [2.75, TOP - 0.4, 0.12], [2.95, 1.4, 0.12], [2.95, 0.42, 0.12]]} curved color="#2E9E5B" radius={0.04} />
              {[0.5, 0.34, 0.18].map((w, i) => (
                <mesh key={w} position={[2.95, 0.4 - i * 0.09, 0.12]}>
                  <boxGeometry args={[w, 0.035, 0.05]} />
                  <Metal color="#C9D0D6" />
                </mesh>
              ))}
            </>
          )}
          <Tester touch={touch} glow={touch && hot} />
        </Workshop>
      }
      readout={
        <>
          <Meter label="Lamp" value={runs ? "lit" : "off"} />
          {touch && <Meter label="Tester" value={hot ? "glowing" : "not glowing"} />}
        </>
      }
      controls={
        <>
          <Push on={world.on} disabled={ro} onClick={() => patch({ on: !world.on })} icon={<Power className="h-5 w-5" />}>{world.on ? "Switch is on" : "Switch is off"}</Push>
          <Push on={world.fuse} disabled={ro} onClick={() => patch({ fuse: !world.fuse })} icon={<Plug className="h-5 w-5" />}>{world.fuse ? "Fuse is in" : "Fuse is out"}</Push>
          <Push on={touch} onClick={() => setTouch((t) => !t)} icon={<Lightbulb className="h-5 w-5" />}>{touch ? "Lift the tester" : "Touch the lamp with the tester"}</Push>
        </>
      }
    >
      <RepairRow fix={world.fix} disabled={ro} onPick={(fix) => patch({ fix })} />
    </WorldFrame>
  );
}
