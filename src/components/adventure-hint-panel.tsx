"use client";

import { ActionButton } from "@seed-design/react";
import type { HintRevealMode, HintTopicView } from "@/api/types";
import { getMessages } from "@/i18n";
import { renderLoadingLabel } from "./loading-label";

interface AdventureHintPanelProps {
  topics: readonly HintTopicView[];
  activeTopic: HintTopicView;
  referenceUrl: string;
  isMutating: boolean;
  pendingMode: HintRevealMode | null;
  onSelectTopic: (topicId: string) => void;
  onReveal: (mode: HintRevealMode, topicId: string) => void;
}

export function AdventureHintPanel({
  topics,
  activeTopic,
  referenceUrl,
  isMutating,
  pendingMode,
  onSelectTopic,
  onReveal,
}: AdventureHintPanelProps) {
  const t = getMessages();
  const isNextLoading = pendingMode === "next";
  const isAllLoading = pendingMode === "all";
  const allHintsRevealed = !activeTopic.hasMoreHints && activeTopic.revealedHints.length > 0;

  return (
    <div className="zhp-hint-enter mb-x4 rounded-r3 border border-stroke-neutral-muted bg-bg-neutral-muted p-x4">
      {topics.length > 1 && (
        <div className="mb-x3">
          <p className="mb-x2 t2-bold text-fg-neutral-muted">{t.guide.chooseHintTopic}</p>
          <div
            role="group"
            aria-label={t.guide.chooseHintTopic}
            className="flex flex-wrap gap-x2"
          >
            {topics.map((topic) => {
              const isSelected = topic.id === activeTopic.id;
              return (
                <button
                  key={topic.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onSelectTopic(topic.id)}
                  className={
                    isSelected
                      ? "min-h-9 rounded-full border border-stroke-brand-solid bg-bg-brand-weak px-x3 py-x1 t2-bold text-fg-brand-contrast"
                      : "min-h-9 rounded-full border border-stroke-neutral-muted bg-bg-layer-default px-x3 py-x1 t2-regular text-fg-neutral-muted"
                  }
                >
                  {topic.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="mb-x3 flex items-center gap-x2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/assets/zelda/hint-fairy.webp"
          alt=""
          width={32}
          height={32}
          decoding="async"
          className="h-8 w-8 shrink-0 rounded-r2 object-cover"
        />
        <p className="t3-bold text-fg-neutral">{activeTopic.question}</p>
      </div>

      {activeTopic.revealedHints.length > 0 && (
        <ol className="mb-x3 flex flex-col gap-x2" aria-live="polite">
          {activeTopic.revealedHints.map((hint) => {
            const lines = hint.text
              .split("\n")
              .map((line) => line.trim())
              .filter(Boolean);
            let stepNumber = 0;

            return (
              <li
                key={hint.id}
                className={
                  hint.isSolution
                    ? "zhp-hint-enter rounded-r3 bg-bg-warning-weak p-x3"
                    : "zhp-hint-enter rounded-r3 bg-bg-layer-default p-x3"
                }
              >
                <p
                  className={
                    hint.isSolution
                      ? "mb-x1_5 t2-bold text-fg-warning-contrast"
                      : "mb-x1_5 t2-bold text-fg-informative"
                  }
                >
                  {hint.label}
                </p>
                {lines.length > 1 ? (
                  <ol className="flex flex-col gap-x1_5">
                    {lines.map((line, index) => {
                      const isTip = line.startsWith("팁:");
                      const body = isTip ? line.slice(2).trim() : line;
                      if (!isTip) stepNumber += 1;

                      return (
                        <li key={index} className="flex items-start gap-x2">
                          <span
                            aria-hidden="true"
                            className={
                              isTip
                                ? "mt-0.5 inline-flex shrink-0 items-center justify-center rounded-full bg-bg-brand-weak px-x1_5 py-0.5 t1-bold text-fg-brand-contrast"
                                : hint.isSolution
                                  ? "mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-bg-layer-default t1-bold text-fg-warning-contrast"
                                  : "mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-bg-informative-weak t1-bold text-fg-informative-contrast"
                            }
                          >
                            {isTip ? "팁" : stepNumber}
                          </span>
                          <span className="t3-regular text-fg-neutral">{body}</span>
                        </li>
                      );
                    })}
                  </ol>
                ) : (
                  <p className="t3-regular text-fg-neutral">{hint.text}</p>
                )}
              </li>
            );
          })}
        </ol>
      )}

      {activeTopic.hasMoreHints && activeTopic.nextHintLevel && (
        <div className="flex flex-wrap gap-x2">
          <ActionButton
            variant="brandSolid"
            size="small"
            loading={isNextLoading}
            disabled={isMutating}
            onClick={() => onReveal("next", activeTopic.id)}
          >
            {renderLoadingLabel(
              isNextLoading,
              activeTopic.nextHintLevel === 1
                ? t.guide.nextHint1
                : activeTopic.nextHintLevel === 2
                  ? t.guide.nextHint2
                  : t.guide.showSolution,
            )}
          </ActionButton>
          {activeTopic.nextHintLevel < 3 && (
            <ActionButton
              variant="neutralWeak"
              size="small"
              loading={isAllLoading}
              disabled={isMutating}
              onClick={() => onReveal("all", activeTopic.id)}
            >
              {renderLoadingLabel(isAllLoading, t.guide.solveNow)}
            </ActionButton>
          )}
        </div>
      )}

      {allHintsRevealed && (
        <a
          href={referenceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-11 items-center justify-between gap-x2 rounded-r3 border border-stroke-neutral-muted bg-bg-layer-default px-x4 py-x2 t2-bold text-fg-brand-contrast"
        >
          <span className="t2-regular text-fg-neutral-muted">{t.guide.referenceHintCaption}</span>
          <span className="shrink-0">{t.guide.referenceLabel}</span>
        </a>
      )}
    </div>
  );
}
