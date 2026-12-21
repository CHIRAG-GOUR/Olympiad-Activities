"use client";

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { Stage3D } from "../kit/Stage3D";
import { Label3D, cursor } from "../imo6a-play/three";
import { Studio } from "../igko_g6_scitech-play/kit";
import { C } from "./Shell";
import { CameraFit, useReducedMotion } from "./Board3D";

const INK = C.ink;
const LEAF = "#5FA052";
const tag = { bg: "#FFFFFF", fg: INK, border: INK, scale: 0.7, radius: 0.3 };

/** Eases a value towards a target each frame; reduced motion snaps. */
function approach(cur: number, to: number, dt: number, reduced: boolean, rate = 3) {
  return reduced ? to : cur + (to - cur) * (1 - Math.exp(-rate * dt));
}

/** Places a unit-high cylinder so it runs from a to b. */
function between(m: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3) {
  const d = b.clone().sub(a);
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.scale.set(1, d.length(), 1);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
}

/* ───────────── Moving air ───────────── */

function Streaks({ blow, reduced }: { blow: boolean; reduced: boolean }) {
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  const seeds = useMemo(() => Array.from({ length: 14 }, (_, i) => ({ y: 0.6 + (i % 7) * 0.5, z: -0.8 + (i % 3) * 0.8, off: (i * 0.37) % 1 })), []);
  const k = useRef(0);
  useFrame(({ clock }, dt) => {
    k.current = approach(k.current, blow ? 1 : 0, dt, reduced, 4);
    seeds.forEach((s, i) => {
      const m = refs.current[i];
      if (!m) return;
      const p = reduced ? s.off : (clock.elapsedTime * 0.45 + s.off) % 1;
      m.position.set(-6 + p * 12, s.y, s.z);
      (m.material as THREE.MeshBasicMaterial).opacity = 0.55 * k.current * Math.sin(p * Math.PI);
    });
  });
  return (
    <>
      {seeds.map((s, i) => (
        <mesh key={i} ref={(m) => { refs.current[i] = m; }} rotation={[0, 0, Math.PI / 2]}>
          <capsuleGeometry args={[0.03, 0.9, 4, 8]} />
          <meshBasicMaterial color="#7FA6D6" transparent opacity={0} depthWrite={false} />
        </mesh>
      ))}
    </>
  );
}

function Kite({ blow, reduced }: { blow: boolean; reduced: boolean }) {
  const kite = useRef<THREE.Group>(null);
  const line = useRef<THREE.Mesh>(null);
  const k = useRef(blow ? 1 : 0);
  const hand = useMemo(() => new THREE.Vector3(-1.1, 0.05, 0), []);
  useFrame(({ clock }, dt) => {
    k.current = approach(k.current, blow ? 1 : 0, dt, reduced, 1.6);
    const e = k.current;
    const sway = reduced ? 0 : Math.sin(clock.elapsedTime * 2.2) * 0.12 * e;
    const g = kite.current;
    if (!g || !line.current) return;
    g.position.set(-0.2 + 0.6 * e, 0.2 + 2.6 * e, 0);
    g.rotation.set(0, 0, sway + (1 - e) * 1.2);
    between(line.current, hand, g.position.clone().add(new THREE.Vector3(0, -0.45, 0).applyEuler(g.rotation)));
  });
  return (
    <group position={[-3.6, 0, 0]}>
      <group ref={kite}>
        <mesh rotation={[0, 0, Math.PI / 4]} scale={[0.7, 1, 1]}>
          <boxGeometry args={[0.6, 0.6, 0.05]} />
          <meshStandardMaterial color="#7CC36E" roughness={0.6} />
        </mesh>
        <mesh position={[0, -0.6, 0]}>
          <boxGeometry args={[0.03, 0.35, 0.03]} />
          <meshStandardMaterial color={INK} />
        </mesh>
      </group>
      <mesh ref={line}>
        <cylinderGeometry args={[0.012, 0.012, 1, 6]} />
        <meshStandardMaterial color={INK} />
      </mesh>
    </group>
  );
}

const SAIL = (() => {
  const sh = new THREE.Shape();
  sh.moveTo(0, 0.05); sh.lineTo(0, 1.5); sh.lineTo(0.85, 0.05); sh.closePath();
  return new THREE.ShapeGeometry(sh);
})();

