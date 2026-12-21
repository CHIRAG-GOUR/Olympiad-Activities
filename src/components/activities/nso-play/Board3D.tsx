"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { Stage3D } from "../kit/Stage3D";
import { Label3D, cursor } from "../imo6a-play/three";
import { Studio } from "../igko_g6_scitech-play/kit";
import { C, picUrl } from "./Shell";

/**
 * The NSO 3D table. Tiles carry the paper's own pictures or words; stations are the
 * crates or stands the question sorts them into. A tile hops to where the student puts
 * it on a spring (stiffness 190, damping 15, the reel-editor motion rules), the camera
 * pushes in once on load, and a crate gives a small squash when a tile lands.
 * Nothing moves differently for a right or wrong placement.
 */

export interface Tile3D {
  id: string;
  label: string;
  pic?: string;
  caption?: string;
  /** Seeds to draw when the fruit has been cut open. */
  seeds?: number;
}
export interface Station3D {
  id: string;
  label: string;
}

type V3 = [number, number, number];
const K = 190;
const DAMP = 15;
const SPAN = 9;

export function useReducedMotion() {
  const [r, setR] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!mq) return;
    const f = () => setR(mq.matches);
    f();
    mq.addEventListener?.("change", f);
    return () => mq.removeEventListener?.("change", f);
  }, []);
  return r;
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number) {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > maxW && line) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

export const FONT = `system-ui, -apple-system, "Segoe UI", sans-serif`;

/** One canvas per tile: picture (or cut fruit) with its caption, or wrapped words. */
export interface Tone {
  bg: string;
  fg: string;
  border: string;
}
export const PLAIN: Tone = { bg: "#FFFFFF", fg: C.ink, border: C.ink };

