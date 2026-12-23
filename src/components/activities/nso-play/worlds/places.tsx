"use client";

import React from "react";
import type { WorldTheme } from "../world/Frame";
import { Outdoors } from "../world/outdoors";
import { Thing, ring, type Solid } from "../world/things";

/** One bright world per paper: sky, ground, scenery, and the kind of stand the cards sit on. */
export interface World {
  theme: WorldTheme;
  sky: [string, string];
  ground: string;
  hills?: [string, string, string];
  trees?: boolean;
  decor: Solid[];
  /** A stand `w` wide whose top is at y = 1.3. */
  stand: (w: number) => Solid[];
}

const each = <T,>(xs: T[], f: (x: T, i: number) => Solid[]) => xs.flatMap(f);
const theme = (place: string, bg: string, accent: string): WorldTheme => ({ place, bg, air: bg, panel: "#FFFFFF", line: `${accent}38`, ink: "#1D2733", muted: "#475464", accent, onAccent: "#FFFFFF" });
/** A back wall with a floor line, for indoor worlds. */
const room = (wall: string, trim: string): Solid[] => [["b", 0, 3, -6, 40, 8, 0.2, wall], ["b", 0, 0.2, -5.85, 40, 0.4, 0.1, trim]];
const windows = (xs: number[], frame: string, glass = "#CDEBFA"): Solid[] => each(xs, (x) => [["b", x, 2.9, -5.85, 2.3, 1.9, 0.08, frame], ["b", x, 2.9, -5.8, 2.05, 1.65, 0.08, glass], ["b", x, 2.9, -5.74, 0.07, 1.65, 0.06, frame]]);

const crate = (c: string, d: string) => (w: number): Solid[] => [["b", 0, 0.62, 0, w, 1.24, 1, c], ["b", 0, 1.27, 0, w + 0.1, 0.07, 1.1, d], ["b", 0, 0.1, 0.52, w, 0.12, 0.04, d]];
const cart = (c: string, wheel = "#38424D") => (w: number): Solid[] => [["r", 0, 0.8, 0, w, 0.95, 1.05, c], ["b", 0, 1.27, 0, w + 0.05, 0.06, 1.1, "#FFFFFF"], ...each([-0.32, 0.32], (k): Solid[] => [["c", k * w, 0.27, 0.5, 0.54, 0.16, 0.54, wheel, 1.5708], ["c", k * w, 0.27, 0.59, 0.24, 0.04, 0.24, "#E8EDF2", 1.5708]])];
const legs = (top: string, leg: string) => (w: number): Solid[] => [["r", 0, 1.22, 0, w, 0.16, 1.1, top], ...each([-0.44, 0.44], (k): Solid[] => [["b", k * w, 0.6, 0.35, 0.1, 1.2, 0.1, leg], ["b", k * w, 0.6, -0.35, 0.1, 1.2, 0.1, leg]]), ["b", 0, 0.45, 0, w * 0.88, 0.07, 0.8, leg]];
const drum = (c: string, rim: string) => (w: number): Solid[] => [["c", 0, 0.64, 0, w * 0.92, 1.28, 1.1, c], ["c", 0, 1.27, 0, w, 0.08, 1.2, rim], ["c", 0, 0.06, 0, w, 0.12, 1.2, rim]];
const mound = (c: string, top: string) => (w: number): Solid[] => [["d", 0, 0, 0, w * 1.12, 2.6, 1.7, c], ["c", 0, 1.27, 0, w * 0.55, 0.08, 1, top]];

const acacia = (x: number, z: number, s: number): Solid[] => [["c", x, s, z, 0.2 * s, 2 * s, 0.2 * s, "#8A6243"], ["s", x, 2.1 * s, z, 2.8 * s, 0.55 * s, 1.6 * s, "#7FA845"], ["s", x + 0.7 * s, 1.75 * s, z, 1.5 * s, 0.35 * s, 1 * s, "#93B850"]];
const flask = (x: number, y: number, z: number, c: string, s = 1): Solid[] => [["k", x, y + 0.35 * s, z, 0.8 * s, 0.9 * s, 0.8 * s, c], ["c", x, y + 0.8 * s, z, 0.2 * s, 0.4 * s, 0.2 * s, "#E6F3FA"]];
const shelf = (y: number, c: string, xs: number[], cs: string[]): Solid[] => [["b", 0, y, -5.4, 13, 0.1, 0.8, c], ...each(xs, (x, i) => (i % 2 ? flask(x, y + 0.05, -5.4, cs[i % cs.length], 0.9) : ([["c", x, y + 0.4, -5.4, 0.5, 0.7, 0.5, cs[i % cs.length]], ["c", x, y + 0.78, -5.4, 0.54, 0.1, 0.54, "#FFFFFF"]] as Solid[])))];