function Boat({ blow, reduced }: { blow: boolean; reduced: boolean }) {
  const boat = useRef<THREE.Group>(null);
  const sail = useRef<THREE.Group>(null);
  const k = useRef(blow ? 1 : 0);
  useFrame(({ clock }, dt) => {
    k.current = approach(k.current, blow ? 1 : 0, dt, reduced, 1.2);
    if (!boat.current || !sail.current) return;
    boat.current.position.x = 0.9 * k.current - 0.45;
    boat.current.rotation.z = reduced ? 0 : Math.sin(clock.elapsedTime * 1.6) * 0.03;
    sail.current.rotation.y = 1.25 - 1.0 * k.current;
  });
  return (
    <group>
      <mesh position={[0, 0.06, 0]}>
        <boxGeometry args={[3, 0.12, 2]} />
        <meshStandardMaterial color="#9CC9EC" roughness={0.3} transparent opacity={0.85} />
      </mesh>
      <group ref={boat} position={[0, 0.3, 0]}>
        <RoundedBox args={[1.3, 0.3, 0.5]} radius={0.12} smoothness={3}>
          <meshStandardMaterial color="#8B5A2B" roughness={0.7} />
        </RoundedBox>
        <mesh position={[0, 0.95, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 1.7, 8]} />
          <meshStandardMaterial color={INK} />
        </mesh>
        {/* The sail swings round to face the wind as it fills. */}
        <group ref={sail} position={[0.03, 0.3, 0]}>
          <mesh geometry={SAIL}>
            <meshStandardMaterial color="#FFF7E6" side={THREE.DoubleSide} roughness={0.8} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

function Windmill({ blow, reduced }: { blow: boolean; reduced: boolean }) {
  const blades = useRef<THREE.Group>(null);
  const v = useRef(0);
  useFrame((_, dt) => {
    v.current = approach(v.current, blow ? 2.6 : 0, dt, reduced, 1.4);
    if (blades.current && !reduced) blades.current.rotation.z -= v.current * dt;
  });
  return (
    <group position={[3.6, 0, 0]}>
      <mesh position={[0, 1.1, 0]}>
        <cylinderGeometry args={[0.18, 0.38, 2.2, 16]} />
        <meshStandardMaterial color="#A47148" roughness={0.8} />
      </mesh>
      <group ref={blades} position={[0, 2.25, 0.3]}>
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} rotation={[0, 0, (i * Math.PI) / 2]}>
            <boxGeometry args={[0.18, 1.5, 0.04]} />
            <meshStandardMaterial color="#E8D7B5" roughness={0.7} />
          </mesh>
        ))}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.1, 0.1, 0.12, 16]} />
          <meshStandardMaterial color={INK} />
        </mesh>
      </group>
    </group>
  );
}

export function Wind3D({ blowing, readOnly }: { blowing: boolean; readOnly?: boolean }) {
  const reduced = useReducedMotion();
  return (
    <Stage3D zoom={false}
      camera={{ position: [0, 2, 10], fov: 40 }}
      target={[0, 1.5, 0]}
      height="clamp(260px, 30vw, 360px)"
      background="#F4F9FF"
      readOnly={readOnly}
      badge="3D field · blow the wind and watch"
      lighting="studio"
      orbit={{ minDistance: 4, maxDistance: 16, maxPolarAngle: 1.5 }}
    >
      <CameraFit width={11} depth={4.4} target={[0, 1.5, 0]} reduced={reduced} elev={0.18} />
      <Studio shadowScale={16} shadowOpacity={0.22} intensity={1.5} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
        <planeGeometry args={[14, 4]} />
        <meshBasicMaterial color="#DCE8D4" />
      </mesh>
      <Streaks blow={blowing} reduced={reduced} />
      <Kite blow={blowing} reduced={reduced} />
      <Boat blow={blowing} reduced={reduced} />
      <Windmill blow={blowing} reduced={reduced} />
      {[["A · Kite", -3.6], ["B · Sailing boat", 0], ["C · Windmill", 3.6]].map(([t, x]) => (
        <Label3D key={t} text={String(t)} position={[Number(x), 0.16, 1.05]} rotation={[-0.6, 0, 0]} size={[1.5, 0.3]} style={{ ...tag, scale: 0.5 }} />
      ))}
    </Stage3D>
  );
}

/* ───────────── Road sign ───────────── */

