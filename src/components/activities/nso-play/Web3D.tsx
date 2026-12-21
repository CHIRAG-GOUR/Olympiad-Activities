"use client";

import React, { useRef } from "react";
import * as THREE from "three";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { Stage3D } from "../kit/Stage3D";
import { Label3D, cursor } from "../imo6a-play/three";
import { Studio } from "../igko_g6_scitech-play/kit";
import { C } from "./Shell";
import { CameraFit, PLAIN, useReducedMotion, useTileTexture } from "./Board3D";

/**
 * A food web on a 3D table: organisms are blocks, arrows run from food to eater. Along
 * the student's traced arrows a dot of light travels food → eater, the energy flow the
 * chain stands for. Chosen blocks spring up and turn blue; the look never depends on
 * whether the work is right.
 */

type V3 = [number, number, number];
const K = 190;
const DAMP = 15;
const VW = 720;
const VH = 290;
const SX = 9.6;
const SZ = 3.9;
const BLUE = { bg: C.blue, fg: "#FFFFFF", border: "#1C5190" };

const pos = (n: { x: number; y: number }): V3 => [((n.x - VW / 2) / VW) * SX, 0, ((n.y - VH / 2) / VH) * SZ];

function Block({
  id,
  p,
  size,
  on,
  tag,
  disabled,
  reduced,
  onTap,
}: {
  id: string;
  p: V3;
  size: [number, number];
  on: boolean;
  tag?: string;
  disabled: boolean;
  reduced: boolean;
  onTap?: () => void;
}) {
  const ref = useRef<THREE.Group>(null);
  const v = useRef(0);
  const map = useTileTexture({ id, label: id }, size[0], size[1], on ? BLUE : PLAIN, 256);
  useFrame((_, dt) => {
    const g = ref.current;
    if (!g) return;
    const goal = on ? 0.22 : 0;
    if (reduced) {
      g.position.y = goal;
      return;
    }
    const h = Math.min(dt, 1 / 30);
    v.current += (K * (goal - g.position.y) - DAMP * v.current) * h;
    g.position.y += v.current * h;
  });
  const click = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (!disabled && onTap) onTap();
  };
  return (
    <group position={[p[0], 0, p[2]]}>
      <group
        ref={ref}
        onClick={click}
        onPointerOver={(e) => {
          e.stopPropagation();
          if (!disabled && onTap) cursor(true);
        }}
        onPointerOut={() => cursor(false)}
      >
        <RoundedBox args={[size[0], 0.3, size[1]]} radius={0.05} smoothness={3} position={[0, 0.15, 0]} castShadow>
          <meshStandardMaterial color={on ? C.blue : "#FFFFFF"} roughness={0.5} />
        </RoundedBox>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.302, 0]}>
          <planeGeometry args={size} />
          <meshBasicMaterial map={map} toneMapped={false} transparent />
        </mesh>
        {tag && (
          <Label3D
            text={tag}
            position={[0, 0.75, 0]}
            size={[Math.max(1.1, tag.length * 0.13), 0.34]}
            billboard
            style={{ bg: C.blue, fg: "#FFFFFF", border: null, scale: 0.55, weight: 800 }}
          />
        )}
      </group>
    </group>
  );
}

