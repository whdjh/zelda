"use client";

import { ActionButton, ProgressCircle } from "@seed-design/react";
import { type CSSProperties, useState, useSyncExternalStore } from "react";
import {
  useAdventureQuery,
  useGoBackCardMutation,
  useLoginAdventureMutation,
  useRevealHintMutation,
  useSelectNextCardMutation,
  useShuffleChoicesMutation,
} from "@/api/adventure";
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
import { AdventureAccountSheet } from "./adventure-account-sheet";
import { AdventureHintPanel } from "./adventure-hint-panel";
import { AdventureLoadingSkeleton, AdventureLoginCard } from "./adventure-login";
import { AdventureNextActions } from "./adventure-next-actions";
import { renderLoadingLabel } from "./loading-label";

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
  const [shuffleStep, setShuffleStep] = useState(0);
  const [accountSheetOpen, setAccountSheetOpen] = useState(false);

  const adventureQuery = useAdventureQuery(adventureId);
  const loginMutation = useLoginAdventureMutation();
  const selectNextMutation = useSelectNextCardMutation(adventureId);
  const goBackMutation = useGoBackCardMutation(adventureId);
  const revealHintMutation = useRevealHintMutation(adventureId);
  const shuffleMutation = useShuffleChoicesMutation(adventureId);

  const isMutating =
    loginMutation.isPending ||
    selectNextMutation.isPending ||
    goBackMutation.isPending ||
    revealHintMutation.isPending ||
    shuffleMutation.isPending;

  function resetCardUiState() {
    setHintOpen(false);
    setSelectedTopicId(null);
    setShuffleStep(0);
  }

  function handleLoginSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorCode(null);
    const checked = validateAdventureId(input);
    if (!checked.ok) {
      setErrorCode(checked.code);
      return;
    }

    loginMutation.mutate(checked.value, {
      onSuccess: (payload) => {
        saveStoredAdventure(payload.adventureId);
        resetCardUiState();
        setInput("");
        window.dispatchEvent(new Event(LOCAL_EVENT));
      },
      onError: (err) => {
        setErrorCode(err instanceof ApiError ? err.code : "network_error");
      },
    });
  }

  function handleSwitchId() {
    clearStoredAdventure();
    setAccountSheetOpen(false);
    resetCardUiState();
    setErrorCode(null);
    window.dispatchEvent(new Event(LOCAL_EVENT));
  }

  function handleSelectNext(nextCardId: string) {
    selectNextMutation.mutate(nextCardId, { onSuccess: resetCardUiState });
  }

  function handleGoBack() {
    goBackMutation.mutate(undefined, { onSuccess: resetCardUiState });
  }

  function handleShuffle() {
    const nextStep = (shuffleStep % 999) + 1;
    shuffleMutation.mutate(nextStep, {
      onSuccess: () => setShuffleStep(nextStep),
    });
  }

  function handleRevealHint(mode: HintRevealMode, topicId: string) {
    revealHintMutation.mutate(
      { mode, topicId },
      { onSuccess: () => setShuffleStep(0) },
    );
  }

  if (adventureId === undefined || (adventureId && adventureQuery.isPending)) {
    return <AdventureLoadingSkeleton />;
  }

  if (!adventureId) {
    return (
      <AdventureLoginCard
        input={input}
        errorCode={errorCode}
        isPending={loginMutation.isPending}
        onInputChange={(value) => {
          setInput(value);
          if (errorCode) setErrorCode(null);
        }}
        onSubmit={handleLoginSubmit}
      />
    );
  }

  if (adventureQuery.isError || !adventureQuery.data) {
    return (
      <section className="my-auto rounded-r4 border border-stroke-neutral-muted bg-bg-layer-default p-x5">
        <p className="mb-x4 t4-bold text-fg-neutral">{t.error.title}</p>
        <ActionButton
          variant="brandSolid"
          size="medium"
          loading={adventureQuery.isFetching}
          disabled={adventureQuery.isFetching}
          onClick={() => adventureQuery.refetch()}
        >
          {renderLoadingLabel(adventureQuery.isFetching, t.error.retry)}
        </ActionButton>
      </section>
    );
  }

  const { card, progress, nextChoices, canShuffle, canGoBack } = adventureQuery.data.view;
  const activeTopic =
    card.hintTopics.find((topic) => topic.id === selectedTopicId) ?? card.hintTopics[0] ?? null;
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
          {canGoBack && (
            <button
              type="button"
              disabled={isMutating}
              onClick={handleGoBack}
              className="inline-flex items-center gap-x1 t2-regular text-fg-neutral-subtle underline"
            >
              {goBackMutation.isPending && (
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
            src="/assets/zelda/ocarina.png"
            alt=""
            className="h-7 w-7 shrink-0 rounded-full object-cover"
          />
          <span className="max-w-28 truncate t2-bold text-fg-neutral">{adventureId}</span>
        </button>
      </header>

      <section className="flex flex-1 flex-col rounded-r4 border border-stroke-neutral-muted bg-bg-layer-default p-x5">
        <div className="mb-x4 flex items-center gap-x3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={card.icon}
            alt=""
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

        <a
          href={card.referenceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mb-x4 flex min-h-11 items-center justify-between rounded-r3 border border-stroke-neutral-muted px-x4 t3-bold text-fg-neutral-muted"
        >
          <span>{t.guide.referenceLabel}</span>
        </a>

        {activeTopic && hintOpen && (
          <AdventureHintPanel
            topics={card.hintTopics}
            activeTopic={activeTopic}
            isMutating={isMutating}
            pendingMode={revealHintMutation.isPending ? (revealHintMutation.variables?.mode ?? null) : null}
            onSelectTopic={setSelectedTopicId}
            onReveal={handleRevealHint}
          />
        )}

        <div className="mt-auto pt-x4">
          <AdventureNextActions
            nextChoices={nextChoices}
            isEnding={card.isEnding}
            hasHints={card.hintTopics.length > 0}
            hintOpen={hintOpen}
            canShuffle={canShuffle}
            isMutating={isMutating}
            pendingChoiceId={selectNextMutation.isPending ? (selectNextMutation.variables ?? null) : null}
            isShuffling={shuffleMutation.isPending}
            onToggleHint={() => setHintOpen((open) => !open)}
            onShuffle={handleShuffle}
            onSelectNext={handleSelectNext}
          />
        </div>
      </section>

      <AdventureAccountSheet
        adventureId={adventureId}
        open={accountSheetOpen}
        onOpenChange={setAccountSheetOpen}
        onSwitchId={handleSwitchId}
      />
    </div>
  );
}
