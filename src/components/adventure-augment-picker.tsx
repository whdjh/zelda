"use client";

import { ActionButton } from "@seed-design/react";
import type { CardCategory, ChoiceCardView } from "@/api/types";
import { getMessages } from "@/i18n";
import { renderLoadingLabel } from "./loading-label";

interface AdventureAugmentPickerProps {
  choices: readonly ChoiceCardView[];
  selectedId: string | null;
  canShuffle: boolean;
  isMutating: boolean;
  isShuffling: boolean;
  isConfirming: boolean;
  onSelectCard: (cardId: string) => void;
  onShuffle: () => void;
  onConfirm: () => void;
  onBackToGuide: () => void;
}

const AUGMENT_TONE: Record<
  CardCategory,
  {
    stripe: string;
    pedestal: string;
    pill: string;
    selectedCard: string;
    selectedPill: string;
  }
> = {
  main: {
    stripe: "bg-bg-brand-solid",
    pedestal: "bg-bg-brand-weak border-stroke-brand-weak",
    pill: "bg-bg-brand-weak text-fg-brand-contrast",
    selectedCard: "border-stroke-brand-solid bg-bg-brand-weak shadow-md sm:-translate-y-1",
    selectedPill: "bg-bg-brand-solid text-fg-on-brand-solid",
  },
  safety: {
    stripe: "bg-fg-warning",
    pedestal: "bg-bg-warning-weak border-stroke-neutral-muted",
    pill: "bg-bg-warning-weak text-fg-warning-contrast",
    selectedCard: "border-fg-warning bg-bg-warning-weak shadow-md sm:-translate-y-1",
    selectedPill: "bg-fg-warning text-fg-on-brand-solid",
  },
  utility: {
    stripe: "bg-fg-informative",
    pedestal: "bg-bg-informative-weak border-stroke-neutral-muted",
    pill: "bg-bg-informative-weak text-fg-informative-contrast",
    selectedCard: "border-fg-informative bg-bg-informative-weak shadow-md sm:-translate-y-1",
    selectedPill: "bg-fg-informative text-fg-on-brand-solid",
  },
};

export function AdventureAugmentPicker({
  choices,
  selectedId,
  canShuffle,
  isMutating,
  isShuffling,
  isConfirming,
  onSelectCard,
  onShuffle,
  onConfirm,
  onBackToGuide,
}: AdventureAugmentPickerProps) {
  const t = getMessages();
  const selectedChoice = choices.find((choice) => choice.id === selectedId) ?? null;

  return (
    <section className="flex flex-1 flex-col rounded-r4 border border-stroke-neutral-muted bg-bg-layer-default p-x5">
      <div className="mb-x4 flex items-start justify-between gap-x3">
        <div>
          <h1 className="t6-bold text-fg-neutral">{t.guide.chooseBranchTitle}</h1>
          <p className="mt-x1 t3-regular text-fg-neutral-muted">{t.guide.augmentSubtitle}</p>
        </div>
        <button
          type="button"
          disabled={isMutating}
          onClick={onBackToGuide}
          className="shrink-0 rounded-r2 bg-bg-neutral-muted px-x3 py-x2 t2-bold text-fg-neutral-muted"
        >
          {t.guide.augmentBackToGuide}
        </button>
      </div>

      <div
        role="radiogroup"
        aria-label={t.guide.chooseBranchTitle}
        className="grid flex-1 grid-cols-1 content-center gap-x3 sm:grid-cols-3 sm:content-stretch"
      >
        {choices.map((choice) => {
          const isSelected = choice.id === selectedId;
          const tone = AUGMENT_TONE[choice.category];
          const categoryLabel = t.guide.categoryLabels[choice.category];

          return (
            <button
              key={choice.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={isMutating}
              onClick={() => onSelectCard(choice.id)}
              className={`group flex flex-col overflow-hidden rounded-r4 border-2 text-left transition-all sm:text-center ${
                isSelected
                  ? tone.selectedCard
                  : "border-stroke-neutral-muted bg-bg-layer-default hover:border-stroke-neutral-subtle hover:bg-bg-neutral-muted"
              }`}
            >
              <div className={`h-1.5 w-full shrink-0 ${tone.stripe}`} />

              <div className="flex flex-1 flex-row items-center gap-x3 p-x4 sm:flex-col sm:justify-between sm:gap-x3 sm:px-x4 sm:py-x5">
                <div className="flex flex-col items-center gap-x2 sm:w-full">
                  <span
                    className={`hidden rounded-full px-x3 py-x1 t1-bold sm:inline-block ${
                      isSelected ? tone.selectedPill : tone.pill
                    }`}
                  >
                    {categoryLabel}
                  </span>

                  <div
                    className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-r4 border p-x1 sm:mt-x2 sm:h-20 sm:w-20 ${tone.pedestal}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={choice.icon}
                      alt=""
                      width={80}
                      height={80}
                      decoding="async"
                      className="h-full w-full rounded-r3 object-cover"
                    />
                  </div>
                </div>

                <div className="min-w-0 flex-1 sm:flex sm:w-full sm:flex-col sm:items-center">
                  <div className="mb-x1 flex flex-wrap items-center gap-x2 sm:justify-center">
                    <span
                      className={`inline-block rounded-full px-x2 py-0.5 t1-bold sm:hidden ${
                        isSelected ? tone.selectedPill : tone.pill
                      }`}
                    >
                      {categoryLabel}
                    </span>
                    <span className="t1-regular text-fg-neutral-muted">{choice.badge}</span>
                    {isSelected && (
                      <span className="inline-block t1-bold text-fg-brand-contrast sm:hidden">
                        · {t.guide.augmentSelectedBadge}
                      </span>
                    )}
                  </div>

                  <p className="t4-bold text-fg-neutral">{choice.title}</p>
                  <p className="mt-x1 line-clamp-2 t2-regular text-fg-neutral-muted sm:line-clamp-3">
                    {choice.description}
                  </p>
                </div>

                <div className="hidden w-full pt-x2 sm:block">
                  <span
                    className={`inline-flex w-full items-center justify-center rounded-r3 px-x3 py-x2 t2-bold ${
                      isSelected
                        ? tone.selectedPill
                        : "bg-bg-neutral-muted text-fg-neutral-muted"
                    }`}
                  >
                    {isSelected ? t.guide.augmentSelectedBadge : t.guide.augmentSelectPrompt}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-x4 flex gap-x2 pt-x2">
        {canShuffle && (
          <ActionButton
            variant="neutralWeak"
            size="large"
            loading={isShuffling}
            disabled={isMutating}
            onClick={onShuffle}
          >
            {renderLoadingLabel(isShuffling, t.guide.shuffleChoices)}
          </ActionButton>
        )}
        <ActionButton
          variant="brandSolid"
          size="large"
          className="flex-1"
          loading={isConfirming}
          disabled={!selectedChoice || isMutating}
          onClick={onConfirm}
        >
          {renderLoadingLabel(
            isConfirming,
            selectedChoice
              ? `${selectedChoice.title} · ${t.guide.augmentConfirmSelected}`
              : t.guide.augmentConfirmEmpty,
          )}
        </ActionButton>
      </div>
    </section>
  );
}
