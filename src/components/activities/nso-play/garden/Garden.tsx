"use client";

import React from "react";
import type { WorldTheme } from "../world/Frame";
import { worldOf } from "../world/make";
import { Outdoors } from "../world/outdoors";
import type { V3 } from "../world/parts";
import { Piece, Tag } from "../world/things";

/** Class 2 "Plants (Exercise)": a school garden in the morning sun. */
const GARDEN: WorldTheme = {
  place: "The growing garden",
  bg: "#FFF8E1",
  air: "#FFE9C2",
  panel: "#FFFFFF",
  line: "#EAD7A4",
  ink: "#33270F",
  muted: "#63522B",
  accent: "#A84A08",
  onAccent: "#FFFFFF",
};

function Place({ children, fov, aspect }: { children: React.ReactNode; fov: number; aspect: number }) {
  return (
    <Outdoors fov={fov} aspect={aspect} sky={["#FFC98A", "#FFF4DD"]} grass="#A9CF62" hills={["#C7D987", "#B4CD78", "#D9E29C"]} crowns={["#8DBB4F", "#A3C95A", "#7BAF55"]} trees={false}>
      {/* Picket fence and shed at the back. */}
      {Array.from({ length: 40 }, (_, i) => (
        <group key={i} position={[(i - 19.5) * 0.48, 0, -4.6]}>
          <Piece d={["b", 0, 0.45, 0, 0.26, 0.9, 0.06, "#FFFFFF"]} />
          <Piece d={["k", 0, 0.97, 0, 0.3, 0.16, 0.07, "#FFFFFF"]} />
        </group>
      ))}
      <Piece d={["b", 0, 0.32, -4.68, 19, 0.1, 0.05, "#F4EEDD"]} />
      <Piece d={["b", 0, 0.68, -4.68, 19, 0.1, 0.05, "#F4EEDD"]} />
      <group position={[7.6, 0, -7.4]}>
        <Piece d={["b", 0, 0.9, 0, 2.4, 1.8, 1.6, "#E3A35B"]} />
        <Piece d={["b", -0.62, 2.05, 0, 1.6, 0.1, 1.9, "#B4472F", 0, 0, 0.5]} />
        <Piece d={["b", 0.62, 2.05, 0, 1.6, 0.1, 1.9, "#C4543A", 0, 0, -0.5]} />
        <Piece d={["b", 0, 0.7, 0.82, 0.7, 1.4, 0.05, "#7A4E2B"]} />
      </group>
      {children}
    </Outdoors>
  );
}

export const station = worldOf(GARDEN, { position: [0, 2.9, 10.6], target: [0, 1.2, 0], aspect: 2.7 }, Place);

/** Soil top of a raised bed. */
export const TOP = 0.3;
/** A raised wooden bed. */
export function Bed({ p = [0, 0, 0], w = 1.8, d = 1.2, name, c = "#B87A45" }: { p?: V3; w?: number; d?: number; name?: string; c?: string }) {
  return (
    <group position={p}>
      <Piece d={["b", 0, 0.13, 0, w, 0.26, d, c]} />
      <Piece d={["b", 0, 0.24, 0, w - 0.14, 0.12, d - 0.14, "#6B4427"]} />
      {name && <Tag text={name} p={[0, 0.13, d / 2 + 0.02]} />}
    </group>
  );
}
/** Four beds in a row at these places. */
export const FOUR = [-3.6, -1.2, 1.2, 3.6];
