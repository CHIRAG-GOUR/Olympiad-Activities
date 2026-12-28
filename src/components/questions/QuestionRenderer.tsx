"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import { Question } from "@/types/question";
import { getQuestionActivity } from "@/components/activities/ActivityRegistry";
import { QuestionText, QuestionShownAbove } from "@/components/activities/QuestionText";
import { ActivityErrorBoundary } from "@/components/activities/ActivityErrorBoundary";
import { Lightbulb, Gamepad2, FileText } from "lucide-react";
import { MultipleChoiceQuestion } from "./MultipleChoiceQuestion";
import { OrderingQuestion } from "./OrderingQuestion";
import { DragDropQuestion } from "./DragDropQuestion";
import { NumericQuestion } from "./NumericQuestion";
import { MatchingQuestion } from "./MatchingQuestion";
import { ClassificationQuestion } from "./ClassificationQuestion";
import { HotspotQuestion } from "./HotspotQuestion";
import { SequenceQuestion } from "./SequenceQuestion";
import { GraphQuestion } from "./GraphQuestion";
import { SimulationQuestion } from "./SimulationQuestion";

interface QuestionRendererProps {
  question: Question;
  questionNumber?: number;
  totalQuestions?: number;
  value?: any;
  /** Serialized microworld state for the bespoke activity, restored when revisiting */
  activityState?: any;
  answerSource?: "manual" | "activity" | null;
  activityResult?: unknown | null;
  onChange: (val: any, activityState?: any, source?: "manual" | "activity", result?: any) => void;
  readOnly?: boolean;
  showMetadata?: boolean;
  activeView?: "activity" | "standard";
  onToggleView?: (view: "activity" | "standard") => void;
  hintUnlocked?: boolean;
  hintText?: string;
  isPractice?: boolean;
  hintPenaltyLabel?: string;
  /** Exam screen: fill the pane, options pinned at the bottom, no repeated header rows. */
  fitScreen?: boolean;
  /** Exam screen: controls at the right end of the question line (the full-screen button). */
  headerRight?: React.ReactNode;
}