function useSignTexture() {
  return useMemo(() => {
    if (typeof document === "undefined") return null;
    const cv = document.createElement("canvas");
    cv.width = cv.height = 256;
    const g = cv.getContext("2d");
    if (!g) return null;
    g.lineJoin = "round";
    g.beginPath();
    g.moveTo(128, 20); g.lineTo(240, 220); g.lineTo(16, 220); g.closePath();
    g.fillStyle = "#fff"; g.fill();
    g.lineWidth = 20; g.strokeStyle = "#E11D2E"; g.stroke();
    g.beginPath();
    g.moveTo(62, 160); g.lineTo(196, 205); g.lineTo(62, 205); g.closePath();
    g.fillStyle = INK; g.fill();
    g.save();
    g.translate(130, 160); g.rotate(0.32);
    g.fillStyle = INK;
    g.fillRect(-26, -10, 52, 12); g.fillRect(-12, -20, 24, 10);
    g.beginPath(); g.arc(-15, 3, 6, 0, Math.PI * 2); g.arc(15, 3, 6, 0, Math.PI * 2); g.fill();
    g.restore();
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);
}

function Car3D() {
  return (
    <group>
      <RoundedBox args={[1.3, 0.3, 0.62]} radius={0.1} smoothness={3} position={[0, 0.32, 0]}>
        <meshStandardMaterial color={C.blue} roughness={0.4} />
      </RoundedBox>
      <RoundedBox args={[0.7, 0.26, 0.56]} radius={0.1} smoothness={3} position={[-0.08, 0.56, 0]}>
        <meshStandardMaterial color="#DCEAF8" roughness={0.2} />
      </RoundedBox>
      {/* Headlight marks the front, so the way the car faces reads at a glance. */}
      <mesh position={[0.66, 0.36, 0.18]}>
        <sphereGeometry args={[0.06, 12, 8]} />
        <meshStandardMaterial color="#FFE08A" emissive="#FFC940" emissiveIntensity={0.6} />
      </mesh>
      {[[-0.42, 0.3], [0.42, 0.3], [-0.42, -0.3], [0.42, -0.3]].map(([x, z]) => (
        <mesh key={`${x}${z}`} position={[x, 0.16, z]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.16, 0.16, 0.1, 18]} />
          <meshStandardMaterial color={INK} roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

export function Sign3D({ tilt, face, readOnly }: { tilt: number; face: "left" | "right"; readOnly?: boolean }) {
  const reduced = useReducedMotion();
  const tex = useSignTexture();
  return (
    <Stage3D zoom={false}
      camera={{ position: [0, 2, 9], fov: 40 }}
      target={[0, 1.2, 0]}
      height="clamp(260px, 30vw, 360px)"
      background="#F4F7FB"
      readOnly={readOnly}
      badge="3D road · tilt it to match the sign"
      lighting="studio"
      orbit={{ minDistance: 4, maxDistance: 14, maxPolarAngle: 1.5 }}
    >
      <CameraFit width={9} depth={4} target={[0, 1.3, 0]} reduced={reduced} elev={0.2} />
      <Studio shadowScale={14} shadowOpacity={0.25} intensity={1.5} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
        <planeGeometry args={[14, 5]} />
        <meshBasicMaterial color="#F4F7FB" />
      </mesh>
      <group position={[-3.4, 0, -0.8]}>
        <mesh position={[0, 0.9, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 1.8, 10]} />
          <meshStandardMaterial color="#98A2B3" metalness={0.5} roughness={0.4} />
        </mesh>
        {tex && (
          <mesh position={[0, 2.25, 0.06]}>
            <planeGeometry args={[1.5, 1.5]} />
            <meshBasicMaterial map={tex} transparent />
          </mesh>
        )}
      </group>
      <mesh position={[0.6, 0.5, 0]}>
        <cylinderGeometry args={[0.12, 0.2, 1, 12]} />
        <meshStandardMaterial color="#98A2B3" roughness={0.6} />
      </mesh>
      <TiltRoad tilt={tilt} face={face} reduced={reduced} />
    </Stage3D>
  );
}

/** Spring stiffness 190, damping 15: the road settles with a small overshoot. */
function TiltRoad({ tilt, face, reduced }: { tilt: number; face: "left" | "right"; reduced: boolean }) {
  const road = useRef<THREE.Group>(null);
  const car = useRef<THREE.Group>(null);
  const s = useRef({ a: 0, v: 0, y: face === "left" ? Math.PI : 0 });
  useFrame((_, dt) => {
    const st = s.current;
    const to = (-tilt * Math.PI) / 180;
    if (reduced) st.a = to;
    else {
      const h = Math.min(dt, 1 / 30);
      st.v += (190 * (to - st.a) - 15 * st.v) * h;
      st.a += st.v * h;
    }
    st.y = approach(st.y, face === "left" ? Math.PI : 0, dt, reduced, 6);
    if (road.current) road.current.rotation.z = st.a;
    if (car.current) car.current.rotation.y = st.y;
  });
  return (
    <group ref={road} position={[0.6, 1.05, 0]}>
      <mesh>
        <boxGeometry args={[5.4, 0.22, 1.4]} />
        <meshStandardMaterial color={INK} roughness={0.8} />
      </mesh>
      {[-1.8, -0.6, 0.6, 1.8].map((x) => (
        <mesh key={x} position={[x, 0.115, 0]}>
          <boxGeometry args={[0.6, 0.01, 0.07]} />
          <meshBasicMaterial color="#FFFFFF" />
        </mesh>
      ))}
      <group ref={car} position={[0, 0.11, 0]}>
        <Car3D />
      </group>
    </group>
  );
}

/* ───────────── Plant in a dark box ───────────── */

// SVG coordinates (320×290) to the scene: 40 px per unit, box floor at y 0.
const SX = (x: number) => (x - 145) / 40;
const SY = (y: number) => (270 - y) / 40;
const TIP = new THREE.Vector3(SX(150), SY(150), 0);
const AIMS: Record<number, THREE.Vector3> = {
  1: new THREE.Vector3(SX(104), SY(188), 0),
  2: new THREE.Vector3(SX(100), SY(104), 0),
  3: new THREE.Vector3(SX(150), SY(84), 0),
  4: new THREE.Vector3(SX(202), SY(108), 0),
};

function Shoot({ dir, days, reduced }: { dir: number; days: number; reduced: boolean }) {
  const tube = useRef<THREE.Mesh>(null);
  const leaves = useRef<THREE.Group>(null);
  const k = useRef(0);
  const target = dir ? Math.min(days, 5) / 5 : 0;
  const geo = useRef<THREE.TubeGeometry | null>(null);
  useEffect(() => () => geo.current?.dispose(), []);
  useFrame((_, dt) => {
    const before = k.current;
    k.current = approach(k.current, target, dt, reduced, 2.5);
    if (geo.current && Math.abs(before - k.current) < 1e-4) return;
    const aim = AIMS[dir] ?? TIP;
    const end = TIP.clone().lerp(aim, k.current);
    const base = new THREE.Vector3(SX(150), SY(226), 0);
    const ctrl = new THREE.Vector3(SX(150), SY(170 - k.current * 10), 0);
    const g = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(base, ctrl, end), 24, 0.07, 8, false);
    geo.current?.dispose();
    geo.current = g;
    if (tube.current) tube.current.geometry = g;
    if (leaves.current) {
      leaves.current.position.copy(end);
      leaves.current.rotation.z = Math.atan2(end.y - ctrl.y, end.x - ctrl.x) - Math.PI / 2;
    }
  });
  return (
    <>
      <mesh ref={tube}>
        <meshStandardMaterial color="#3F7D3A" roughness={0.7} />
      </mesh>
      <group ref={leaves}>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.2, 0.12, 0]} rotation={[0, 0, -s * 0.7]} scale={[0.12, 0.26, 0.06]}>
            <sphereGeometry args={[1, 14, 10]} />
            <meshStandardMaterial color={LEAF} roughness={0.6} />
          </mesh>
        ))}
      </group>
    </>
  );
}