export const WORLD: Record<string, World> = {
  nso2_sp: {
    theme: theme("The funfair", "#EAF7FB", "#B3195A"), sky: ["#79CDEB", "#FFF6E8"], ground: "#B9DD8D", hills: ["#F9D7E3", "#D9EDC2", "#CFE8F5"],
    decor: [
      ...each([-6.6, 6.4], (x, i): Solid[] => [...ring(10, 1.05, (a, b, k): Solid => ["c", x + a, 0.8, -4.4 + b, 0.68, 1.6, 0.5, k % 2 ? "#FFFFFF" : i ? "#2E86AB" : "#E0356F"]), ["k", x, 2.2, -4.4, 3, 1.3, 3, i ? "#FFD25A" : "#F47C9B"], ["s", x, 2.95, -4.4, 0.25, 0.25, 0.25, "#FFFFFF"]]),
      ...Array.from({ length: 21 }, (_, i): Solid => ["k", -7 + i * 0.7, 3.35 - Math.sin((i / 20) * 3.14 * 3) ** 2 * 0.35, -3, 0.34, 0.42, 0.05, ["#E0356F", "#FFD25A", "#2E86AB", "#3A9D5D"][i % 4], 3.1416]),
    ],
    stand: drum("#F9C6D7", "#B3195A"),
  },
  nso3_pa: {
    theme: theme("Safari drive", "#FFF6E3", "#A8470F"), sky: ["#8FD0F0", "#FFF0CF"], ground: "#E3C77E", hills: ["#D9B36B", "#C9CC82", "#E5C98B"], trees: false,
    decor: [...acacia(-6.8, -5, 1.15), ...acacia(6.7, -4.6, 1.3), ...acacia(2.4, -8, 0.9), ...acacia(-2.8, -8.5, 0.95), ["s", -4.6, 0.3, -3.6, 1.3, 0.9, 0.9, "#B79B74"], ["s", 4.7, 0.25, -3.4, 1, 0.7, 0.7, "#C7AB82"], ["c", 0.4, 0, -5.4, 4.4, 0.03, 1.6, "#7CC5DE"]],
    stand: cart("#C98A3C"),
  },
  nso5_an: {
    theme: theme("Wild planet trip", "#E6F8F4", "#0B6E63"), sky: ["#69C3E8", "#EFFBF5"], ground: "#F2DDA8", hills: ["#8CC7A1", "#A9D8B0", "#79B99A"], trees: false,
    decor: [["b", 0, 0.01, -5.6, 40, 0.04, 6, "#49B7CF"], ["b", 0, 0.03, -2.7, 40, 0.03, 0.18, "#FFFFFF"], ...each([-6.7, 6.8], (x, i): Solid[] => [["c", x, 1.3, -3.4, 0.2, 2.6, 0.2, "#9A6B3F", 0, 0, i ? 0.12 : -0.12], ...ring(7, 0.75, (a, b, k): Solid => ["s", x + (i ? -0.16 : 0.16) + a, 2.65, -3.4 + b, 1.35, 0.16, 0.42, k % 2 ? "#43A35C" : "#5CB86B", 0, -(k / 7) * 6.283, -0.25])]), ["k", 1.6, 1, -9, 3.6, 2.4, 3, "#B7E3EE"], ["k", 3.4, 0.7, -9.4, 2.6, 1.7, 2, "#D8F2F8"]],
    stand: mound("#C9A877", "#F7E7C2"),
  },
  nso5_rp: {
    theme: theme("The glass greenhouse", "#F0FAEA", "#2F6B1F"), sky: ["#A6DDF0", "#F4FFF0"], ground: "#D8C6A6", hills: ["#A7D48E", "#BFE0A5", "#95C983"],
    decor: [...Array.from({ length: 9 }, (_, i): Solid => ["b", -8 + i * 2, 2.2, -4.6, 0.1, 4.4, 0.1, "#FFFFFF"]), ["b", 0, 1.1, -4.6, 17, 0.08, 0.1, "#FFFFFF"], ["b", 0, 3.2, -4.6, 17, 0.08, 0.1, "#FFFFFF"], ["b", 0, 0.5, -3.7, 15, 0.12, 0.9, "#A5764A"], ...Array.from({ length: 12 }, (_, i): Solid[] => [["k", -6.8 + i * 1.24, 0.8, -3.7, 0.6, 0.5, 0.6, "#CF6B40", 3.1416], ["s", -6.8 + i * 1.24, 1.25, -3.7, 0.75, 0.65, 0.7, ["#4FA85A", "#7CC46A", "#3E9A6B"][i % 3]], ["s", -6.7 + i * 1.24, 1.45, -3.4, 0.2, 0.2, 0.2, ["#F06292", "#FFD54F", "#FFFFFF"][i % 3]]]).flat()],
    stand: crate("#CF7C50", "#A9562E"),
  },
  nso5_lr: {
    theme: theme("The puzzle tower", "#F5F0FD", "#6A2FB8"), sky: ["#B9A6F2", "#FFF4E6"], ground: "#CDE6B0", hills: ["#E2D4F7", "#F7DDE9", "#D5ECF7"],
    decor: [...each([-6.6, 6.6], (x, i): Solid[] => [["b", x, 1.6, -4.6, 1.6, 3.2, 1.6, i ? "#F2B134" : "#7EC4E8"], ["k", x, 3.7, -4.6, 2.2, 1.1, 2.2, "#6A2FB8", 0, 0.785], ["b", x, 1.9, -3.78, 0.5, 0.7, 0.05, "#FFFFFF"]]), ...Array.from({ length: 9 }, (_, i): Solid => ["r", -4 + i, 0.25 + (i % 3) * 0.22, -5.4, 0.7, 0.7, 0.7, ["#E4572E", "#2E86AB", "#3A9D5D", "#D98E04"][i % 4], 0, i * 0.4])],
    stand: crate("#C9B3F2", "#6A2FB8"),
  },
  nso6_sm: {
    theme: theme("The crash-test lab", "#FFF8E1", "#8A4B00"), sky: ["#CFE6F2", "#FFFFFF"], ground: "#DDE3E8", trees: false,
    decor: [...room("#FCEBB8", "#F0B429"), ...Array.from({ length: 16 }, (_, i): Solid => ["b", -9 + i * 1.2, 0.95, -5.7, 0.6, 0.35, 0.05, i % 2 ? "#2F3A44" : "#F6C22D"]), ...each([-6.2, 6.2], (x): Solid[] => [["c", x, 1.6, -4.4, 0.16, 3.2, 0.16, "#6C7883"], ["c", x, 2.7, -4.35, 1.5, 0.14, 1.5, "#F6C22D", 1.5708], ["c", x, 2.7, -4.26, 0.9, 0.14, 0.9, "#2F3A44", 1.5708], ["c", x, 2.7, -4.17, 0.35, 0.14, 0.35, "#F6C22D", 1.5708]])],
    stand: crate("#F4C64A", "#3B4650"),
  },
  nso6_ss: {
    theme: theme("The busy kitchen", "#FFF1EC", "#A33117"), sky: ["#FFE4D6", "#FFFFFF"], ground: "#F3E3D3", trees: false,
    decor: [...room("#FFE3D3", "#D9775A"), ...windows([0], "#FFFFFF"), ["b", -5, 2.6, -5.5, 4, 0.12, 0.7, "#B9774A"], ["b", 5, 2.6, -5.5, 4, 0.12, 0.7, "#B9774A"], ...each([-6.4, -5.3, -4.2, 4, 5.2, 6.4], (x, i): Solid[] => [["c", x, 2.98, -5.5, 0.6, 0.62, 0.6, ["#E9B44C", "#6BAA75", "#D1495B"][i % 3]], ["c", x, 3.32, -5.5, 0.64, 0.1, 0.64, "#FFFFFF"]]), ...each([-6, -4.8, 4.6, 5.8], (x): Solid[] => [["c", x, 1.75, -5.6, 0.75, 0.1, 0.75, "#6E7780", 1.5708], ["b", x, 1.25, -5.6, 0.1, 0.7, 0.08, "#6E7780"]])],
    stand: legs("#F7F2EA", "#C5673F"),
  },
  nso6_mg: {
    theme: theme("The scrapyard crane", "#EDF3FB", "#1D4E9E"), sky: ["#8DC4EC", "#F7FAFF"], ground: "#D9CDBB", hills: ["#B9C6D6", "#C9D3DE", "#A9B9CB"], trees: false,
    decor: [["b", 0, 3.35, -4.6, 15, 0.22, 0.3, "#F2A81D"], ...each([-7, 7], (x): Solid[] => [["b", x, 1.7, -4.6, 0.3, 3.4, 0.4, "#F2A81D"]]), ["b", 3, 2.9, -4.6, 0.05, 0.8, 0.05, "#3B4650"], ["c", 3, 2.45, -4.6, 1.3, 0.25, 1.3, "#C62F2F"], ...Array.from({ length: 26 }, (_, i): Solid => ["r", -6 + (i % 13) * 1 + (i > 12 ? 0.4 : 0), 0.3 + (i > 12 ? 0.55 : 0), -5.4 + (i % 3) * 0.3, 0.9, 0.55, 0.7, ["#8FA3B5", "#C97B4A", "#5E8FBF", "#B8C1C9", "#D4A24C"][i % 5], 0, i, i % 2 ? 0.2 : -0.15])],
    stand: cart("#5E8FBF"),
  },
  nso6_s2: {
    theme: theme("The recycling factory", "#EDF9EE", "#1F6F3A"), sky: ["#BFE6D0", "#FFFFFF"], ground: "#CFD8D2", trees: false,
    decor: [...room("#D8F0DC", "#3E9A5B"), ["b", 0, 1.5, -5, 16, 0.25, 0.9, "#4A5660"], ...Array.from({ length: 12 }, (_, i): Solid => ["r", -7 + i * 1.25, 1.95, -5, 0.6, 0.6, 0.6, ["#5BB3D9", "#F2B134", "#E4572E", "#8BC34A"][i % 4], 0, i * 0.7]), ...Array.from({ length: 11 }, (_, i): Solid => ["c", -7.5 + i * 1.5, 1.35, -4.5, 0.3, 0.08, 0.3, "#F2B134", 1.5708]), ...each([-6, 6], (x): Solid[] => [["c", x, 3.6, -5.4, 0.8, 1.6, 0.8, "#8FA3A0"]])],
    stand: drum("#7CC48B", "#1F6F3A"),
  },
  nso6_cf: {
    theme: theme("The food detective's clinic", "#EEF7FD", "#0F5C8C"), sky: ["#D5EDFA", "#FFFFFF"], ground: "#DCE9F0", trees: false,
    decor: [...room("#D9EFFA", "#5BAFD6"), ...windows([-4.5, 4.5], "#FFFFFF", "#FFF3CF"), ["b", 0, 2.6, -5.8, 1.1, 0.34, 0.08, "#E2483D"], ["b", 0, 2.6, -5.8, 0.34, 1.1, 0.08, "#E2483D"], ...each([-7, 7], (x): Solid[] => [["k", x, 0.4, -4, 0.9, 0.8, 0.9, "#FFFFFF", 3.1416], ["s", x, 1.3, -4, 1.2, 1.3, 1.1, "#63B36C"]])],
    stand: legs("#FFFFFF", "#5BAFD6"),
  },
  nso8_cp: {
    theme: theme("The farm through the seasons", "#FBF6E2", "#7A5300"), sky: ["#7EC8EE", "#FFF8DF"], ground: "#C7A066", hills: ["#A9C66A", "#E0C55C", "#8DBB66"],
    decor: [...Array.from({ length: 5 }, (_, r): Solid => ["b", 0, 0.02 + r * 0.02, -2.6 - r * 1, 26, 0.06, 0.5, r % 2 ? "#E3C24E" : "#7FB554"]), ...Array.from({ length: 30 }, (_, i): Solid => ["k", -7.5 + (i % 15) * 1.07, 0.45, i < 15 ? -3.6 : -5.6, 0.16, 0.85, 0.16, i < 15 ? "#E8C541" : "#D9A92E"]), ["b", 6.4, 0.75, -3.4, 1.6, 0.8, 1, "#D1422F"], ["b", 6.8, 1.4, -3.4, 0.8, 0.7, 0.9, "#E8EDF2"], ["c", 5.8, 0.35, -2.85, 0.5, 0.2, 0.5, "#2F3A44", 1.5708], ["c", 6.9, 0.5, -2.85, 0.95, 0.25, 0.95, "#2F3A44", 1.5708]],
    stand: crate("#D9A760", "#8A5A2B"),
  },
  nso8_mo: {
    theme: theme("Inside the microscope", "#F1EEFD", "#4F35A8"), sky: ["#CFC4F7", "#F7F3FF"], ground: "#D7EBF0", hills: ["#BFD9F2", "#D9C9F2", "#C5EADF"], trees: false,
    decor: [...Array.from({ length: 18 }, (_, i): Solid => ["s", -7.5 + ((i * 3.7) % 15), 0.5 + ((i * 1.9) % 3), -4 - (i % 4), 0.4 + (i % 4) * 0.28, 0.4 + (i % 4) * 0.28, 0.4, ["#A8E0D0", "#F5B8D0", "#B9C9F7", "#FCE2A0"][i % 4]]), ...each([[-6.3, 1.2, 0.5], [6.4, 1.9, -0.6], [5.2, 0.7, 1.2]], ([x, y, r]): Solid[] => [["h", x, y, -3.4, 0.6, 1.8, 0.6, "#7CCBB3", 0, 0, r], ["s", x, y, -3.05, 0.25, 0.25, 0.1, "#3F8F7C"]])],
    stand: drum("#C9BCF5", "#7C63D6"),
  },
  nso8_cn: {
    theme: theme("Jungle reserve by jeep", "#EAF7E4", "#225C27"), sky: ["#8CD3C8", "#F3FFE9"], ground: "#9CCB72", hills: ["#5EA36A", "#7CB876", "#4D9160"],
    decor: [...Array.from({ length: 10 }, (_, i): Solid[] => { const x = -8 + i * 1.8, h = 2.6 + (i % 3) * 0.6; return [["c", x, h / 2, -5, 0.26, h, 0.26, "#7A5638"], ["s", x, h, -5, 1.9, 1.3, 1.5, ["#3F8F4C", "#5CAA58", "#2F7D4F"][i % 3]], ["s", x + 0.4, h - 0.6, -4.6, 1.1, 0.7, 1, "#6BBA5E"]]; }).flat(), ["b", 0, 0.01, -3, 30, 0.03, 0.8, "#D8B98A"]],
    stand: cart("#5D8C46"),
  },
  nso8_fr: {
    theme: theme("The ice rink and ramps", "#EAF6FD", "#0B5A8A"), sky: ["#A9DBF5", "#FFFFFF"], ground: "#DDF1FA", hills: ["#FFFFFF", "#E4F3FA", "#F4FAFD"], trees: false,
    decor: [["b", 0, 0.35, -3.6, 18, 0.7, 0.14, "#FFFFFF"], ["b", 0, 0.72, -3.6, 18, 0.08, 0.18, "#E2483D"], ["b", 0, 0.12, -3.5, 18, 0.14, 0.05, "#F2B134"], ...each([-7, -5.4, 5.5, 7.1], (x, i): Solid[] => [["k", x, 1.2, -5, 1.6, 1.5, 1.6, "#3E8E7A"], ["k", x, 2.1, -5, 1.2, 1.3, 1.2, i % 2 ? "#4FA38D" : "#5DB39B"], ["k", x, 2.7, -5, 0.6, 0.5, 0.6, "#FFFFFF"]])],
    stand: crate("#BFE3F5", "#2E86AB"),
  },
  nso9_mf: {
    theme: theme("The launch pad", "#EEF1FD", "#2B3FA0"), sky: ["#7FB2F0", "#FFEFE2"], ground: "#CBD2DC", hills: ["#E2B79A", "#EBCBB3", "#D9AC92"], trees: false,
    decor: [["c", -6.3, 1.9, -4.4, 0.95, 2.6, 0.95, "#FFFFFF"], ["k", -6.3, 3.6, -4.4, 0.95, 0.9, 0.95, "#E2483D"], ["c", -6.3, 2.3, -3.94, 0.4, 0.08, 0.4, "#6EC1E4", 1.5708], ...each([-0.55, 0.55], (k): Solid[] => [["b", -6.3 + k, 0.9, -4.4, 0.35, 0.9, 0.1, "#E2483D", 0, 0, -k * 0.5]]), ...each([0, 1, 2, 3], (i): Solid[] => [["b", 6.4, 0.5 + i * 0.9, -4.6, 1.3, 0.08, 0.3, "#E4572E"], ["b", 6.4, 0.9 + i * 0.9, -4.6, 1.5, 0.06, 0.1, "#E4572E", 0, 0, i % 2 ? 0.6 : -0.6]]), ["b", 5.75, 1.9, -4.6, 0.1, 3.8, 0.3, "#C93F1D"], ["b", 7.05, 1.9, -4.6, 0.1, 3.8, 0.3, "#C93F1D"]],
    stand: legs("#F4F6FB", "#4A5FC7"),
  },
  nso9_mm: {
    theme: theme("The chemistry lab", "#EAFAF8", "#006B66"), sky: ["#CDEFEB", "#FFFFFF"], ground: "#DDEBEA", trees: false,
    decor: [...room("#D5F2EE", "#2A9D8F"), ...shelf(2.45, "#2A9D8F", [-5.6, -4.2, -2.8, -1.4, 0, 1.4, 2.8, 4.2, 5.6], ["#F4A261", "#6EC1E4", "#E9C46A", "#E76F8A", "#8FD19E"])],
    stand: legs("#FFFFFF", "#2A9D8F"),
  },
  nso9_cl: {
    theme: theme("The slide lab", "#FDEFF5", "#9C2363"), sky: ["#FAD5E5", "#FFFFFF"], ground: "#F0E1E8", trees: false,
    decor: [...room("#FBE0EB", "#D86A9A"), ...each([-5.2, 5.2], (x, k): Solid[] => [["c", x, 2.4, -5.8, 2.6, 0.1, 2.6, "#FFFFFF", 1.5708], ...Array.from({ length: 12 }, (_, i): Solid => ["s", x + Math.cos(i * 2.4) * Math.sqrt(i / 12) * 1.05, 2.4 + Math.sin(i * 2.4) * Math.sqrt(i / 12) * 1.05, -5.72, 0.5, 0.45, 0.06, k ? "#F2A9C7" : "#B9DDA0"])]), ["b", 0, 1.3, -5, 0.9, 0.2, 0.9, "#5B6B7A"], ["c", 0, 2.4, -5, 0.4, 1.4, 0.4, "#5B6B7A", 0, 0, 0.3]],
    stand: crate("#F7C6DA", "#9C2363"),
  },
  nso9_ts: {
    theme: theme("Ride inside a plant", "#F2FAE3", "#3F6212"), sky: ["#CFEBA3", "#FAFFEE"], ground: "#B9DB86", trees: false,
    decor: [...Array.from({ length: 11 }, (_, i): Solid[] => { const x = -7.5 + i * 1.5; return [["c", x, 2, -5.2, 1.3, 7, 1.3, i % 3 === 1 ? "#9BD0E8" : "#A6D268"], ["c", x, 0.6 + (i % 4) * 0.8, -4.7, 1.36, 0.1, 1.36, "#6FA53A"], ["s", x, 1.6 + (i % 3) * 0.7, -4.5, 0.4, 0.4, 0.2, i % 3 === 1 ? "#4C9CC7" : "#5E9A2E"]]; }).flat()],
    stand: mound("#8FC154", "#DDF2B8"),
  },
};

