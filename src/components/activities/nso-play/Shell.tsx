"use client";

import React, { useCallback, useState } from "react";
import { LayoutGroup, MotionConfig, motion, type Variants } from "framer-motion";
import { Box, Check, FlaskConical, RotateCcw, Undo2 } from "lucide-react";
import type { Question } from "@/types/question";
import type { ActivityComponentProps } from "../kit/types";
import { usePlay, type Derived } from "../imo6a-play/engine";
import type { NsoActivity, OptId } from "./types";

/**
 * Workbench shared by every NSO activity, laid out to the owner's design standard:
 * a white workbench with a title and one-line task, the student's work in the middle,
 * and a footer reading back the result and the printed option it matches, never
 * whether it is right. Undo, Reset and Save answer are always on screen.
 *
 * Motion follows the reel-editor rules: springs for objects that move, eases for
 * reveals, short staggers, nothing bouncing for its own sake, and nothing that moves
 * differently for the right answer. Reduced-motion users get instant changes.
 */

export const C = {
  ink: "#182338",
  blue: "#2468B2",
  blueSoft: "#EAF2FC",
  amber: "#B54708",
  line: "#E1E7EF",
  muted: "#475467",
  ground: "#F4F7FB",
} as const;

export const spring = { type: "spring", stiffness: 190, damping: 15 } as const;
export const ease = [0.45, 0, 0.2, 1] as const;