function Arrow({ n, on, dim, disabled, onPick }: { n: number; on: boolean; dim: boolean; disabled: boolean; onPick: () => void }) {
  const aim = AIMS[n];
  const from = TIP.clone().lerp(aim, 0.45);
  const shaft = useRef<THREE.Mesh>(null);
  const d = aim.clone().sub(TIP);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  useEffect(() => {
    if (shaft.current) between(shaft.current, from, aim.clone().sub(d.clone().normalize().multiplyScalar(0.18)));
  });
  const col = on ? C.blue : INK;
  const pick = disabled
    ? {}
    : {
        onClick: (e: { stopPropagation: () => void }) => { e.stopPropagation(); onPick(); },
        onPointerOver: () => cursor(true),
        onPointerOut: () => cursor(false),
      };
  return (
    <group>
      <mesh ref={shaft} {...pick}>
        <cylinderGeometry args={[on ? 0.06 : 0.04, on ? 0.06 : 0.04, 1, 10]} />
        <meshStandardMaterial color={col} transparent opacity={dim ? 0.3 : 1} />
      </mesh>
      <mesh position={aim.clone().sub(d.clone().normalize().multiplyScalar(0.09))} quaternion={q} {...pick}>
        <coneGeometry args={[on ? 0.15 : 0.12, 0.22, 14]} />
        <meshStandardMaterial color={col} transparent opacity={dim ? 0.3 : 1} />
      </mesh>
      <Label3D
        text={String(n)}
        position={[aim.x + d.x * 0.32, aim.y + d.y * 0.32, 0.1]}
        size={[0.46, 0.46]}
        style={{ bg: on ? C.blue : "#FFFFFF", fg: on ? "#FFFFFF" : INK, border: col, scale: 0.7, radius: 0.5 }}
        onClick={disabled ? undefined : (e) => { e.stopPropagation(); onPick(); }}
      />
    </group>
  );
}

