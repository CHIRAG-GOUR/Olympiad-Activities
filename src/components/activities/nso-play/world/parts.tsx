"use client";

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Environment, Lightformer, RoundedBox } from "@react-three/drei";
import { Brushed, Glass, Matte, Metal, Plastic } from "../../igko_g6_scitech-play/models";
import { Label3D, approach, cursor } from "../../imo6a-play/three";

/** Pieces every NSO world can use: glow, moving charge, bulbs, compasses, magnets. */

export type V3 = [number, number, number];

/** Keeps the whole scene in view on narrow screens by widening the lens. */
export function FitCamera({ fov, aspect = 1.75 }: { fov: number; aspect?: number }) {
  const { camera, size } = useThree();
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    const now = size.width / Math.max(1, size.height);
    const half = Math.tan((fov * Math.PI) / 360);
    cam.fov = now >= aspect ? fov : (Math.atan((half * aspect) / now) * 360) / Math.PI;
    cam.updateProjectionMatrix();
  }, [camera, size, fov, aspect]);
  return null;
}

/** Makes anything in the scene pressable. */
export const press = (fn: () => void, disabled?: boolean) => ({
  onClick: (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (!disabled) fn();
  },
  onPointerOver: (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (!disabled) cursor(true);
  },
  onPointerOut: () => cursor(false),
});

let glowMap: THREE.Texture | null = null;
function glowTexture() {
  if (glowMap) return glowMap;
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, "rgba(255,255,255,1)");
  r.addColorStop(0.25, "rgba(255,255,255,0.45)");
  r.addColorStop(0.6, "rgba(255,255,255,0.1)");
  r.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  return (glowMap = new THREE.CanvasTexture(c));
}

/** A soft halo of light. `power` 0..1 fades it in and out. */
export function Halo({ position, size = 1, color = "#FFC773", power = 1 }: { position?: V3; size?: number; color?: string; power?: number }) {
  const ref = useRef<THREE.SpriteMaterial>(null);
  const map = useMemo(glowTexture, []);
  useFrame((_, dt) => {
    if (ref.current) ref.current.opacity = approach(ref.current.opacity, power, 8, dt);
  });
  return (
    <sprite position={position} scale={[size, size, 1]}>
      <spriteMaterial ref={ref} map={map} color={color} opacity={0} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </sprite>
  );
}

/** Straight runs joined end to end. (three's CurvePath can return null at t = 1 through rounding.) */
class Polyline extends THREE.Curve<THREE.Vector3> {
  private at: number[] = [0];
  constructor(private pts: THREE.Vector3[]) {
    super();
    for (let i = 1; i < pts.length; i++) this.at.push(this.at[i - 1] + pts[i].distanceTo(pts[i - 1]));
  }
  getPoint(t: number, target = new THREE.Vector3()) {
    const d = t * this.at[this.at.length - 1];
    let i = 1;
    while (i < this.pts.length - 1 && d > this.at[i]) i++;
    const run = this.at[i] - this.at[i - 1];
    return target.lerpVectors(this.pts[i - 1], this.pts[i], run ? Math.min(1, (d - this.at[i - 1]) / run) : 0);
  }
}

/** A wire along a path. `flow` is the current, signed; charge beads run along it. */
export function Wire({ points, color = "#C46A2D", radius = 0.028, flow = 0, beads, curved = false, bead = "#FFE08A" }: { points: V3[]; color?: string; radius?: number; flow?: number; beads?: number; curved?: boolean; bead?: string }) {
  const key = JSON.stringify(points);
  const { geo, path, len } = useMemo(() => {
    const vs = (JSON.parse(key) as V3[]).map((p) => new THREE.Vector3(...p));
    const path = curved ? new THREE.CatmullRomCurve3(vs, false, "centripetal") : new Polyline(vs);
    const len = path.getLength();
    return { path, len, geo: new THREE.TubeGeometry(path, Math.min(900, Math.max(24, Math.ceil(len * (curved ? 28 : 16)))), radius, 8, false) };
  }, [key, curved, radius]);
  useEffect(() => () => geo.dispose(), [geo]);
  const n = beads ?? Math.max(2, Math.round(len / 0.42));
  const group = useRef<THREE.InstancedMesh>(null);
  const phase = useRef(0);
  const m = useMemo(() => new THREE.Matrix4(), []);
  useFrame((_, dt) => {
    const g = group.current;
    if (!g) return;
    g.visible = Math.abs(flow) > 0.001;
    if (!g.visible) return;
    phase.current = (phase.current + (flow * dt * 1.1) / len + 1) % 1;
    for (let i = 0; i < n; i++) {
      const p = path.getPointAt((phase.current + i / n) % 1);
      g.setMatrixAt(i, m.makeTranslation(p.x, p.y, p.z));
    }
    g.instanceMatrix.needsUpdate = true;
  });
  return (
    <>
      <mesh geometry={geo} castShadow>
        <meshStandardMaterial color={color} metalness={0.55} roughness={0.4} />
      </mesh>
      <instancedMesh ref={group} args={[undefined, undefined, n]} frustumCulled={false} visible={false}>
        <sphereGeometry args={[radius * 1.2 + 0.018, 10, 10]} />
        <meshBasicMaterial color={bead} toneMapped={false} />
      </instancedMesh>
    </>
  );
}

