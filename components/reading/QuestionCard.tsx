"use client";

import React, { useMemo, useState, memo } from "react";
import {
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Sparkles,
  MapPin,
} from "lucide-react";
import type {
  ReadingQuestionWithOptions,
  UserReadingAnswer,
  ReadingQuestionAnswer,
} from "@/lib/reading.types";

function parseExplanationSteps(explanation: string | null) {
  if (!explanation) return [];
  const stepRegex = /(Bước\s+\d+|Step\s+\d+):/gi;
  const parts = explanation.split(stepRegex);
  if (parts.length > 1) {
    const steps: { title: string; content: string }[] = [];
    for (let i = 1; i < parts.length; i += 2) {
      const title = parts[i].trim();
      const content = parts[i + 1]?.trim() || "";
      if (content) {
        steps.push({ title, content });
      }
    }
    return steps;
  }
  return explanation
    .split(/\n+/)
    .map((line, idx) => ({
      title: `Phân tích ${idx + 1}`,
      content: line.trim(),
    }))
    .filter((s) => s.content.length > 0);
}

interface QuestionCardProps {
  question: ReadingQuestionWithOptions;
  number: number;
  answer?: string;
  onAnswer: (value: string) => void;
  refCallback: (node: HTMLDivElement | null) => void;
}

export const QuestionCard = memo(function QuestionCard({
  question,
  number,
  answer,
  onAnswer,
  refCallback,
}: QuestionCardProps) {
  const isSummary =
    question.question_type === "summary_completion" ||
    question.question_type === "sentence_completion";
  const isMatching =
    question.question_type === "matching_headings" ||
    question.question_type === "matching_information";
  const isTFNG = question.question_type === "true_false_not_given";

  const options =
    question.reading_question_options.length > 0
      ? question.reading_question_options
      : isTFNG
        ? [
            { id: "opt-true", option_key: "A", option_text: "TRUE", order_index: 0 },
            { id: "opt-false", option_key: "B", option_text: "FALSE", order_index: 1 },
            { id: "opt-notgiven", option_key: "C", option_text: "NOT GIVEN", order_index: 2 },
          ]
        : [];

  return (
    <div
      ref={refCallback}
      className="scroll-mt-24 rounded-2xl border border-amber-100/60 bg-white p-5 shadow-sm transition-all duration-300 hover:shadow-md hover:border-amber-200"
    >
      <div className="flex gap-4">
        <span
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-black transition-all duration-300 ${
            answer
              ? "bg-amber-500 text-white shadow-sm shadow-amber-200"
              : "bg-amber-50 text-amber-700 border border-amber-100"
          }`}
        >
          {number}
        </span>
        <div className="min-w-0 flex-1">
          <p className="pt-0.5 text-[15px] font-semibold leading-relaxed text-slate-800">
            {question.prompt}
          </p>
          <div className="mt-4">
            {isSummary && options.length === 0 ? (
              <div className="max-w-md">
                <input
                  type="text"
                  value={answer || ""}
                  onChange={(e) => onAnswer(e.target.value)}
                  placeholder="Nhập câu trả lời (Ví dụ: VIBRATIONS)..."
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/30 px-4 text-sm font-semibold text-gray-950 outline-none transition duration-300 focus:border-amber-400 focus:bg-white focus:ring-4 focus:ring-amber-300/15"
                />
              </div>
            ) : isMatching || (isSummary && options.length > 0) ? (
              <div className="max-w-md">
                <select
                  value={answer || ""}
                  onChange={(e) => onAnswer(e.target.value)}
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/30 px-3 text-sm font-semibold text-gray-900 outline-none transition duration-300 focus:border-amber-400 focus:bg-white focus:ring-4 focus:ring-amber-300/15"
                >
                  <option value="">-- Chọn đáp án --</option>
                  {options.map((opt) => (
                    <option key={opt.id} value={opt.option_key}>
                      {opt.option_key} {opt.option_text !== opt.option_key ? `(${opt.option_text})` : ""}
                    </option>
                  ))}
                </select>
              </div>
            ) : isTFNG ? (
              <div className="flex flex-wrap gap-2.5">
                {options.map((option) => {
                  const isSelected = answer === option.option_key;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => onAnswer(option.option_key)}
                      className={`px-5 py-2.5 rounded-xl text-xs font-extrabold border transition-all duration-300 shadow-sm outline-none ${
                        isSelected
                          ? "border-amber-500 bg-amber-100/70 text-amber-950 ring-2 ring-amber-400/20"
                          : "border-slate-200 bg-white text-slate-600 hover:border-amber-300 hover:bg-amber-50/20"
                      }`}
                    >
                      {option.option_text}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-2">
                {options.map((option) => (
                  <label
                    key={option.id}
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border px-4 py-3.5 text-sm transition-all duration-300 ${
                      answer === option.option_key
                        ? "border-amber-400 bg-amber-50/40 text-amber-950 font-medium shadow-sm"
                        : "border-slate-200 bg-white text-slate-700 hover:border-amber-300 hover:bg-amber-50/20"
                    }`}
                  >
                    <input
                      type="radio"
                      name={question.id}
                      value={option.option_key}
                      checked={answer === option.option_key}
                      onChange={() => onAnswer(option.option_key)}
                      className="mt-0.5 h-4 w-4 accent-amber-500"
                    />
                    <span className="leading-tight">
                      <strong className="mr-2 font-sans font-bold text-amber-800">{option.option_key}</strong>
                      {option.option_text !== option.option_key && option.option_text}
                    </span>
                  </label>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}, (prevProps, nextProps) => {
  return (
    prevProps.question.id === nextProps.question.id &&
    prevProps.number === nextProps.number &&
    prevProps.answer === nextProps.answer
  );
});

