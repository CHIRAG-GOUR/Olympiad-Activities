"use client";

import React from "react";
import { ArrowLeft, ArrowRight, RotateCcw, Bookmark, CheckCircle2, Send } from "lucide-react";

interface ExamNavigationProps {
  currentIndex: number;
  totalQuestions: number;
  onSaveAndNext: () => void;
  onSaveAndMarkForReview: () => void;
  onMarkForReviewAndNext?: () => void;
  onClearResponse: () => void;
  onPrevious: () => void;
  onNext: () => void;
  /** Opens the final submission confirmation — kept reachable here too, so
   * finishing the paper never requires scrolling to find it. */
  onSubmitExam?: () => void;
  /** Large screens: only Save & Mark for Review and Submit, under the palette (Back, Next and Clear live in the palette). */
  side?: boolean;
}

export function ExamNavigation({
  currentIndex,
  totalQuestions,
  onSaveAndNext,
  onSaveAndMarkForReview,
  onMarkForReviewAndNext,
  onClearResponse,
  onPrevious,
  onNext,
  onSubmitExam,
  side = false,
}: ExamNavigationProps) {
  const isFirst = currentIndex === 0;
  const isLast = currentIndex === totalQuestions - 1;

  if (side) {
    return (
      <nav aria-label="Review and submit" className="shrink-0 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onSaveAndMarkForReview}
          title="Keep your answer, flag this question to revisit and move on."
          className="min-h-[44px] px-2 bg-[#D97706] hover:bg-[#B45309] active:bg-[#92400E] text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer leading-tight text-center"
        >
          <Bookmark className="w-3.5 h-3.5 shrink-0" />
          <span>Save &amp; Mark for Review</span>
        </button>
        {onSubmitExam && (
          <button
            type="button"
            onClick={onSubmitExam}
            title="Review the summary and end the examination."
            className="min-h-[44px] px-2 bg-[#2468B2] hover:bg-[#1C5190] active:bg-[#163F71] text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 shadow-md transition-all cursor-pointer tracking-wide uppercase"
          >
            <Send className="w-3.5 h-3.5 shrink-0" />
            <span>Submit Paper</span>
          </button>
        )}
      </nav>
    );
  }

  return (
    <nav
      aria-label="Question navigation"
      className="lg:hidden shrink-0 bg-white border-t-2 border-slate-300 z-30 shadow-lg"
    >
      <div className="w-full max-w-[1750px] mx-auto px-3 sm:px-6 py-2.5 sm:py-3 [@media(max-height:860px)]:sm:py-1.5 flex flex-wrap items-center justify-between gap-2 sm:gap-3 sm:min-h-[64px] [@media(max-height:860px)]:sm:min-h-0">
        {/* Left: Previous & Next Simple Navigation */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onPrevious}
            title="Go to the previous question. Your answer here is kept."
            disabled={isFirst}
            className="min-h-[42px] px-3.5 sm:px-4 bg-slate-100 border border-slate-300 text-slate-800 hover:bg-slate-200 active:bg-slate-300 disabled:opacity-40 disabled:hover:bg-slate-100 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap shadow-2xs"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span>&lt;&lt; Back</span>
          </button>

          <button
            type="button"
            onClick={onNext}
            title="Go to the next question without changing this one."
            disabled={isLast}
            className="min-h-[42px] px-3.5 sm:px-4 bg-slate-100 border border-slate-300 text-slate-800 hover:bg-slate-200 active:bg-slate-300 disabled:opacity-40 disabled:hover:bg-slate-100 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap shadow-2xs"
          >
            <span>Next &gt;&gt;</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>
        </div>

        {/* Center-Left: Clear Response & Mark for Review Buttons */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onClearResponse}
            title="Remove the answer to this question and reset its activity."
            className="min-h-[42px] px-3.5 sm:px-4 bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 active:bg-slate-200 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shadow-2xs"
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" />
            <span>Clear Response</span>
          </button>

          {onMarkForReviewAndNext && (
            <button
              type="button"
              onClick={onMarkForReviewAndNext}
              title="Flag this question to revisit and move on without saving an answer."
              className="min-h-[42px] px-3.5 sm:px-4 bg-[#7C3AED] hover:bg-[#6D28D9] active:bg-[#5B21B6] text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer whitespace-nowrap"
            >
              <Bookmark className="w-3.5 h-3.5 shrink-0" />
              <span>Mark for Review & Next</span>
            </button>
          )}
        </div>

        {/* Right: Save & Mark for Review and Submit Paper. Save & Next sits under the palette on
            large screens, so it shows here only where the palette is hidden. */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          <button
            type="button"
            onClick={onSaveAndMarkForReview}
            title="Keep your answer, flag this question to revisit and move on."
            className="min-h-[42px] px-4 sm:px-5 bg-[#D97706] hover:bg-[#B45309] active:bg-[#92400E] text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer whitespace-nowrap"
          >
            <Bookmark className="w-3.5 h-3.5 shrink-0" />
            <span>Save &amp; Mark for Review</span>
          </button>

          <button
            type="button"
            onClick={onSaveAndNext}
            title="Confirm your answer and move to the next question."
            className="lg:hidden min-h-[42px] px-4 sm:px-6 bg-[#55B987] hover:bg-[#3E9E6F] active:bg-[#33875C] text-white rounded-lg text-xs font-black flex items-center gap-1.5 shadow-md shadow-emerald-600/20 transition-all cursor-pointer tracking-wide uppercase whitespace-nowrap"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Save &amp; Next</span>
          </button>

          {onSubmitExam && (
            <button
              type="button"
              onClick={onSubmitExam}
              title="Review the summary and end the examination."
              className="min-h-[42px] px-4 sm:px-5 bg-[#2468B2] hover:bg-[#1C5190] active:bg-[#163F71] text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-md transition-all cursor-pointer tracking-wide uppercase whitespace-nowrap"
            >
              <Send className="w-3.5 h-3.5 shrink-0" />
              <span>Submit Paper</span>
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}