export function useTileTexture(t: Tile3D, w: number, h: number, tone: Tone = PLAIN, px = 512) {
  const tex = useMemo(() => {
    const cv = document.createElement("canvas");
    cv.width = px;
    cv.height = Math.round((px * h) / w);
    const map = new THREE.CanvasTexture(cv);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    return { cv, map };
  }, [w, h, px]);

  useEffect(() => {
    const { cv, map } = tex;
    const ctx = cv.getContext("2d")!;
    const W = cv.width;
    const H = cv.height;
    let alive = true;
    const paint = (img?: HTMLImageElement) => {
      if (!alive) return;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = tone.bg;
      ctx.beginPath();
      ctx.roundRect(0, 0, W, H, 40);
      ctx.fill();
      ctx.lineWidth = 10;
      ctx.strokeStyle = tone.border;
      ctx.beginPath();
      ctx.roundRect(5, 5, W - 10, H - 10, 36);
      ctx.stroke();
      const capH = t.caption ? H * 0.2 : 0;
      const pad = 34;
      if (t.seeds !== undefined) {
        const r = Math.min(W, H - capH) / 2 - pad;
        const cx = W / 2;
        const cy = (H - capH) / 2;
        ctx.fillStyle = "#FDF6E3";
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        const rings = t.seeds > 12 ? 3 : 1;
        const per = Math.ceil(t.seeds / rings);
        ctx.fillStyle = C.ink;
        for (let i = 0; i < t.seeds; i++) {
          const ring = Math.floor(i / per);
          const a = ((i % per) / per) * Math.PI * 2 + ring * 0.4;
          const rr = rings > 1 ? r * (0.3 + ring * 0.22) : r * 0.4;
          ctx.save();
          ctx.translate(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
          ctx.rotate(a);
          ctx.beginPath();
          ctx.ellipse(0, 0, r * 0.11, r * 0.065, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      } else if (t.pic) {
        if (img) {
          const bw = W - pad * 2;
          const bh = H - capH - pad * 2;
          const s = Math.min(bw / img.width, bh / img.height);
          ctx.drawImage(img, (W - img.width * s) / 2, pad + (bh - img.height * s) / 2, img.width * s, img.height * s);
        }
      } else {
        ctx.fillStyle = tone.fg;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        let size = t.label.length <= 2 ? H * 0.62 : Math.min((76 * W) / 512, H * 0.42);
        let lines: string[] = [];
        for (; size > 18; size -= 3) {
          ctx.font = `700 ${size}px ${FONT}`;
          lines = wrap(ctx, t.label, W - pad * 2);
          if (lines.length * size * 1.18 <= H - pad * 2 && lines.every((l) => ctx.measureText(l).width <= W - pad * 2)) break;
        }
        const lh = size * 1.18;
        lines.forEach((l, i) => ctx.fillText(l, W / 2, H / 2 + (i - (lines.length - 1) / 2) * lh));
      }
      if (t.caption) {
        ctx.fillStyle = C.ink;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = `900 ${capH * 0.62}px ${FONT}`;
        ctx.fillText(t.caption, W / 2, H - capH / 2 - 14);
      }
      map.needsUpdate = true;
    };
    paint();
    if (t.pic && t.seeds === undefined) {
      const img = new Image();
      img.onload = () => paint(img);
      img.src = picUrl(t.pic);
    }
    return () => {
      alive = false;
    };
  }, [tex, t.pic, t.label, t.caption, t.seeds, tone.bg, tone.fg, tone.border]);

  useEffect(() => () => tex.map.dispose(), [tex]);
  return tex.map;
}

/** A tile on a spring. It hops when it travels, so the eye can follow where it went. */
export function Tile({
  t,
  size,
  at,
  tilt,
  scale,
  held,
  disabled,
  delay,
  reduced,
  onClick,
}: {
  t: Tile3D;
  size: [number, number];
  at: V3;
  tilt: number;
  scale: number;
  held: boolean;
  disabled: boolean;
  delay: number;
  reduced: boolean;
  onClick: () => void;
}) {
  const ref = useRef<THREE.Group>(null);
  const vel = useRef(new THREE.Vector3());
  const born = useRef<number | null>(null);
  const map = useTileTexture(t, size[0], size[1]);

  useFrame(({ clock }, dt) => {
    const g = ref.current;
    if (!g) return;
    const now = clock.elapsedTime;
    if (born.current === null) {
      born.current = now;
      // Entrance: tiles drop in one after another, 60 ms apart.
      g.position.set(at[0], reduced ? at[1] : at[1] + 2.2, at[2]);
      g.scale.setScalar(scale);
    }
    if (now - born.current < delay) return;
    const lift = held ? 0.42 + Math.sin(now * 3.2) * 0.04 : 0;
    const dist = Math.hypot(g.position.x - at[0], g.position.z - at[2]);
    const goal = [at[0], at[1] + lift + Math.min(0.9, dist * 0.4), at[2]];
    if (reduced) {
      g.position.set(goal[0], at[1] + lift, goal[2]);
    } else {
      const h = Math.min(dt, 1 / 30);
      const p = g.position;
      const v = vel.current;
      v.x += (K * (goal[0] - p.x) - DAMP * v.x) * h;
      v.y += (K * (goal[1] - p.y) - DAMP * v.y) * h;
      v.z += (K * (goal[2] - p.z) - DAMP * v.z) * h;
      p.addScaledVector(v, h);
    }
    const s = g.scale.x + (scale * (held ? 1.08 : 1) - g.scale.x) * Math.min(1, dt * 12);
    g.scale.setScalar(s);
    g.rotation.x += (tilt - g.rotation.x) * Math.min(1, dt * 10);
  });

  const click = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (!disabled) onClick();
  };

  return (
    <group
      ref={ref}
      onClick={click}
      onPointerOver={(e) => {
        e.stopPropagation();
        if (!disabled) cursor(true);
      }}
      onPointerOut={() => cursor(false)}
    >
      {held && (
        <mesh position={[0, 0, -0.05]}>
          <planeGeometry args={[size[0] + 0.14, size[1] + 0.14]} />
          <meshBasicMaterial color={C.blue} toneMapped={false} />
        </mesh>
      )}
      <RoundedBox args={[size[0], size[1], 0.08]} radius={0.04} smoothness={3} castShadow>
        <meshStandardMaterial color="#ffffff" roughness={0.55} />
      </RoundedBox>
      <mesh position={[0, 0, 0.041]}>
        <planeGeometry args={size} />
        <meshBasicMaterial map={map} toneMapped={false} transparent />
      </mesh>
    </group>
  );
}

/** An open crate (or a low stand) with its name on the front. */
function Crate({
  s,
  x,
  z,
  w,
  d,
  low,
  active,
  filled,
  disabled,
  reduced,
  onClick,
}: {
  s: Station3D;
  x: number;
  z: number;
  w: number;
  d: number;
  low: boolean;
  active: boolean;
  filled: number;
  disabled: boolean;
  reduced: boolean;
  onClick: () => void;
}) {
  const ref = useRef<THREE.Group>(null);
  const squash = useRef(0);
  const last = useRef(filled);
  useEffect(() => {
    if (filled > last.current && !reduced) squash.current = 1;
    last.current = filled;
  }, [filled, reduced]);
  useFrame((_, dt) => {
    if (!ref.current) return;
    squash.current = Math.max(0, squash.current - dt * 3.5);
    const k = Math.sin(squash.current * Math.PI) * 0.06;
    ref.current.scale.set(1 + k * 0.5, 1 - k, 1 + k * 0.5);
  });
  const H = low ? 0.22 : 0.62;
  const T = 0.06;
  const wall = active ? "#F3E3C3" : "#E9D3AA";
  const rim = active ? C.blue : "#B98F55";
  const click = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (!disabled) onClick();
  };
  return (
    <group position={[x, 0, z]}>
      <group
        ref={ref}
        onClick={click}
        onPointerOver={(e) => {
          e.stopPropagation();
          if (!disabled) cursor(true);
        }}
        onPointerOut={() => cursor(false)}
      >
        <mesh position={[0, T / 2, 0]} receiveShadow castShadow>
          <boxGeometry args={[w, T, d]} />
          <meshStandardMaterial color={wall} roughness={0.7} />
        </mesh>
        {[
          { p: [0, H / 2, -d / 2] as V3, a: [w, H, T] as V3 },
          { p: [0, (H * 0.45) / 2, d / 2] as V3, a: [w, H * 0.45, T] as V3 },
          { p: [-w / 2, H / 2, 0] as V3, a: [T, H, d] as V3 },
          { p: [w / 2, H / 2, 0] as V3, a: [T, H, d] as V3 },
        ].map((m, i) => (
          <mesh key={i} position={m.p} castShadow receiveShadow>
            <boxGeometry args={m.a} />
            <meshStandardMaterial color={wall} roughness={0.6} />
          </mesh>
        ))}
        {/* Rim, lit blue on every crate while a tile is held. */}
        <mesh position={[0, H + 0.012, -d / 2]}>
          <boxGeometry args={[w + 0.02, 0.025, T + 0.02]} />
          <meshBasicMaterial color={rim} toneMapped={false} />
        </mesh>
      </group>
      <Label3D
        text={s.label}
        position={[0, H + (low ? 0.6 : 0.32), -d / 2]}
        size={[Math.min(w * 0.96, 3), 0.46]}
        billboard
        style={{ bg: "#FFFFFF", fg: C.ink, border: active ? C.blue : "#94A3B8", scale: 0.56, weight: 800 }}
        onClick={click}
      />
    </group>
  );
}

/**
 * Frames the table to fit the canvas (wide screens and phones alike), then makes one
 * slow push-in when it first appears.
 */
export function CameraFit({ width, depth, target, reduced, elev = 1.01 }: { width: number; depth: number; target: V3; reduced: boolean; /** Camera angle above the table, radians. */ elev?: number }) {
  const { camera, size } = useThree();
  const t = useRef(reduced ? 1 : 0);
  const aspect = size.width / Math.max(1, size.height);
  const fov = ((camera as THREE.PerspectiveCamera).fov * Math.PI) / 180;
  const needH = Math.max(width / aspect, depth * 0.95);
  const dist = needH / (2 * Math.tan(fov / 2));
  // 58 degrees above the table: the crates' insides and the cards both read.
  const dir = new THREE.Vector3(0, Math.sin(elev), Math.cos(elev));
  const end = dir.multiplyScalar(dist).add(new THREE.Vector3(...target));
  const key = `${end.x.toFixed(2)},${end.y.toFixed(2)},${end.z.toFixed(2)}`;
  const endRef = useRef(end);
  endRef.current = end;
  useEffect(() => {
    if (t.current >= 1) camera.position.copy(endRef.current);
  }, [camera, key]);
  useFrame((_, dt) => {
    if (t.current >= 1) return;
    t.current = Math.min(1, t.current + dt / 1.1);
    const x = t.current;
    // ease [0.45, 0, 0.2, 1], approximated by a smootherstep.
    const e = x * x * x * (x * (x * 6 - 15) + 10);
    const k = 1 + 0.35 * (1 - e);
    camera.position.copy(endRef.current).sub(new THREE.Vector3(...target)).multiplyScalar(k).add(new THREE.Vector3(...target));
  });
  return null;
}

export function tileSize(tiles: Tile3D[]): [number, number] {
  if (tiles.some((t) => t.pic)) return tiles.some((t) => t.caption) ? [1.0, 1.15] : [1.0, 1.0];
  const longest = Math.max(...tiles.map((t) => t.label.length));
  if (longest <= 12) return [1.35, 0.6];
  if (longest <= 26) return [1.9, 0.78];
  return [2.5, 0.95];
}

export function Board3D({
  tiles,
  stations,
  at,
  held,
  onTile,
  onStation,
  readOnly,
  low = false,
  single = false,
  badge = "3D table · tap a card, then a crate",
}: {
  tiles: Tile3D[];
  stations: Station3D[];
  /** Which station each tile is in; missing means it is still on the table. */
  at: Record<string, string | undefined>;
  held: string | null;
  onTile: (id: string) => void;
  /** null puts the held tile back on the table. */
  onStation: (id: string | null) => void;
  readOnly?: boolean;
  /** Low stands instead of crates (for statements, which are read, not packed). */
  low?: boolean;
  /** Each station holds one tile, shown near full size. */
  single?: boolean;
  badge?: string;
}) {
  const reduced = useReducedMotion();
  const ro = !!readOnly;
  const size = tileSize(tiles);
  // More than five stations wrap into two rows, the first row nearest the cards.
  const per = stations.length > 5 ? Math.ceil(stations.length / 2) : stations.length;
  const stRows = Math.ceil(stations.length / per);
  const gap = 0.4;
  const cw = Math.min(low ? 4 : 2.6, (SPAN - gap * (per - 1)) / per);
  const cd = low ? 1.5 : stRows > 1 ? 1.4 : 1.7;
  const czOf = (i: number) => -1.35 - (stRows - 1 - Math.floor(i / per)) * (cd + 0.9);
  const cx = (i: number) => {
    const inRow = Math.min(per, stations.length - Math.floor(i / per) * per);
    return -((inRow - 1) * (cw + gap)) / 2 + (i % per) * (cw + gap);
  };

  // Table: tiles still to place, in rows across the front.
  const loose = tiles.filter((t) => !at[t.id]);
  const perRow = Math.max(1, Math.floor(SPAN / (size[0] + 0.22)));
  const spot: Record<string, { p: V3; tilt: number; s: number }> = {};
  loose.forEach((t, i) => {
    const row = Math.floor(i / perRow);
    const inRow = Math.min(perRow, loose.length - row * perRow);
    const col = i % perRow;
    spot[t.id] = {
      p: [(col - (inRow - 1) / 2) * (size[0] + 0.22), 0.12 + size[1] * 0.32, 1.25 + row * (size[1] * 0.8 + 0.2)],
      tilt: -1.05,
      s: 1,
    };
  });
  // Inside each station: a small grid, front to back.
  const sc = single ? Math.min(1, (cw - 0.2) / size[0]) : low ? 0.66 : 0.68;
  stations.forEach((st, i) => {
    const here = tiles.filter((t) => at[t.id] === st.id);
    const cols = Math.max(1, Math.floor((cw - 0.15) / (size[0] * sc + 0.08)));
    here.forEach((t, j) => {
      const row = Math.floor(j / cols);
      const inRow = Math.min(cols, here.length - row * cols);
      const col = j % cols;
      spot[t.id] = {
        p: [cx(i) + (col - (inRow - 1) / 2) * (size[0] * sc + 0.08), 0.1 + (size[1] * sc) / 2 + row * 0.12, czOf(i) + cd / 2 - 0.35 - row * 0.42],
        tilt: low ? -0.95 : -0.85,
        s: sc,
      };
    });
  });

  const rows = Math.ceil(loose.length / perRow) || 1;
  const front = 1.25 + rows * (size[1] * 0.8 + 0.2);
  const back = czOf(0) - cd / 2 - 0.9;
  const target: V3 = [0, 0, (front + back) / 2];

  return (
    <Stage3D zoom={false}
      camera={{ position: [0, 8, 5], fov: 40 }}
      target={target}
      height="clamp(280px, 34vw, 400px)"
      background="#F4F7FB"
      readOnly={ro}
      badge={badge}
      lighting="studio"
      orbit={{ minDistance: 4, maxDistance: 12, maxPolarAngle: 1.25 }}
    >
      <CameraFit width={Math.max(per * cw + gap * (per - 1), Math.min(tiles.length, perRow) * (size[0] + 0.22)) + 1.1} depth={front - back + 0.4} target={target} reduced={reduced} />
      <Studio shadowScale={18} shadowOpacity={0.3} intensity={1.6} />
      {/* The table top. Tapping it puts a held tile back. */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0.6]}
        receiveShadow
        onClick={(e) => {
          e.stopPropagation();
          if (!ro && held && at[held]) onStation(null);
        }}
      >
        <planeGeometry args={[40, 40]} />
        <meshBasicMaterial color="#F4F7FB" toneMapped={false} />
      </mesh>
      {/* The mat the loose cards wait on. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 1.25 + (rows - 1) * (size[1] * 0.4 + 0.1)]} receiveShadow>
        <planeGeometry args={[Math.min(SPAN + 0.6, perRow * (size[0] + 0.22) + 0.6), rows * (size[1] * 0.8 + 0.2) + 0.7]} />
        <meshBasicMaterial color="#E3EEFA" toneMapped={false} />
      </mesh>
      {stations.map((st, i) => (
        <Crate
          key={st.id}
          s={st}
          x={cx(i)}
          z={czOf(i)}
          w={cw}
          d={cd}
          low={low}
          active={!!held && !ro}
          filled={tiles.filter((t) => at[t.id] === st.id).length}
          disabled={ro || !held}
          reduced={reduced}
          onClick={() => onStation(st.id)}
        />
      ))}
      {tiles.map((t, i) => {
        const sp = spot[t.id];
        return (
          <Tile
            key={t.id}
            t={t}
            size={size}
            at={sp.p}
            tilt={sp.tilt}
            scale={sp.s}
            held={held === t.id}
            disabled={ro}
            delay={0.35 + i * 0.06}
            reduced={reduced}
            onClick={() => onTile(t.id)}
          />
        );
      })}
    </Stage3D>
  );
}
