"use client";

import { useAuth } from "@/context/AuthContext";
import { ROLE_PREFIX } from "@/lib/auth/sections";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { questionService } from "@/services";
import { QuestionRenderer } from "@/components/questions/QuestionRenderer";
import { Question, QuestionType, QuestionDifficulty } from "@/types/question";
import { evaluateAnswer } from "@/engine/answer-evaluator";
import { Save, Eye, CheckCircle2, ArrowLeft, Layers, Sliders, FileText, Lightbulb, Sparkles, Trash2, Plus } from "lucide-react";
import { getQuestionHint, getSuggestedHintsForQuestion } from "@/lib/exam/hints";

export default function QuestionCreateScreen() {
  // Links resolve into the route group the active role actually owns.
  const { activeRole } = useAuth();
  const roleBase = ROLE_PREFIX[activeRole];
  const router = useRouter();

  const [formData, setFormData] = useState<Partial<Question>>({
    id: `q_${Date.now()}`,
    questionId: "",
    subjectId: "sub_math",
    subjectName: "Mathematics",
    chapter: "",
    topic: "",
    grade: 6,
    section: "Mathematical Reasoning",
    questionText: "",
    questionType: "ORDERING",
    difficulty: "MEDIUM",
    marks: 1,
    negativeMarks: 0,
    version: 1,
    status: "Published",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });

  const [previewAnswer, setPreviewAnswer] = useState<any>(null);
  const [testEvalResult, setTestEvalResult] = useState<any>(null);
  const [previewHintUnlocked, setPreviewHintUnlocked] = useState(false);

  const addHint = () => {
    const current = formData.hints || [];
    setFormData({ ...formData, hints: [...current, ""] });
  };

  const updateHint = (index: number, val: string) => {
    const current = [...(formData.hints || [])];
    current[index] = val;
    setFormData({ ...formData, hints: current });
  };

  const removeHint = (index: number) => {
    const current = [...(formData.hints || [])];
    current.splice(index, 1);
    setFormData({ ...formData, hints: current });
  };

  const handleAutoSuggestHints = () => {
    const suggested = getSuggestedHintsForQuestion(formData as Question);
    setFormData({ ...formData, hints: suggested });
  };

  const handleTypeChange = (type: QuestionType) => {
    const updated = { ...formData, questionType: type };
    if (type === "ORDERING" && !updated.orderingConfig) {
      updated.orderingConfig = {
        instruction: "Drag cards into ascending sequence.",
        items: [
          { id: "a", label: "2.8" },
          { id: "b", label: "14.0" },
          { id: "c", label: "33.7" },
          { id: "d", label: "50.4" },
        ],
        correctOrder: ["a", "b", "c", "d"],
      };
    } else if (type === "NUMERIC" && !updated.numericConfig) {
      updated.numericConfig = {
        correctValue: 46,
        unit: "meters",
        prefix: "Perimeter =",
        tolerance: 0,
        showKeypad: true,
      };
    } else if (type === "SIMULATION" && !updated.simulationConfig) {
      updated.simulationConfig = {
        simulationType: "rocket_altitude",
        parameterName: "Initial Launch Velocity",
        parameterUnit: "km/h",
        defaultVal: 1500,
        minVal: 500,
        maxVal: 5000,
        step: 100,
        targetCondition: {
          minSuccessValue: 2800,
          description: "Crosses 250 km mesosphere altitude line",
        },
      };
    }
    setFormData(updated);
    setPreviewAnswer(null);
    setTestEvalResult(null);
  };

  const handleTestEvaluate = () => {
    if (!formData.questionType) return;
    const res = evaluateAnswer(formData as Question, {
      questionId: formData.id!,
      type: formData.questionType,
      answer: previewAnswer,
      timestamp: Date.now(),
    });
    setTestEvalResult(res);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.questionText || !formData.questionId) {
      alert("Please fill in question text and code.");
      return;
    }
    await questionService.saveQuestion(formData as Question);
    router.push(`${roleBase}/questions`);
  };

  return (
    <div className="flex-1 flex flex-col w-full">
      <AdminHeader
        title="Interactive Question Authoring Studio"
        subtitle="Author standardized interactive Olympiad questions with real-time student solving preview"
      />

      <div className="space-y-6 w-full max-w-[1750px]">
        {/* Navigation & Action Header */}
        <div className="flex items-center justify-between">
          <Link
            href={`${roleBase}/questions`}
            className="h-[42px] px-4 bg-white border border-olympiad-border hover:bg-olympiad-blueSoft rounded text-[14px] font-bold text-olympiad-deepBlue flex items-center gap-2 transition-all shadow-subtle"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Repository
          </Link>

          <button
            type="button"
            onClick={handleSave}
            className="h-[42px] px-6 bg-olympiad-primaryBlue hover:bg-olympiad-deepBlue text-white text-[14px] font-bold rounded shadow-subtle flex items-center gap-2 transition-all"
          >
            <Save className="w-4 h-4" /> Save & Publish Question
          </button>
        </div>

        {/* 60 / 40 Split Screen Container */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
          {/* LEFT: Authoring Configuration (7 cols = ~58%) */}
          <div className="xl:col-span-7 bg-white border border-olympiad-border rounded-lg p-6 lg:p-8 shadow-subtle space-y-6">
            <div className="border-b border-olympiad-border pb-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-olympiad-deepBlue">Question Parameters & Rules</h2>
                <p className="text-[13px] text-olympiad-textMuted font-medium">
                  Specify curriculum taxonomy, interaction model, and grading criteria
                </p>
              </div>
              <span className="px-3 py-1 bg-olympiad-blueLight text-olympiad-deepBlue rounded font-mono font-bold text-[13px]">
                {formData.questionId}
              </span>
            </div>

            {/* Taxonomy & Identification */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="text-[13px] font-bold text-olympiad-deepBlue mb-1.5 block">
                  Question ID / Code
                </label>
                <input
                  type="text"
                  value={formData.questionId || ""}
                  onChange={(e) => setFormData({ ...formData, questionId: e.target.value })}
                  className="w-full h-[46px] px-4 text-[14px] bg-olympiad-bg border border-olympiad-border rounded-md font-mono font-bold text-olympiad-deepBlue focus:bg-white focus:outline-none focus:border-olympiad-primaryBlue"
                />
              </div>

              <div>
                <label className="text-[13px] font-bold text-olympiad-deepBlue mb-1.5 block">Subject</label>
                <select
                  value={formData.subjectId || "sub_math"}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      subjectId: e.target.value,
                      subjectName:
                        e.target.value === "sub_math"
                          ? "Mathematics"
                          : e.target.value === "sub_science"
                          ? "Science"
                          : "Logical Reasoning",
                    })
                  }
                  className="w-full h-[46px] px-4 text-[14px] font-semibold bg-olympiad-bg border border-olympiad-border rounded-md text-olympiad-deepBlue focus:bg-white focus:outline-none focus:border-olympiad-primaryBlue cursor-pointer"
                >
                  <option value="sub_math">Mathematics</option>
                  <option value="sub_science">Science</option>
                  <option value="sub_reasoning">Logical Reasoning</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="text-[13px] font-bold text-olympiad-deepBlue mb-1.5 block">
                  Olympiad Section
                </label>
                <select
                  value={formData.section || "Mathematical Reasoning"}
                  onChange={(e) => setFormData({ ...formData, section: e.target.value as any })}
                  className="w-full h-[46px] px-4 text-[14px] font-medium bg-olympiad-bg border border-olympiad-border rounded-md text-olympiad-text focus:bg-white focus:outline-none focus:border-olympiad-primaryBlue cursor-pointer"
                >
                  <option value="Logical Reasoning">Logical Reasoning</option>
                  <option value="Mathematical Reasoning">Mathematical Reasoning</option>
                  <option value="Everyday Mathematics">Everyday Mathematics</option>
                  <option value="Achievers Section">Achievers Section</option>
                </select>
              </div>

              <div>
                <label className="text-[13px] font-bold text-olympiad-deepBlue mb-1.5 block">
                  Interaction Engine Type
                </label>
                <select
                  value={formData.questionType || "ORDERING"}
                  onChange={(e) => handleTypeChange(e.target.value as QuestionType)}
                  className="w-full h-[46px] px-4 text-[14px] bg-olympiad-blueLight border-2 border-olympiad-primaryBlue text-olympiad-deepBlue font-bold rounded-md focus:outline-none cursor-pointer"
                >
                  <option value="ORDERING">ORDERING (Drag Sequence)</option>
                  <option value="DRAG_DROP">DRAG & DROP (Zone Sorting)</option>
                  <option value="NUMERIC">NUMERIC (Keypad Calculation)</option>
                  <option value="MATCHING">MATCHING (Pair Connecting)</option>
                  <option value="CLASSIFICATION">CLASSIFICATION (Buckets)</option>
                  <option value="HOTSPOT">HOTSPOT (Diagram Click)</option>
                  <option value="SEQUENCE">SEQUENCE (Pattern Series)</option>
                  <option value="GRAPH">GRAPH (Coordinate Plot)</option>
                  <option value="SIMULATION">SIMULATION (Educational Lab)</option>
                </select>
              </div>
            </div>

            {/* Prompt */}
            <div>
              <label className="text-[13px] font-bold text-olympiad-deepBlue mb-1.5 block">
                Question Prompt (Instruction & Problem Statement)
              </label>
              <textarea
                rows={3}
                value={formData.questionText || ""}
                onChange={(e) => setFormData({ ...formData, questionText: e.target.value })}
                className="w-full p-4 text-[15px] bg-olympiad-bg border border-olympiad-border rounded-md text-olympiad-deepBlue font-medium focus:bg-white focus:outline-none focus:border-olympiad-primaryBlue leading-relaxed"
                placeholder="Enter clear, academically rigorous Olympiad question instruction..."
              />
            </div>

            {/* Scoring & Difficulty */}
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="text-[13px] font-bold text-olympiad-deepBlue mb-1.5 block">Difficulty</label>
                <select
                  value={formData.difficulty || "MEDIUM"}
                  onChange={(e) => setFormData({ ...formData, difficulty: e.target.value as any })}
                  className="w-full h-[46px] px-3 text-[14px] font-bold bg-olympiad-bg border border-olympiad-border rounded-md text-olympiad-text focus:bg-white"
                >
                  <option value="EASY">EASY</option>
                  <option value="MEDIUM">MEDIUM</option>
                  <option value="HARD">HARD</option>
                  <option value="ACHIEVER">ACHIEVER</option>
                </select>
              </div>

              <div>
                <label className="text-[13px] font-bold text-olympiad-deepBlue mb-1.5 block">Marks (+)</label>
                <input
                  type="number"
                  step="0.5"
                  value={formData.marks || 1}
                  onChange={(e) => setFormData({ ...formData, marks: parseFloat(e.target.value) || 1 })}
                  className="w-full h-[46px] px-3 text-[15px] bg-olympiad-bg border border-olympiad-border rounded-md font-mono font-bold text-olympiad-deepBlue text-center"
                />
              </div>

              <div>
                <label className="text-[13px] font-bold text-olympiad-deepBlue mb-1.5 block">
                  Negative Marks (-)
                </label>
                <input
                  type="number"
                  step="0.25"
                  value={formData.negativeMarks || 0}
                  onChange={(e) =>
                    setFormData({ ...formData, negativeMarks: parseFloat(e.target.value) || 0 })
                  }
                  className="w-full h-[46px] px-3 text-[15px] bg-olympiad-bg border border-olympiad-border rounded-md font-mono font-bold text-olympiad-red text-center"
                />
              </div>
            </div>

            {/* Explanation */}
            <div>
              <label className="text-[13px] font-bold text-olympiad-deepBlue mb-1.5 block">
                Educational Solution & Explanation
              </label>
              <textarea
                rows={2}
                value={formData.explanation || ""}
                onChange={(e) => setFormData({ ...formData, explanation: e.target.value })}
                className="w-full p-3.5 text-[14px] bg-olympiad-bg border border-olympiad-border rounded-md text-olympiad-text focus:bg-white focus:outline-none"
                placeholder="Step-by-step mathematical reasoning or scientific explanation..."
              />
            </div>

            {/* Pedagogical Hints Authoring */}
            <div className="border-t border-olympiad-border pt-5 space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <label className="text-[13.5px] font-bold text-olympiad-deepBlue flex items-center gap-2">
                    <Lightbulb className="w-4 h-4 text-amber-500 fill-amber-400" />
                    Pedagogical Hints & Progressive Clues
                  </label>
                  <p className="text-[12px] text-olympiad-textMuted">
                    Progressive hints for students (-0.5 / -1.5 mark penalty in formal exams; free in practice drills).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAutoSuggestHints}
                  className="text-[12px] font-bold text-olympiad-primaryBlue hover:text-olympiad-deepBlue bg-olympiad-blueLight hover:bg-olympiad-blueSoft px-2.5 py-1 rounded transition-colors flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5" /> Auto-suggest hints
                </button>
              </div>

              <div className="space-y-2.5">
                {(formData.hints || []).map((hint, idx) => (
                  <div key={idx} className="flex items-start gap-2 bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                    <span className="w-6 h-6 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-[11px] font-black flex items-center justify-center shrink-0 mt-1">
                      {idx + 1}
                    </span>
                    <textarea
                      rows={2}
                      value={hint}
                      onChange={(e) => updateHint(idx, e.target.value)}
                      placeholder={`Hint ${idx + 1} (e.g. key formula, distinction, or solving step)`}
                      className="flex-1 p-2 text-[13px] bg-white border border-olympiad-border rounded text-slate-800 font-medium focus:outline-none focus:border-olympiad-primaryBlue"
                    />
                    <button
                      type="button"
                      onClick={() => removeHint(idx)}
                      className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded transition-colors shrink-0 mt-1"
                      title="Remove hint"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}

                {(!formData.hints || formData.hints.length === 0) && (
                  <div className="p-3 bg-amber-50/80 border border-amber-200 rounded-lg text-[12.5px] text-amber-900 flex items-center justify-between flex-wrap gap-2">
                    <span>No custom hints configured. The automated conceptual hint generator will provide clues.</span>
                    <button
                      type="button"
                      onClick={addHint}
                      className="px-3 py-1 bg-amber-200 hover:bg-amber-300 text-amber-950 font-bold text-[12px] rounded flex items-center gap-1 transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Step 1 Hint
                    </button>
                  </div>
                )}

                {formData.hints && formData.hints.length > 0 && formData.hints.length < 4 && (
                  <button
                    type="button"
                    onClick={addHint}
                    className="text-[12px] font-bold text-olympiad-primaryBlue hover:underline flex items-center gap-1 pt-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Next Progressive Step Hint ({formData.hints.length}/4)
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT: Live Student Interactive Preview (5 cols = ~42%) */}
          <div className="xl:col-span-5 bg-white border-2 border-olympiad-primaryBlue/40 rounded-lg p-6 lg:p-8 shadow-card space-y-6 sticky top-24">
            <div className="border-b border-olympiad-border pb-4 flex items-center justify-between">
              <div>
                <span className="text-[13px] font-bold uppercase tracking-wider text-olympiad-primaryBlue flex items-center gap-2">
                  <Eye className="w-5 h-5" /> Live Student Interactive Preview
                </span>
                <p className="text-[12px] text-olympiad-textMuted font-medium mt-0.5">
                  Direct student examination simulator
                </p>
              </div>

              <button
                type="button"
                onClick={handleTestEvaluate}
                className="h-[38px] px-4 bg-olympiad-deepBlue hover:bg-olympiad-primaryBlue text-white rounded text-[13px] font-bold flex items-center gap-1.5 shadow-subtle transition-all"
              >
                <CheckCircle2 className="w-4 h-4 text-olympiad-yellow" /> Test Evaluation
              </button>
            </div>

            {/* Rendered Question Paper Canvas */}
            <div className="p-6 bg-olympiad-bg/60 rounded-lg border border-olympiad-border min-h-[360px]">
              <QuestionRenderer
                question={formData as Question}
                value={previewAnswer}
                onChange={(val) => setPreviewAnswer(val)}
                readOnly={false}
                hintUnlocked={previewHintUnlocked}
                hintText={getQuestionHint(formData as Question)}
              />
            </div>

            {/* Answer & Evaluation Diagnostic Panel */}
            <div className="p-4 bg-olympiad-blueLight/60 rounded-lg border border-olympiad-academicBlue/25 text-[13px] space-y-2 font-mono">
              <div className="flex justify-between items-center">
                <span className="text-olympiad-textMuted font-semibold">Answer Payload:</span>
                <span className="text-olympiad-deepBlue font-bold truncate max-w-xs">
                  {previewAnswer !== null ? JSON.stringify(previewAnswer) : "Awaiting interaction..."}
                </span>
              </div>

              {testEvalResult && (
                <div className="pt-2 border-t border-olympiad-academicBlue/20 flex items-center justify-between font-bold text-[14px]">
                  <span>Evaluation Result:</span>
                  <span
                    className={
                      testEvalResult.isCorrect ? "text-olympiad-green" : "text-olympiad-red"
                    }
                  >
                    {testEvalResult.isCorrect ? "✓ CORRECT" : "✕ INCORRECT"} (+
                    {testEvalResult.marksAwarded} Marks)
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