/** A filament bulb that really glows. `power` 0..1. */
export function Bulb({ position = [0, 0, 0], rotation = [0, 0, 0], power = 0, scale = 1, light = true }: { position?: V3; rotation?: V3; power?: number; scale?: number; light?: boolean }) {
  const fil = useRef<THREE.MeshStandardMaterial>(null);
  const glass = useRef<THREE.MeshPhysicalMaterial>(null);
  const lamp = useRef<THREE.PointLight>(null);
  const now = useRef(0);
  useFrame((_, dt) => {
    now.current = approach(now.current, power, 7, dt);
    const p = now.current;
    if (fil.current) fil.current.emissiveIntensity = p * 9;
    if (glass.current) {
      glass.current.emissiveIntensity = p * 0.55;
      glass.current.opacity = 0.34 + p * 0.2;
    }
    if (lamp.current) lamp.current.intensity = p * 5;
  });
  const filament = useMemo(() => {
    const pts = Array.from({ length: 60 }, (_, i) => {
      const t = i / 59;
      return new THREE.Vector3(-0.12 + t * 0.24, 0.5 + Math.sin(t * Math.PI) * 0.09 + Math.sin(t * 50) * 0.016, Math.cos(t * 50) * 0.016);
    });
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, 0.008, 6);
  }, []);
  useEffect(() => () => filament.dispose(), [filament]);
  const profile = useMemo(() => [[0.13, 0.2], [0.14, 0.28], [0.2, 0.38], [0.29, 0.5], [0.32, 0.62], [0.29, 0.76], [0.2, 0.88], [0.1, 0.94], [0, 0.955]].map(([r, y]) => new THREE.Vector2(r, y)), []);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Screw cap */}
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.05, 0.07, 0.05, 20]} />
        <Matte color="#15171C" />
      </mesh>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[0, 0.07 + i * 0.04, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <torusGeometry args={[0.115, 0.026, 10, 28]} />
          <Metal color="#D9B25A" roughness={0.3} />
        </mesh>
      ))}
      {[-0.12, 0.12].map((x) => (
        <mesh key={x} position={[x * 0.75, 0.36, 0]} rotation={[0, 0, x > 0 ? -0.2 : 0.2]}>
          <cylinderGeometry args={[0.007, 0.007, 0.3, 6]} />
          <Metal />
        </mesh>
      ))}
      <mesh geometry={filament}>
        <meshStandardMaterial ref={fil} color="#5B4636" emissive="#FFB347" emissiveIntensity={0} toneMapped={false} />
      </mesh>
      <mesh renderOrder={2}>
        <latheGeometry args={[profile, 40]} />
        <meshPhysicalMaterial ref={glass} color="#DCEBF2" emissive="#FF9E2C" emissiveIntensity={0} transparent opacity={0.34} roughness={0.05} clearcoat={1} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      <Halo position={[0, 0.58, 0]} size={2.6} power={power * 0.85} />
      <Halo position={[0, 0.55, 0]} size={0.8} color="#FFF1CC" power={power} />
      {light && <pointLight ref={lamp} position={[0, 0.6, 0.25]} color="#FFB257" distance={6} decay={1.7} intensity={0} />}
    </group>
  );
}

