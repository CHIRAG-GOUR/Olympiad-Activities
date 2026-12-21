import type { ActivityComponentProps } from "../../kit/types";
import { useNso } from "../Shell";

const noAnswer = () => ({});

/** Play state for one station. Work saved by the earlier activity lacks the new fields, so they are filled in. */
export function useStation<W extends object>(props: ActivityComponentProps, initial: W) {
  const play = useNso<W>(props, initial, noAnswer);
  const full = (w: W): W => ({ ...initial, ...w });
  const patch = (p: Partial<W>) => play.act((w) => ({ ...full(w), ...p }));
  return { ...play, world: full(play.world), patch, ro: !!play.readOnly };
}
