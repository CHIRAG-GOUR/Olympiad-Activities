import React from "react";
import type { ActivityComponentProps } from "../../kit/types";
import type { JudgeCfg } from "../types";
import { cfgOf, useNso } from "../Shell";
import { Verdicts } from "./Frame";

const noAnswer = () => ({});

/** Play state for one station. Work saved by the earlier activity lacks the new fields, so they are filled in. */
export function useStation<W extends object>(props: ActivityComponentProps, initial: W) {
  const play = useNso<W>(props, initial, noAnswer);
  const full = (w: W): W => ({ ...initial, ...w });
  const patch = (p: Partial<W>) => play.act((w) => ({ ...full(w), ...p }));
  return { ...play, world: full(play.world), patch, ro: !!play.readOnly };
}

/** Play state plus the question's own statements, for the student to mark while testing. */
export function useJudged<W extends { v: Record<string, 0 | 1> }>(props: ActivityComponentProps, initial: W) {
  const cfg = cfgOf<JudgeCfg>(props.question);
  const play = useStation<W>(props, initial);
  const labels = cfg.labels ?? (["True", "False"] as [string, string]);
  const verdicts = (
    <Verdicts
      name={props.questionId ?? cfg.title}
      statements={cfg.statements}
      labels={labels}
      marks={play.world.v}
      disabled={play.ro}
      onMark={(id, v) => play.patch({ v: { ...play.world.v, [id]: v } } as Partial<W>)}
    />
  );
  return { play, verdicts };
}