/** Entrance for a group: children rise in 60 ms apart. */
export const stagger: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } };
/** Entrance for one element: fade up from 14 px with a short blur, on a spring. */
export const rise: Variants = {
  hidden: { opacity: 0, y: 14, filter: "blur(6px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: spring },
};

export const picUrl = (f: string) => `/papers/${f.includes("/") ? f : `nso2/${f}`}.png`;

export function cfgOf<T extends NsoActivity>(question?: Question): T {
  return (question?.customConfig?.activity ?? {}) as T;
}

export function optionText(question: Question | undefined, id?: string) {
  return question?.multipleChoiceConfig?.options?.find((o) => o.id === id)?.text;
}

/** Play state plus an undo history of the student's own moves. */
export function useNso<W>(props: ActivityComponentProps, initial: W | (() => W), derive: (w: W) => Derived) {
  const play = usePlay<W>({
    question: props.question,
    initial,
    derive,
    activityState: props.activityState,
    value: props.value,
    onChange: props.onChange,
    readOnly: props.readOnly,
  });
  const [history, setHistory] = useState<W[]>([]);
  const { world, set, reset } = play;

  const act = useCallback(
    (next: W | ((w: W) => W)) => {
      setHistory((h) => [...h.slice(-40), world]);
      set(next);
    },
    [world, set]
  );
  const undo = useCallback(() => {
    setHistory((h) => {
      if (!h.length) return h;
      set(h[h.length - 1]);
      return h.slice(0, -1);
    });
  }, [set]);
  const clear = useCallback(() => {
    setHistory([]);
    reset();
  }, [reset]);

  return { ...play, act, undo, clear, canUndo: history.length > 0 };
}

export type Nso<W> = ReturnType<typeof useNso<W>>;

export function Workbench<W>({
  title,
  task,
  play,
  question,
  status,
  three = false,
  children,
}: {
  title: string;
  task: string;
  /** The activity has a 3D table. */
  three?: boolean;
  play: Nso<W>;
  question?: Question;
  /** One line under the task, e.g. "Now tap a box". Never about correctness. */
  status?: React.ReactNode;
  children: React.ReactNode;
}) {
  const { derived, locked, readOnly } = play;
  const opt = derived.optionId as OptId | undefined;
  const text = optionText(question, opt);
  const hasValue = !!derived.value;
  const steps = [
    { label: "World", on: true },
    { label: "Work it out", on: play.canUndo || hasValue },
    { label: "Answer found", on: !!opt },
    { label: "Saved", on: locked },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <LayoutGroup>
        <section
          className="bg-white rounded-[20px] border text-[#182338] font-sans overflow-hidden"
          style={{ borderColor: C.line }}
          aria-label={title}
        >
          <div className="px-5 sm:px-7 py-2 border-b flex items-center gap-2 text-[11px] font-black tracking-[0.08em] uppercase" style={{ borderColor: C.line, background: C.blueSoft, color: "#1C5190" }}>
            <span className="w-2 h-2 rounded-full" style={{ background: C.blue }} />
            NSO · Science · Interactive investigation
          </div>
          <header className="px-5 sm:px-7 pt-4 sm:pt-5 pb-3 space-y-2">
            <div className="flex items-start gap-3">
              <motion.span
                initial={{ scale: 0.6, rotate: -12, opacity: 0 }}
                animate={{ scale: 1, rotate: 0, opacity: 1 }}
                transition={spring}
                className="shrink-0 w-11 h-11 rounded-xl grid place-items-center text-white shadow-sm"
                style={{ background: `linear-gradient(135deg, ${C.blue}, #1C5190)` }}
                aria-hidden
              >
                <FlaskConical className="w-5 h-5" />
              </motion.span>
              <div className="min-w-0 space-y-0.5">
                <h3 className="font-display font-bold text-xl sm:text-[22px] leading-tight flex flex-wrap items-center gap-2">
                  {title}
                  {three && (
                    <span className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-black text-white" style={{ background: C.blue }}>
                      <Box className="w-3 h-3" /> 3D
                    </span>
                  )}
                </h3>
                <p className="text-[15px] leading-snug" style={{ color: C.muted }}>
                  {task}
                </p>
              </div>
            </div>
            <ol className="flex flex-wrap items-center gap-1.5" aria-label="Progress">
              {steps.map((st, i) => (
                <li key={st.label} className="flex items-center gap-1.5">
                  {i > 0 && <span className="w-3 h-px" style={{ background: C.line }} />}
                  <motion.span
                    animate={{ backgroundColor: st.on ? C.blue : "#FFFFFF", color: st.on ? "#FFFFFF" : C.muted, borderColor: st.on ? C.blue : C.line }}
                    transition={{ duration: 0.3, ease }}
                    className="rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide"
                  >
                    {st.label}
                  </motion.span>
                </li>
              ))}
            </ol>
            {status && (
              <p className="text-sm font-semibold" style={{ color: C.blue }} aria-live="polite">
                {status}
              </p>
            )}
          </header>

          <motion.div
            className="px-5 sm:px-7 pb-5 select-none"
            style={{ touchAction: "manipulation" }}
            variants={stagger}
            initial="hidden"
            animate="show"
          >
            {children}
          </motion.div>

          <footer
            className="mx-5 sm:mx-7 py-4 border-t flex flex-wrap items-center justify-between gap-3"
            style={{ borderColor: C.line }}
          >
            <div className="min-w-0" aria-live="polite">
              <p className="text-xs font-bold tracking-[0.06em] uppercase" style={{ color: C.muted }}>
                {locked ? "Answer saved" : "Your answer"}
              </p>
              {hasValue ? (
                <motion.p
                  key={derived.value + (opt ?? "")}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, ease }}
                  className="text-[17px] font-semibold leading-snug"
                >
                  {derived.value}
                  {opt ? (
                    <span className="block text-sm font-semibold" style={{ color: C.blue }}>
                      Matches option {opt}
                      {text ? ` — ${text}` : ""}
                    </span>
                  ) : (
                    <span className="block text-sm font-semibold" style={{ color: C.muted }}>
                      {derived.note ?? "This matches none of the printed options."}
                    </span>
                  )}
                </motion.p>
              ) : (
                <p className="text-[15px]" style={{ color: C.muted }}>
                  {derived.note ?? "Do the activity and your answer shows here."}
                </p>
              )}
            </div>
            <div className="flex gap-2.5">
              <FootBtn onClick={play.undo} disabled={readOnly || !play.canUndo} label="Undo">
                <Undo2 className="w-4 h-4" />
              </FootBtn>
              <FootBtn onClick={play.clear} disabled={readOnly} label="Reset">
                <RotateCcw className="w-4 h-4" />
              </FootBtn>
              <button
                type="button"
                onClick={play.submit}
                disabled={readOnly || !opt || locked}
                className="h-11 px-5 rounded-xl text-[15px] font-bold text-white inline-flex items-center gap-1.5 transition-colors disabled:cursor-not-allowed"
                style={{ background: locked ? "#1C5190" : opt && !readOnly ? C.blue : "#A9C3E3" }}
              >
                {locked && <Check className="w-4 h-4" />}
                {locked ? "Saved" : "Save answer"}
              </button>
            </div>
          </footer>
        </section>
      </LayoutGroup>
    </MotionConfig>
  );
}

function FootBtn({ onClick, disabled, label, children }: { onClick: () => void; disabled?: boolean; label: string; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="h-11 px-4 rounded-xl border bg-white text-[15px] font-semibold inline-flex items-center gap-1.5 text-[#344054] hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
      style={{ borderColor: "#D0D5DD" }}
    >
      {children}
      {label}
    </button>
  );
}

