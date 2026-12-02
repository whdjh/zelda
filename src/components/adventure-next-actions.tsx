"use client";

import { ActionButton, ProgressCircle } from "@seed-design/react";
import type { ChoiceCardView } from "@/api/types";
import { getMessages } from "@/i18n";
import { renderLoadingLabel } from "./loading-label";

interface AdventureNextActionsProps {
  nextChoices: readonly ChoiceCardView[];
  isEnding: boolean;
  hasHints: boolean;
  hintOpen: boolean;
  canShuffle: boolean;
  isMutating: boolean;
  pendingChoiceId: string | null;
  isShuffling: boolean;
  onToggleHint: () => void;
  onShuffle: () => void;
  onSelectNext: (nextCardId: string) => void;
}

export function AdventureNextActions({
  nextChoices,
  isEnding,
  hasHints,
  hintOpen,
  canShuffle,
  isMutating,
  pendingChoiceId,
  isShuffling,
  onToggleHint,
  onShuffle,
  onSelectNext,
}: AdventureNextActionsProps) {
  const t = getMessages();
  const singleNext = nextChoices.length === 1 ? nextChoices[0] : undefined;

  if (nextChoices.length > 1) {
    return (
      <div className="flex flex-col gap-x2">
        <div className="flex items-center justify-between gap-x2">
          <p className="t3-bold text-fg-neutral">{t.guide.chooseBranchTitle}</p>
          <div className="flex items-center gap-x2">
            {canShuffle && (
              <ActionButton
                variant="neutralWeak"
                size="small"
                loading={isShuffling}
                disabled={isMutating}
                onClick={onShuffle}
              >
                {renderLoadingLabel(isShuffling, t.guide.shuffleChoices)}
              </ActionButton>
            )}
            {hasHints && (
              <ActionButton variant="neutralWeak" size="small" onClick={onToggleHint}>
                {hintOpen ? t.guide.closeHint : t.guide.openHint}
              </ActionButton>
            )}
          </div>
        </div>
        {nextChoices.map((choice) => {
          const isChoiceLoading = pendingChoiceId === choice.id;
          return (
            <button
              key={choice.id}
              type="button"
              disabled={isMutating}
              aria-busy={isChoiceLoading}
              onClick={() => onSelectNext(choice.id)}
              className={
                isChoiceLoading
                  ? "flex items-center gap-x3 rounded-r3 border border-stroke-brand-solid bg-bg-brand-weak p-x3 text-left"
                  : "flex items-center gap-x3 rounded-r3 border border-stroke-neutral-muted bg-bg-layer-default p-x3 text-left"
              }
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={choice.icon}
                alt=""
                className="h-11 w-11 shrink-0 rounded-r2 object-cover"
              />
              <div className="min-w-0 flex-1">
                <span
                  className={
                    choice.category === "safety"
                      ? "t1-bold text-fg-warning-contrast"
                      : choice.category === "utility"
                        ? "t1-bold text-fg-informative"
                        : "t1-bold text-fg-brand-contrast"
                  }
                >
                  {choice.badge}
                </span>
                <p className="t4-bold text-fg-neutral">{choice.title}</p>
                <p className="truncate t2-regular text-fg-neutral-muted">
                  {choice.description}
                </p>
              </div>
              {isChoiceLoading && (
                <ProgressCircle.Root
                  size="24"
                  tone="brand"
                  aria-hidden="true"
                  className="shrink-0"
                >
                  <ProgressCircle.Track />
                  <ProgressCircle.Range />
                </ProgressCircle.Root>
              )}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className="flex gap-x2">
      {hasHints && (
        <ActionButton
          variant="neutralWeak"
          size="large"
          className="flex-1"
          onClick={onToggleHint}
        >
          {hintOpen ? t.guide.closeHint : t.guide.openHint}
        </ActionButton>
      )}
      {singleNext ? (
        <ActionButton
          variant="brandSolid"
          size="large"
          className="flex-1"
          loading={pendingChoiceId === singleNext.id}
          disabled={isMutating}
          onClick={() => onSelectNext(singleNext.id)}
        >
          {renderLoadingLabel(pendingChoiceId === singleNext.id, t.guide.completeNext)}
        </ActionButton>
      ) : isEnding ? (
        <p className="flex flex-1 items-center justify-center rounded-r3 bg-bg-warning-weak px-x4 py-x3 t3-bold text-fg-warning-contrast">
          {t.guide.endingComplete}
        </p>
      ) : (
        <p className="flex flex-1 items-center justify-center rounded-r3 bg-bg-neutral-muted px-x4 py-x3 t3-regular text-fg-neutral-muted">
          {t.guide.nextPending}
        </p>
      )}
    </div>
  );
}
