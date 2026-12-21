"use client";

import React, { useRef } from "react";
import * as THREE from "three";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { Stage3D } from "../kit/Stage3D";
import { cursor } from "../imo6a-play/three";
import { Studio } from "../igko_g6_scitech-play/kit";
import { C } from "./Shell";
import { CameraFit, PLAIN, useReducedMotion, useTileTexture, type Tone } from "./Board3D";

/**
 * A 3D board of keys, for every activity laid out as rows and columns: ticking clues,
 * circling words, a word grid, a numbered chop table, answering per row. A chosen key
 * springs up and turns blue (stiffness 190, damping 15); a mark printed in the paper
 * is an ink ring round its key. The look never depends on whether a choice is right.
 */

export interface Cell3D {
  id: string;
  text?: string;
}
export interface Row3D {
  id: string;
  label?: string;
  cells: Cell3D[];
}
export interface CellLook {
  /** The student's choice: raised and blue. */
  on?: boolean;
  /** Printed in the paper: an ink ring. */
  mark?: boolean;
  /** Text shown instead of the cell's own while on, e.g. a tick. */
  text?: string;
}

type V3 = [number, number, number];
const K = 190;
const DAMP = 15;
const BLUE: Tone = { bg: C.blue, fg: "#FFFFFF", border: "#1C5190" };
const HEAD: Tone = { bg: "#EAF2FC", fg: C.ink, border: "#EAF2FC" };

function Key({
  text,
  pos,
  size,
  look,
  disabled,
  reduced,
  delay,
  onClick,
}: {
  text: string;
  pos: V3;
  size: [number, number];
  look: CellLook;
  disabled: boolean;
  reduced: boolean;
  delay: number;
  onClick?: () => void;
}) {
  const ref = useRef<THREE.Group>(null);
  const v = useRef(0);
  const born = useRef<number | null>(null);
  const map = useTileTexture({ id: text, label: look.on && look.text ? look.text : text }, size[0], size[1], look.on ? BLUE : PLAIN, 256);

  useFrame(({ clock }, dt) => {
    const g = ref.current;
    if (!g) return;
    const now = clock.elapsedTime;
    if (born.current === null) {
      born.current = now;
      g.position.y = reduced ? 0 : 1.4;
    }
    if (now - born.current < delay) return;
    const goal = look.on ? 0.2 : 0;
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
    if (!disabled && onClick) onClick();
  };

  return (
    <group position={[pos[0], 0, pos[2]]}>
      {look.mark && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
          <ringGeometry args={[Math.max(...size) * 0.56, Math.max(...size) * 0.62, 48]} />
          <meshBasicMaterial color={C.ink} toneMapped={false} />
        </mesh>
      )}
      <group
        ref={ref}
        onClick={click}
        onPointerOver={(e) => {
          e.stopPropagation();
          if (!disabled && onClick) cursor(true);
        }}
        onPointerOut={() => cursor(false)}
      >
        <RoundedBox args={[size[0], 0.16, size[1]]} radius={0.04} smoothness={3} position={[0, 0.08, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={look.on ? C.blue : "#FFFFFF"} roughness={0.5} />
        </RoundedBox>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.162, 0]}>
          <planeGeometry args={size} />
          <meshBasicMaterial map={map} toneMapped={false} transparent />
        </mesh>
      </group>
    </group>
  );
}

/** A flat plate of text (row names, column headings). */
function Plate({ text, pos, size, tone = HEAD, tilt = -Math.PI / 2 }: { text: string; pos: V3; size: [number, number]; tone?: Tone; tilt?: number }) {
  const map = useTileTexture({ id: text, label: text }, size[0], size[1], tone, 384);
  return (
    <mesh position={pos} rotation={[tilt, 0, 0]}>
      <planeGeometry args={size} />
      <meshBasicMaterial map={map} toneMapped={false} transparent />
    </mesh>
  );
}

