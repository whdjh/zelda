"use client";

import {
  ActionButton,
  BottomSheet,
  LoadingIndicator,
  Portal,
  ProgressCircle,
  Skeleton,
} from "@seed-design/react";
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
import type { ApiErrorCode } from "@/api/types";
import { getMessages } from "@/i18n";
import {
  ADVENTURE_ID_STORAGE_KEY,
  clearStoredAdventure,
  readStoredAdventure,
  saveStoredAdventure,
  validateAdventureId,
} from "@/lib/adventure-id";

const LOCAL_EVENT = "zelda-highpass:adventure-id-change";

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

const INLINE_SPINNER_STYLE = {
  "--size": "14px",
  "--thickness": "2px",
} as CSSProperties;

function renderButtonContent(loading: boolean, label: string) {
  if (!loading) return label;
  return (
    <LoadingIndicator
      indicator={
        <ProgressCircle.Root size="inherit" tone="inherit" aria-hidden="true">
          <ProgressCircle.Track />
          <ProgressCircle.Range />
        </ProgressCircle.Root>
      }
    >
      {label}
    </LoadingIndicator>
  );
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

  function resolveErrorMessage(code: ApiErrorCode): string {
    if (code in t.login.validation) {
      return t.login.validation[code as keyof typeof t.login.validation];
    }
    return t.error.title;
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
        setHintOpen(false);
        setSelectedTopicId(null);
        setShuffleStep(0);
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
    setHintOpen(false);
    setSelectedTopicId(null);
    setShuffleStep(0);
    setErrorCode(null);
    window.dispatchEvent(new Event(LOCAL_EVENT));
  }

  function handleSelectNext(nextCardId: string) {
    selectNextMutation.mutate(nextCardId, {
      onSuccess: () => {
        setHintOpen(false);
        setSelectedTopicId(null);
        setShuffleStep(0);
      },
    });
  }

  function handleGoBack() {
    goBackMutation.mutate(undefined, {
      onSuccess: () => {
        setHintOpen(false);
        setSelectedTopicId(null);
        setShuffleStep(0);
      },
    });
  }

  function handleShuffle() {
    const nextStep = (shuffleStep % 999) + 1;
    shuffleMutation.mutate(nextStep, {
      onSuccess: () => {
        setShuffleStep(nextStep);
      },
    });
  }

  function handleRevealHint(mode: "next" | "all", topicId: string) {
    revealHintMutation.mutate(
      { mode, topicId },
      {
        onSuccess: () => {
          setShuffleStep(0);
        },
      },
    );
  }

  if (adventureId === undefined || (adventureId && adventureQuery.isPending)) {
    return (
      <div
        role="status"
        aria-busy="true"
        aria-label={t.login.loading}
        className="flex flex-1 flex-col gap-x3"
      >
        <span className="sr-only">{t.login.loading}</span>
        <div className="flex items-center justify-between gap-x3">
          <Skeleton radius="8" width="56px" height="26px" />
          <Skeleton radius="full" width="112px" height="40px" />
        </div>

        <section className="flex flex-1 flex-col rounded-r4 border border-stroke-neutral-muted bg-bg-layer-default p-x5">
          <div className="mb-x4 flex items-center gap-x3">
            <Skeleton radius="16" width="56px" height="56px" className="shrink-0" />
            <Skeleton radius="8" width="58%" height="26px" />
          </div>

          <div className="mb-x4 flex flex-col gap-x2">
            <Skeleton radius="16" width="100%" height="58px" />
            <Skeleton radius="16" width="100%" height="58px" />
            <Skeleton radius="16" width="100%" height="58px" />
          </div>

          <Skeleton radius="16" width="100%" height="44px" className="mb-x4" />

          <div className="mt-auto flex gap-x2 pt-x4">
            <Skeleton radius="16" width="50%" height="52px" />
            <Skeleton radius="16" width="50%" height="52px" />
          </div>
        </section>
      </div>
    );
  }

  if (!adventureId) {
    return (
      <section className="my-auto rounded-r4 border border-stroke-neutral-muted bg-bg-layer-default p-x5">
        <div className="mb-x5 flex items-center gap-x3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/zelda/ocarina.png"
            alt=""
            className="h-12 w-12 shrink-0 rounded-r3 object-cover"
          />
          <h1 className="t6-bold text-fg-neutral">{t.login.title}</h1>
        </div>

        <form onSubmit={handleLoginSubmit} className="flex flex-col gap-x3" noValidate>
          <label htmlFor="adventure-id-input" className="t3-bold text-fg-neutral">
            {t.login.idLabel}
          </label>
          <input
            id="adventure-id-input"
            name="adventureId"
            type="text"
            value={input}
            onChange={(event) => {
              setInput(event.target.value);
              if (errorCode) setErrorCode(null);
            }}
            placeholder={t.login.idPlaceholder}
            maxLength={24}
            autoComplete="off"
            aria-invalid={Boolean(errorCode)}
            className="min-h-12 w-full rounded-r3 border border-stroke-neutral-subtle bg-bg-layer-default px-x4 t4-regular text-fg-neutral placeholder:text-fg-placeholder"
          />
          {errorCode && (
            <p role="alert" className="t3-regular text-fg-critical">
              {resolveErrorMessage(errorCode)}
            </p>
          )}
          <div className="mt-x2">
            <ActionButton
              type="submit"
              variant="brandSolid"
              size="large"
              loading={loginMutation.isPending}
              disabled={loginMutation.isPending}
              className="w-full"
            >
              {renderButtonContent(loginMutation.isPending, t.login.submit)}
            </ActionButton>
          </div>
        </form>
      </section>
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
          {renderButtonContent(adventureQuery.isFetching, t.error.retry)}
        </ActionButton>
      </section>
    );
  }

  const { card, progress, nextChoices, canShuffle, canGoBack } = adventureQuery.data.view;
  const singleNext = nextChoices.length === 1 ? nextChoices[0] : undefined;
  const activeTopic =
    card.hintTopics.find((topic) => topic.id === selectedTopicId) ?? card.hintTopics[0] ?? null;
  const hasHints = card.hintTopics.length > 0;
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
          <div className="mb-x4 rounded-r3 border border-stroke-neutral-muted bg-bg-neutral-muted p-x4">
            {card.hintTopics.length > 1 && (
              <div className="mb-x3">
                <p className="mb-x2 t2-bold text-fg-neutral-muted">{t.guide.chooseHintTopic}</p>
                <div
                  role="group"
                  aria-label={t.guide.chooseHintTopic}
                  className="flex flex-wrap gap-x2"
                >
                  {card.hintTopics.map((topic) => {
                    const isSelected = topic.id === activeTopic.id;
                    return (
                      <button
                        key={topic.id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setSelectedTopicId(topic.id)}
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
                src="/assets/zelda/hint-fairy.png"
                alt=""
                className="h-8 w-8 shrink-0 rounded-r2 object-cover"
              />
              <p className="t3-bold text-fg-neutral">{activeTopic.question}</p>
            </div>

            {activeTopic.revealedHints.length > 0 && (
              <ol className="mb-x3 flex flex-col gap-x2" aria-live="polite">
                {activeTopic.revealedHints.map((hint) => (
                  <li
                    key={hint.id}
                    className={
                      hint.isSolution
                        ? "rounded-r3 bg-bg-warning-weak p-x3"
                        : "rounded-r3 bg-bg-layer-default p-x3"
                    }
                  >
                    <p
                      className={
                        hint.isSolution
                          ? "mb-x1 t2-bold text-fg-warning-contrast"
                          : "mb-x1 t2-bold text-fg-informative"
                      }
                    >
                      {hint.label}
                    </p>
                    <p className="t3-regular text-fg-neutral">{hint.text}</p>
                  </li>
                ))}
              </ol>
            )}

            {activeTopic.hasMoreHints && activeTopic.nextHintLevel && (
              <div className="flex flex-wrap gap-x2">
                <ActionButton
                  variant="brandSolid"
                  size="small"
                  loading={
                    revealHintMutation.isPending && revealHintMutation.variables?.mode === "next"
                  }
                  disabled={isMutating}
                  onClick={() => handleRevealHint("next", activeTopic.id)}
                >
                  {renderButtonContent(
                    revealHintMutation.isPending && revealHintMutation.variables?.mode === "next",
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
                    loading={
                      revealHintMutation.isPending && revealHintMutation.variables?.mode === "all"
                    }
                    disabled={isMutating}
                    onClick={() => handleRevealHint("all", activeTopic.id)}
                  >
                    {renderButtonContent(
                      revealHintMutation.isPending && revealHintMutation.variables?.mode === "all",
                      t.guide.solveNow,
                    )}
                  </ActionButton>
                )}
              </div>
            )}
          </div>
        )}

        <div className="mt-auto pt-x4">
          {nextChoices.length > 1 ? (
            <div className="flex flex-col gap-x2">
              <div className="flex items-center justify-between gap-x2">
                <p className="t3-bold text-fg-neutral">{t.guide.chooseBranchTitle}</p>
                <div className="flex items-center gap-x2">
                  {canShuffle && (
                    <ActionButton
                      variant="neutralWeak"
                      size="small"
                      loading={shuffleMutation.isPending}
                      disabled={isMutating}
                      onClick={handleShuffle}
                    >
                      {renderButtonContent(shuffleMutation.isPending, t.guide.shuffleChoices)}
                    </ActionButton>
                  )}
                  {hasHints && (
                    <ActionButton
                      variant="neutralWeak"
                      size="small"
                      onClick={() => setHintOpen((open) => !open)}
                    >
                      {hintOpen ? t.guide.closeHint : t.guide.openHint}
                    </ActionButton>
                  )}
                </div>
              </div>
              {nextChoices.map((choice) => {
                const isChoiceLoading =
                  selectNextMutation.isPending && selectNextMutation.variables === choice.id;
                return (
                  <button
                    key={choice.id}
                    type="button"
                    disabled={isMutating}
                    aria-busy={isChoiceLoading}
                    onClick={() => handleSelectNext(choice.id)}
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
          ) : (
            <div className="flex gap-x2">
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
              {singleNext ? (
                <ActionButton
                  variant="brandSolid"
                  size="large"
                  className="flex-1"
                  loading={selectNextMutation.isPending}
                  disabled={isMutating}
                  onClick={() => handleSelectNext(singleNext.id)}
                >
                  {renderButtonContent(selectNextMutation.isPending, t.guide.completeNext)}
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
          )}
        </div>
      </section>

      <BottomSheet.Root open={accountSheetOpen} onOpenChange={setAccountSheetOpen}>
        <Portal>
          <BottomSheet.Positioner>
            <BottomSheet.Backdrop />
            <BottomSheet.Content className="settings-sheet">
              <BottomSheet.Header>
                <BottomSheet.Title>{t.login.accountSheetTitle}</BottomSheet.Title>
              </BottomSheet.Header>
              <BottomSheet.Body>
                <div className="flex flex-col gap-x4 pb-x6">
                  <div className="flex items-center gap-x3 rounded-r3 bg-bg-neutral-muted p-x4">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/assets/zelda/ocarina.png"
                      alt=""
                      className="h-11 w-11 shrink-0 rounded-r3 object-cover"
                    />
                    <p className="t5-bold text-fg-neutral">{adventureId}</p>
                  </div>
                  <ActionButton
                    variant="neutralWeak"
                    size="large"
                    className="w-full"
                    onClick={handleSwitchId}
                  >
                    {t.login.switchId}
                  </ActionButton>
                </div>
              </BottomSheet.Body>
              <BottomSheet.CloseButton aria-label={t.login.closeSheet}>×</BottomSheet.CloseButton>
            </BottomSheet.Content>
          </BottomSheet.Positioner>
        </Portal>
      </BottomSheet.Root>
    </div>
  );
}