interface ReviewQuestionCardProps {
  question: ReadingQuestionWithOptions;
  number: number;
  userAnswerObj?: UserReadingAnswer & {
    reading_questions: {
      explanation: string | null;
      reading_question_answers: ReadingQuestionAnswer[];
    };
  };
  onLocate: (explanation: string | null) => void;
  refCallback: (node: HTMLDivElement | null) => void;
}

export const ReviewQuestionCard = memo(function ReviewQuestionCard({
  question,
  number,
  userAnswerObj,
  onLocate,
  refCallback,
}: ReviewQuestionCardProps) {
  const [isOpen, setIsOpen] = useState(false);

  const userAnswer = userAnswerObj?.user_answer ?? "";
  const isCorrect = userAnswerObj?.is_correct ?? false;
  const isSkipped = !userAnswer || userAnswer.trim() === "";

  const correctAnswer =
    userAnswerObj?.reading_questions?.reading_question_answers?.[0]
      ?.answer_text ?? "";

  const isSummary =
    question.question_type === "summary_completion" ||
    question.question_type === "sentence_completion";
  const isMatching =
    question.question_type === "matching_headings" ||
    question.question_type === "matching_information";
  const isTFNG = question.question_type === "true_false_not_given";

  const options =
    question.reading_question_options.length > 0
      ? question.reading_question_options
      : isTFNG
        ? [
            { id: "opt-true", option_key: "A", option_text: "TRUE", order_index: 0 },
            { id: "opt-false", option_key: "B", option_text: "FALSE", order_index: 1 },
            { id: "opt-notgiven", option_key: "C", option_text: "NOT GIVEN", order_index: 2 },
          ]
        : [];

  const steps = useMemo(() => {
    return parseExplanationSteps(
      userAnswerObj?.reading_questions?.explanation || question.explanation,
    );
  }, [userAnswerObj, question]);

  return (
    <div
      ref={refCallback}
      className={`scroll-mt-24 rounded-2xl border p-5 shadow-sm transition-all duration-300 hover:shadow-md ${
        isCorrect
          ? "border-emerald-100 bg-white"
          : isSkipped
            ? "border-slate-100 bg-white"
            : "border-rose-100 bg-white"
      }`}
    >
      <div className="flex items-start gap-3">
        {isCorrect ? (
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 text-xs font-black shadow-sm">
            {number}
          </span>
        ) : isSkipped ? (
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-500 text-xs font-black shadow-sm">
            {number}
          </span>
        ) : (
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-700 text-xs font-black shadow-sm">
            {number}
          </span>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-3">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
              Câu {number}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  onLocate(
                    userAnswerObj?.reading_questions?.explanation ||
                      question.explanation,
                  )
                }
                title="Xem vị trí dẫn chứng trong bài đọc"
                className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-100 text-amber-700 hover:text-amber-900 transition-all shrink-0 shadow-sm outline-none"
              >
                <MapPin className="w-3.5 h-3.5" />
              </button>
              {isCorrect ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100">
                  <CheckCircle2 className="w-3 h-3 shrink-0 text-emerald-600" /> Đúng rồi! 🍯
                </span>
              ) : isSkipped ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-slate-600 bg-slate-50 px-2.5 py-1 rounded-full border border-slate-200">
                  <HelpCircle className="w-3 h-3 shrink-0 text-slate-500" /> Chưa làm 💤
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-rose-700 bg-rose-50 px-2.5 py-1 rounded-full border border-rose-100">
                  <XCircle className="w-3 h-3 shrink-0 text-rose-600" /> Sai rồi 🐝
                </span>
              )}
            </div>
          </div>

          <p className="mt-2.5 text-[15px] font-semibold leading-relaxed text-slate-800">
            {question.prompt}
          </p>

          <div className="mt-3">
            {isSummary && options.length === 0 ? (
              <div className="space-y-2">
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  <input
                    type="text"
                    disabled
                    value={userAnswer || "—"}
                    className={`h-11 w-full max-w-md rounded-xl border px-4 text-sm font-semibold outline-none ${
                      isCorrect
                        ? "border-emerald-200 bg-emerald-50/30 text-emerald-800"
                        : isSkipped
                          ? "border-slate-200 bg-slate-50/50 text-slate-500"
                          : "border-rose-200 bg-rose-50/30 text-rose-800"
                    }`}
                  />
                  {!isCorrect && !isSkipped && (
                    <span className="text-xs font-bold text-rose-600">
                      Sai rồi ✗
                    </span>
                  )}
                  {isCorrect && (
                    <span className="text-xs font-bold text-emerald-600">
                      Đúng rồi ✓
                    </span>
                  )}
                </div>
                <p className="text-xs font-bold text-slate-500">
                  Đáp án đúng:{" "}
                  <span className="text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-100 uppercase font-black">
                    {correctAnswer}
                  </span>
                </p>
              </div>
            ) : isMatching || (isSummary && options.length > 0) ? (
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <div
                    className={`flex items-center justify-between h-11 w-full max-w-md rounded-xl border px-4 text-sm font-semibold ${
                      isCorrect
                        ? "border-emerald-200 bg-emerald-50/30 text-emerald-800"
                        : isSkipped
                          ? "border-slate-200 bg-slate-50/50 text-slate-500"
                          : "border-rose-200 bg-rose-50/30 text-rose-800"
                    }`}
                  >
                    <span className="truncate">
                      {userAnswer
                        ? `${userAnswer}. ${options.find((o) => o.option_key.toLowerCase() === userAnswer.toLowerCase())?.option_text || ""}`
                        : "—"}
                    </span>
                    <span className="font-black">
                      {isCorrect ? "✓" : isSkipped ? "" : "✗"}
                    </span>
                  </div>
                </div>
                {!isCorrect && (
                  <p className="text-xs font-bold text-slate-500">
                    Đáp án đúng:{" "}
                    <span className="text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-100 font-black uppercase">
                      {correctAnswer}{" "}
                      {options.find(
                        (o) =>
                          o.option_key.toLowerCase() ===
                          correctAnswer.toLowerCase(),
                      )?.option_text
                        ? `(${
                            options.find(
                              (o) =>
                                o.option_key.toLowerCase() ===
                                correctAnswer.toLowerCase(),
                            )?.option_text
                          })`
                        : ""}
                    </span>
                  </p>
                )}
              </div>
            ) : isTFNG ? (
              <div className="flex flex-wrap gap-2.5">
                {options.map((option) => {
                  const isOptionCorrect =
                    option.option_key.toLowerCase() ===
                    correctAnswer.toLowerCase();
                  const isOptionSelected =
                    option.option_key.toLowerCase() ===
                    userAnswer.toLowerCase();

                  let borderStyle = "border-slate-200 bg-white text-slate-400";
                  let icon = null;

                  if (isOptionCorrect) {
                    borderStyle =
                      "border-emerald-400 bg-emerald-50 text-emerald-800 font-extrabold shadow-sm";
                    icon = (
                      <span className="ml-1.5 text-emerald-600 font-black">
                        ✓
                      </span>
                    );
                  } else if (isOptionSelected) {
                    borderStyle =
                      "border-rose-400 bg-rose-50 text-rose-800 font-extrabold shadow-sm";
                    icon = (
                      <span className="ml-1.5 text-rose-600 font-black">✗</span>
                    );
                  }

                  return (
                    <div
                      key={option.id}
                      className={`inline-flex items-center px-5 py-2.5 rounded-xl text-xs border transition-all duration-300 ${borderStyle}`}
                    >
                      <span>{option.option_text}</span>
                      {icon}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-2">
                {options.map((option) => {
                  const isOptionCorrect = option.option_key === correctAnswer;
                  const isOptionSelected = option.option_key === userAnswer;

                  let borderStyle = "border-slate-100 bg-white text-slate-700";
                  let badge = null;

                  if (isOptionCorrect) {
                    borderStyle =
                      "border-emerald-300 bg-emerald-50/35 text-emerald-950 font-medium";
                    badge = (
                      <span className="ml-auto flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-emerald-200 bg-white text-xs font-black text-emerald-600 shadow-sm">
                        ✓
                      </span>
                    );
                  } else if (isOptionSelected && !isCorrect) {
                    borderStyle = "border-rose-300 bg-rose-50/20 text-rose-950";
                    badge = (
                      <span className="ml-auto flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-rose-200 bg-white text-xs font-black text-rose-600 shadow-sm">
                        ✗
                      </span>
                    );
                  }

                  return (
                    <div
                      key={option.id}
                      className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${borderStyle}`}
                    >
                      <div className="flex items-start gap-3">
                        <input
                          type="radio"
                          disabled
                          checked={isOptionSelected}
                          className={`mt-0.5 h-4 w-4 shrink-0 ${isOptionCorrect ? "accent-emerald-500" : "accent-rose-500"}`}
                        />
                        <span className="leading-tight">
                          <strong className="mr-2 font-sans font-bold text-amber-800">{option.option_key}</strong>
                          {option.option_text !== option.option_key &&
                            option.option_text}
                        </span>
                      </div>
                      {badge}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="mt-4 border-t border-slate-100 pt-4">
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200/60 px-4 py-2.5 rounded-xl transition-all outline-none"
              >
                Giải thích của StudyBee 📖
                {isOpen ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>

              <button
                type="button"
                onClick={() =>
                  onLocate(
                    userAnswerObj?.reading_questions?.explanation ||
                      question.explanation,
                  )
                }
                className="flex items-center gap-1.5 text-xs font-bold text-amber-800 hover:text-amber-900 bg-amber-50 hover:bg-amber-100/60 border border-amber-100/60 px-4 py-2.5 rounded-xl transition-all outline-none"
              >
                Xem vị trí bài đọc 🔍
              </button>
            </div>

            {isOpen && (
              <div className="mt-3 bg-[#FFFDF7] border border-amber-200/50 rounded-2xl p-5 text-sm text-gray-700 space-y-4 shadow-inner">
                <div className="flex items-center gap-2 border-b border-amber-100/50 pb-2 mb-1">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span className="font-extrabold text-[11px] text-amber-800 uppercase tracking-wider">
                    Hướng dẫn giải chi tiết
                  </span>
                </div>
                {steps.map((step, idx) => (
                  <div key={idx} className="space-y-1.5">
                    <h5 className="font-bold text-xs text-slate-800 flex items-center gap-1.5">
                      <span className="inline-flex w-1.5 h-1.5 rounded-full bg-amber-400" />
                      {step.title}
                    </h5>
                    <p className="pl-3.5 text-xs leading-relaxed text-slate-600 whitespace-pre-line">
                      {step.content}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}, (prevProps, nextProps) => {
  return (
    prevProps.question.id === nextProps.question.id &&
    prevProps.number === nextProps.number &&
    prevProps.userAnswerObj?.user_answer === nextProps.userAnswerObj?.user_answer &&
    prevProps.userAnswerObj?.is_correct === nextProps.userAnswerObj?.is_correct
  );
});
