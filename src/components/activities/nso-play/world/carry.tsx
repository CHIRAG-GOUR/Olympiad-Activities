"use client";

import React, { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { usePlaneDrag } from "../../imo6a-play/three";
import { useTheme } from "./Frame";
import { Halo, approach, cursor, type V3 } from "./parts";

/**
 * Pick things up and put them down: drag one, or tap it and then tap a place. The student is never
 * told whether a place is right; the scene only shows what happens there.
 */
export interface Carried {
  id: string;
  name: string;
  node: React.ReactNode;
  home: V3;
}
export interface Spot {
  id: string;
  name: string;
  at: V3;
  /** Things side by side before a new row starts, and the gap between them. */
  cols?: number;
  gap?: number;
  /** How far each new row goes up or back. */
  row?: V3;
  /** Size of the area that takes a tap. */
  hit?: V3;
  /** Holds one thing; a second one sends the first back. */
  one?: boolean;
}
export interface CarryProps {
  items: Carried[];
  spots: Spot[];
  /** Which spot each thing is on; missing means it is at home. */
  at: Record<string, string>;
  onPlace: (at: Record<string, string>) => void;
  disabled?: boolean;
}

export function place(at: Record<string, string>, spots: Spot[], id: string, spot: string | null) {
  const next = { ...at };
  delete next[id];
  if (!spot) return next;
  if (spots.find((s) => s.id === spot)?.one) for (const k of Object.keys(next)) if (next[k] === spot) delete next[k];
  // Last in, last in the row.
  next[id] = spot;
  return next;
}

function seat(spot: Spot, k: number): V3 {
  const cols = spot.cols ?? 1;
  const gap = spot.gap ?? 0.6;
  const row = spot.row ?? [0, 0.4, 0];
  const r = Math.floor(k / cols);
  return [spot.at[0] + ((k % cols) - (cols - 1) / 2) * gap + row[0] * r, spot.at[1] + row[1] * r, spot.at[2] + row[2] * r];
}

export function Carry({ items, spots, at, onPlace, disabled }: CarryProps) {
  const [held, setHeld] = useState<string | null>(null);
  const { camera, size } = useThree();
  const flat = (p: V3) => {
    const v = new THREE.Vector3(...p).project(camera);
    return [v.x * size.width, v.y * size.height] as const;
  };
  const drop = (id: string, where: V3) => {
    const [x, y] = flat(where);
    const far = (p: V3) => {
      const [a, b] = flat(p);
      return Math.hypot(a - x, b - y);
    };
    let best: string | null = null;
    let d = far(items.find((i) => i.id === id)!.home);
    for (const s of spots) {
      const e = far(s.at);
      if (e < d) [d, best] = [e, s.id];
    }
    setHeld(null);
    onPlace(place(at, spots, id, best));
  };
  return (
    <>
      {spots.map((s) => (
        <mesh
          key={s.id}
          position={[s.at[0], s.at[1] + (s.hit?.[1] ?? 1) / 2 - 0.2, s.at[2]]}
          onClick={(e) => {
            if (!held || disabled) return;
            e.stopPropagation();
            onPlace(place(at, spots, held, s.id));
            setHeld(null);
          }}
        >
          <boxGeometry args={s.hit ?? [1.3, 1, 1]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      ))}
      {items.map((it) => {
        const spot = spots.find((s) => s.id === at[it.id]);
        const k = Object.keys(at).filter((x) => at[x] === at[it.id]).indexOf(it.id);
        return <One key={it.id} item={it} to={spot ? seat(spot, k) : it.home} held={held === it.id} onTap={() => setHeld((h) => (h === it.id ? null : it.id))} onDrop={(p) => drop(it.id, p)} disabled={disabled} />;
      })}
    </>
  );
}

function One({ item, to, held, onTap, onDrop, disabled }: { item: Carried; to: V3; held: boolean; onTap: () => void; onDrop: (p: V3) => void; disabled?: boolean }) {
  const ref = useRef<THREE.Group>(null);
  const drag = useRef<{ from: THREE.Vector3; now: THREE.Vector3; grab: V3 } | null>(null);
  const start = useRef(to);
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 0, 1), -to[2]), [to]);
  const on = usePlaneDrag({
    plane,
    disabled,
    onStart: (p) => {
      drag.current = { from: p.clone(), now: p.clone(), grab: [to[0] - p.x, to[1] - p.y, to[2]] };
    },
    onDrag: (p) => {
      if (drag.current) drag.current.now = p;
    },
    onEnd: () => {
      const d = drag.current;
      drag.current = null;
      if (!d) return;
      if (d.now.distanceTo(d.from) < 0.12) onTap();
      else onDrop([d.now.x + d.grab[0], d.now.y + d.grab[1], d.grab[2]]);
    },
  });
  useFrame(({ clock }, dt) => {
    const g = ref.current;
    if (!g) return;
    const d = drag.current;
    const moved = d && d.now.distanceTo(d.from) >= 0.12;
    const [x, y, z] = moved ? [d.now.x + d.grab[0], d.now.y + d.grab[1] + 0.1, d.grab[2] + 0.35] : to;
    const rate = moved ? 24 : 7;
    const bob = held ? 0.16 + Math.sin(clock.elapsedTime * 5) * 0.04 : 0;
    g.position.set(approach(g.position.x, x, rate, dt), approach(g.position.y, y + bob, rate, dt), approach(g.position.z, z, rate, dt));
  });
  return (
    <group
      ref={ref}
      position={start.current}
      {...on}
      onClick={(e: ThreeEvent<MouseEvent>) => e.stopPropagation()}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        if (!disabled) cursor(true, "grab");
      }}
      onPointerOut={() => cursor(false)}
    >
      {item.node}
      <Halo position={[0, 0.3, 0.2]} size={1.7} color="#FFF2B0" power={held ? 0.8 : 0} />
    </group>
  );
}

/** The same moves as plain menus, for the keyboard and screen readers. Seen only when reached with Tab. */
export function CarryKeys({ items, spots, at, onPlace, disabled }: CarryProps) {
  const t = useTheme();
  return (
    <div role="group" aria-label="Move things with menus" className="sr-only focus-within:not-sr-only focus-within:flex focus-within:w-full focus-within:flex-wrap focus-within:gap-2">
      {items.map((it) => (
        <label key={it.id} className="flex items-center gap-2 text-[15px] font-semibold">
          {it.name}
          <select aria-label={it.name} disabled={disabled} value={at[it.id] ?? ""} onChange={(e) => onPlace(place(at, spots, it.id, e.target.value || null))} className="h-11 rounded-xl border-2 px-2" style={{ background: t.panel, borderColor: t.line }}>
            <option value="">Where it started</option>
            {spots.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </label>
      ))}
    </div>
  );
}
