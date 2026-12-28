"use client";

import React, { useEffect, useMemo } from "react";
import { Question } from "@/types/question";
import { Check, Sparkles, CheckCircle2 } from "lucide-react";

interface MultipleChoiceQuestionProps {
  question: Question;
  value?: any;
  onChange: (val: string, actState?: any, source?: "manual" | "activity", result?: any) => void;
  readOnly?: boolean;
  isBelowActivity?: boolean;
  answerSource?: "manual" | "activity" | null;
  /** Tighter cards for the exam screen, where the options stay pinned on screen. */
  compact?: boolean;
}

export function MultipleChoiceQuestion({
  question,
  value,
  onChange,
  readOnly = false,
  isBelowActivity = false,
  answerSource,
  compact = false,
}: MultipleChoiceQuestionProps) {
  const config = question.multipleChoiceConfig;
  const rawOptions = config?.options || [];
  const options = useMemo(() => {
    return [...rawOptions].sort((a, b) => {
      const orderA = ["A", "B", "C", "D", "1", "2", "3", "4"].indexOf(String(a.id).trim().toUpperCase());
      const orderB = ["A", "B", "C", "D", "1", "2", "3", "4"].indexOf(String(b.id).trim().toUpperCase());
      if (orderA !== -1 && orderB !== -1) return orderA - orderB;
      return String(a.id).localeCompare(String(b.id));
    });
  }, [rawOptions]);

  // Keyboard shortcut listener for A, B, C, D
  useEffect(() => {
    if (readOnly) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't intercept when typing in inputs/textareas
      if (["INPUT", "TEXTAREA", "SELECT"].includes((e.target as HTMLElement)?.tagName)) {
        return;
      }
      const key = e.key.toUpperCase();
      const match = options.find((opt) => opt.id.toUpperCase() === key);
      if (match) {
        onChange(match.id, undefined, "manual", null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [options, onChange, readOnly]);

  // Robustly resolve whether value matches an option id or option text
  const matchedOpt = options.find((opt) => {
    if (value === undefined || value === null || value === "") return false;
    const vStr = typeof value === "object" && value && "answer" in value ? String(value.answer).trim().toUpperCase() : String(value).trim().toUpperCase();
    return opt.id.trim().toUpperCase() === vStr || opt.text.trim().toUpperCase() === vStr;
  });
  const activeOptionId = matchedOpt?.id || (typeof value === "string" ? value : undefined);

  // If all options are concise (< 30 chars), display in a 4-column row on tablets & desktop
  const allShort = options.length === 4 && options.every((o) => (o.text || "").length < (compact ? 60 : 30));
  const gridLayout =
    config?.layout === "grid" || allShort
      ? compact ? "grid-cols-2 lg:grid-cols-4" : "grid-cols-2 sm:grid-cols-4"
      : "grid-cols-1 sm:grid-cols-2";

  return (
    <div className={`${compact ? "space-y-1.5" : "space-y-2.5"} ${isBelowActivity ? "mt-2 pt-2 border-t-2 border-dashed border-slate-200" : ""}`}>
      <div className={`flex flex-wrap items-center justify-between gap-2 text-[11.5px] sm:text-xs text-amber-900 font-extrabold uppercase tracking-wider ${compact ? "[@media(max-height:860px)]:hidden" : ""}`}>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse shrink-0" />
          <span>{compact ? "Choose your answer (click a card or press A, B, C, D):" : "Select Answer (Click an option card or press A, B, C, D):"}</span>
        </span>
        {activeOptionId && (
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-[#1C5190] font-mono font-black bg-[#EAF2FC] px-2.5 py-0.5 rounded-lg border border-[#BBD5F3] text-xs shadow-subtle flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>Selected: Option {activeOptionId}</span>
            </span>
            {answerSource === "activity" && (
              <span className="text-indigo-800 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded-md text-[10.5px] font-bold">
                🎮 From Activity
              </span>
            )}
          </div>
        )}
      </div>

      <div className={`grid ${compact ? "gap-2" : "gap-2.5 sm:gap-3"} ${gridLayout}`}>
        {options.map((opt) => {
          const isSelected =
            activeOptionId !== undefined &&
            String(activeOptionId).trim().toUpperCase() === String(opt.id).trim().toUpperCase();

          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                if (!readOnly) {
                  onChange(opt.id, undefined, "manual", null);
                }
              }}
              disabled={readOnly}
              className={`text-left ${compact ? "p-2 sm:p-2.5 [@media(max-height:860px)]:sm:p-1.5 rounded-xl gap-2.5" : "p-3.5 sm:p-4 rounded-2xl gap-3.5"} border-2 transition-all flex items-center group cursor-pointer shadow-sm relative ${
                isSelected
                  ? "border-amber-500 bg-[#FEF3C7] shadow-md ring-2 ring-amber-300"
                  : "border-slate-200 bg-white hover:border-amber-400 hover:bg-amber-50/40"
              } ${readOnly ? "cursor-default" : ""}`}
            >
              {/* Option Letter Badge (always shows A, B, C, D) */}
              <div
                className={`${compact ? "w-8 h-8 text-sm sm:w-9 sm:h-9 sm:text-base rounded-lg" : "w-10 h-10 sm:w-11 sm:h-11 rounded-xl text-base sm:text-lg"} flex-shrink-0 flex items-center justify-center font-mono font-black border-2 transition-all relative ${
                  isSelected
                    ? "bg-[#2468B2] text-white border-[#1C5190] shadow-sm"
                    : "bg-slate-50 text-slate-800 border-slate-200 group-hover:border-amber-400 group-hover:bg-amber-100/50"
                }`}
              >
                <span>{opt.id}</span>
                {isSelected && (
                  <span className="absolute -top-1.5 -right-1.5 w-4.5 h-4.5 bg-emerald-500 rounded-full flex items-center justify-center text-white shadow-xs">
                    <Check className="w-3 h-3 stroke-[3]" />
                  </span>
                )}
              </div>

              {/* Option Text & Media */}
              <div className="flex-1 min-w-0 space-y-0.5">
                <div
                  className={`text-sm sm:text-[15px] leading-snug font-bold break-words ${
                    isSelected ? "text-slate-950 font-black" : "text-slate-900"
                  }`}
                >
                  {opt.text}
                </div>
                {opt.subtext && (
                  <div className="text-xs text-amber-900 font-mono font-semibold">
                    {opt.subtext}
                  </div>
                )}
                {opt.visualSvg && (
                  <div
                    className="pt-1.5"
                    dangerouslySetInnerHTML={{ __html: opt.visualSvg }}
                  />
                )}
              </div>

              {isSelected && (
                <div className="hidden sm:flex items-center text-[10px] font-black uppercase text-amber-900 bg-amber-200/80 px-2 py-0.5 rounded-md shrink-0">
                  {answerSource === "activity" ? "Activity" : "Manual"}
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
