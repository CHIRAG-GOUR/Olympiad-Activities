import { createContext, useContext } from "react";

/** The question's words and its printed figure, if any. */
export interface Asked {
  text: string;
  pic?: { url: string; caption?: string };
  /** The exam page already shows the question in its own heading line: the activity skips it. */
  shownAbove?: boolean;
}

/**
 * The question, handed to an activity that shows it as its own heading. Null when the page
 * shows the question itself (staff previews, the options-only view).
 */
export const QuestionText = createContext<Asked | null>(null);
export const useQuestionText = () => useContext(QuestionText);

/** True on the exam screen, which prints the question above every activity: an activity can skip its own copy. */
export const QuestionShownAbove = createContext(false);
