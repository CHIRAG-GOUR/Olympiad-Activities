"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Pause, Play } from "lucide-react";
import { useTheme } from "./Frame";

/**
 * Time for scenes that move. The moment lives outside React (scenes read `clock.t` every frame),
 * so running it never re-renders the page; only the slider and its reading follow it.
 */
export interface Clock {
  t: number;
  end: number;
  running: boolean;
  set: (t: number) => void;
  toggle: () => void;
  tick: (dt: number) => void;
  onChange: (fn: () => void) => () => void;
}

/** `rate`: scene seconds per real second. */
export function useClock(end: number, rate = 1): Clock {
  return useMemo(() => {
    const subs = new Set<() => void>();
    const tell = () => subs.forEach((f) => f());
    const c: Clock = {
      t: 0,
      end,
      running: false,
      set: (t) => {
        c.t = Math.min(end, Math.max(0, t));
        c.running = false;
        tell();
      },
      toggle: () => {
        if (!c.running && c.t >= end) c.t = 0;
        c.running = !c.running;
        tell();
      },
      tick: (dt) => {
        if (!c.running) return;
        c.t = Math.min(end, c.t + Math.min(dt, 0.05) * rate);
        if (c.t >= end) c.running = false;
        tell();
      },
      onChange: (fn) => {
        subs.add(fn);
        return () => {
          subs.delete(fn);
        };
      },
    };
    return c;
  }, [end, rate]);
}

/** Re-renders with `pick(t)`, only when its value changes. */
export function useMoment<T extends string | number | boolean>(clock: Clock, pick: (t: number) => T): T {
  const fn = useRef(pick);
  fn.current = pick;
  const [v, setV] = useState<T>(() => pick(clock.t));
  useEffect(() => {
    const read = () => setV(() => fn.current(clock.t));
    read();
    return clock.onChange(read);
  }, [clock]);
  return v;
}

/** Put once inside the scene: it moves the clock on. */
export function Ticker({ clock }: { clock: Clock }) {
  useFrame((_, dt) => clock.tick(dt));
  return null;
}

/** "Start again" also takes the clock back to the start. */
export const withClock = <P extends { clear: () => void }>(play: P, clock: Clock): P => ({
  ...play,
  clear: () => {
    clock.set(0);
    play.clear();
  },
});

/** Start, pause and drag to any moment. */
export function TimeBar({ clock, label, disabled, start = "Start" }: { clock: Clock; /** The reading at time t. */ label: (t: number) => string; disabled?: boolean; start?: string }) {
  const theme = useTheme();
  const running = useMoment(clock, () => clock.running);
  const reading = useMoment(clock, label);
  const pos = useMoment(clock, (t) => Math.round((t / clock.end) * 1000));
  return (
    <div className="flex min-h-[52px] min-w-[min(100%,300px)] flex-1 basis-[300px] items-center gap-3 rounded-2xl border p-1.5 pr-4" style={{ background: theme.panel, borderColor: theme.line }}>
      <button type="button" onClick={clock.toggle} disabled={disabled} className="inline-flex h-11 shrink-0 items-center gap-2 rounded-xl px-4 text-[16px] font-bold disabled:opacity-60" style={{ background: theme.accent, color: theme.onAccent }}>
        {running ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
        {running ? "Pause" : start}
      </button>
      <input
        type="range"
        min={0}
        max={1000}
        step={1}
        value={pos}
        disabled={disabled}
        onChange={(e) => clock.set((Number(e.target.value) / 1000) * clock.end)}
        aria-label="Time"
        aria-valuetext={reading}
        className="h-11 min-w-0 flex-1 cursor-pointer"
        style={{ accentColor: theme.accent }}
      />
      <output className="min-w-[72px] shrink-0 text-right text-[17px] font-extrabold tabular-nums">{reading}</output>
    </div>
  );
}
