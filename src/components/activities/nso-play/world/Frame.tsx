"use client";

import React from "react";
import { MotionConfig, motion } from "framer-motion";
import { RotateCcw, Undo2 } from "lucide-react";
import { Stage3D } from "../../kit/Stage3D";
import type { Nso } from "../Shell";
import { useQuestionText } from "../../QuestionText";

/**
 * The frame for NSO worlds: the scene fills it edge to edge, and every paper passes its own
 * theme, so no two exams look alike. The activity is there to experiment with; the student works
 * out the answer and picks it from the options below.
 */
export interface WorldTheme {
  /** Name of the place, e.g. "The night workshop". */
  place: string;
  bg: string;
  /** Colour behind the 3D scene. */
  air: string;
  panel: string;
  line: string;
  ink: string;
  muted: string;
  accent: string;
  /** Text on top of `accent`. */
  onAccent: string;
}

/** Same height in every station. In the exam the page trims it (see fitHeight) so the activity fits one screen. */
const HEIGHT = "clamp(250px, min(56vw, 100dvh - 380px), 600px)";

const Theme = React.createContext<WorldTheme | null>(null);
export const useTheme = () => React.useContext(Theme)!;

export function WorldFrame<W>({
  theme,
  station,
  title,
  goal,
  play,
  scene,
  camera,
  target,
  orbit = true,
  readout,
  controls,
  children,
}: {
  theme: WorldTheme;
  station: number;
  title: string;
  /** One sentence: what to do. */
  goal: string;
  play: Nso<W>;
  scene: React.ReactNode;
  camera: { position: [number, number, number]; fov?: number };
  target?: [number, number, number];
  orbit?: boolean;
  /** Live readings laid over the scene. */
  readout?: React.ReactNode;
  /** The big buttons under the scene. */
  controls?: React.ReactNode;
  /** The student's own notes on the question, when it lists statements or labels. */
  children?: React.ReactNode;
}) {
  const { readOnly } = play;
  const asked = useQuestionText();
  const round = "h-11 w-11 rounded-full border grid place-items-center transition-opacity disabled:opacity-35 disabled:cursor-not-allowed";
  return (
    <Theme.Provider value={theme}>
      <MotionConfig reducedMotion="user">
        <section aria-label={asked?.text || title} className="overflow-hidden rounded-[24px] border font-sans" style={{ background: theme.bg, color: theme.ink, borderColor: theme.line }}>
          <header className="px-4 pb-3 pt-3.5 sm:px-6 [@media(max-height:860px)]:pb-1.5 [@media(max-height:860px)]:pt-2">
            <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              {asked?.shownAbove ? (
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                  <p className="min-w-0 flex-1 rounded-xl px-3 py-2 text-[15px] font-medium leading-snug [@media(max-height:860px)]:py-1.5" style={{ background: theme.panel, color: theme.muted }}>
                    <span className="font-bold" style={{ color: theme.accent }}>Try it: </span>
                    {goal}
                  </p>
                  {asked.pic && <Figure pic={asked.pic} line={theme.line} />}
                </div>
              ) : asked ? (
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                  <h3 className="min-w-0 flex-1 whitespace-pre-line font-display text-[20px] font-extrabold leading-snug sm:text-[23px] [@media(max-height:860px)]:sm:text-[21px]">{asked.text}</h3>
                  {asked.pic && <Figure pic={asked.pic} line={theme.line} />}
                </div>
              ) : (
                <>
                  <p className="text-[13px] font-semibold" style={{ color: theme.accent }}>
                    {theme.place}, station {station}
                  </p>
                  <h3 className="font-display text-[22px] font-extrabold leading-tight sm:text-[24px]">{title}</h3>
                </>
              )}
            </div>
            <div className="flex shrink-0 gap-2">
              <button type="button" onClick={play.undo} disabled={readOnly || !play.canUndo} aria-label="Undo" title="Undo" className={round} style={{ borderColor: theme.line }}>
                <Undo2 className="h-5 w-5" />
              </button>
              <button type="button" onClick={play.clear} disabled={readOnly} aria-label="Start again" title="Start again" className={round} style={{ borderColor: theme.line }}>
                <RotateCcw className="h-5 w-5" />
              </button>
            </div>
            </div>
{!asked?.shownAbove && (
            <p className={asked ? "mt-2 rounded-xl px-3 py-2 text-[15px] font-medium leading-snug [@media(max-height:860px)]:mt-1.5 [@media(max-height:860px)]:py-1.5" : "mt-0.5 text-[16px] leading-snug"} style={asked ? { background: theme.panel, color: theme.muted } : { color: theme.muted }}>
              {asked && <span className="font-bold" style={{ color: theme.accent }}>Try it: </span>}
              {goal}
            </p>
            )}
          </header>

          <div className="relative">
            <Stage3D camera={camera} target={target} zoom={false} height={HEIGHT} background={theme.air} controls={orbit} readOnly={readOnly} badge={null} lighting="none" className="!rounded-none !border-0 !shadow-none">
              {scene}
            </Stage3D>
            {readout && <div className="pointer-events-none absolute left-4 top-4 flex flex-wrap gap-2 pr-4 sm:left-6">{readout}</div>}
          </div>

          <div className="space-y-3.5 px-4 pb-4 pt-3.5 sm:px-6 [@media(max-height:860px)]:space-y-2 [@media(max-height:860px)]:pb-2 [@media(max-height:860px)]:pt-2">
            {controls && <div className="flex flex-wrap items-center gap-2.5">{controls}</div>}
            {children}
            <p className={`border-t pt-3 text-[16px] font-semibold [@media(max-height:860px)]:hidden ${asked?.shownAbove ? "hidden" : ""}`} style={{ borderColor: theme.line, color: theme.muted }}>
              Worked it out? Choose your answer from the options below.
            </p>
          </div>
        </section>
      </MotionConfig>
    </Theme.Provider>
  );
}

