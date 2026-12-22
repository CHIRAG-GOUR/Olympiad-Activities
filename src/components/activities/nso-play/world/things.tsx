"use client";

import React from "react";
import { RoundedBox } from "@react-three/drei";
import { Label3D, type V3 } from "./parts";

/**
 * Food and everyday things, written down as lists of simple solids. Each stands on y = 0 and is about
 * one unit wide or less, so any of them can sit on a table, in a basket or in a hand.
 *
 * A solid: [shape, x, y, z, width, height, depth, colour, turn x, turn y, turn z].
 * Shapes: s ball, d half ball, b box, r soft box, c cylinder, k cone, h capsule, t ring, g glass tube.
 */
export type Solid = [shape: string, x: number, y: number, z: number, w: number, h: number, d: number, c: string, rx?: number, ry?: number, rz?: number];

export const ring = (n: number, r: number, f: (x: number, z: number, i: number) => Solid): Solid[] => Array.from({ length: n }, (_, i) => f(Math.cos((i / n) * 6.283) * r, Math.sin((i / n) * 6.283) * r, i));
export const heap = (n: number, r: number, f: (x: number, y: number, z: number, i: number) => Solid): Solid[] =>
  Array.from({ length: n }, (_, i) => {
    const a = i * 2.4;
    const q = Math.sqrt((i + 0.5) / n) * r;
    return f(Math.cos(a) * q, (1 - q / r) * r * 0.55 + 0.05, Math.sin(a) * q * 0.8, i);
  });
const bowl = (c = "#C97B4A"): Solid[] => [["c", 0, 0.1, 0, 0.74, 0.2, 0.74, c], ["c", 0, 0.205, 0, 0.66, 0.012, 0.66, "#5A3A22"]];
const bottle = (c: string, cap = "#2B6CB0"): Solid[] => [["c", 0, 0.3, 0, 0.32, 0.6, 0.32, c], ["k", 0, 0.68, 0, 0.32, 0.18, 0.32, c], ["c", 0, 0.76, 0, 0.13, 0.12, 0.13, cap], ["c", 0, 0.3, 0, 0.33, 0.24, 0.33, "#FFF6DC"]];