export function LightBox3D({ dir, days, onPick, readOnly }: { dir: number; days: number; onPick: (n: number) => void; readOnly?: boolean }) {
  const reduced = useReducedMotion();
  const wall = { color: "#1F2533", roughness: 0.85 } as const;
  const D = 2.4;
  const L = SX(40);
  const R = SX(250);
  const T = SY(30);
  return (
    <Stage3D zoom={false}
      camera={{ position: [0, 3, 10], fov: 40 }}
      target={[0, 3, 0]}
      height="clamp(300px, 34vw, 420px)"
      background="#FFFFFF"
      readOnly={readOnly}
      badge="3D box · tap an arrow, then let days pass"
      lighting="studio"
      orbit={{ minDistance: 4, maxDistance: 14, maxPolarAngle: 1.6 }}
    >
      <CameraFit width={9.5} depth={9.4} target={[0.5, 2.9, 0]} reduced={reduced} elev={0.12} />
      <Studio shadowScale={12} shadowOpacity={0.2} intensity={1.4} />
      {/* Box walls; the front is cut away so the plant shows. The left wall has its opening. */}
      <mesh position={[0, -0.1, 0]}><boxGeometry args={[R - L + 0.2, 0.2, D]} /><meshStandardMaterial {...wall} /></mesh>
      <mesh position={[0, T + 0.1, 0]}><boxGeometry args={[R - L + 0.2, 0.2, D]} /><meshStandardMaterial {...wall} /></mesh>
      <mesh position={[0, T / 2, -D / 2]}><boxGeometry args={[R - L, T, 0.1]} /><meshStandardMaterial color="#EEF2F7" roughness={1} /></mesh>
      <mesh position={[R, T / 2, 0]}><boxGeometry args={[0.2, T + 0.2, D]} /><meshStandardMaterial {...wall} /></mesh>
      <mesh position={[L, SY(126) / 2, 0]}><boxGeometry args={[0.2, SY(126), D]} /><meshStandardMaterial {...wall} /></mesh>
      <mesh position={[L, (T + SY(72)) / 2, 0]}><boxGeometry args={[0.2, T - SY(72), D]} /><meshStandardMaterial {...wall} /></mesh>
      <Label3D text="opening" position={[L - 0.75, (SY(72) + SY(126)) / 2, 0.6]} size={[1.1, 0.3]} style={{ ...tag, border: "#FFFFFF" }} />
      {/* Light enters only through the opening. */}
      <mesh position={[L + 1.2, (SY(72) + SY(126)) / 2 - 0.3, 0]} rotation={[0, 0, -0.25]}>
        <boxGeometry args={[2.4, SY(72) - SY(126), D * 0.7]} />
        <meshBasicMaterial color="#FFE48A" transparent opacity={0.16} depthWrite={false} />
      </mesh>
      <mesh position={[R + 1, T - 0.3, 0]}>
        <sphereGeometry args={[0.38, 24, 16]} />
        <meshStandardMaterial color="#F5C518" emissive="#F5C518" emissiveIntensity={0.8} />
      </mesh>
      {/* Pot */}
      <mesh position={[SX(150), (SY(228) + SY(266)) / 2, 0]}>
        <cylinderGeometry args={[0.62, 0.42, SY(228) - SY(266), 20]} />
        <meshStandardMaterial color={INK} roughness={0.7} />
      </mesh>
      {[[-1, SY(194)], [1, SY(182)]].map(([s, y]) => (
        <mesh key={s} position={[SX(150) + s * 0.34, y, 0]} rotation={[0, 0, -s * 1]} scale={[0.14, 0.34, 0.07]}>
          <sphereGeometry args={[1, 14, 10]} />
          <meshStandardMaterial color={LEAF} roughness={0.6} />
        </mesh>
      ))}
      <Shoot dir={dir} days={days} reduced={reduced} />
      {[1, 2, 3, 4].map((n) => (
        <Arrow key={n} n={n} on={dir === n} dim={days > 0 && dir !== n} disabled={!!readOnly} onPick={() => onPick(n)} />
      ))}
      {dir > 0 && <Label3D text={`Day ${Math.min(days, 5)} of 5`} position={[SX(150), -0.6, 1]} size={[1.5, 0.36]} style={tag} />}
    </Stage3D>
  );
}
