"use client";

import React from "react";
import type { ReadingPassageDetail, Annotation } from "@/lib/reading.types";

interface PassageContentProps {
  passage: ReadingPassageDetail;
  annotations: Annotation[];
  highlightedSectionId?: string | null;
}

export const PassageContent = React.memo(function PassageContent({
  passage,
  annotations,
  highlightedSectionId,
}: PassageContentProps) {
  let wordIndex = -1;

  return passage.reading_passage_sections.map((section) => {
    const isSectionHighlighted = section.id === highlightedSectionId;
    return (
      <p
        key={section.id}
        data-section-id={section.id}
        className={`font-serif text-[16px] leading-[1.9] text-gray-800 transition-colors duration-500 rounded-xl px-4 py-2.5 mb-5 border border-transparent ${
          isSectionHighlighted
            ? "bg-amber-50/70 border-amber-300 ring-4 ring-amber-300/15 animate-pulse-subtle"
            : ""
        }`}
      >
        <strong className="mr-1.5 font-sans font-bold text-gray-900">{section.label}.</strong>

        {Array.from(section.content.matchAll(/\S+\s*/g)).map(
          ([token], tokenIndex) => {
            wordIndex += 1;
            const currentIndex = wordIndex;
            const matching = [...annotations]
              .reverse()
              .find(
                (annotation) =>
                  currentIndex >= annotation.start &&
                  currentIndex <= annotation.end,
              );

            return (
              <span
                key={`${section.id}-${tokenIndex}`}
                data-word-index={currentIndex}
                data-annotation-id={matching?.id}
                className={
                  matching?.type === "note"
                    ? "bg-amber-100/60 underline decoration-amber-500 decoration-dotted decoration-2 underline-offset-4"
                    : matching?.type === "highlight"
                      ? "bg-yellow-200"
                      : undefined
                }
              >
                {token}
              </span>
            );
          },
        )}
      </p>
    );
  });
});
