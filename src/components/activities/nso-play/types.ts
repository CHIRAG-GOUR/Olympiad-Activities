/**
 * Activity configs for the NSO papers. Each question's `customConfig.activity` holds one of
 * these; the registry picks the component from `type`. Lists of lists are written as
 * "a|b" strings because Firestore cannot store nested arrays.
 */

export type OptId = "A" | "B" | "C" | "D";

export interface Item {
  id: string;
  label: string;
  /** Picture file under /papers/nso2/, without extension. */
  pic?: string;
  /** The printed option this item stands for. */
  opt?: OptId;
  /** Text shown under a picture, e.g. the paper's own letter "a". */
  caption?: string;
}

interface Base {
  title: string;
  task: string;
}

export type SortRule =
  /** The one item placed in bin `bin` is the answer. */
  | { type: "inBin"; bin: number }
  /** Items split 3 : 1 across two bins; the lone item is the answer. */
  | { type: "odd" }
  /** How many items are in bin `bin`, matched to the option with that number. */
  | { type: "count"; bin: number }
  /** The option whose two words both sit in bin `bin`. */
  | { type: "pairIn"; bin: number; table: Record<OptId, string> }
  /** The option whose "a|b|c" list is exactly the labels in bin `bin`. */
  | { type: "set"; bin: number; table: Record<OptId, string> }
  /** The bins are the options in order: the bin item `item` lands in is the answer. */
  | { type: "where"; item: string }
  /** The option "x|y" with x in bin 0 and y in bin 1. */
  | { type: "split"; table: Record<OptId, string> };

export interface SortCfg extends Base {
  type: "sort";
  bins: string[];
  items: Item[];
  rule: SortRule;
  /** Seeds drawn inside each item when the student cuts it open (by item id). */
  seeds?: Record<string, number>;
}

export type JudgeRule =
  | { type: "pickFalse"; none?: OptId }
  | { type: "pickTrue"; all?: OptId; none?: OptId }
  /** Option whose T/F row, e.g. "FTFF", equals the student's verdicts in order. */
  | { type: "pattern"; table: Record<OptId, string> }
  /** Option listing exactly the statements judged false, e.g. "ii,iii". */
  | { type: "falseSet"; table: Record<OptId, string> };

export interface JudgeCfg extends Base {
  type: "judge";
  statements: { id: string; text: string; opt?: OptId }[];
  labels?: [string, string];
  rule: JudgeRule;
}

export interface SlotsCfg extends Base {
  type: "slots";
  variant: "sentence" | "match" | "pairs" | "steps" | "chart";
  /** For "sentence": text with {id} where each slot sits. For "chart": the chart's heading. */
  text?: string;
  slots: { id: string; label: string; row?: string; pic?: string }[];
  tiles: { id: string; label: string }[];
  /** A tile may sit in more than one slot. */
  reuse?: boolean;
  rule:
    | { type: "values"; table: Partial<Record<OptId, string>> }
    | { type: "lookup"; table: Record<string, OptId> }
    | { type: "sameAsGiven"; given: string }
    /** Each option names one pairing "slot=tile"; the answer is the only one the student agrees with. */
    | { type: "agrees"; table: Record<OptId, string> }
    /** Slots in rows A–D; the answer is the only row whose two slots hold the same tile. */
    | { type: "pairEqual" };
}

export interface CircleCfg extends Base {
  type: "circle";
  groups: { id: string; label: string; words: string[]; printed?: number; opt?: OptId }[];
  rule: { type: "differs" } | { type: "set"; table: Record<OptId, string> };
}

export interface CluesCfg extends Base {
  type: "clues";
  clues: string[];
  rows: { opt: OptId; label: string }[];
  quote?: string;
}

export interface ChopCfg extends Base {
  type: "chop";
  boxes: string[];
  mode: "build" | "verify";
  asks?: { id: string; label: string }[];
  table?: Record<OptId, string>;
  rows?: { opt: OptId; label: string; boxes: string }[];
}

export interface GridCfg extends Base {
  type: "grid";
  rows: string[];
  mode: "tag" | "missing";
  tags?: string[];
  table?: Record<OptId, string>;
  descs?: { opt: OptId; text: string }[];
}

export interface UnscrambleCfg extends Base {
  type: "unscramble";
  category: string;
  /** One scrambled word to spell; the options are then facts about it to pick from. */
  word?: string;
}

export interface FlowCfg extends Base {
  type: "flow";
  steps: { q: string; yes: string }[];
  last: string;
  plants: string[];
  claims: Partial<Record<OptId, string>>;
  none: OptId;
}

export interface PlainCfg extends Base {
  type: "trunk" | "plantParts" | "days" | "queue" | "squares" | "wind" | "sign" | "lightBox";
}

export interface PartPickCfg extends Base {
  type: "partPick";
  product: string;
  example: { product: string; part: string };
}

/** A food web drawn as boxes and arrows ("a>b": b eats a). */
export interface WebCfg extends Base {
  type: "web";
  /** count: trace every food chain. tag: name each organism's group. */
  mode: "count" | "tag";
  nodes: { id: string; x: number; y: number }[];
  edges: string[];
  /** tag mode: option → "producers|herbivores|omnivores|carnivores", ids comma-separated. */
  table?: Record<OptId, string>;
}

/** A food web where one population changes and the student predicts the others. */
export interface EffectCfg extends Base {
  type: "effect";
  nodes: { id: string; x: number; y: number }[];
  edges: string[];
  change: { who: string; dir: "up" | "down" };
  /** Numbered statements of the question; each is true when the student's arrow for `who` is `dir`. */
  statements: { id: string; who: string; dir: "up" | "down" | "same"; text: string }[];
  /** option → statement ids judged true, e.g. "1,2". */
  table: Record<OptId, string>;
}

/** A Venn diagram of 2 or 3 sets. Region keys are set ids sorted and joined by "+". */
export interface VennCfg extends Base {
  type: "venn";
  /** 2 sets: left, right. 3 sets: top, left, right. */
  sets: { id: string; label: string }[];
  /** Printed letters by region key, e.g. { "gills+skin": "X" }. */
  letters: Record<string, string>;
  /** region: place `subject`; the letter of its region is the answer. items: place each item; the one in `target` is the answer. */
  mode: "region" | "items";
  subject?: string;
  items?: { label: string; opt: OptId }[];
  target?: string;
}

/** A Logical Reasoning puzzle; `game` names the toy. */
export interface ReasonCfg extends Base {
  type: "reason";
  game: "symbols" | "calendar" | "letters" | "mirror" | "embed";
}

export type NsoActivity =
  | SortCfg
  | JudgeCfg
  | SlotsCfg
  | CircleCfg
  | CluesCfg
  | ChopCfg
  | GridCfg
  | UnscrambleCfg
  | FlowCfg
  | PlainCfg
  | PartPickCfg
  | WebCfg
  | EffectCfg
  | VennCfg
  | ReasonCfg;

export const OPTS: OptId[] = ["A", "B", "C", "D"];
