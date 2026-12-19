"use client";

import React, { useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { ActivityComponentProps } from "../kit/types";
import type { Derived } from "../imo6a-play/engine";
import { C, Workbench, cfgOf, rise, spring, useNso, type Nso } from "./Shell";
import type { UnscrambleCfg } from "./types";
import { Tiles3D } from "./Tiles3D";

type World = { seq: Record<string, number[]>; chosen: string };

const built = (letters: string, seq: number[] = []) => seq.map((i) => letters[i]).join("");

export function deriveUnscramble(cfg: UnscrambleCfg, opts: { id: string; text: string }[], w: World): Derived {
  if (cfg.word) {
    const letters = cfg.word.replace(/\s/g, "");
    const word = built(letters, w.seq.word);
    if (word.length < letters.length) return { note: `Spell the ${cfg.category} first (${word.length} of ${letters.length} letters).` };
    const o = opts.find((x) => x.id === w.chosen);
    if (!o) return { value: `You spelled ${word}`, note: "Now pick what is true about it." };
    return { value: `${word}: ${o.text}`, optionId: o.id };
  }
  if (!w.chosen) return { note: `Spell the words, then pick ${cfg.category}.` };
  const o = opts.find((x) => x.id === w.chosen);
  if (!o) return {};
  const word = built(o.text, w.seq[o.id]);
  if (word.length < o.text.length) return { note: `Finish spelling ${o.id} first (${word.length} of ${o.text.length} letters).` };
  return { value: `${o.text} spells ${word}, which you picked as ${cfg.category}`, optionId: o.id };
}

export default function NsoUnscramble(props: ActivityComponentProps) {
  const cfg = cfgOf<UnscrambleCfg>(props.question);
  const opts = props.question?.multipleChoiceConfig?.options ?? [];
  const qid = props.questionId;
  const derive = useCallback((w: World) => deriveUnscramble(cfg, opts, w), [cfg, opts]);
  const play = useNso<World>(props, { seq: {}, chosen: "" }, derive);
  const { world, readOnly } = play;

  if (cfg.word) return <OneWord cfg={cfg} play={play} qid={qid} opts={opts} question={props.question} />;

  return (
    <Workbench title={cfg.title} task={cfg.task} play={play} question={props.question} three>
      <SpellBoard play={play} words={opts.map((o) => ({ id: o.id, name: o.id, letters: o.text.replace(/\s/g, "") }))} />
      <div className="space-y-3">
        {opts.map((o) => {
          const letters = o.text.replace(/\s/g, "");
          const seq = world.seq[o.id] ?? [];
          const complete = seq.length === letters.length;
          const picked = world.chosen === o.id;
          return (
            <motion.div key={o.id} variants={rise} className="rounded-2xl border px-4 py-3 space-y-2" style={{ borderColor: picked ? C.blue : C.line }}>
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <span className="font-display font-extrabold text-lg">{o.id}</span>
                <div className="flex flex-wrap gap-1.5 flex-1 min-h-[44px] items-center" aria-label={`Letters of ${o.text}`}>
                  {letters.split("").map((ch, i) =>
                    seq.includes(i) ? (
                      <span key={i} className="w-10 h-11" />
                    ) : (
                      <motion.button
                        key={i}
                        layoutId={`${qid}-${o.id}-${i}`}
                        transition={spring}
                        type="button"
                        disabled={readOnly}
                        onClick={() => play.act((w) => ({ ...w, seq: { ...w.seq, [o.id]: [...(w.seq[o.id] ?? []), i] } }))}
                        className="w-10 h-11 rounded-lg border-2 font-mono text-lg font-bold bg-white"
                        style={{ borderColor: C.ink, color: C.ink }}
                        whileTap={{ scale: 0.9 }}
                      >
                        {ch}
                      </motion.button>
                    )
                  )}
                </div>
                <button
                  type="button"
                  role="radio"
                  aria-checked={picked}
                  disabled={readOnly}
                  onClick={() => play.act((w) => ({ ...w, chosen: picked ? "" : o.id }))}
                  className="h-11 px-4 rounded-xl border-2 text-[15px] font-bold"
                  style={{ borderColor: picked ? C.blue : "#D0D5DD", background: picked ? C.blue : "#fff", color: picked ? "#fff" : C.ink }}
                >
                  {picked ? "Picked" : `Pick as ${cfg.category}`}
                </button>
              </div>
              <div className="flex items-center gap-1.5 min-h-[48px] rounded-xl px-2" style={{ background: C.ground }} aria-label="Your spelling">
                <AnimatePresence initial={false}>
                  {seq.map((i, k) => (
                    <motion.button
                      key={i}
                      layoutId={`${qid}-${o.id}-${i}`}
                      transition={spring}
                      type="button"
                      disabled={readOnly}
                      title="Tap to take this letter back"
                      onClick={() => play.act((w) => ({ ...w, seq: { ...w.seq, [o.id]: (w.seq[o.id] ?? []).slice(0, k) } }))}
                      className="w-10 h-11 rounded-lg border-2 font-mono text-lg font-bold bg-white"
                      style={{ borderColor: C.blue, color: C.blue }}
                    >
                      {letters[i]}
                    </motion.button>
                  ))}
                </AnimatePresence>
                {!seq.length && <span className="text-[15px]" style={{ color: C.muted }}>Tap letters above to spell</span>}
                {complete && <span className="ml-2 text-sm font-semibold" style={{ color: C.muted }}>{letters.length} letters</span>}
              </div>
            </motion.div>
          );
        })}
      </div>
    </Workbench>
  );
}

/** The letters on a 3D board: one row of scrambled keys and one row the word builds in. */
function SpellBoard({ words, play }: { words: { id: string; name: string; letters: string }[]; play: Nso<World> }) {
  const { world, readOnly } = play;
  const n = Math.max(...words.map((x) => x.letters.length));
  return (
    <motion.div variants={rise} className="mb-4">
      <Tiles3D
        rows={words.flatMap((x) => {
          const seq = world.seq[x.id] ?? [];
          return [
            { id: `${x.id}|pool`, label: `${x.name} letters`, cells: x.letters.split("").map((ch, i) => ({ id: String(i), text: ch })) },
            { id: `${x.id}|word`, label: `${x.name} word`, cells: Array.from({ length: x.letters.length }, (_, k) => ({ id: String(k), text: seq[k] === undefined ? "" : x.letters[seq[k]] })) },
          ];
        })}
        look={(row, cell) => {
          const [id, part] = row.split("|");
          const seq = world.seq[id] ?? [];
          return part === "pool" ? { on: seq.includes(Number(cell)) } : { mark: seq[Number(cell)] !== undefined };
        }}
        onCell={(row, cell) => {
          const [id, part] = row.split("|");
          const seq = world.seq[id] ?? [];
          const i = Number(cell);
          if (part === "pool" && !seq.includes(i)) play.act((w) => ({ ...w, seq: { ...w.seq, [id]: [...(w.seq[id] ?? []), i] } }));
          if (part === "word" && i < seq.length) play.act((w) => ({ ...w, seq: { ...w.seq, [id]: (w.seq[id] ?? []).slice(0, i) } }));
        }}
        readOnly={readOnly}
        cell={[n > 9 ? 0.62 : 0.75, 0.75]}
        labelW={2}
        badge="3D board · tap letters in order; tap the word to take letters back"
      />
    </motion.div>
  );
}
/** One scrambled word: spell it, then pick the fact about it. */
function OneWord({
  cfg,
  play,
  qid,
  opts,
  question,
}: {
  cfg: UnscrambleCfg;
  play: Nso<World>;
  qid: string;
  opts: { id: string; text: string }[];
  question: ActivityComponentProps["question"];
}) {
  const { world, readOnly } = play;
  const letters = (cfg.word ?? "").replace(/\s/g, "");
  const seq = world.seq.word ?? [];
  const spelled = seq.length === letters.length;
  const tile = "w-10 h-11 sm:w-11 sm:h-12 rounded-lg border-2 font-mono text-lg font-bold bg-white";

  return (
    <Workbench title={cfg.title} task={cfg.task} play={play} question={question} three>
      <SpellBoard play={play} words={[{ id: "word", name: "The", letters }]} />
      <motion.div variants={rise} className="rounded-2xl border p-4 space-y-3" style={{ borderColor: C.line }}>
        <div className="flex flex-wrap gap-1.5 min-h-[48px]" aria-label={`Letters ${letters}`}>
          {letters.split("").map((ch, i) =>
            seq.includes(i) ? (
              <span key={i} className="w-10 h-11 sm:w-11 sm:h-12 rounded-lg border-2 border-dashed" style={{ borderColor: C.line }} />
            ) : (
              <motion.button
                key={i}
                layoutId={`${qid}-w-${i}`}
                transition={spring}
                type="button"
                disabled={readOnly}
                onClick={() => play.act((w) => ({ ...w, seq: { ...w.seq, word: [...(w.seq.word ?? []), i] } }))}
                className={tile}
                style={{ borderColor: C.ink, color: C.ink }}
                whileTap={{ scale: 0.9 }}
              >
                {ch}
              </motion.button>
            )
          )}
        </div>
        <div className="flex flex-wrap items-center gap-1.5 min-h-[56px] rounded-xl px-2 py-1" style={{ background: C.ground }} aria-label="Your spelling">
          <AnimatePresence initial={false}>
            {seq.map((i, k) => (
              <motion.button
                key={i}
                layoutId={`${qid}-w-${i}`}
                transition={spring}
                type="button"
                disabled={readOnly}
                title="Tap to take this letter back"
                onClick={() => play.act((w) => ({ ...w, seq: { ...w.seq, word: (w.seq.word ?? []).slice(0, k) } }))}
                className={tile}
                style={{ borderColor: C.blue, color: C.blue }}
              >
                {letters[i]}
              </motion.button>
            ))}
          </AnimatePresence>
          {!seq.length && <span className="text-[15px]" style={{ color: C.muted }}>Tap the letters above in order</span>}
        </div>
      </motion.div>

      <AnimatePresence>
        {spelled && (
          <motion.div key="facts" initial={{ opacity: 0, y: 14, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={spring} className="mt-4 space-y-2" role="radiogroup" aria-label={`Facts about the ${cfg.category}`}>
            <p className="text-sm font-semibold" style={{ color: C.muted }}>Which is true about this {cfg.category}?</p>
            {opts.map((o) => {
              const on = world.chosen === o.id;
              return (
                <button
                  key={o.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  disabled={readOnly}
                  onClick={() => play.act((w) => ({ ...w, chosen: on ? "" : o.id }))}
                  className="w-full min-h-[48px] text-left px-4 rounded-xl border-2 text-[15px] font-semibold flex items-center gap-3"
                  style={{ borderColor: on ? C.blue : C.line, background: on ? C.blueSoft : "#fff" }}
                >
                  <strong>{o.id}</strong> {o.text}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </Workbench>
  );
}