/** An arrow from food to eater, trimmed to the blocks; lit arrows carry a travelling dot. */
function Arrow({ a, b, half, tone, flow, reduced }: { a: V3; b: V3; half: [number, number]; tone: "ink" | "blue" | "amber"; flow: boolean; reduced: boolean }) {
  const dot = useRef<THREE.Mesh>(null);
  const dx = b[0] - a[0];
  const dz = b[2] - a[2];
  const t = Math.min(dx ? half[0] / Math.abs(dx) : Infinity, dz ? half[1] / Math.abs(dz) : Infinity);
  const s: V3 = [a[0] + dx * t, 0.16, a[2] + dz * t];
  const e: V3 = [b[0] - dx * (t + 0.03), 0.16, b[2] - dz * (t + 0.03)];
  const len = Math.hypot(e[0] - s[0], e[2] - s[2]);
  const ang = Math.atan2(e[2] - s[2], e[0] - s[0]);
  const color = tone === "blue" ? C.blue : tone === "amber" ? C.amber : "#98A2B3";
  const r = tone === "ink" ? 0.025 : 0.045;
  useFrame(({ clock }) => {
    if (!dot.current) return;
    const k = (clock.elapsedTime * 0.7) % 1;
    dot.current.position.set(-len / 2 + k * (len - 0.2), 0, 0);
  });
  return (
    <group position={[(s[0] + e[0]) / 2, 0.16, (s[2] + e[2]) / 2]} rotation={[0, -ang, 0]}>
      <mesh rotation={[0, 0, Math.PI / 2]} position={[-0.09, 0, 0]}>
        <cylinderGeometry args={[r, r, Math.max(0.01, len - 0.18), 10]} />
        <meshStandardMaterial color={color} roughness={0.4} />
      </mesh>
      <mesh rotation={[0, 0, -Math.PI / 2]} position={[len / 2 - 0.09, 0, 0]}>
        <coneGeometry args={[r * 3, 0.2, 14]} />
        <meshStandardMaterial color={color} roughness={0.4} />
      </mesh>
      {flow && !reduced && (
        <mesh ref={dot}>
          <sphereGeometry args={[0.08, 16, 16]} />
          <meshBasicMaterial color="#FCD34D" toneMapped={false} />
        </mesh>
      )}
    </group>
  );
}

export function Web3D({
  nodes,
  edges,
  lit,
  soft,
  onTap,
  selected,
  tag,
  disabled,
  wide,
}: {
  nodes: { id: string; x: number; y: number }[];
  edges: [string, string][];
  lit?: Set<string>;
  soft?: Set<string>;
  onTap?: (id: string) => void;
  selected?: (id: string) => boolean;
  tag?: (id: string) => string | undefined;
  disabled?: boolean;
  wide?: boolean;
}) {
  const reduced = useReducedMotion();
  const size: [number, number] = wide ? [1.75, 0.6] : [0.7, 0.6];
  const at = (id: string) => pos(nodes.find((n) => n.id === id)!);
  return (
    <Stage3D zoom={false}
      camera={{ position: [0, 8, 5], fov: 40 }}
      target={[0, 0, 0]}
      height="clamp(260px, 32vw, 380px)"
      background="#F4F7FB"
      readOnly={disabled}
      badge="3D food web · arrows point from food to eater"
      lighting="studio"
      orbit={{ minDistance: 3, maxDistance: 16, maxPolarAngle: 1.25 }}
    >
      <CameraFit width={SX + size[0] + 0.8} depth={SZ + 1.6} target={[0, 0, 0]} reduced={reduced} />
      <Studio shadowScale={20} shadowOpacity={0.28} intensity={1.6} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
        <planeGeometry args={[60, 60]} />
        <meshBasicMaterial color="#F4F7FB" toneMapped={false} />
      </mesh>
      <RoundedBox args={[SX + size[0] + 0.5, 0.08, SZ + size[1] + 0.5]} radius={0.03} smoothness={3} position={[0, -0.04, 0]} receiveShadow>
        <meshStandardMaterial color="#FFFFFF" roughness={0.9} />
      </RoundedBox>
      {edges.map(([a, b]) => {
        const k = `${a}>${b}`;
        const on = !!lit?.has(k);
        return <Arrow key={k} a={at(a)} b={at(b)} half={[size[0] / 2, size[1] / 2]} tone={on ? "blue" : soft?.has(k) ? "amber" : "ink"} flow={on} reduced={reduced} />;
      })}
      {nodes.map((n) => (
        <Block
          key={n.id}
          id={n.id}
          p={pos(n)}
          size={size}
          on={!!selected?.(n.id)}
          tag={tag?.(n.id)}
          disabled={!!disabled}
          reduced={reduced}
          onTap={onTap ? () => onTap(n.id) : undefined}
        />
      ))}
    </Stage3D>
  );
}
