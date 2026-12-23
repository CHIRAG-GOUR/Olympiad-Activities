import type { NsoActivity, OptId } from "@/components/activities/nso-play/types";
import { build, type QDef } from "@/data/nso2";
import { blank, clues, judge, sort, type Four } from "@/data/nso6";
import { IGKO_SUBJECT } from "@/data/igko_g6_scitech";

/** IGKO papers run on the NSO activity engine. Each helper builds a question's activity from its own four options. */
type Mk = (o: Four) => NsoActivity;

/** Mark each option with one of two labels; the one marked `labels[0]` is the answer. */
export const J = (title: string, labels: [string, string]): Mk => (o) => judge(title, `Mark each option: ${labels[0]} or ${labels[1]}.`, o, labels);
/** As J, for "which is NOT" questions: the one marked `labels[1]` is the answer. */
export const JN = (title: string, labels: [string, string]): Mk => (o) => judge(title, `Mark each option: ${labels[0]} or ${labels[1]}.`, o, labels, true);
/** Rule out the options that do not fit the clues. */
export const C = (title: string, list: string[]): Mk => (o) => clues(title, "Read the clues and rule out every option that does not fit.", list, o);
/** Put each option in a box; the one alone in box `bin` is the answer. */
export const S = (title: string, bins: string[], bin: number): Mk => (o) => sort(title, "Put each option in the box where it belongs.", bins, o, bin);
/** Try each option in the blank `{x}`. */
export const B = (title: string, text: string): Mk => (o) => blank(title, "Try each option in the blank.", text, o);
/** Mark the printed statements I, II, III true or false; the option with that pattern is the answer. */
export const P = (title: string, statements: string[], table: Record<OptId, string>): Mk => () => ({
  type: "judge", title, task: "Mark each statement true or false.", labels: ["True", "False"],
  statements: statements.map((text, i) => ({ id: ["I", "II", "III", "IV"][i], text })),
  rule: { type: "pattern", table },
});
/** Carry a card to each frame. Table values "slot=tile" name one pairing per option; "t1|t2|…" list the tiles in slot order. */
export const M = (title: string, slots: [string, string][], tiles: [string, string][], table: Record<OptId, string>): Mk => () => ({
  type: "slots", variant: "match", title, task: "Carry a card to each empty frame.",
  slots: slots.map(([id, label]) => ({ id, label })),
  tiles: tiles.map(([id, label]) => ({ id, label })),
  rule: table.A.includes("=") ? { type: "agrees", table } : { type: "values", table },
});

interface Paper { key: string; grade: number; part: string; examId: string; code: string; title: string; description: string }
type Q = Omit<QDef, "part" | "act"> & { act: Mk };

export function paper(p: Paper, questions: Q[]) {
  return build({
    ...p,
    prefix: "igko",
    subject: IGKO_SUBJECT,
    subtitle: "International General Knowledge Olympiad • Practice Paper",
    minutesPerQuestion: 2,
    questions: questions.map((q) => ({ ...q, part: p.part, act: q.act(q.options as Four) })),
  });
}
