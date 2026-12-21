"use client";

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { Matte, type V3 } from "./parts";
import type { Clock } from "./time";

interface Axis {
  min: number;
  max: number;
  ticks: [number, string][];
  name: string;
}
export interface Plot {
  x: Axis;
  y: Axis;
  lines: { pts: [number, number][]; color: string; dash?: boolean; name?: string; /** Where the name goes. */ at?: [number, number] }[];
}

const PX = 200;
const PAD = { l: 0.66, r: 0.32, t: 0.46, b: 0.62 };

/** Plot units to board units, from the board's bottom left corner. */
const scaler = (plot: Plot, w: number, h: number) => ({
  x: (v: number) => PAD.l + ((v - plot.x.min) / (plot.x.max - plot.x.min)) * (w - PAD.l - PAD.r),
  y: (v: number) => PAD.b + ((v - plot.y.min) / (plot.y.max - plot.y.min)) * (h - PAD.t - PAD.b),
});

function paintPlot(p: Plot, w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w * PX;
  c.height = h * PX;
  const g = c.getContext("2d")!;
  const to = scaler(p, w, h);
  const X = (v: number) => to.x(v) * PX;
  const Y = (v: number) => (h - to.y(v)) * PX;
  const line = (x0: number, y0: number, x1: number, y1: number) => {
    g.beginPath();
    g.moveTo(x0, y0);
    g.lineTo(x1, y1);
    g.stroke();
  };
  g.fillStyle = "#FFFFFF";
  g.fillRect(0, 0, c.width, c.height);

  g.font = "700 46px system-ui, sans-serif";
  g.strokeStyle = "#D5E3EA";
  g.lineWidth = 2;
  g.fillStyle = "#33475B";
  g.textAlign = "center";
  for (const [v, t] of p.x.ticks) {
    line(X(v), Y(p.y.min), X(v), Y(p.y.max));
    g.fillText(t, X(v), Y(p.y.min) + 52);
  }
  g.textAlign = "right";
  for (const [v, t] of p.y.ticks) {
    line(X(p.x.min), Y(v), X(p.x.max), Y(v));
    g.fillText(t, X(p.x.min) - 12, Y(v) + 16);
  }

  g.strokeStyle = "#33475B";
  g.lineWidth = 6;
  const zero = Math.max(p.y.min, 0);
  line(X(p.x.min), Y(p.y.max) - 16, X(p.x.min), Y(p.y.min));
  line(X(p.x.min), Y(zero), X(p.x.max) + 16, Y(zero));
  g.font = "700 42px system-ui, sans-serif";
  g.textAlign = "left";
  g.fillText(p.y.name, 18, 50);
  g.textAlign = "right";
  g.fillText(p.x.name, c.width - 18, c.height - 16);

  g.lineJoin = "round";
  for (const l of p.lines) {
    g.strokeStyle = l.color;
    g.lineWidth = 10;
    g.setLineDash(l.dash ? [18, 14] : []);
    g.beginPath();
    l.pts.forEach(([a, b], i) => (i ? g.lineTo(X(a), Y(b)) : g.moveTo(X(a), Y(b))));
    g.stroke();
    g.setLineDash([]);
    if (l.name && l.at) {
      g.font = "800 62px system-ui, sans-serif";
      g.textAlign = "center";
      g.strokeStyle = "#FFFFFF";
      g.strokeText(l.name, X(l.at[0]), Y(l.at[1]));
      g.fillStyle = l.color;
      g.fillText(l.name, X(l.at[0]), Y(l.at[1]));
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** The question's graph on a big board, with a dot per line that keeps up with the scene. */
export function GraphBoard({
  plot,
  size = [5, 2.7],
  position = [0, 0, 0],
  clock,
  dots,
  legs = 0.5,
}: {
  plot: Plot;
  size?: [number, number];
  position?: V3;
  clock?: Clock;
  /** Where each dot is at time t, in the plot's own units. */
  dots?: ((t: number) => [number, number])[];
  legs?: number;
}) {
  const [w, h] = size;
  const key = JSON.stringify(plot);
  const map = useMemo(() => paintPlot(JSON.parse(key) as Plot, w, h), [key, w, h]);
  useEffect(() => () => map.dispose(), [map]);
  const marks = useRef<(THREE.Group | null)[]>([]);
  const to = scaler(plot, w, h);
  useFrame(() => {
    if (!clock || !dots) return;
    dots.forEach((at, i) => {
      const [x, y] = at(clock.t);
      marks.current[i]?.position.set(to.x(x) - w / 2, to.y(y) + legs, 0.07);
    });
  });
  return (
    <group position={position}>
      {[-w / 2 + 0.35, w / 2 - 0.35].map((x) => (
        <mesh key={x} position={[x, legs / 2, -0.06]} castShadow>
          <boxGeometry args={[0.13, legs, 0.1]} />
          <Matte color="#8A5A34" />
        </mesh>
      ))}
      <RoundedBox args={[w + 0.2, h + 0.2, 0.1]} radius={0.05} position={[0, legs + h / 2, -0.05]} castShadow>
        <meshStandardMaterial color="#8A5A34" roughness={0.7} />
      </RoundedBox>
      <mesh position={[0, legs + h / 2, 0.01]}>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={map} toneMapped={false} />
      </mesh>
      {dots?.map((_, i) => (
        <group
          key={i}
          ref={(g) => {
            marks.current[i] = g;
          }}
        >
          <mesh>
            <sphereGeometry args={[0.1, 20, 16]} />
            <meshBasicMaterial color={plot.lines[i]?.color ?? "#D92D20"} toneMapped={false} />
          </mesh>
          <mesh>
            <ringGeometry args={[0.1, 0.14, 28]} />
            <meshBasicMaterial color="#FFFFFF" toneMapped={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
