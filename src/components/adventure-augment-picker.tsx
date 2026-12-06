"use client";

import { ActionButton, ProgressCircle } from "@seed-design/react";
import type { CSSProperties } from "react";
import type { CardCategory, ChoiceCardView } from "@/api/types";
import { getMessages } from "@/i18n";
import { renderLoadingLabel } from "./loading-label";

interface AdventureAugmentPickerProps {
  choices: readonly ChoiceCardView[];
  shuffleRound: number;
  pendingChoiceId: string | null;
  canShuffle: boolean;
  isMutating: boolean;
  isShuffling: boolean;
  onPickCard: (cardId: string) => void;
  onShuffle: () => void;
  onBackToGuide: () => void;
}

const CARD_TONE: Record<
  CardCategory,
  {
    suit: string;
    border: string;
    artWindow: string;
    pill: string;
    activeBg: string;
    activeBorder: string;
    activePill: string;
  }
> = {
  main: {
    suit: "◆",
    border: "border-stroke-brand-weak",
    artWindow:
      "bg-[radial-gradient(circle_at_50%_35%,#ffffff_0%,#ebf6f0_72%,#d6ede0_100%)] border-stroke-brand-weak",
    pill: "bg-bg-brand-weak text-fg-brand-contrast",
    activeBg: "bg-bg-brand-weak",
    activeBorder: "border-stroke-brand-solid shadow-lg sm:-translate-y-1.5",
    activePill: "bg-bg-brand-solid text-fg-on-brand-solid",
  },
  safety: {
    suit: "✦",
    border: "border-[#e5cf94]",
    artWindow:
      "bg-[radial-gradient(circle_at_50%_35%,#ffffff_0%,#fdf6e3_72%,#f5e4b5_100%)] border-[#e5cf94]",
    pill: "bg-bg-warning-weak text-fg-warning-contrast",
    activeBg: "bg-bg-warning-weak",
    activeBorder: "border-fg-warning shadow-lg sm:-translate-y-1.5",
    activePill: "bg-fg-warning text-fg-on-brand-solid",
  },
  utility: {
    suit: "♪",
    border: "border-[#bdd4f7]",
    artWindow:
      "bg-[radial-gradient(circle_at_50%_35%,#ffffff_0%,#edf4ff_72%,#d7e7ff_100%)] border-[#bdd4f7]",
    pill: "bg-bg-informative-weak text-fg-informative-contrast",
    activeBg: "bg-bg-informative-weak",
    activeBorder: "border-fg-informative shadow-lg sm:-translate-y-1.5",
    activePill: "bg-fg-informative text-fg-on-brand-solid",
  },
};

const DEAL_CLASSES = ["zhp-deck-deal-0", "zhp-deck-deal-1", "zhp-deck-deal-2"] as const;
const GATHER_CLASSES = ["zhp-deck-gather-0", "zhp-deck-gather-1", "zhp-deck-gather-2"] as const;
const FAN_CLASSES = ["zhp-deck-fan-0", "zhp-deck-fan-1", "zhp-deck-fan-2"] as const;

const CARD_SPINNER_STYLE = {
  "--size": "14px",
  "--thickness": "2px",
} as CSSProperties;

const PILL_SPINNER_STYLE = {
  "--size": "11px",
  "--thickness": "1.75px",
} as CSSProperties;