/** A dry cell lying along x, + to the right unless `flip`. `fill` 0..1 is what is left in it. */
export function Cell({ position, length = 1, flip = 0, label, fill = 1 }: { position?: V3; length?: number; flip?: number; label?: string; fill?: number }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y = approach(ref.current.rotation.y, flip * Math.PI, 6, dt);
  });
  const r = 0.2;
  const L = Math.max(0.02, fill) * length * 0.62;
  return (
    <group position={position} ref={ref}>
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[r, r, length * 0.94, 40]} />
        <Plastic color="#1B1E26" />
      </mesh>
      <mesh position={[-length * 0.31 + L / 2 + length * 0.02, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[r + 0.004, r + 0.004, L, 40]} />
        <meshStandardMaterial color="#D98A1F" metalness={0.6} roughness={0.35} emissive="#D98A1F" emissiveIntensity={0.18} />
      </mesh>
      <mesh position={[length * 0.5, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.065, 0.065, length * 0.07, 20]} />
        <Metal />
      </mesh>
      {/* Marked on both faces, so the signs still read when the cell is turned round. */}
      {[1, -1].map((side) => (
        <group key={side}>
          <Label3D text="+" position={[length * 0.36, 0, side * (r + 0.02)]} rotation={[0, side > 0 ? 0 : Math.PI, 0]} size={[0.24, 0.24]} style={{ bg: null, fg: "#FFFFFF", scale: 0.9 }} />
          <Label3D text="−" position={[-length * 0.38, 0, side * (r + 0.02)]} rotation={[0, side > 0 ? 0 : Math.PI, 0]} size={[0.24, 0.24]} style={{ bg: null, fg: "#FFFFFF", scale: 0.9 }} />
        </group>
      ))}
      {label && <Label3D text={label} position={[0, r + 0.2, 0]} size={[0.6, 0.2]} billboard style={{ bg: null, fg: "#F4E9D8", scale: 0.8 }} />}
    </group>
  );
}

/** A compass whose needle eases to `angle` (radians, 0 = right, anticlockwise), wobbling like a real one. */
export function Compass({ angle, radius = 0.36, still }: { angle: () => number; radius?: number; still?: () => boolean }) {
  const needle = useRef<THREE.Group>(null);
  const v = useRef(0);
  useFrame((_, dt) => {
    const n = needle.current;
    if (!n || still?.()) return;
    const step = Math.min(dt, 0.033);
    let d = (angle() - n.rotation.z) % (Math.PI * 2);
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    v.current += (d * 60 - v.current * 5.5) * step;
    n.rotation.z += v.current * step;
  });
  const half = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, -0.13);
    s.lineTo(0.84, 0);
    s.lineTo(0, 0.13);
    s.closePath();
    return s;
  }, []);
  return (
    <group scale={radius}>
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[1.16, 1.16, 0.3, 56]} />
        <meshPhysicalMaterial color="#C99A3E" metalness={0.9} roughness={0.28} clearcoat={0.6} />
      </mesh>
      <mesh position={[0, 0, 0.155]}>
        <circleGeometry args={[1, 56]} />
        <meshStandardMaterial color="#FBF6EA" roughness={0.7} emissive="#FBF6EA" emissiveIntensity={0.25} />
      </mesh>
      {Array.from({ length: 24 }, (_, i) => (
        <mesh key={i} position={[Math.cos((i * Math.PI) / 12) * 0.9, Math.sin((i * Math.PI) / 12) * 0.9, 0.16]} rotation={[0, 0, (i * Math.PI) / 12]}>
          <planeGeometry args={[i % 6 ? 0.08 : 0.16, 0.025]} />
          <meshBasicMaterial color="#3A2E1C" />
        </mesh>
      ))}
      <group ref={needle} position={[0, 0, 0.2]}>
        <mesh>
          <shapeGeometry args={[half]} />
          <meshStandardMaterial color="#D92D20" emissive="#D92D20" emissiveIntensity={0.4} side={THREE.DoubleSide} />
        </mesh>
        <mesh rotation={[0, 0, Math.PI]}>
          <shapeGeometry args={[half]} />
          <meshStandardMaterial color="#26303F" side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0, 0.02]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.09, 0.09, 0.06, 20]} />
          <Metal color="#E7C66A" />
        </mesh>
      </group>
      <mesh position={[0, 0, 0.29]}>
        <circleGeometry args={[1.05, 48]} />
        <Glass opacity={0.12} />
      </mesh>
    </group>
  );
}

export const POLE_COLOR = { N: "#D92D20", S: "#2E6BD6" } as const;

/** A bar magnet along x, N end to the right unless `flip`. Letters face +z. */
export function BarMagnet({ length = 2, size = 0.5, flip = false, depth, letters = true }: { length?: number; size?: number; flip?: boolean; depth?: number; letters?: boolean }) {
  const d = depth ?? size;
  return (
    <group>
      {[-1, 1].map((s) => {
        const pole = (s > 0) !== flip ? "N" : "S";
        return (
          <group key={s} position={[(s * length) / 4, 0, 0]}>
            <RoundedBox args={[length / 2, size, d]} radius={Math.min(size, d, length / 2) * 0.12} smoothness={3} castShadow receiveShadow>
              <meshPhysicalMaterial color={POLE_COLOR[pole]} roughness={0.32} clearcoat={0.9} clearcoatRoughness={0.15} emissive={POLE_COLOR[pole]} emissiveIntensity={0.12} />
            </RoundedBox>
            {letters && <Label3D text={pole} position={[0, 0, d / 2 + 0.012]} size={[size * 0.8, size * 0.8]} style={{ bg: null, fg: "#FFFFFF", scale: 0.85 }} />}
          </group>
        );
      })}
    </group>
  );
}

