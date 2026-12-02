"use client";

import { ActionButton, ProgressCircle } from "@seed-design/react";
import dynamic from "next/dynamic";
import { type CSSProperties, useState, useSyncExternalStore } from "react";
import { useAdventureSession } from "@/api/adventure";
import { ApiError } from "@/api/client";
import type { ApiErrorCode, HintRevealMode } from "@/api/types";
import { getMessages } from "@/i18n";
import {
  ADVENTURE_ID_STORAGE_KEY,
  clearStoredAdventure,
  readStoredAdventure,
  saveStoredAdventure,
  validateAdventureId,
} from "@/lib/adventure-id";
import { AdventureAugmentPicker } from "./adventure-augment-picker";
import { AdventureHintPanel } from "./adventure-hint-panel";
import { AdventureLoadingSkeleton, AdventureLoginCard } from "./adventure-login";
import { renderLoadingLabel } from "./loading-label";

// 계정 시트(BottomSheet/Portal/Drawer)는 헤더 버튼을 눌렀을 때만 지연 로드해 초기 번들을 최소화한다.
const AdventureAccountSheet = dynamic(
  () => import("./adventure-account-sheet").then((mod) => mod.AdventureAccountSheet),
  { ssr: false },
);

const LOCAL_EVENT = "zelda-highpass:adventure-id-change";
const INLINE_SPINNER_STYLE = {
  "--size": "14px",
  "--thickness": "2px",
} as CSSProperties;

function subscribeAdventureId(onStoreChange: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (!event.key || event.key === ADVENTURE_ID_STORAGE_KEY) onStoreChange();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(LOCAL_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(LOCAL_EVENT, onStoreChange);
  };
}

function getClientAdventureId(): string | null {
  return readStoredAdventure()?.adventureId ?? null;
}

function getServerAdventureId(): undefined {
  return undefined;
}