/** Small uppercase label used over every area of a workbench. */
export function Label({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-xs font-bold tracking-[0.06em] uppercase mb-1.5" style={{ color: C.muted }}>
      {children}
    </p>
  );
}

/**
 * A card the student moves. `layoutId` lets it fly from the tray to a box and back
 * instead of blinking out and in.
 */
export function Chip({
  layoutId,
  label,
  pic,
  caption,
  selected,
  placed,
  disabled,
  onClick,
  size = "md",
}: {
  layoutId: string;
  label: string;
  pic?: string;
  /** Shown under the picture. */
  caption?: string;
  selected?: boolean;
  placed?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  size?: "sm" | "md";
}) {
  return (
    <motion.button
      type="button"
      layout
      layoutId={layoutId}
      transition={spring}
      onClick={(e) => {
        e.stopPropagation();
        onClick?.();
      }}
      disabled={disabled}
      aria-pressed={selected}
      aria-label={label}
      whileTap={disabled ? undefined : { scale: 0.96 }}
      animate={{ y: selected ? -3 : 0 }}
      className={`rounded-xl border-2 bg-white font-semibold inline-flex items-center gap-2 ${
        pic ? `p-1.5 ${caption ? "flex-col gap-0.5" : ""}` : size === "sm" ? "h-10 px-3 text-[15px]" : "min-h-[44px] px-4 text-base"
      } disabled:cursor-default`}
      style={{
        borderColor: selected || placed ? C.blue : C.ink,
        color: placed ? C.blue : C.ink,
        boxShadow: selected ? `0 6px 16px -6px ${C.blue}88` : "none",
      }}
    >
      {pic ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={picUrl(pic)} alt={label} className="h-[72px] w-[84px] object-contain" draggable={false} />
          {caption && <span className="font-display font-extrabold text-base leading-none pb-0.5">{caption}</span>}
        </>
      ) : (
        label
      )}
    </motion.button>
  );
}

/** A place cards can be put. Every zone looks the same while a card is held. */
export function Zone({
  label,
  active,
  onPlace,
  children,
  className = "",
  empty = "Tap a card, then tap here",
  disabled,
}: {
  label?: React.ReactNode;
  active?: boolean;
  onPlace?: () => void;
  children?: React.ReactNode;
  className?: string;
  empty?: string;
  disabled?: boolean;
}) {
  const hasChildren = React.Children.count(children) > 0;
  return (
    <motion.div
      variants={rise}
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-label={typeof label === "string" ? `${label} box` : undefined}
      onClick={() => !disabled && onPlace?.()}
      onKeyDown={(e) => {
        if (!disabled && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          onPlace?.();
        }
      }}
      className={`rounded-2xl border-2 p-3 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[#2468B2] ${className}`}
      style={{
        borderStyle: hasChildren ? "solid" : "dashed",
        borderColor: active ? C.blue : hasChildren ? C.line : "#98A2B3",
        background: active ? C.blueSoft : "#F8FAFC",
        cursor: active ? "pointer" : "default",
      }}
    >
      {label && <Label>{label}</Label>}
      <div className="flex flex-wrap gap-2 min-h-[48px] items-center">
        {hasChildren ? children : <span className="text-[15px]" style={{ color: C.muted }}>{empty}</span>}
      </div>
    </motion.div>
  );
}

/** Segmented choice used for True/False, Correct/Incorrect, Up/Down/Same and the like. */
export function Toggle<N extends number = 0 | 1>({
  value,
  labels,
  onPick,
  disabled,
  name,
}: {
  value?: number;
  labels: readonly string[];
  onPick: (i: N) => void;
  disabled?: boolean;
  name: string;
}) {
  return (
    <div role="radiogroup" aria-label={name} className="inline-flex rounded-xl border p-1 gap-1 shrink-0" style={{ borderColor: C.line }}>
      {labels.map((l, i) => {
        const on = value === i;
        return (
          <motion.button
            key={l}
            type="button"
            role="radio"
            aria-checked={on}
            disabled={disabled}
            onClick={() => onPick(i as N)}
            whileTap={{ scale: 0.95 }}
            className="relative h-10 min-w-[64px] px-3 rounded-lg text-[15px] font-bold"
            style={{ color: on ? "#fff" : C.ink }}
          >
            {on && <motion.span layoutId={`${name}-pill`} className="absolute inset-0 rounded-lg" style={{ background: C.blue }} transition={spring} />}
            <span className="relative">{l}</span>
          </motion.button>
        );
      })}
    </div>
  );
}