/* ── IGKO papers (ids igko6_… / igko7_…) ── */
const like = (k: string, place: string, bg: string, accent: string): World => ({ ...WORLD[k], theme: theme(place, bg, accent) });
const C6 = ["#E4572E", "#2E86AB", "#3A9D5D", "#F2B134", "#8E5EA2", "#D1437F"];
const mapRoom: Solid[] = [
  ...room("#E8F1FB", "#3A6EA5"), ["b", 0, 2.9, -5.75, 7, 3, 0.1, "#FFFFFF"], ["b", 0, 2.9, -5.69, 6.6, 2.6, 0.05, "#9FD3EE"],
  ...([[-2, 3.3, 1.3, 0.9, "#8CC17A"], [-1.4, 2.3, 0.7, 1, "#8CC17A"], [0.6, 3.25, 1.4, 0.8, "#E3C27A"], [0.9, 2.4, 0.7, 0.9, "#E3C27A"], [2.2, 3.1, 1.5, 0.9, "#8CC17A"], [2.6, 2, 0.6, 0.4, "#E3C27A"]] as const).map(([x, y, sx, sy, c]): Solid => ["s", x, y, -5.64, sx, sy, 0.05, c]),
  ...each([-6.3, 6.3], (x): Solid[] => [["c", x, 0.6, -4.4, 0.5, 1.2, 0.5, "#8A5A34"], ["s", x, 1.75, -4.4, 1.1, 1.1, 1.1, "#6EC1E4"], ["s", x + 0.15, 1.9, -4, 0.5, 0.35, 0.3, "#7FB554"], ["s", x - 0.25, 1.5, -4.05, 0.3, 0.3, 0.2, "#E3C27A"]]),
];
const fort: Solid[] = [
  ["b", 0, 1.3, -6.2, 19, 2.6, 0.8, "#D9A066"], ...Array.from({ length: 19 }, (_, i): Solid => ["b", -9 + i, 2.85, -6.2, 0.5, 0.5, 0.8, "#D9A066"]),
  ...each([-6.5, 6.5], (x): Solid[] => [["c", x, 1.9, -5.7, 1.7, 3.8, 1.7, "#C98A4E"], ["s", x, 3.85, -5.7, 1.6, 1.1, 1.6, "#F2E2C4"], ["k", x, 4.6, -5.7, 0.12, 0.5, 0.12, "#B8860B"], ["b", x, 2.4, -4.86, 0.4, 0.7, 0.05, "#5B3A22"]]),
  ["b", 0, 1, -5.78, 1.6, 2, 0.1, "#6B4427"], ["s", 0, 2, -5.78, 1.6, 0.9, 0.1, "#6B4427"],
];
const stadium: Solid[] = [
  ["b", 0, 0.01, -3.2, 30, 0.03, 1.6, "#D9653B"], ...[-3.7, -3.2, -2.7].map((z): Solid => ["b", 0, 0.03, z, 30, 0.02, 0.05, "#FFFFFF"]),
  ...Array.from({ length: 3 }, (_, i): Solid => ["b", 0, 0.35 + i * 0.5, -4.8 - i * 0.6, 24, 0.5, 0.6, ["#9EC5E8", "#F4B6A0", "#F7D98B"][i]]),
  ...Array.from({ length: 51 }, (_, i): Solid => ["s", -11 + (i % 17) * 1.35 + (i > 16 ? 0.4 : 0), 0.85 + Math.floor(i / 17) * 0.5, -4.75 - Math.floor(i / 17) * 0.6, 0.32, 0.4, 0.3, C6[(i * 7) % 6]]),
  ...each([-6.8, 6.8], (x): Solid[] => [["c", x - 0.9, 0.9, -2.2, 0.1, 1.8, 0.1, "#FFFFFF"], ["c", x + 0.9, 0.9, -2.2, 0.1, 1.8, 0.1, "#FFFFFF"], ["c", x, 1.8, -2.2, 0.1, 1.9, 0.1, "#FFFFFF", 0, 0, 1.5708], ["b", x, 0.9, -2.5, 1.8, 1.8, 0.02, "#EEF3F7"]]),
];
const courtyard: Solid[] = [
  ["b", 0, 1.8, -6.8, 15, 3.6, 1, "#F6D7B0"], ["b", 0, 3.7, -6.8, 15.4, 0.22, 1.3, "#C0533A"],
  ...each([-5.2, -2.6, 2.6, 5.2], (x): Solid[] => [["b", x, 2.3, -6.28, 1.5, 1.1, 0.06, "#FFFFFF"], ["b", x, 2.3, -6.24, 1.3, 0.9, 0.06, "#CDEBFA"]]),
  ["b", 0, 1, -6.28, 1.3, 2, 0.06, "#8A5A34"], ["c", 0, 3.05, -6.26, 0.75, 0.06, 0.75, "#FFFFFF", 1.5708], ["b", 0, 3.15, -6.2, 0.04, 0.25, 0.03, "#1D2733"],
  ...each([-5.6, 5.6], (x): Solid[] => [["b", x, 0.48, -3.8, 2.1, 0.12, 0.6, "#B9774A"], ["b", x, 0.8, -4.08, 2.1, 0.5, 0.08, "#B9774A"], ["b", x - 0.85, 0.22, -3.8, 0.1, 0.44, 0.5, "#6E7780"], ["b", x + 0.85, 0.22, -3.8, 0.1, 0.44, 0.5, "#6E7780"]]),
  ...Array.from({ length: 10 }, (_, i): Solid => ["s", -7.6 + i * 1.7, 0.3, -5.6, 0.6, 0.5, 0.5, C6[i % 6]]),
];
const library: Solid[] = [
  ...room("#FFF1DE", "#B0722E"), ...windows([0], "#FFFFFF"),
  ...each([-5.2, 5.2], (x): Solid[] => [["b", x, 1.9, -5.6, 3.6, 3.8, 0.6, "#9A6638"], ...Array.from({ length: 24 }, (_, j): Solid => ["b", x - 1.45 + (j % 8) * 0.41, 0.75 + Math.floor(j / 8) * 1.15, -5.28, 0.3, 0.8 - (j % 3) * 0.08, 0.2, C6[(j * 5) % 6]])]),
];
const fair: Solid[] = [
  ["s", 0, 1.6, -7, 2.6, 2.6, 2.6, "#6EC1E4"], ["s", -0.6, 2.2, -5.85, 0.9, 0.7, 0.3, "#7FB554"], ["s", 0.7, 1.3, -5.8, 0.8, 1, 0.3, "#7FB554"], ["c", 0, 0.15, -7, 1.2, 0.3, 1.2, "#3A6EA5"],
  ...Array.from({ length: 10 }, (_, i): Solid[] => { const x = -7.6 + i * 1.7 + (i > 4 ? 0.8 : -0.8); return [["c", x, 1.7, -4.8, 0.07, 3.4, 0.07, "#B8C1C9"], ["b", x + 0.42, 3.05, -4.8, 0.8, 0.5, 0.04, C6[i % 6]], ["b", x + 0.42, 3.05, -4.77, 0.8, 0.14, 0.04, "#FFFFFF"]]; }).flat(),
];
const sports: World = { theme: theme("The sports stadium", "#EEF8EA", "#1F6E3A"), sky: ["#86C9EE", "#FFFFFF"], ground: "#8CCB6A", trees: false, decor: stadium, stand: crate("#F2C94C", "#B07D12") };
Object.assign(WORLD, {
  igko6_ss: { theme: theme("The map room", "#EEF5FC", "#2F5D94"), sky: ["#D6E8F7", "#FFFFFF"], ground: "#E4DCCF", trees: false, decor: mapRoom, stand: legs("#FFFFFF", "#3A6EA5") },
  igko6_pa: like("nso8_cn", "The rainforest trail", "#EAF7E4", "#225C27"),
  igko6_ls: { theme: theme("The school courtyard", "#F1FAEE", "#2E7D4F"), sky: ["#9AD4F0", "#FFF8EC"], ground: "#CFE3B4", hills: ["#B8DCA0", "#CDE7B6", "#A9D29A"], decor: courtyard, stand: legs("#FFFFFF", "#2E7D4F") },
  igko6_sp: sports,
  igko7_st: like("nso9_mf", "The space science fair", "#EEF1FD", "#2B3FA0"),
  igko7_iw: { theme: theme("The world fair", "#EDF6FD", "#1D4E9E"), sky: ["#8CCBF0", "#FFF6E8"], ground: "#CFE6B0", hills: ["#C9E2F5", "#D9EDC2", "#E8D9F2"], decor: fair, stand: drum("#BFE3F5", "#1D4E9E") },
  igko7_ss: { theme: theme("The old fort", "#FFF6E6", "#8A4B12"), sky: ["#8FCDEB", "#FFF2DA"], ground: "#E3D3A6", hills: ["#D9BE86", "#E5CF9B", "#CFB27A"], trees: false, decor: fort, stand: crate("#E8B97A", "#8A5A2B") },
  igko7_pa: like("nso3_pa", "The wildlife safari", "#FFF6E3", "#8A3F0C"),
  igko7_ls: { theme: theme("The school library", "#FFF7EC", "#8F5418"), sky: ["#FFE9CF", "#FFFFFF"], ground: "#EADBC8", trees: false, decor: library, stand: legs("#F7EBDD", "#B0722E") },
  igko7_sp: { ...sports, theme: theme("The athletics stadium", "#EEF5FB", "#B23A16"), ground: "#7FC26A" },
} satisfies Record<string, World>);

export function placeOf(w: World) {
  return function Place({ children, fov, aspect }: { children: React.ReactNode; fov: number; aspect: number }) {
    return (
      <Outdoors fov={fov} aspect={aspect} sky={w.sky} grass={w.ground} hills={w.hills ?? ["#FFFFFF", "#FFFFFF", "#FFFFFF"]} trees={w.trees ?? !!w.hills} clouds={!!w.hills}>
        <Thing solids={w.decor} />
        {children}
      </Outdoors>
    );
  };
}
