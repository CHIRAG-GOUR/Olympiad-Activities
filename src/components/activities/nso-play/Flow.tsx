"use client";

import React, { useCallback, useState } from "react";
import { motion } from "framer-motion";
import type { ActivityComponentProps } from "../kit/types";
import type { Derived } from "../imo6a-play/engine";
import { C, Chip, Label, Workbench, cfgOf, rise, useNso } from "./Shell";
import type { FlowCfg } from "./types";
import { Board3D } from "./Board3D";

type World = { at: Record<string, string> };

export function deriveFlow(cfg: FlowCfg, w: World): Derived {
  const done = cfg.plants.filter((p) => w.at[p]).length;
  if (done < cfg.plants.length) return { note: `Run every plant through the chart (${done} of ${cfg.plants.length} done).` };
  const ends = [...cfg.steps.map((s) => s.yes), cfg.last];
  const value = ends.map((e) => `${e}: ${cfg.plants.filter((p) => w.at[p] === e).join(", ") || "none"}`).join(" · ");
  const holds = (Object.entries(cfg.claims) as [string, string][]).filter(([, claim]) =>
    claim.split("|").every((c) => {
      const [plant, end] = c.split("=");
      return w.at[plant] === end;
    })
  );
  if (holds.length === 1) return { value, optionId: holds[0][0] };
  if (!holds.length) return { value, optionId: cfg.none, note: "None of A, B or C agrees with your chart." };
  return { value, note: "More than one option agrees with your chart." };
}

export default function NsoFlow(props: ActivityComponentProps) {
  const cfg = cfgOf<FlowCfg>(props.question);
  const qid = props.questionId;
  const derive = useCallback((w: World) => deriveFlow(cfg, w), [cfg]);
  const play = useNso<World>(props, { at: {} }, derive);
  const [run, setRun] = useState<{ plant: string; step: number } | null>(null);
  const { world, readOnly } = play;

  const answer = (yes: boolean) => {
    if (!run) return;
    const s = cfg.steps[run.step];
    if (yes) {
      play.act((w) => ({ at: { ...w.at, [run.plant]: s.yes } }));
      setRun(null);
    } else if (run.step + 1 < cfg.steps.length) {
      setRun({ ...run, step: run.step + 1 });
    } else {
      play.act((w) => ({ at: { ...w.at, [run.plant]: cfg.last } }));
      setRun(null);
    }
  };

  const chip = (p: string) => (
    <Chip
      key={p}
      layoutId={`${qid}-${p}`}
      label={p}
      size="sm"
      selected={run?.plant === p}
      placed={!!world.at[p]}
      disabled={readOnly || (!!run && run.plant !== p)}
      onClick={() => {
        if (run?.plant === p) return setRun(null);
        if (world.at[p]) play.act((w) => { const at = { ...w.at }; delete at[p]; return { at }; });
        setRun({ plant: p, step: 0 });
      }}
    />
  );

  const end = (e: string) => (
    <motion.div variants={rise} className="rounded-xl border-2 px-3 py-2 min-w-[150px] min-h-[60px]" style={{ borderColor: C.ink }}>
      <p className="font-display font-extrabold text-lg leading-none mb-1.5">{e}</p>
      <div className="flex flex-wrap gap-1.5">{cfg.plants.filter((p) => world.at[p] === e && run?.plant !== p).map(chip)}</div>
    </motion.div>
  );

  return (
    <Workbench
      title={cfg.title}
      task={cfg.task}
      play={play}
      question={props.question}
      status={run ? `${run.plant}: answer the highlighted box.` : undefined}
      three
    >
      <motion.div variants={rise} className="mb-5">
        <Board3D
          tiles={cfg.plants.map((p) => ({ id: p, label: p }))}
          stations={[...cfg.steps.map((s) => s.yes), cfg.last].map((e) => ({ id: e, label: e }))}
          at={run ? { ...world.at, [run.plant]: undefined } : world.at}
          held={run?.plant ?? null}
          readOnly={readOnly}
          badge="3D chart · tap a plant, then answer the chart below"
          onTile={(p) => {
            if (readOnly || (run && run.plant !== p)) return;
            if (run?.plant === p) return setRun(null);
            if (world.at[p]) play.act((w) => { const at = { ...w.at }; delete at[p]; return { at }; });
            setRun({ plant: p, step: 0 });
          }}
          onStation={() => undefined}
        />
      </motion.div>
      <motion.div variants={rise} className="mb-5">
        <Label>Plants · tap one to run it</Label>
        <div className="flex flex-wrap gap-2 min-h-[44px]">{cfg.plants.filter((p) => !world.at[p] && run?.plant !== p).map(chip)}</div>
      </motion.div>

      <div className="space-y-0">
        {cfg.steps.map((s, i) => {
          const here = run?.step === i;
          return (
            <div key={s.q}>
              <div className="flex flex-wrap items-center gap-3">
                <motion.div
                  variants={rise}
                  className="rounded-xl border-2 px-4 py-3 w-[260px] text-[16px] font-semibold flex flex-col gap-2"
                  style={{ borderColor: here ? C.blue : C.ink, background: here ? C.blueSoft : "#fff" }}
                >
                  <span>{s.q}</span>
                  {here && run && (
                    <div className="flex items-center gap-2">
                      {chip(run.plant)}
                      <button type="button" onClick={() => answer(true)} className="h-10 px-3 rounded-lg font-bold text-white" style={{ background: C.blue }}>Yes</button>
                      <button type="button" onClick={() => answer(false)} className="h-10 px-3 rounded-lg font-bold border-2" style={{ borderColor: C.ink }}>No</button>
                    </div>
                  )}
                </motion.div>
                <span className="text-sm font-bold" style={{ color: C.muted }}>Yes →</span>
                {end(s.yes)}
              </div>
              <div className="pl-[120px] py-1 text-sm font-bold" style={{ color: C.muted }} aria-hidden>│ No</div>
            </div>
          );
        })}
        <div className="pl-[70px] flex">{end(cfg.last)}</div>
      </div>
    </Workbench>
  );
}