export const THINGS: Record<string, Solid[]> = {
  // spices and seeds
  Cinnamon: [["c", -0.05, 0.09, 0, 0.15, 0.8, 0.15, "#A2602F", 0, 0, 1.45], ["c", 0.05, 0.1, 0.18, 0.14, 0.7, 0.14, "#8E4F24", 0, 0.2, 1.6], ["c", 0, 0.24, 0.08, 0.14, 0.75, 0.14, "#B06D3A", 0, -0.15, 1.5]],
  Almond: heap(7, 0.32, (x, y, z, i) => ["s", x, y + 0.06, z, 0.26, 0.13, 0.17, i % 2 ? "#B0703A" : "#9C5F2E", 0, i, 0.1]),
  Coriander: heap(24, 0.32, (x, y, z, i) => ["s", x, y, z, 0.09, 0.09, 0.09, i % 3 ? "#C9A55C" : "#B8924A"]),
  Cumin: heap(26, 0.32, (x, y, z, i) => ["s", x, y, z, 0.15, 0.045, 0.045, i % 3 ? "#8F7340" : "#7A5F30", 0, i * 1.3, 0]),
  Clove: [...heap(8, 0.3, (x, y, z, i) => ["c", x, y + 0.03, z, 0.05, 0.28, 0.05, "#6B3A20", 1.3, i * 1.1, 0]), ...heap(8, 0.3, (x, y, z, i) => ["s", x + Math.sin(i * 1.1) * 0.13, y + 0.07, z + Math.cos(i * 1.1) * 0.13, 0.1, 0.1, 0.1, "#7E4627"])],
  "Black pepper": heap(26, 0.32, (x, y, z, i) => ["s", x, y, z, 0.1, 0.1, 0.1, i % 2 ? "#2E2A28" : "#443C37"]),
  Cardamom: heap(8, 0.3, (x, y, z, i) => ["s", x, y + 0.04, z, 0.24, 0.11, 0.11, i % 2 ? "#8DB35A" : "#7BA24C", 0, i * 1.2, 0]),
  Turmeric: [["h", -0.08, 0.12, 0, 0.2, 0.6, 0.2, "#D9912B", 0, 0, 1.5], ["h", 0.12, 0.2, 0.05, 0.14, 0.34, 0.14, "#C9811F", 0, 0, 0.7], ["h", -0.2, 0.2, 0.06, 0.13, 0.3, 0.13, "#E0A03A", 0, 0, -0.6]],
  Chilli: [["h", -0.05, 0.08, 0.05, 0.11, 0.62, 0.11, "#D3231A", 0, 0, 1.45], ["h", 0.02, 0.08, 0.2, 0.11, 0.6, 0.11, "#C21C14", 0, 0.2, 1.6], ["c", 0.3, 0.12, 0.05, 0.04, 0.16, 0.04, "#4E8F3A", 0, 0, 1.4], ["c", -0.33, 0.09, 0.22, 0.04, 0.16, 0.04, "#4E8F3A", 0, 0, 1.6]],
  "Kidney beans": heap(16, 0.34, (x, y, z, i) => ["h", x, y + 0.04, z, 0.1, 0.24, 0.1, i % 2 ? "#8E2A2A" : "#A63636", 0, i * 1.2, 1.5]),
  Rice: heap(34, 0.34, (x, y, z, i) => ["s", x, y, z, 0.13, 0.04, 0.04, "#FFFDF4", 0, i * 1.3, 0]),
  Pistachio: heap(9, 0.32, (x, y, z, i) => ["s", x, y + 0.05, z, 0.24, 0.13, 0.15, i % 3 ? "#E0C79A" : "#9CB85A", 0, i * 1.1, 0]),
  Wheat: heap(28, 0.34, (x, y, z, i) => ["s", x, y, z, 0.13, 0.07, 0.07, i % 2 ? "#D9A54A" : "#C8923A", 0, i * 1.3, 0]),
  // vegetables and fruit
  Potato: [["s", 0, 0.24, 0, 0.72, 0.48, 0.5, "#C49A62"], ["s", -0.16, 0.36, 0.17, 0.06, 0.04, 0.05, "#8C6A3E"], ["s", 0.14, 0.27, 0.23, 0.06, 0.04, 0.05, "#8C6A3E"], ["s", 0.22, 0.4, 0.1, 0.05, 0.04, 0.05, "#8C6A3E"]],
  Carrot: [["k", 0, 0.34, 0, 0.3, 0.72, 0.3, "#F07C1F", 3.1416], ["k", -0.07, 0.8, 0, 0.1, 0.34, 0.1, "#4FA54A", 0, 0, 0.3], ["k", 0.07, 0.8, 0, 0.1, 0.34, 0.1, "#5DB457", 0, 0, -0.3]],
  Turnip: [["s", 0, 0.34, 0, 0.62, 0.5, 0.62, "#FAF1F5"], ["d", 0, 0.38, 0, 0.63, 0.44, 0.63, "#B0407E"], ["k", 0, 0.06, 0, 0.12, 0.2, 0.12, "#F3E3EA", 3.1416], ["k", -0.08, 0.72, 0, 0.1, 0.34, 0.1, "#4FA54A", 0, 0, 0.35], ["k", 0.08, 0.72, 0, 0.1, 0.34, 0.1, "#5DB457", 0, 0, -0.35]],
  Garlic: [...ring(7, 0.15, (x, z) => ["s", x, 0.24, z, 0.24, 0.44, 0.24, "#F7F1EA"]), ["c", 0, 0.52, 0, 0.09, 0.2, 0.09, "#E8DCCB"], ...ring(6, 0.08, (x, z) => ["c", x, 0.03, z, 0.02, 0.1, 0.02, "#C9B08A"])],
  Onion: [["s", 0, 0.3, 0, 0.62, 0.54, 0.62, "#B4476B"], ["k", 0, 0.62, 0, 0.14, 0.24, 0.14, "#D9A0B0"], ...ring(6, 0.06, (x, z) => ["c", x, 0.02, z, 0.02, 0.1, 0.02, "#C9B08A"])],
  Ginger: [["s", 0, 0.16, 0, 0.6, 0.3, 0.3, "#D2A868"], ["s", 0.28, 0.24, 0, 0.26, 0.3, 0.24, "#C99C5A"], ["s", -0.28, 0.26, 0.03, 0.24, 0.32, 0.22, "#DAB377"], ["s", -0.04, 0.34, 0, 0.2, 0.26, 0.2, "#CDA260"]],
  // Two pods lying on their side, tips pointing away, each with its green cap and stalk.
  "Lady's finger": ([[0, -0.08, 0.3], [0.05, 0.16, -0.25]] as const).flatMap(([x, z, ry]): Solid[] => [
    ["k", x, 0.12, z, 0.24, 0.9, 0.24, "#5E9E3F", 0, ry, -1.5708],
    ["k", x + 0.02 * Math.cos(ry), 0.135, z - 0.02 * Math.sin(ry), 0.12, 0.8, 0.12, "#7DB85A", 0, ry, -1.5708],
    ["c", x - 0.46 * Math.cos(ry), 0.12, z + 0.46 * Math.sin(ry), 0.22, 0.08, 0.22, "#3F7A2C", 0, ry, 1.5708],
    ["c", x - 0.55 * Math.cos(ry), 0.12, z + 0.55 * Math.sin(ry), 0.05, 0.14, 0.05, "#6B8F3A", 0, ry, 1.5708],
  ]),
  // A pale, tight head sitting in a cup of darker outer leaves with frilly edges.
  Cabbage: [["s", 0, 0.4, 0, 0.7, 0.64, 0.7, "#D2EBA8"], ["s", 0.07, 0.44, 0.1, 0.52, 0.52, 0.52, "#C3E196"], ["d", 0, 0.36, 0, 0.98, 0.66, 0.98, "#74B052", 3.1416], ...ring(7, 0.45, (x, z, i): Solid => ["s", x, 0.36, z, 0.4, 0.1, 0.3, i % 2 ? "#86BE60" : "#6EA84D", 0, -Math.atan2(z, x), 0.25])],
  Brinjal: [["s", 0, 0.28, 0, 0.42, 0.56, 0.42, "#5B2A7E"], ["c", 0, 0.56, 0, 0.2, 0.05, 0.2, "#4E8F3A"], ["c", 0, 0.64, 0, 0.06, 0.16, 0.06, "#4E8F3A"]],
  Broccoli: [["c", 0, 0.2, 0, 0.2, 0.4, 0.2, "#A7CF7A"], ...ring(6, 0.2, (x, z) => ["s", x, 0.46, z, 0.26, 0.26, 0.26, "#3F8F3F"]), ["s", 0, 0.58, 0, 0.32, 0.28, 0.32, "#4A9C48"]],
  Maize: [["s", 0, 0.38, 0, 0.26, 0.74, 0.26, "#F4C430"], ["s", -0.12, 0.22, 0, 0.16, 0.5, 0.22, "#6FB04A", 0, 0, 0.35], ["s", 0.12, 0.22, 0, 0.16, 0.5, 0.22, "#7CBB55", 0, 0, -0.35]],
  Tomato: [["s", 0, 0.24, 0, 0.54, 0.46, 0.54, "#E03A2B"], ["c", 0, 0.47, 0, 0.18, 0.03, 0.18, "#4E8F3A"]],
  Cherry: [["s", -0.13, 0.14, 0, 0.26, 0.26, 0.26, "#B91C3B"], ["s", 0.15, 0.13, 0.04, 0.25, 0.25, 0.25, "#C9264A"], ["c", -0.06, 0.42, 0, 0.02, 0.38, 0.02, "#6BA640", 0, 0, -0.3], ["c", 0.08, 0.42, 0, 0.02, 0.38, 0.02, "#6BA640", 0, 0, 0.3]],
  Apple: [["s", 0, 0.27, 0, 0.56, 0.5, 0.56, "#D62F2A"], ["c", 0, 0.55, 0, 0.03, 0.16, 0.03, "#7A4E2B", 0, 0, 0.2], ["s", 0.1, 0.6, 0, 0.2, 0.03, 0.1, "#5DAE45", 0, 0, 0.4]],
  Orange: [["s", 0, 0.27, 0, 0.54, 0.52, 0.54, "#F58A1F"], ["s", 0.06, 0.55, 0, 0.18, 0.03, 0.1, "#4E8F3A", 0, 0, 0.3]],
  Pear: [["s", 0, 0.22, 0, 0.5, 0.44, 0.5, "#C6CF4A"], ["s", 0, 0.46, 0, 0.3, 0.4, 0.3, "#C6CF4A"], ["c", 0, 0.7, 0, 0.03, 0.14, 0.03, "#7A4E2B", 0, 0, 0.2]],
  Watermelon: [["s", 0, 0.32, 0, 0.86, 0.62, 0.64, "#2E7D4F"], ...[-0.22, 0, 0.22].map((x): Solid => ["t", x, 0.32, 0, 0.6 - Math.abs(x) * 0.55, 0.03, 1, "#8CCB7A", 0, 1.5708, 0])],
  Muskmelon: [["s", 0, 0.28, 0, 0.6, 0.54, 0.6, "#E3B566"], ["c", 0, 0.56, 0, 0.05, 0.1, 0.05, "#7A8F3A"]],
  Pomegranate: [["s", 0, 0.27, 0, 0.56, 0.52, 0.56, "#C2264B"], ["c", 0, 0.56, 0, 0.14, 0.12, 0.14, "#A81E3F"]],
  Grapes: [...heap(16, 0.24, (x, y, z) => ["s", x, 0.5 - y * 1.6 + 0.02, z, 0.17, 0.17, 0.17, "#6B2D8B"]), ["c", 0, 0.62, 0, 0.03, 0.16, 0.03, "#7A5A2B"]],
  "Bitter gourd": [["h", 0, 0.38, 0, 0.24, 0.72, 0.24, "#5E9C3C"], ...ring(8, 0.12, (x, z, i) => ["s", x, 0.2 + (i % 4) * 0.12, z, 0.07, 0.1, 0.07, "#76B34F"])],
  Lemon: [["s", 0, 0.2, 0, 0.44, 0.36, 0.36, "#F6DC3B"], ["s", 0.2, 0.2, 0, 0.12, 0.12, 0.12, "#EFD02E"]],
  Banana: [["h", 0, 0.14, 0, 0.15, 0.62, 0.15, "#F4CF3A", 0, 0, 1.35], ["h", 0.02, 0.18, 0.14, 0.15, 0.6, 0.15, "#F0C62C", 0, 0.1, 1.5]],
  // things made from something
  Cheese: [["r", 0, 0.18, 0, 0.62, 0.34, 0.42, "#F6C945"], ["s", 0.12, 0.26, 0.2, 0.12, 0.12, 0.06, "#DDAA2B"], ["s", -0.14, 0.14, 0.2, 0.09, 0.09, 0.05, "#DDAA2B"]],
  Butter: [["c", 0, 0.03, 0, 0.72, 0.05, 0.5, "#E8EEF3"], ["r", 0, 0.17, 0, 0.5, 0.22, 0.28, "#FBE58A"]],
  Oil: bottle("#E9B72B"),
  Medicines: [["c", 0, 0.24, 0, 0.36, 0.48, 0.36, "#A5642E"], ["c", 0, 0.53, 0, 0.3, 0.1, 0.3, "#FFFFFF"], ["c", 0, 0.24, 0, 0.37, 0.24, 0.37, "#FFFFFF"], ["b", 0, 0.24, 0.186, 0.14, 0.04, 0.01, "#2E9E5B"], ["b", 0, 0.24, 0.186, 0.04, 0.14, 0.01, "#2E9E5B"]],
  Timber: [["b", -0.02, 0.06, 0, 0.9, 0.1, 0.2, "#C98F52"], ["b", 0.02, 0.06, 0.23, 0.9, 0.1, 0.2, "#B87D42"], ["b", 0, 0.17, 0.1, 0.9, 0.1, 0.2, "#D9A268"]],
  Rubber: [["t", 0, 0.32, 0, 0.44, 0.18, 1, "#2B2B2E"], ["c", 0, 0.32, 0, 0.28, 0.06, 0.28, "#9AA3AD", 1.5708]],
  Eraser: [["r", 0, 0.16, 0, 0.7, 0.28, 0.36, "#F4F6F8"], ["b", -0.1, 0.16, 0, 0.44, 0.29, 0.37, "#2B6CB0"]],
  Perfume: [["r", 0, 0.22, 0, 0.42, 0.42, 0.2, "#F5A6C8"], ["c", 0, 0.48, 0, 0.12, 0.12, 0.12, "#D9B25A"], ["s", 0, 0.58, 0, 0.13, 0.13, 0.13, "#D9B25A"]],
  Gum: [["c", 0, 0.22, 0, 0.32, 0.44, 0.32, "#E7A93A"], ["k", 0, 0.52, 0, 0.22, 0.2, 0.22, "#C0392B"], ["c", 0, 0.2, 0, 0.33, 0.2, 0.33, "#FFFFFF"]],
  Honey: [["c", 0, 0.24, 0, 0.44, 0.46, 0.44, "#E39A1C"], ["g", 0, 0.27, 0, 0.5, 0.54, 0.5, "#FFFFFF"], ["c", 0, 0.58, 0, 0.46, 0.09, 0.46, "#F2C94C"]],
  Ghee: [["c", 0, 0.28, 0, 0.5, 0.56, 0.5, "#E8B923"], ["c", 0, 0.57, 0, 0.51, 0.03, 0.51, "#CBD3DA"], ["c", 0, 0.28, 0, 0.51, 0.26, 0.51, "#FFF7E0"]],
  Tea: [["b", 0, 0.32, 0, 0.44, 0.64, 0.26, "#2F7D4F"], ["b", 0, 0.42, 0.132, 0.34, 0.2, 0.01, "#FFF3D6"], ["c", 0, 0.2, 0.14, 0.14, 0.02, 0.1, "#C0392B", 1.5708]],
  Milk: [["c", 0, 0.24, 0, 0.42, 0.48, 0.42, "#FFFFFF"], ["g", 0, 0.28, 0, 0.46, 0.56, 0.46, "#DCEFFB"]],
  Jute: [["c", 0, 0.34, 0, 0.24, 0.6, 0.24, "#D3B075"], ["c", 0.2, 0.32, 0.05, 0.2, 0.56, 0.2, "#C8A465", 0, 0, -0.15], ["c", 0, 0.34, 0, 0.27, 0.06, 0.27, "#8A6A38"]],
  Cotton: [...ring(5, 0.17, (x, z) => ["s", x, 0.24, z, 0.32, 0.32, 0.32, "#FFFFFF"]), ["s", 0, 0.38, 0, 0.32, 0.3, 0.32, "#FFFFFF"], ["c", 0, 0.05, 0, 0.3, 0.05, 0.3, "#8A5A34"]],
  Silk: [["s", -0.16, 0.14, 0, 0.42, 0.24, 0.24, "#FFF6DC", 0, 0.3, 0], ["s", 0.2, 0.13, 0.08, 0.4, 0.23, 0.23, "#FBEFCF", 0, -0.4, 0]],
  Coir: [["s", 0, 0.28, 0, 0.6, 0.54, 0.54, "#8A5A2B"], ...ring(9, 0.27, (x, z, i) => ["c", x, 0.28, z, 0.02, 0.5, 0.02, "#B98650", Math.sin(i) * 0.3, 0, Math.cos(i) * 0.3])],
  Wool: [["s", 0, 0.28, 0, 0.56, 0.54, 0.56, "#F2EBDD"], ["t", 0, 0.28, 0, 0.54, 0.03, 1, "#D9CDB6", 0.5, 0.4, 0], ["t", 0, 0.28, 0, 0.54, 0.03, 1, "#D9CDB6", 1.4, 0.2, 0], ["t", 0, 0.28, 0, 0.54, 0.03, 1, "#D9CDB6", 0, 1.2, 0]],
  Paper: [["b", 0, 0.03, 0, 0.6, 0.05, 0.44, "#FFFFFF", 0, 0.1, 0], ["b", 0.02, 0.08, 0, 0.6, 0.05, 0.44, "#F5F7FA", 0, -0.05, 0]],
  Cup: [["c", 0, 0.16, 0, 0.36, 0.32, 0.36, "#FFFFFF"], ["c", 0, 0.32, 0, 0.3, 0.01, 0.3, "#5B3420"], ["t", 0.22, 0.17, 0, 0.18, 0.05, 1, "#FFFFFF"]],
  Sugar: [...bowl("#8FC1E3"), ...heap(12, 0.28, (x, y, z, i) => ["b", x, y + 0.2, z, 0.12, 0.12, 0.12, "#FFFFFF", 0, i, 0])],
  Powder: [...bowl(), ["k", 0, 0.32, 0, 0.56, 0.24, 0.56, "#C62822"]],
  Log: [["c", 0, 0.2, 0, 0.4, 0.9, 0.4, "#8A5A34", 0, 0, 1.5708], ["c", 0.46, 0.2, 0, 0.34, 0.02, 0.34, "#E0B27A", 0, 0, 1.5708]],
};

