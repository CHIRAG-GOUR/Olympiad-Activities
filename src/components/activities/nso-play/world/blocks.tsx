"use client";

import React, { useState } from "react";
import { RoundedBox } from "@react-three/drei";
import { Label3D, press, type V3 } from "./parts";
import { Glide } from "./make";

/** Letter blocks: swap them into a word, join them on a rail, or hunt for words in a field of them. */

const TOYS = ["#E4572E", "#2E86AB", "#3A9D5D", "#8E5EA2", "#D98E04", "#D1437F"];

export function Block({ text, size = 0.62, w = size, c = "#E4572E", bg, small }: { text: string; size?: number; w?: number; c?: string; bg?: string; small?: string }) {
  return (
    <>
      <RoundedBox args={[w, size, size * 0.62]} radius={size * 0.1} smoothness={3} castShadow receiveShadow>
        <meshStandardMaterial color={c} roughness={0.5} />
      </RoundedBox>
      <Label3D text={text} position={[0, 0, size * 0.32]} size={[w * 0.82, size * 0.82]} style={{ bg: bg ?? "#FFFFFF", fg: "#1F2A36", scale: 0.72, radius: 0.16 }} />
      {small && <Label3D text={small} position={[-w / 2 + size * 0.17, size * 0.36, size * 0.34]} size={[size * 0.4, size * 0.3]} style={{ bg: "#1F2A36", fg: "#FFFFFF", scale: 0.8, radius: 0.4 }} />}
    </>
  );
}

/** A row of letters: tap two to swap them. `order[i]` is the letter shown in place i. */
export function SwapRow({ letters, order, onOrder, p = [0, 0, 0], size = 0.7, disabled }: { letters: string; order: number[]; onOrder: (o: number[]) => void; p?: V3; size?: number; disabled?: boolean }) {
  const [held, setHeld] = useState<number | null>(null);
  const gap = size * 1.12;
  return (
    <group position={p}>
      {letters.split("").map((ch, k) => {
        const i = order.indexOf(k);
        return (
          <Glide key={k} p={[(i - (letters.length - 1) / 2) * gap, held === i ? size * 0.4 : 0, 0]} rate={9}>
            <group
              {...press(() => {
                if (held === null) return setHeld(i);
                if (held !== i) {
                  const o = [...order];
                  [o[i], o[held]] = [o[held], o[i]];
                  onOrder(o);
                }
                setHeld(null);
              }, disabled)}
            >
              <Block text={ch} size={size} c={TOYS[k % TOYS.length]} />
            </group>
          </Glide>
        );
      })}
    </group>
  );
}
export const spelt = (letters: string, order: number[]) => order.map((k) => letters[k]).join("");
export const plain = (n: number) => Array.from({ length: n }, (_, i) => i);

/** Numbered boxes on a wall; a tapped box flies to the rail, and a tap there sends it back. */
export function ChopWall({ boxes, rail, onRail, cols = 4, p = [0, 0, 0], railAt = [0, -1.2, 0.6], disabled }: { boxes: string[]; rail: number[]; onRail: (r: number[]) => void; cols?: number; p?: V3; railAt?: V3; disabled?: boolean }) {
  const W = 1.12;
  const H = 0.6;
  const rows = Math.ceil(boxes.length / cols);
  return (
    <group position={p}>
      <RoundedBox args={[5, 0.12, 0.7]} radius={0.05} position={[railAt[0], railAt[1] - 0.34, railAt[2]]} castShadow receiveShadow>
        <meshStandardMaterial color="#A66F3F" roughness={0.7} />
      </RoundedBox>
      {boxes.map((b, i) => {
        const k = rail.indexOf(i);
        const home: V3 = [((i % cols) - (cols - 1) / 2) * W, ((rows - 1) / 2 - Math.floor(i / cols)) * H, 0];
        return (
          <Glide key={i} p={k < 0 ? home : [railAt[0] + (k - (rail.length - 1) / 2) * 1.02, railAt[1], railAt[2]]} rate={8}>
            <group {...press(() => onRail(k < 0 ? (rail.length < 4 ? [...rail, i] : rail) : rail.filter((x) => x !== i)), disabled)}>
              <Block text={b} size={0.52} w={1.02} c={TOYS[(i * 5) % TOYS.length]} small={`${i + 1}`} />
            </group>
          </Glide>
        );
      })}
    </group>
  );
}

/** The straight run of cells from one end to the other, or null when it is not a row or a column. */
export function cellsBetween(a: [number, number], b: [number, number]): [number, number][] | null {
  if (a[0] !== b[0] && a[1] !== b[1]) return null;
  const n = Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]));
  const s = [Math.sign(b[0] - a[0]), Math.sign(b[1] - a[1])];
  return Array.from({ length: n + 1 }, (_, i) => [a[0] + s[0] * i, a[1] + s[1] * i]);
}
/** The words the student has marked, read off the grid. Marks are "row,col,row,col". */
export const wordsAt = (rows: string[], marks: string[]) =>
  marks.map((m) => {
    const [r0, c0, r1, c1] = m.split(",").map(Number);
    return (cellsBetween([r0, c0], [r1, c1]) ?? []).map(([r, c]) => rows[r][c]).join("");
  });

/** A field of letter blocks. Tap the first and the last letter of a word to lift it. */
export function LetterField({ rows, marks, onMarks, size = 0.42, p = [0, 0, 0], disabled }: { rows: string[]; marks: string[]; onMarks: (m: string[]) => void; size?: number; p?: V3; disabled?: boolean }) {
  const [from, setFrom] = useState<[number, number] | null>(null);
  const up = new Map<string, number>();
  marks.forEach((m, k) => {
    const [a, b, c, d] = m.split(",").map(Number);
    cellsBetween([a, b], [c, d])?.forEach(([r, q]) => up.set(`${r},${q}`, k));
  });
  const tap = (r: number, c: number) => {
    if (!from) return setFrom([r, c]);
    setFrom(null);
    if (from[0] === r && from[1] === c) {
      const k = up.get(`${r},${c}`);
      if (k !== undefined) onMarks(marks.filter((_, i) => i !== k));
      return;
    }
    const run = cellsBetween(from, [r, c]);
    if (!run) return setFrom([r, c]);
    const m = `${from[0]},${from[1]},${r},${c}`;
    if (!marks.includes(m)) onMarks([...marks, m]);
  };
  const g = size * 1.08;
  return (
    <group position={p}>
      {rows.flatMap((row, r) =>
        row.split("").map((ch, c) => {
          const k = up.get(`${r},${c}`);
          const on = from?.[0] === r && from[1] === c;
          return (
            <Glide key={`${r}${c}`} p={[(c - (row.length - 1) / 2) * g, ((rows.length - 1) / 2 - r) * g, on ? 0.3 : k === undefined ? 0 : 0.22]} rate={9}>
              <group {...press(() => tap(r, c), disabled)}>
                <Block text={ch} size={size} c={k === undefined ? "#C9A06A" : TOYS[k % TOYS.length]} bg={on ? "#FFE08A" : k === undefined ? "#FFF8EA" : "#FFFFFF"} />
              </group>
            </Glide>
          );
        })
      )}
    </group>
  );
}