/** A found word: a soft blue bar lying across its letters. */
function Bar({ a, b, w }: { a: V3; b: V3; w: number }) {
  const ref = useRef<THREE.Mesh>(null);
  const t = useRef(0);
  const dx = b[0] - a[0];
  const dz = b[2] - a[2];
  const len = Math.hypot(dx, dz) + w;
  useFrame((_, dt) => {
    if (!ref.current) return;
    t.current = Math.min(1, t.current + dt / 0.45);
    const e = 1 - Math.pow(1 - t.current, 3);
    ref.current.scale.set(Math.max(0.001, e), 1, 1);
  });
  return (
    <group position={[(a[0] + b[0]) / 2, 0.3, (a[2] + b[2]) / 2]} rotation={[0, -Math.atan2(dz, dx), 0]}>
      <mesh ref={ref}>
        <boxGeometry args={[len, 0.04, w * 0.8]} />
        <meshBasicMaterial color={C.blue} transparent opacity={0.35} toneMapped={false} />
      </mesh>
    </group>
  );
}

export function Tiles3D({
  rows,
  headers,
  look,
  onCell,
  bars = [],
  readOnly,
  cell = [1.1, 0.8],
  labelW = 2.2,
  badge = "3D board · tap a key",
}: {
  rows: Row3D[];
  /** Column headings, one per column. */
  headers?: string[];
  look: (row: string, cell: string) => CellLook;
  onCell?: (row: string, cell: string) => void;
  /** Lines across cells, as [row, col] index pairs. */
  bars?: [[number, number], [number, number]][];
  readOnly?: boolean;
  /** Key width and depth. */
  cell?: [number, number];
  /** Width of the row-name plates (0 when rows have no names). */
  labelW?: number;
  badge?: string;
}) {
  const reduced = useReducedMotion();
  const ro = !!readOnly;
  const gap = 0.14;
  const cols = Math.max(...rows.map((r) => r.cells.length));
  const named = rows.some((r) => r.label);
  const lw = named ? labelW : 0;
  const headH = headers ? 0.9 : 0;
  const width = lw + (named ? gap * 2 : 0) + cols * cell[0] + (cols - 1) * gap;
  const depth = headH + rows.length * cell[1] + (rows.length - 1) * gap;
  const x0 = -width / 2 + lw + (named ? gap * 2 : 0) + cell[0] / 2;
  const z0 = -depth / 2 + headH + cell[1] / 2;
  const at = (r: number, c: number): V3 => [x0 + c * (cell[0] + gap), 0, z0 + r * (cell[1] + gap)];

  return (
    <Stage3D zoom={false}
      camera={{ position: [0, 8, 5], fov: 40 }}
      target={[0, 0, 0]}
      height="clamp(280px, 34vw, 420px)"
      background="#F4F7FB"
      readOnly={ro}
      badge={badge}
      lighting="studio"
      orbit={{ minDistance: 3, maxDistance: 16, maxPolarAngle: 1.25 }}
    >
      <CameraFit width={width + 1} depth={depth + 1.2} target={[0, 0, 0]} reduced={reduced} />
      <Studio shadowScale={Math.max(width, depth) * 2} shadowOpacity={0.28} intensity={1.6} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
        <planeGeometry args={[60, 60]} />
        <meshBasicMaterial color="#F4F7FB" toneMapped={false} />
      </mesh>
      <RoundedBox args={[width + 0.5, 0.1, depth + 0.5]} radius={0.03} smoothness={3} position={[0, -0.05, 0]} receiveShadow>
        <meshStandardMaterial color="#FFFFFF" roughness={0.9} />
      </RoundedBox>
      {headers?.map((h, c) => {
        const p = at(0, c);
        return <Plate key={`h${c}`} text={h} pos={[p[0], 0.03, -depth / 2 + headH / 2]} size={[cell[0] + gap * 0.6, headH - 0.1]} />;
      })}
      {rows.map((row, r) => (
        <React.Fragment key={row.id}>
          {row.label && <Plate text={row.label} pos={[-width / 2 + lw / 2, 0.03, at(r, 0)[2]]} size={[lw, cell[1]]} tone={{ bg: "#FFFFFF", fg: C.ink, border: "#CBD5E1" }} />}
          {row.cells.map((c, j) => (
            <Key
              key={c.id}
              text={c.text ?? ""}
              pos={at(r, j)}
              size={cell}
              look={look(row.id, c.id)}
              disabled={ro}
              reduced={reduced}
              delay={0.3 + (r * cols + j) * 0.02}
              onClick={onCell ? () => onCell(row.id, c.id) : undefined}
            />
          ))}
        </React.Fragment>
      ))}
      {bars.map(([a, b]) => (
        <Bar key={`${a}-${b}`} a={at(a[0], a[1])} b={at(b[0], b[1])} w={cell[1]} />
      ))}
    </Stage3D>
  );
}