/** The question's printed figure, kept beside the question so both are read together. */
function Figure({ pic, line }: { pic: { url: string; caption?: string }; line: string }) {
  return (
    <figure className="shrink-0 self-start rounded-xl border bg-white p-1.5" style={{ borderColor: line }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={pic.url} alt={pic.caption || "Figure for the question"} className="max-h-36 max-w-[240px] rounded-lg object-contain" />
      {pic.caption && <figcaption className="mt-1 text-center text-[12px] font-medium">{pic.caption}</figcaption>}
    </figure>
  );
}

/** A big push button for working the scene. `on` shows a control that is switched on. */
export function Push({ on, onClick, disabled, icon, children }: { on?: boolean; onClick: () => void; disabled?: boolean; icon?: React.ReactNode; children: React.ReactNode }) {
  const t = useTheme();
  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={on}
      whileTap={disabled ? undefined : { scale: 0.96 }}
      className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl border-2 px-4 py-2 text-left text-[16px] font-bold leading-tight transition-colors disabled:cursor-not-allowed disabled:opacity-60"
      style={{ background: on ? t.accent : t.panel, color: on ? t.onAccent : t.ink, borderColor: on ? t.accent : t.line }}
    >
      {icon}
      {children}
    </motion.button>
  );
}

/** A reading laid over the scene. */
export function Meter({ label, value }: { label: string; value: React.ReactNode }) {
  const t = useTheme();
  return (
    <div className="rounded-xl px-3 py-1.5 text-[14px] font-semibold" style={{ background: `${t.panel}E6`, color: t.muted }}>
      {label} <span className="ml-1 text-[16px] font-extrabold tabular-nums" style={{ color: t.ink }}>{value}</span>
    </div>
  );
}

/** The question's own statements, marked by the student after working the scene. */
export function Verdicts({ name, statements, labels, marks, onMark, disabled }: { name: string; statements: { id: string; text: string; opt?: string }[]; labels: readonly [string, string]; marks: Record<string, 0 | 1>; onMark: (id: string, v: 0 | 1) => void; disabled?: boolean }) {
  const t = useTheme();
  return (
    <ul aria-label="Your notes on each statement" className="grid gap-2 lg:grid-cols-2">
      {statements.map((s) => (
        <li key={s.id} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 rounded-xl border px-3 py-2" style={{ background: t.panel, borderColor: t.line }}>
          <p className="min-w-0 flex-1 basis-[10rem] text-[14px] font-semibold leading-snug">
            {s.opt ? `${s.opt}. ` : ""}
            {s.text}
          </p>
          <div role="radiogroup" aria-label={`${name} ${s.id}`} className="flex shrink-0 gap-1.5">
            {labels.map((l, i) => {
              const on = marks[s.id] === i;
              return (
                <button
                  key={l}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  disabled={disabled}
                  onClick={() => onMark(s.id, i as 0 | 1)}
                  className="min-h-[34px] rounded-lg border-2 px-2.5 text-[13px] font-bold leading-tight transition-colors disabled:cursor-not-allowed"
                  style={{ background: on ? t.accent : "transparent", color: on ? t.onAccent : t.ink, borderColor: on ? t.accent : t.line }}
                >
                  {l}
                </button>
              );
            })}
          </div>
        </li>
      ))}
    </ul>
  );
}