export function AdventureShell() {
  const t = getMessages();
  const adventureId = useSyncExternalStore(
    subscribeAdventureId,
    getClientAdventureId,
    getServerAdventureId,
  );
  const [input, setInput] = useState("");
  const [errorCode, setErrorCode] = useState<ApiErrorCode | null>(null);
  const [hintOpen, setHintOpen] = useState(false);
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null);
  const [pickingAugment, setPickingAugment] = useState(false);
  const [selectedChoiceId, setSelectedChoiceId] = useState<string | null>(null);
  const [shuffleStep, setShuffleStep] = useState(0);
  const [accountSheetOpen, setAccountSheetOpen] = useState(false);

  const session = useAdventureSession(adventureId);
  const { pendingAction, isMutating } = session;

  function resetCardUiState() {
    setHintOpen(false);
    setSelectedTopicId(null);
    setPickingAugment(false);
    setSelectedChoiceId(null);
    setShuffleStep(0);
  }

  async function handleLoginSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorCode(null);
    const checked = validateAdventureId(input);
    if (!checked.ok) {
      setErrorCode(checked.code);
      return;
    }

    try {
      const payload = await session.login(checked.value);
      saveStoredAdventure(payload.adventureId);
      resetCardUiState();
      setInput("");
      window.dispatchEvent(new Event(LOCAL_EVENT));
    } catch (err) {
      setErrorCode(err instanceof ApiError ? err.code : "network_error");
    }
  }

  function handleSwitchId() {
    clearStoredAdventure();
    session.clear();
    setAccountSheetOpen(false);
    resetCardUiState();
    setErrorCode(null);
    window.dispatchEvent(new Event(LOCAL_EVENT));
  }

  async function handleSelectNext(nextCardId: string) {
    const ok = await session.selectNext(nextCardId);
    if (ok) resetCardUiState();
  }

  async function handleGoBack() {
    const ok = await session.goBack();
    if (ok) resetCardUiState();
  }

  async function handleShuffle() {
    const nextStep = (shuffleStep % 999) + 1;
    const reduceMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ok = await session.shuffleChoices(nextStep, reduceMotion ? 0 : 280);
    if (ok) {
      setShuffleStep(nextStep);
      setSelectedChoiceId(null);
    }
  }

  async function handleRevealHint(mode: HintRevealMode, topicId: string) {
    const ok = await session.revealHint(mode, topicId);
    if (ok) setShuffleStep(0);
  }

  if (adventureId === undefined || (adventureId && session.isInitialLoading)) {
    return <AdventureLoadingSkeleton />;
  }

  if (!adventureId) {
    return (
      <AdventureLoginCard
        input={input}
        errorCode={errorCode}
        isPending={pendingAction?.kind === "login"}
        onInputChange={(value) => {
          setInput(value);
          if (errorCode) setErrorCode(null);
        }}
        onSubmit={handleLoginSubmit}
      />
    );
  }

  if (session.isError || !session.data) {
    return (
      <section className="my-auto rounded-r4 border border-stroke-neutral-muted bg-bg-layer-default p-x5">
        <p className="mb-x4 t4-bold text-fg-neutral">{t.error.title}</p>
        <ActionButton
          variant="brandSolid"
          size="medium"
          onClick={session.retry}
        >
          {t.error.retry}
        </ActionButton>
      </section>
    );
  }

  const { card, progress, nextChoices, canShuffle, canGoBack } = session.data.view;
  const hasHints = card.hintTopics.length > 0;
  const activeTopic =
    card.hintTopics.find((topic) => topic.id === selectedTopicId) ?? card.hintTopics[0] ?? null;
  const singleNext = nextChoices.length === 1 ? nextChoices[0] : undefined;
  const showAugmentStage = pickingAugment && nextChoices.length > 1;
  const progressText =
    progress.era === "adult"
      ? `${t.guide.eraAdult} · ${t.guide.medallionsLabel} ${progress.medallions}/6`
      : `${t.guide.eraChild} · ${t.guide.stonesLabel} ${progress.stones}/3`;

  return (
    <div className="flex flex-1 flex-col gap-x3">
      <header className="flex items-center justify-between gap-x3">
        <div className="flex flex-wrap items-center gap-x2">
          <span
            className={
              progress.isEnding
                ? "rounded-r2 bg-bg-warning-weak px-x2 py-x1 t2-bold text-fg-warning-contrast"
                : "rounded-r2 bg-bg-brand-weak px-x2 py-x1 t2-bold text-fg-brand-contrast"
            }
          >
            {card.stepLabel}
          </span>
          <span className="rounded-r2 bg-bg-neutral-muted px-x2 py-x1 t2-regular text-fg-neutral-muted">
            {progressText}
          </span>
          {canGoBack && !showAugmentStage && (
            <button
              type="button"
              disabled={isMutating}
              onClick={handleGoBack}
              className="inline-flex items-center gap-x1 t2-regular text-fg-neutral-subtle underline"
            >
              {pendingAction?.kind === "back" && (
                <ProgressCircle.Root
                  size="inherit"
                  tone="neutral"
                  style={INLINE_SPINNER_STYLE}
                  aria-hidden="true"
                >
                  <ProgressCircle.Track />
                  <ProgressCircle.Range />
                </ProgressCircle.Root>
              )}
              <span>{t.guide.prevStep}</span>
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setAccountSheetOpen(true)}
          aria-label={`${t.login.accountSheetTitle}: ${adventureId}`}
          className="inline-flex min-h-10 items-center gap-x2 rounded-full border border-stroke-neutral-muted bg-bg-layer-default py-x1 pl-x2 pr-x3 shadow-sm"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/zelda/ocarina.webp"
            alt=""
            width={28}
            height={28}
            decoding="async"
            className="h-7 w-7 shrink-0 rounded-full object-cover"
          />
          <span className="max-w-28 truncate t2-bold text-fg-neutral">{adventureId}</span>
        </button>
      </header>

      {showAugmentStage ? (
        <AdventureAugmentPicker
          choices={nextChoices}
          shuffleRound={shuffleStep}
          selectedId={selectedChoiceId}
          canShuffle={canShuffle}
          isMutating={isMutating}
          isShuffling={pendingAction?.kind === "shuffle"}
          isConfirming={pendingAction?.kind === "next"}
          onSelectCard={setSelectedChoiceId}
          onShuffle={handleShuffle}
          onConfirm={() => {
            if (selectedChoiceId) void handleSelectNext(selectedChoiceId);
          }}
          onBackToGuide={() => {
            setPickingAugment(false);
            setSelectedChoiceId(null);
          }}
        />
      ) : (
        <section
          key={card.id}
          className="zhp-stage-enter flex flex-1 flex-col rounded-r4 border border-stroke-neutral-muted bg-bg-layer-default p-x5"
        >
          <div className="mb-x4 flex items-center gap-x3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={card.icon}
              alt=""
              width={56}
              height={56}
              decoding="async"
              fetchPriority="high"
              className="h-14 w-14 shrink-0 rounded-r3 object-cover"
            />
            <h1 className="t6-bold text-fg-neutral">{card.title}</h1>
          </div>

          <ul className="mb-x4 flex flex-col gap-x2">
            {card.steps.map((step) => (
              <li
                key={step}
                className="rounded-r3 bg-bg-neutral-muted px-x4 py-x3 t3-regular text-fg-neutral"
              >
                {step}
              </li>
            ))}
          </ul>

          {!hasHints && (
            <a
              href={card.referenceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mb-x4 flex min-h-11 items-center justify-between rounded-r3 border border-stroke-neutral-muted px-x4 t3-bold text-fg-neutral-muted"
            >
              <span>{t.guide.referenceLabel}</span>
            </a>
          )}

          {activeTopic && hintOpen && (
            <AdventureHintPanel
              topics={card.hintTopics}
              activeTopic={activeTopic}
              referenceUrl={card.referenceUrl}
              isMutating={isMutating}
              pendingMode={pendingAction?.kind === "hint" ? pendingAction.mode : null}
              onSelectTopic={setSelectedTopicId}
              onReveal={handleRevealHint}
            />
          )}

          <div className="mt-auto flex gap-x2 pt-x4">
            {hasHints && (
              <ActionButton
                variant="neutralWeak"
                size="large"
                className="flex-1"
                onClick={() => setHintOpen((open) => !open)}
              >
                {hintOpen ? t.guide.closeHint : t.guide.openHint}
              </ActionButton>
            )}

            {nextChoices.length > 1 ? (
              <ActionButton
                variant="brandSolid"
                size="large"
                className="flex-1"
                disabled={isMutating}
                onClick={() => {
                  setHintOpen(false);
                  setSelectedChoiceId(null);
                  setPickingAugment(true);
                }}
              >
                {t.guide.complete}
              </ActionButton>
            ) : singleNext ? (
              <ActionButton
                variant="brandSolid"
                size="large"
                className="flex-1"
                loading={pendingAction?.kind === "next"}
                disabled={isMutating}
                onClick={() => handleSelectNext(singleNext.id)}
              >
                {renderLoadingLabel(pendingAction?.kind === "next", t.guide.complete)}
              </ActionButton>
            ) : card.isEnding ? (
              <p className="flex flex-1 items-center justify-center rounded-r3 bg-bg-warning-weak px-x4 py-x3 t3-bold text-fg-warning-contrast">
                {t.guide.endingComplete}
              </p>
            ) : (
              <p className="flex flex-1 items-center justify-center rounded-r3 bg-bg-neutral-muted px-x4 py-x3 t3-regular text-fg-neutral-muted">
                {t.guide.nextPending}
              </p>
            )}
          </div>
        </section>
      )}

      {accountSheetOpen && (
        <AdventureAccountSheet
          adventureId={adventureId}
          open={accountSheetOpen}
          onOpenChange={setAccountSheetOpen}
          onSwitchId={handleSwitchId}
        />
      )}
    </div>
  );
}