export function Piece({ d }: { d: Solid }) {
  const [k, x, y, z, w, h, dp, c, rx = 0, ry = 0, rz = 0] = d;
  const at = { position: [x, y, z] as V3, rotation: [rx, ry, rz] as V3 };
  if (k === "r")
    return (
      <RoundedBox args={[w, h, dp]} radius={Math.min(w, h, dp) * 0.2} smoothness={3} {...at} castShadow receiveShadow>
        <meshStandardMaterial color={c} roughness={0.55} />
      </RoundedBox>
    );
  if (k === "h")
    return (
      <mesh {...at} castShadow>
        <capsuleGeometry args={[w / 2, Math.max(0.01, h - w), 6, 16]} />
        <meshStandardMaterial color={c} roughness={0.5} />
      </mesh>
    );
  if (k === "t")
    return (
      <mesh {...at} castShadow>
        <torusGeometry args={[w / 2, h / 2, 10, 30]} />
        <meshStandardMaterial color={c} roughness={0.6} />
      </mesh>
    );
  if (k === "g")
    return (
      <mesh {...at} scale={[w, h, dp]}>
        <cylinderGeometry args={[0.5, 0.5, 1, 26, 1, true]} />
        <meshPhysicalMaterial color={c} transparent opacity={0.28} roughness={0.05} depthWrite={false} />
      </mesh>
    );
  return (
    <mesh {...at} scale={[w, h, dp]} castShadow receiveShadow={k === "b"}>
      {k === "s" && <sphereGeometry args={[0.5, 20, 16]} />}
      {k === "d" && <sphereGeometry args={[0.5, 22, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />}
      {k === "b" && <boxGeometry args={[1, 1, 1]} />}
      {k === "c" && <cylinderGeometry args={[0.5, 0.5, 1, 22]} />}
      {k === "k" && <coneGeometry args={[0.5, 1, 20]} />}
      <meshStandardMaterial color={c} roughness={0.55} />
    </mesh>
  );
}

/** A thing by name, or from its own list of solids. */
export function Thing({ name, solids, p = [0, 0, 0], r, scale = 1, label }: { name?: string; solids?: Solid[]; p?: V3; r?: V3; scale?: number; label?: string }) {
  return (
    <group position={p} rotation={r} scale={scale}>
      {(solids ?? THINGS[name!]).map((d, i) => (
        <Piece key={i} d={d} />
      ))}
      {label && <Tag text={label} />}
    </group>
  );
}

/** A name card in front of something. */
export function Tag({ text, p = [0, -0.02, 0.5], h = 0.26, bg = "#FFFFFF", fg = "#22303C" }: { text: string; p?: V3; h?: number; bg?: string; fg?: string }) {
  return <Label3D text={text} position={p} size={[Math.max(h * 1.3, text.length * h * 0.44 + h * 0.6), h]} style={{ bg, fg, scale: 0.72, radius: 0.3 }} />;
}

/** An open crate to put things in. */
export function Basket({ p = [0, 0, 0], w = 2, d = 0.9, h = 0.36, c = "#C99757", name, tag = "#FFF3D6" }: { p?: V3; w?: number; d?: number; h?: number; c?: string; name?: string; tag?: string }) {
  return (
    <group position={p}>
      <Piece d={["b", 0, 0.03, 0, w, 0.06, d, c]} />
      <Piece d={["b", 0, h / 2, -d / 2, w, h, 0.07, c]} />
      <Piece d={["b", 0, h / 2, d / 2, w, h, 0.07, c]} />
      <Piece d={["b", -w / 2, h / 2, 0, 0.07, h, d, c]} />
      <Piece d={["b", w / 2, h / 2, 0, 0.07, h, d, c]} />
      {name && <Tag text={name} p={[0, h / 2, d / 2 + 0.045]} bg={tag} h={0.3} />}
    </group>
  );
}