/** A knife switch across a gap along x; the blade swings down when `closed`. */
export function Knife({ position, width = 0.7, closed, label, onPress, disabled, scale = 1 }: { position?: V3; width?: number; closed: boolean; label?: string; onPress?: () => void; disabled?: boolean; scale?: number }) {
  const arm = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (arm.current) arm.current.rotation.z = approach(arm.current.rotation.z, closed ? 0 : 0.95, 12, dt);
  });
  return (
    <group position={position} scale={scale} {...(onPress ? press(onPress, disabled) : {})}>
      <RoundedBox args={[width + 0.34, 0.09, 0.4]} radius={0.03} castShadow receiveShadow>
        <Plastic color="#23262E" />
      </RoundedBox>
      {[-width / 2, width / 2].map((x) => (
        <mesh key={x} position={[x, 0.12, 0]} castShadow>
          <boxGeometry args={[0.07, 0.17, 0.17]} />
          <Metal color="#C98B4B" />
        </mesh>
      ))}
      <group ref={arm} position={[-width / 2, 0.16, 0]}>
        <mesh position={[width / 2, 0, 0]} castShadow>
          <boxGeometry args={[width + 0.06, 0.045, 0.07]} />
          <Metal color="#E0A05F" roughness={0.2} />
        </mesh>
        <mesh position={[width + 0.16, 0.0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <capsuleGeometry args={[0.062, 0.2, 8, 18]} />
          <Plastic color={closed ? "#22A06B" : "#C23A2B"} />
        </mesh>
      </group>
      {label && <Label3D text={label} position={[0, -0.02, 0.36]} rotation={[-0.7, 0, 0]} size={[0.44, 0.22]} style={{ bg: null, fg: "#F4E9D8", scale: 0.95 }} />}
    </group>
  );
}

/** The same switch lying flat on a board: the blade swings in the board's plane, so open and closed read like the diagram. */
export function BoardSwitch({ width = 0.7, closed, onPress, disabled, scale = 1 }: { width?: number; closed: boolean; onPress?: () => void; disabled?: boolean; scale?: number }) {
  const arm = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (arm.current) arm.current.rotation.z = approach(arm.current.rotation.z, closed ? 0 : 0.62, 12, dt);
  });
  return (
    <group scale={scale} {...(onPress ? press(onPress, disabled) : {})}>
      <RoundedBox args={[width + 0.3, 0.34, 0.06]} radius={0.03} castShadow receiveShadow>
        <Plastic color="#4A4F5C" />
      </RoundedBox>
      {[-width / 2, width / 2].map((x) => (
        <mesh key={x} position={[x, 0, 0.07]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.075, 0.085, 0.1, 22]} />
          <Metal color="#E0A05F" />
        </mesh>
      ))}
      <group ref={arm} position={[-width / 2, 0, 0.14]}>
        <mesh position={[width / 2, 0, 0]} castShadow>
          <boxGeometry args={[width + 0.06, 0.075, 0.04]} />
          <Metal color="#F0B878" roughness={0.25} />
        </mesh>
        <mesh position={[width + 0.17, 0, 0.02]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <capsuleGeometry args={[0.07, 0.2, 8, 18]} />
          <meshPhysicalMaterial color={closed ? "#22A06B" : "#D9402F"} emissive={closed ? "#22A06B" : "#D9402F"} emissiveIntensity={0.35} roughness={0.35} clearcoat={0.7} />
        </mesh>
      </group>
    </group>
  );
}

/** Reflections for metal and glass. `room` is the colour the room itself reflects. */
export function RoomEnv({ warm = "#FFE0B8", cool = "#DCE8FF", room = "#C9A785", intensity = 1 }: { warm?: string; cool?: string; room?: string; intensity?: number }) {
  return (
    <Environment resolution={128} environmentIntensity={intensity}>
      <color attach="background" args={[room]} />
      <Lightformer form="rect" intensity={3} color={warm} position={[0, 6, 2]} rotation-x={Math.PI / 2} scale={[9, 3, 1]} />
      <Lightformer form="rect" intensity={1.4} color={cool} position={[-7, 2, 2]} rotation-y={Math.PI / 2} scale={[8, 3, 1]} />
      <Lightformer form="rect" intensity={1} color={warm} position={[7, 2, 3]} rotation-y={-Math.PI / 2} scale={[7, 2, 1]} />
      <Lightformer form="rect" intensity={0.6} position={[0, 2, 9]} rotation-y={Math.PI} scale={[12, 3, 1]} />
    </Environment>
  );
}

export { Brushed, Glass, Label3D, Matte, Metal, Plastic, approach, cursor };