export function QuestionRenderer({
  question,
  questionNumber,
  totalQuestions,
  value,
  activityState,
  answerSource,
  activityResult,
  onChange,
  readOnly = false,
  showMetadata = true,
  activeView: controlledActiveView,
  onToggleView,
  hintUnlocked = false,
  hintText,
  isPractice = false,
  hintPenaltyLabel,
  fitScreen = false,
  headerRight,
}: QuestionRendererProps) {
  const [internalActiveView, setInternalActiveView] = useState<"activity" | "standard">("activity");
  const handleToggle = onToggleView || setInternalActiveView;
  const [activityKey, setActivityKey] = useState(0);

  const BespokeActivityComponent =
    getQuestionActivity(question.id) ||
    getQuestionActivity(question.questionId);

  const activityOnly = Boolean(question.customConfig?.activityOnly) && !!BespokeActivityComponent;
  const requestedView = controlledActiveView !== undefined ? controlledActiveView : internalActiveView;
  const activeView = activityOnly ? "activity" : requestedView;

  // NSO-engine papers (NSO, and IGKO igko6_/igko7_): the figure sits beside the text, so the activity starts higher.
  const figureBeside = /^(nso|igko\d)/.test(question.id);
  // NSO activities show the question as their own heading, so the eye lands on it first.
  const inActivity = figureBeside && !!BespokeActivityComponent && activeView === "activity";

  // Options that can sit pinned under the work area: beside an activity, or a plain multiple-choice question.
  const withActivity = !!BespokeActivityComponent && activeView === "activity";
  const pinned =
    fitScreen && !!question.multipleChoiceConfig && (withActivity || !OWN_BODY.has(question.questionType));

  const workRef = useFitToPane(fitScreen);

  // Question numbering display
  const qNum = questionNumber ?? question.customConfig?.questionNumber ?? 1;

  // Resolve current selected option id & text from question.multipleChoiceConfig
  const options = question.multipleChoiceConfig?.options || [];
  const selectedOptObj = useMemo(() => {
    if (value === undefined || value === null || value === "") return null;
    const vStr = typeof value === "object" && value && "answer" in value
      ? String(value.answer).trim().toUpperCase()
      : String(value).trim().toUpperCase();
    return options.find((opt) => opt.id.trim().toUpperCase() === vStr || opt.text.trim().toUpperCase() === vStr) || null;
  }, [value, options]);

  const selectedOptionId = selectedOptObj?.id || (typeof value === "string" && ["A", "B", "C", "D"].includes(value.toUpperCase()) ? value.toUpperCase() : null);
  const selectedOptionText = selectedOptObj?.text || null;

  const renderInteractionBody = () => {
    switch (question.questionType) {
      case "ORDERING":
        return (
          <OrderingQuestion
            question={question}
            value={value}
            onChange={onChange}
            readOnly={readOnly}
          />
        );

      case "DRAG_DROP":
        return (
          <DragDropQuestion
            question={question}
            value={value}
            onChange={onChange}
            readOnly={readOnly}
          />
        );

      case "NUMERIC":
      case "NUMERIC_TOLERANCE":
        return (
          <NumericQuestion
            question={question}
            value={value}
            onChange={onChange}
            readOnly={readOnly}
          />
        );

      case "MATCHING":
        return (
          <MatchingQuestion
            question={question}
            value={value}
            onChange={onChange}
            readOnly={readOnly}
          />
        );

      case "CLASSIFICATION":
        return (
          <ClassificationQuestion
            question={question}
            value={value}
            onChange={onChange}
            readOnly={readOnly}
          />
        );

      case "HOTSPOT":
        return (
          <HotspotQuestion
            question={question}
            value={value}
            onChange={onChange}
            readOnly={readOnly}
          />
        );

      case "SEQUENCE":
        return (
          <SequenceQuestion
            question={question}
            value={value}
            onChange={onChange}
            readOnly={readOnly}
          />
        );

      case "GRAPH":
        return (
          <GraphQuestion
            question={question}
            value={value}
            onChange={onChange}
            readOnly={readOnly}
          />
        );

      case "SIMULATION":
        return (
          <SimulationQuestion
            question={question}
            value={value}
            onChange={onChange}
            readOnly={readOnly}
          />
        );

      case "MULTIPLE_CHOICE":
        return (
          <MultipleChoiceQuestion
            question={question}
            value={value}
            onChange={onChange}
            readOnly={readOnly}
            answerSource={answerSource}
          />
        );

      default:
        if (question.multipleChoiceConfig) {
          return (
            <MultipleChoiceQuestion
              question={question}
              value={value}
              onChange={onChange}
              readOnly={readOnly}
              answerSource={answerSource}
            />
          );
        }
        return (
          <div className="p-4 bg-[#F4F7FB] border border-[#E1E7EF] rounded-xl text-xs text-[#182338]">
            Interactive engine renderer for {question.questionType} is active.
          </div>
        );
    }
  };

  return (
    <div className={fitScreen ? "space-y-3 lg:space-y-0 lg:flex-1 lg:min-h-0 lg:flex lg:flex-col lg:gap-2.5" : "space-y-4"}>
      {/* 1. Header Bar (the exam screen shows this in its own toolbar) */}
      {!fitScreen && (
      <div className="flex flex-wrap items-center justify-between gap-2.5 pb-2.5 border-b border-[#E1E7EF]">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="px-2.5 py-1 bg-[#2468B2] text-white font-mono font-black text-xs uppercase tracking-wider rounded-lg shadow-xs">
            QUESTION {qNum} {totalQuestions ? `/ ${totalQuestions}` : ""}
          </span>
          {question.section && (
            <span className="px-2.5 py-0.5 bg-[#EAF2FC] text-[#1C5190] font-bold text-[11px] uppercase tracking-wide rounded-md border border-[#BBD5F3]">
              {question.section}
            </span>
          )}
          {question.topic && (
            <span className="hidden sm:inline-block text-xs font-semibold text-slate-500">
              • {question.topic}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 text-xs font-mono font-bold">
          <span className="px-2.5 py-0.5 bg-emerald-50 text-emerald-800 rounded-md border border-emerald-200">
            +{question.marks} {question.marks === 1 ? "Mark" : "Marks"}
          </span>
          {question.negativeMarks > 0 && (
            <span className="px-2 py-0.5 bg-rose-50 text-rose-700 rounded-md border border-rose-200">
              -{question.negativeMarks} Negative
            </span>
          )}

          {/* Answering Method Switcher Tabs (when interactive activity exists) */}
          {BespokeActivityComponent && !activityOnly && (
            <div className="flex items-center gap-0.5 bg-[#EAF2FC] p-0.5 rounded-lg border border-[#BBD5F3] font-sans ml-1 shadow-2xs">
              <button
                type="button"
                onClick={() => handleToggle("activity")}
                className={`flex items-center gap-1 px-2.5 py-1 text-[11px] font-extrabold rounded transition-all cursor-pointer ${
                  activeView === "activity"
                    ? "bg-[#2468B2] text-white shadow-xs"
                    : "text-[#1C5190] hover:bg-white/60"
                }`}
                title="Solve using the interactive simulation/game and original options"
              >
                <Gamepad2 className="w-3 h-3" />
                <span>Activity &amp; Options</span>
              </button>
              <button
                type="button"
                onClick={() => handleToggle("standard")}
                className={`flex items-center gap-1 px-2.5 py-1 text-[11px] font-extrabold rounded transition-all cursor-pointer ${
                  activeView === "standard"
                    ? "bg-slate-700 text-white shadow-xs"
                    : "text-slate-600 hover:bg-white/60"
                }`}
                title="Traditional answering with original options only"
              >
                <FileText className="w-3 h-3" />
                <span>Options Only</span>
              </button>
            </div>
          )}
        </div>
      </div>

      )}

      {/* Exam screen: the question number, the question and the screen controls on one line */}
      {fitScreen && (
        <div className="shrink-0 flex items-start gap-3">
          <span className="shrink-0 mt-0.5 px-2.5 py-1 bg-[#2468B2] text-white font-mono font-black text-sm rounded-lg">Q{qNum}</span>
          <h2 className="flex-1 min-w-0 text-base sm:text-lg lg:text-[20px] [@media(max-height:860px)]:lg:text-[19px] font-extrabold text-[#182338] leading-snug tracking-tight whitespace-pre-line">
            {question.questionText}
          </h2>
          {BespokeActivityComponent && !activityOnly && (
            <div className="shrink-0 flex items-center gap-0.5 bg-[#EAF2FC] p-0.5 rounded-lg border border-[#BBD5F3]" role="group" aria-label="How to answer">
              <button type="button" onClick={() => handleToggle("activity")} title="Solve with the activity and the options" className={`px-2.5 py-1.5 text-[11px] font-extrabold rounded cursor-pointer ${activeView === "activity" ? "bg-[#2468B2] text-white" : "text-[#1C5190] hover:bg-white/60"}`}>
                Activity
              </button>
              <button type="button" onClick={() => handleToggle("standard")} title="Answer with the options only" className={`px-2.5 py-1.5 text-[11px] font-extrabold rounded cursor-pointer ${activeView === "standard" ? "bg-slate-700 text-white" : "text-slate-600 hover:bg-white/60"}`}>
                Options only
              </button>
            </div>
          )}
          {headerRight}
        </div>
      )}

      <div ref={workRef} className={fitScreen ? "space-y-3 lg:flex-1 lg:min-h-0 lg:overflow-y-auto lg:pr-1" : "space-y-4"}>
      {/* 2. Exact Question Prompt (an NSO activity shows it as its own heading) */}
      {!inActivity && (
      <div className={figureBeside ? "space-y-2 lg:flex lg:items-start lg:justify-between lg:gap-6 lg:space-y-0" : "space-y-2"}>
        {!inActivity && !fitScreen && (
          <h2 className="text-base sm:text-lg lg:text-[19px] font-extrabold text-[#182338] leading-snug tracking-tight whitespace-pre-line">
            {question.questionText}
          </h2>
        )}

        {/* Optional Question Diagram or Media (an NSO activity shows it beside the question instead) */}
        {question.media?.url && !inActivity && (
          <div className={`my-2 p-2 bg-slate-50 border border-slate-200 rounded-xl inline-block max-w-full ${figureBeside ? "lg:my-0 lg:max-w-[50%] lg:shrink-0" : ""}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={question.media.url}
              alt={question.media.caption || "Question Diagram"}
              className={`max-h-64 object-contain rounded-lg ${figureBeside ? "lg:max-h-52" : ""}`}
            />
            {question.media.caption && (
              <p className="text-[11px] text-slate-500 font-medium text-center mt-1">
                {question.media.caption}
              </p>
            )}
          </div>
        )}
      </div>
      )}

      {/* 3. Authoritative Recorded Answer Status Banner */}
      {selectedOptionId && !fitScreen && (
        <div className="bg-emerald-50/90 border-2 border-emerald-300 rounded-xl px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5 shadow-xs">
          <div className="flex items-center gap-2.5">
            <div className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-2xs">
              ✓
            </div>
            <div className="text-xs sm:text-sm text-slate-900 leading-tight">
              <span className="font-bold text-slate-600">Your Recorded Answer:</span>{" "}
              <strong className="font-black text-[#1C5190] font-mono text-sm sm:text-base">
                Option {selectedOptionId}
              </strong>
              {selectedOptionText && (
                <span className="font-semibold text-slate-800"> — {selectedOptionText}</span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {answerSource === "activity" ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-black bg-indigo-100 text-indigo-900 border border-indigo-300 shadow-2xs">
                <Gamepad2 className="w-3 h-3 text-indigo-700" />
                <span>Solved via Activity</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-black bg-slate-100 text-slate-800 border border-slate-300 shadow-2xs">
                <FileText className="w-3 h-3 text-slate-600" />
                <span>Selected via Options</span>
              </span>
            )}
            <span className="text-[10.5px] font-extrabold text-emerald-800 bg-emerald-100/90 border border-emerald-300 px-2 py-0.5 rounded-full">
              Synced with Palette
            </span>
          </div>
        </div>
      )}

      {/* 4. Unlocked Hint Clue Banner */}
      {hintUnlocked && hintText && (
        <div className="bg-amber-50/95 border-2 border-amber-300 rounded-xl p-3 sm:p-3.5 text-amber-950 flex items-start gap-3 shadow-sm animate-in fade-in slide-in-from-top-1">
          <div className="p-1.5 bg-amber-200/90 rounded-lg text-amber-800 shrink-0 mt-0.5">
            <Lightbulb className="w-4 h-4 fill-amber-500 text-amber-700" />
          </div>
          <div className="flex-1 space-y-0.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-[11.5px] font-black uppercase tracking-wider text-amber-900">
                Question Clue / Hint
              </span>
              <span className={`text-[10.5px] font-bold px-2 py-0.5 rounded-full border ${
                isPractice
                  ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                  : "bg-rose-50 text-rose-700 border-rose-200"
              }`}>
                {isPractice
                  ? (hintPenaltyLabel || "Free Practice Clue")
                  : (hintPenaltyLabel || `-${(question.marks || 1) >= 3 ? "1.5" : "0.5"} Mark${(question.marks || 1) >= 3 ? "s" : ""} Applied`)}
              </span>
            </div>
            <p className="text-sm font-semibold text-slate-800 leading-relaxed">
              {hintText}
            </p>
          </div>
        </div>
      )}

      {/* 5. Core Interactive Body */}
      <div className="pt-0.5">
        {BespokeActivityComponent && activeView === "activity" ? (
          <div className="space-y-4">
            <ActivityErrorBoundary
              key={`${question.id || question.questionId}:${activityKey}`}
              questionId={question.id || question.questionId}
              fallback={
                activityOnly ? (
                  <div className="p-4 bg-amber-50 border-2 border-amber-200 rounded-xl text-sm text-amber-900 space-y-2">
                    {inActivity && <p className="text-base font-extrabold text-[#182338] leading-snug whitespace-pre-line">{question.questionText}</p>}
                    <p className="font-bold">This investigation stopped unexpectedly. Your saved work is safe.</p>
                    <button
                      type="button"
                      onClick={() => setActivityKey((k) => k + 1)}
                      className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-bold text-xs transition-colors"
                    >
                      Reload the investigation
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {inActivity && (
                      <h2 className="text-base sm:text-lg lg:text-[19px] font-extrabold text-[#182338] leading-snug tracking-tight whitespace-pre-line">
                        {question.questionText}
                      </h2>
                    )}
                    <div className="p-3.5 bg-amber-50 border-2 border-amber-200 rounded-xl text-xs text-amber-900 flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold">
                        Interactive simulation switched to standard question view for stability.
                      </span>
                      <button
                        type="button"
                        onClick={() => handleToggle("standard")}
                        className="px-2.5 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded font-bold text-[11px] transition-colors"
                      >
                        View Standard Format
                      </button>
                    </div>
                    {renderInteractionBody()}
                  </div>
                )
              }
            >
              <QuestionText.Provider value={inActivity ? { text: question.questionText, pic: question.media?.url ? { url: question.media.url, caption: question.media.caption } : undefined, shownAbove: fitScreen } : null}>
                <QuestionShownAbove.Provider value={fitScreen}>
                <BespokeActivityComponent
                  questionId={question.id || question.questionId}
                  question={question}
                  value={value}
                  activityState={activityState}
                  onChange={onChange}
                  readOnly={readOnly}
                />
                </QuestionShownAbove.Provider>
              </QuestionText.Provider>
            </ActivityErrorBoundary>

            {/* Original Options available directly below the activity */}
            {question.multipleChoiceConfig && !pinned && (
              <div className="pt-1">
                <MultipleChoiceQuestion
                  question={question}
                  value={value}
                  onChange={onChange}
                  readOnly={readOnly}
                  isBelowActivity={true}
                  answerSource={answerSource}
                />
              </div>
            )}
          </div>
        ) : pinned ? null : (
          renderInteractionBody()
        )}
      </div>
      </div>

      {pinned && (
        <div className="shrink-0 pt-2 [@media(max-height:860px)]:pt-1.5 border-t-2 border-dashed border-slate-200">
          <MultipleChoiceQuestion
            question={question}
            value={value}
            onChange={onChange}
            readOnly={readOnly}
            answerSource={answerSource}
            compact
          />
        </div>
      )}
    </div>
  );
}

/**
 * Exam screen: while the activity settles in (and again after a window resize), sizes a 3D
 * scene that reads --fit-cut so the activity exactly fills the space above the pinned options:
 * smaller on a short screen, taller when there is room left over.
 * A 3D scene only changes height, never scale, so clicks in it stay exact; a flat activity
 * with no scene is zoomed between 80% and 135% instead.
 * The scene never goes under --fit-min; anything still too tall scrolls inside the work area.
 */
function useFitToPane(on: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!on || !el) return;
    let cut = 0;
    let zoom = 1;
    let until = 0;
    const set = (v: number) => {
      cut = v;
      el.style.setProperty("--fit-cut", `${v}px`);
    };
    el.style.setProperty("--fit-min", "220px");
    // Content height from the children themselves: scrollHeight can't tell spare room from none.
    const contentHeight = () => {
      const kids = Array.from(el.children) as HTMLElement[];
      if (!kids.length) return 0;
      return kids[kids.length - 1].getBoundingClientRect().bottom - kids[0].getBoundingClientRect().top;
    };
    const t0 = Date.now();
    let last = 0;
    let adjusted = false;
    const fit = () => {
      if (el.clientHeight === 0) return;
      const now = Date.now();
      const content = contentHeight();
      // A big jump we didn't cause (a lazily loaded activity arriving) opens a new fitting window.
      if (!adjusted && last && Math.abs(content - last) > 150 && now - t0 < 15000) until = now + 1800;
      last = content;
      adjusted = false;
      if (now > until) return;
      // Positive: too tall, give height back. Negative: room left over, the scene grows into it.
      const diff = Math.round(content - el.clientHeight);
      if (Math.abs(diff) <= 2) return;
      adjusted = true;
      if (el.querySelector("[data-fit-stage], canvas")) {
        if (zoom !== 1) {
          zoom = 1;
          Array.from(el.children).forEach((c) => ((c as HTMLElement).style.zoom = ""));
          return;
        }
        set(Math.max(-500, Math.min(400, cut + diff)));
      } else if (content > 0) {
        // No 3D scene to resize: zoom the flat activity a little instead (CSS zoom keeps
        // clicks and pointer maths right in a flat page; it would break a WebGL canvas).
        zoom = Math.max(0.8, Math.min(1.35, (zoom * el.clientHeight) / content));
        Array.from(el.children).forEach((c) => ((c as HTMLElement).style.zoom = String(zoom)));
      }
    };
    const settle = () => {
      until = Date.now() + 1800;
      set(0);
      zoom = 1;
      Array.from(el.children).forEach((c) => ((c as HTMLElement).style.zoom = ""));
      adjusted = true;
      requestAnimationFrame(fit);
    };
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    Array.from(el.children).forEach((c) => ro.observe(c));
    const timer = setInterval(fit, 150);
    const stop = setTimeout(() => clearInterval(timer), 16000);
    window.addEventListener("resize", settle);
    settle();
    return () => {
      ro.disconnect();
      clearInterval(timer);
      clearTimeout(stop);
      window.removeEventListener("resize", settle);
    };
  }, [on]);
  return ref;
}

/** Question types with their own answering body; every other type answers through the options. */
const OWN_BODY = new Set([
  "ORDERING", "DRAG_DROP", "NUMERIC", "NUMERIC_TOLERANCE", "MATCHING", "CLASSIFICATION",
  "HOTSPOT", "SEQUENCE", "GRAPH", "SIMULATION",
]);