export function AdventureAugmentPicker({
  choices,
  shuffleRound,
  pendingChoiceId,
  canShuffle,
  isMutating,
  isShuffling,
  onPickCard,
  onShuffle,
  onBackToGuide,
}: AdventureAugmentPickerProps) {
  const t = getMessages();

  return (
    <section className="zhp-stage-enter flex flex-1 flex-col rounded-r4 border border-stroke-neutral-muted bg-bg-layer-default p-x5">
      <div className="mb-x4 flex items-start justify-between gap-x3">
        <div>
          <h1 className="t6-bold text-fg-neutral">{t.guide.chooseBranchTitle}</h1>
          <p className="mt-x1 t3-regular text-fg-neutral-muted">{t.guide.augmentSubtitle}</p>
        </div>
        <button
          type="button"
          disabled={isMutating}
          onClick={onBackToGuide}
          className="shrink-0 rounded-r2 bg-bg-neutral-muted px-x3 py-x2 t2-bold text-fg-neutral-muted transition-transform active:scale-95"
        >
          {t.guide.augmentBackToGuide}
        </button>
      </div>

      <div
        role="group"
        aria-label={t.guide.chooseBranchTitle}
        className="grid flex-1 grid-cols-1 content-center gap-x3 sm:grid-cols-3 sm:content-stretch"
      >
        {choices.map((choice, index) => {
          const isPicking = pendingChoiceId === choice.id;
          const isRecommended = index === 0;
          const tone = CARD_TONE[choice.category];
          const categoryLabel = t.guide.categoryLabels[choice.category];
          const slotIndex = Math.min(index, 2);
          const motionClass = isShuffling
            ? GATHER_CLASSES[slotIndex]
            : shuffleRound > 0
              ? FAN_CLASSES[slotIndex]
              : DEAL_CLASSES[slotIndex];

          const cardFrontContent = (
            <button
              type="button"
              aria-busy={isPicking}
              disabled={isMutating}
              onClick={() => onPickCard(choice.id)}
              className={`group flex h-full w-full flex-col p-[7px] text-left transition-transform duration-150 ease-out active:scale-[0.985] sm:min-h-[340px] sm:text-center ${
                isRecommended
                  ? `zhp-recommended-inner ${
                      isPicking
                        ? tone.activeBg
                        : "bg-bg-layer-default hover:bg-bg-neutral-muted"
                    }`
                  : `zhp-playing-card rounded-[18px] border-2 ${
                      isPicking
                        ? `${tone.activeBg} ${tone.activeBorder}`
                        : `${tone.border} bg-bg-layer-default hover:border-stroke-neutral-subtle hover:bg-bg-neutral-muted sm:hover:-translate-y-1`
                    }`
              }`}
            >
              {/* 실제 수집 카드 안쪽 이중 프레임 */}
              <div className="zhp-playing-card-inner flex flex-1 flex-row items-center gap-x3 rounded-[12px] p-x3 sm:flex-col sm:justify-between sm:gap-x2 sm:p-x3">
                {/* 데스크톱 카드 상단 좌/우 코너 마크 */}
                <div className="hidden w-full items-center justify-between gap-x1 sm:flex">
                  <span
                    className={`inline-flex items-center gap-x1 rounded-full px-x2 py-0.5 t1-bold ${
                      isPicking ? tone.activePill : tone.pill
                    }`}
                  >
                    <span aria-hidden="true">{tone.suit}</span>
                    <span>{categoryLabel}</span>
                  </span>
                  {isRecommended ? (
                    <span className="rounded-full bg-bg-warning-weak px-x2 py-0.5 t1-bold text-fg-warning-contrast">
                      ★ {t.guide.recommendedTag}
                    </span>
                  ) : (
                    <span className="t1-bold text-fg-neutral-subtle" aria-hidden="true">
                      {tone.suit}
                    </span>
                  )}
                </div>

                {/* 중앙 일러스트 윈도우 */}
                <div
                  className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-r3 border p-x2 shadow-inner transition-transform duration-150 group-hover:scale-[1.03] sm:h-28 sm:w-full sm:rounded-r3 ${tone.artWindow}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={choice.icon}
                    alt=""
                    width={84}
                    height={84}
                    decoding="async"
                    className="h-12 w-12 rounded-r2 object-cover drop-shadow-sm sm:h-20 sm:w-20 sm:rounded-r3"
                  />
                </div>

                {/* 카드 타이틀 & 설명 텍스트 박스 */}
                <div className="min-w-0 flex-1 sm:flex sm:w-full sm:flex-col sm:items-center sm:rounded-r2 sm:bg-bg-layer-default/80 sm:px-x2 sm:py-x2">
                  <div className="mb-x1 flex flex-wrap items-center gap-x1 sm:justify-center">
                    {isRecommended && (
                      <span className="inline-block rounded-full bg-bg-warning-weak px-x2 py-0.5 t1-bold text-fg-warning-contrast sm:hidden">
                        ★ {t.guide.recommendedTag}
                      </span>
                    )}
                    <span
                      className={`inline-flex items-center gap-x1 rounded-full px-x2 py-0.5 t1-bold sm:hidden ${
                        isPicking ? tone.activePill : tone.pill
                      }`}
                    >
                      {isPicking ? (
                        <ProgressCircle.Root
                          size="inherit"
                          tone="inherit"
                          style={PILL_SPINNER_STYLE}
                          aria-hidden="true"
                        >
                          <ProgressCircle.Track />
                          <ProgressCircle.Range />
                        </ProgressCircle.Root>
                      ) : (
                        <span aria-hidden="true">{tone.suit}</span>
                      )}
                      <span>{categoryLabel}</span>
                    </span>
                    <span className="t1-regular text-fg-neutral-muted">{choice.badge}</span>
                  </div>

                  <p className="t4-bold text-fg-neutral">{choice.title}</p>
                  <p className="mt-x1 line-clamp-2 t2-regular text-fg-neutral-muted sm:line-clamp-3">
                    {choice.description}
                  </p>
                </div>

                {/* 데스크톱 하단 선택 바 */}
                <div className="hidden w-full items-center justify-between gap-x2 border-t border-stroke-neutral-muted pt-x2 sm:flex">
                  <span
                    className={`inline-flex flex-1 items-center justify-center gap-x1.5 rounded-r2 px-x2 py-x1 t2-bold transition-colors ${
                      isPicking
                        ? tone.activePill
                        : "bg-bg-neutral-muted text-fg-neutral-muted group-hover:bg-bg-brand-weak group-hover:text-fg-brand-contrast"
                    }`}
                  >
                    {isPicking && (
                      <ProgressCircle.Root
                        size="inherit"
                        tone="inherit"
                        style={CARD_SPINNER_STYLE}
                        aria-hidden="true"
                      >
                        <ProgressCircle.Track />
                        <ProgressCircle.Range />
                      </ProgressCircle.Root>
                    )}
                    <span>{t.guide.augmentSelectPrompt}</span>
                  </span>
                </div>
              </div>
            </button>
          );

          return (
            <div key={`${shuffleRound}-${choice.id}`} className="zhp-card-scene flex">
              <div className={`zhp-card-3d ${motionClass}`}>
                <div className="zhp-card-face zhp-card-front">
                  {isRecommended ? (
                    <div
                      className={`zhp-recommended-frame h-full transition-transform duration-150 ${
                        isPicking ? "sm:-translate-y-1.5" : "sm:hover:-translate-y-1"
                      }`}
                    >
                      {cardFrontContent}
                    </div>
                  ) : (
                    cardFrontContent
                  )}
                </div>

                <div className="zhp-card-face zhp-card-back" aria-hidden="true">
                  <div className="zhp-card-back-frame">
                    <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#f6e09e]/70 bg-[#083823]/70 p-x2 shadow-inner sm:h-20 sm:w-20">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/assets/zelda/adventure-emblem.webp"
                        alt=""
                        width={64}
                        height={64}
                        decoding="async"
                        className="h-full w-full rounded-full object-cover opacity-95"
                      />
                    </div>
                    <span className="hidden text-[11px] font-bold tracking-[0.2em] text-[#f6e09e]/85 sm:inline">
                      HYRULE
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {canShuffle && (
        <div className="mt-x4 flex justify-center pt-x2">
          <ActionButton
            variant="neutralWeak"
            size="large"
            className="w-full sm:w-auto sm:min-w-44"
            loading={isShuffling}
            disabled={isMutating}
            onClick={onShuffle}
          >
            {renderLoadingLabel(isShuffling, t.guide.shuffleChoices)}
          </ActionButton>
        </div>
      )}
    </section>
  );
}
