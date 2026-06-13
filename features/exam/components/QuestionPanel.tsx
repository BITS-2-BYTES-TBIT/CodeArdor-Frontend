"use client";

import { useMemo } from "react";
import { Question } from "@/types/exam";
import hljs from "highlight.js";

interface QuestionPanelProps {
  question: Question;
  currentIdx: number;
  totalQuestions: number;
  localAnswers: Record<string, number>;
  selectedLanguage: string;
  onSelectLanguage: (lang: string) => void;
  onSelectOption: (optionIdx: number) => void;
}

export default function QuestionPanel({
  question,
  currentIdx,
  totalQuestions,
  localAnswers,
  selectedLanguage,
  onSelectLanguage,
  onSelectOption,
}: QuestionPanelProps) {
  const isSelected = (idx: number) => localAnswers[question.id] === idx;

  const codeVariant = useMemo(() => {
    if (!question.variants) return null;
    const languages = Object.keys(question.variants);
    const activeLang = languages.includes(selectedLanguage) ? selectedLanguage : languages[0];
    const snippet = question.variants[activeLang];
    if (!snippet) return null;

    let highlighted = snippet;
    try { highlighted = hljs.highlight(snippet, { language: activeLang }).value; } catch { /* fallback */ }

    return (
      <div className="flex flex-col gap-2">
        <div className="flex gap-2 border-b border-base-300 pb-2">
          {languages.map((lang) => (
            <span
              key={lang}
              onClick={() => onSelectLanguage(lang)}
              className={`badge badge-sm font-mono cursor-pointer capitalize font-bold tracking-wider ${
                activeLang === lang ? "badge-primary" : "badge-ghost hover:badge-neutral"
              }`}
            >
              {lang}
            </span>
          ))}
        </div>
        <pre className="bg-base-300 p-4 rounded-xl border border-base-content/5 overflow-x-auto font-mono text-xs max-h-64 leading-relaxed">
          <code dangerouslySetInnerHTML={{ __html: highlighted }} />
        </pre>
      </div>
    );
  }, [question, selectedLanguage, onSelectLanguage]);

  return (
    <div className="flex flex-col gap-5 max-w-4xl mx-auto w-full select-none">
      {/* Section + progress */}
      <div className="flex justify-between items-center gap-2">
        <span className="badge badge-primary badge-outline badge-sm font-mono font-bold tracking-widest uppercase">
          Section: {question.section}
        </span>
        <span className="text-xs font-mono text-base-content/40">
          Question {currentIdx + 1} of {totalQuestions}
        </span>
      </div>

      {/* Question text */}
      <div className="font-heading text-base font-semibold leading-relaxed text-base-content">
        {question.questionText}
      </div>

      {/* Code variant */}
      {codeVariant}

      {/* Options */}
      <div className="flex flex-col gap-3 pt-1">
        {question.options.map((opt, oIdx) => {
          const selected = isSelected(oIdx);
          const letter = String.fromCharCode(65 + oIdx);
          return (
            <label
              key={oIdx}
              onClick={() => onSelectOption(oIdx)}
              className={`flex items-center gap-4 px-5 py-4 rounded-xl border cursor-pointer transition-all duration-200 ${
                selected
                  ? "border-primary bg-primary/5 text-base-content"
                  : "border-base-300 bg-base-200 hover:bg-base-300 text-base-content/80"
              }`}
            >
              <input
                type="radio"
                name={`question-${question.id}`}
                className="radio radio-primary radio-sm shrink-0"
                checked={selected}
                onChange={() => onSelectOption(oIdx)}
              />
              <span className={`badge badge-sm font-mono font-bold shrink-0 ${
                selected ? "badge-primary text-primary-content" : "badge-neutral"
              }`}>
                {letter}
              </span>
              <span className="text-xs md:text-sm font-medium leading-relaxed whitespace-normal break-words">
                {opt.text}
              </span>
            </label>
          );
        })}
      </div>
    </div>
  );
}
