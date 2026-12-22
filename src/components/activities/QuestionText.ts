import { createContext, useContext } from "react";

/** The question's words and its printed figure, if any. */
export interface Asked {
  text: string;
  pic?: { url: string; caption?: string };
}

/**
 * The question, handed to an activity that shows it as its own heading. Null when the page
 * shows the question itself (staff previews, the options-only view).
 */
export const QuestionText = createContext<Asked | null>(null);
export const useQuestionText = () => useContext(QuestionText);
