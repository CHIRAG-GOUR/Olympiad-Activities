"use client";

import React, { useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import type { WorldTheme } from "../world/Frame";
import { Label3D, Matte, Metal, Plastic, type V3 } from "../world/parts";
import type { Clock } from "../world/time";

/** Class 7 "Motion and Time": a sunny athletics ground. */
export const TRACK: WorldTheme = {
  place: "The race track",
  bg: "#EDF7E6",
  air: "#CFEAF8",
  panel: "#FFFFFF",
  line: "#C4DDB5",
  ink: "#1C3322",
  muted: "#48634D",
  accent: "#B93A22",
  onAccent: "#FFFFFF",
};
/** A long lens: near and far lanes are the same size, so the scene fills the frame edge to edge. */
export const VIEW = { position: [0, 3.5, 12.3] as V3, fov: 22 };
export const LOOK: V3 = [0, 1.5, -0.4];
export const RED = "#D9402F";
export const BLUE = "#2563C9";

/** Moves its children along x every frame. */
export function Mover({ x, position = [0, 0, 0], children }: { x: () => number; position?: V3; children: React.ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(() => {
    if (ref.current) ref.current.position.x = x();
  });
  return (
    <group ref={ref} position={position}>
      {children}
    </group>
  );
}

/** A bob on a rod under a wooden frame. `side()` runs −1..1 across the swing. */
export function Pendulum({ side, position, height = 2.9, swing = 0.62, color = "#D9A227" }: { side: () => number; position: V3; height?: number; swing?: number; color?: string }) {
  const arm = useRef<THREE.Group>(null);
  useFrame(() => {
    if (arm.current) arm.current.rotation.z = Math.asin(side() * Math.sin(swing));
  });
  const L = height - 0.75;
  const half = L * Math.sin(swing) + 0.55;
  return (
    <group position={position}>
      {[-half, half].map((x) => (
        <mesh key={x} position={[x, height / 2, -0.25]} castShadow>
          <boxGeometry args={[0.14, height, 0.14]} />
          <Matte color="#8A5A34" />
        </mesh>
      ))}
      <mesh position={[0, height, -0.12]} castShadow>
        <boxGeometry args={[half * 2 + 0.3, 0.16, 0.42]} />
        <Matte color="#A66F3F" />
      </mesh>
      <group ref={arm} position={[0, height - 0.08, 0]}>
        <mesh position={[0, -L / 2, 0]} castShadow>
          <cylinderGeometry args={[0.018, 0.018, L, 10]} />
          <Metal />
        </mesh>
        <mesh position={[0, -L, 0]} castShadow>
          <sphereGeometry args={[0.24, 32, 24]} />
          <meshPhysicalMaterial color={color} metalness={0.7} roughness={0.25} clearcoat={0.8} />
        </mesh>
      </group>
    </group>
  );
}

/** A dial whose needle follows `value()` from 0 to 1. */
export function Dial({ value, position, label }: { value: () => number; position: V3; label: string }) {
  const needle = useRef<THREE.Group>(null);
  useFrame(() => {
    if (needle.current) needle.current.rotation.z = Math.PI * 0.75 - value() * Math.PI * 1.5;
  });
  return (
    <group position={position}>
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[1, 1, 0.16, 56]} />
        <Plastic color="#2B3A4A" />
      </mesh>
      <mesh position={[0, 0, 0.09]}>
        <circleGeometry args={[0.9, 56]} />
        <meshBasicMaterial color="#FFFFFF" toneMapped={false} />
      </mesh>
      {Array.from({ length: 11 }, (_, i) => {
        const a = Math.PI * 1.25 - (i / 10) * Math.PI * 1.5;
        return (
          <mesh key={i} position={[Math.cos(a) * 0.76, Math.sin(a) * 0.76, 0.1]} rotation={[0, 0, a]}>
            <planeGeometry args={[i % 5 ? 0.12 : 0.22, 0.04]} />
            <meshBasicMaterial color="#2B3A4A" />
          </mesh>
        );
      })}
      <Label3D text={label} position={[0, -0.45, 0.1]} size={[0.9, 0.24]} style={{ bg: null, fg: "#2B3A4A", scale: 0.9 }} />
      <group ref={needle} position={[0, 0, 0.13]}>
        <mesh position={[0, 0.3, 0]}>
          <coneGeometry args={[0.05, 0.68, 4]} />
          <meshBasicMaterial color={RED} toneMapped={false} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.1, 0.1, 0.06, 24]} />
          <Metal color="#2B3A4A" />
        </mesh>
      </group>
    </group>
  );
}

/** Appears once the clock has reached `at`. */
export function Drop({ clock, at, children, position = [0, 0, 0] }: { clock: Clock; at: number; children: React.ReactNode; position?: V3 }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(() => {
    if (ref.current) ref.current.visible = clock.t >= at - 0.001;
  });
  return (
    <group ref={ref} position={position} visible={false}>
      {children}
    </group>
  );
}

export function Pennant({ text, color = "#7C3AED", height = 1.1 }: { text: string; color?: string; height?: number }) {
  return (
    <>
      <mesh position={[0, height / 2, 0]} castShadow>
        <cylinderGeometry args={[0.02, 0.02, height, 8]} />
        <Metal />
      </mesh>
      <mesh position={[0.3, height - 0.14, 0]}>
        <planeGeometry args={[0.6, 0.28]} />
        <meshStandardMaterial color={color} side={THREE.DoubleSide} roughness={0.8} />
      </mesh>
      <Label3D text={text} position={[0.3, height - 0.14, 0.015]} size={[0.56, 0.26]} style={{ bg: null, fg: "#FFFFFF", scale: 0.95 }} />
    </>
  );
}
