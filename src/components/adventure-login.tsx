"use client";

import { ActionButton, Skeleton } from "@seed-design/react";
import type { ApiErrorCode } from "@/api/types";
import { getMessages } from "@/i18n";
import { renderLoadingLabel } from "./loading-label";

export function AdventureLoadingSkeleton() {
  const t = getMessages();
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

interface AdventureLoginCardProps {
  input: string;
  errorCode: ApiErrorCode | null;
  isPending: boolean;
  onInputChange: (value: string) => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
}

export function AdventureLoginCard({
  input,
  errorCode,
  isPending,
  onInputChange,
  onSubmit,
}: AdventureLoginCardProps) {
  const t = getMessages();
  const errorMessage = errorCode
    ? errorCode in t.login.validation
      ? t.login.validation[errorCode as keyof typeof t.login.validation]
      : t.error.title
    : null;

  return (
    <section className="my-auto rounded-r4 border border-stroke-neutral-muted bg-bg-layer-default p-x5">
      <div className="mb-x5 flex items-center gap-x3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/assets/zelda/ocarina.webp"
          alt=""
          width={48}
          height={48}
          decoding="async"
          fetchPriority="high"
          className="h-12 w-12 shrink-0 rounded-r3 object-cover"
        />
        <h1 className="t6-bold text-fg-neutral">{t.login.title}</h1>
      </div>

      <form onSubmit={onSubmit} className="flex flex-col gap-x3" noValidate>
        <label htmlFor="adventure-id-input" className="t3-bold text-fg-neutral">
          {t.login.idLabel}
        </label>
        <input
          id="adventure-id-input"
          name="adventureId"
          type="text"
          value={input}
          onChange={(event) => onInputChange(event.target.value)}
          placeholder={t.login.idPlaceholder}
          maxLength={24}
          autoComplete="off"
          aria-invalid={Boolean(errorMessage)}
          className="min-h-12 w-full rounded-r3 border border-stroke-neutral-subtle bg-bg-layer-default px-x4 t4-regular text-fg-neutral placeholder:text-fg-placeholder"
        />
        {errorMessage && (
          <p role="alert" className="t3-regular text-fg-critical">
            {errorMessage}
          </p>
        )}
        <div className="mt-x2">
          <ActionButton
            type="submit"
            variant="brandSolid"
            size="large"
            loading={isPending}
            disabled={isPending}
            className="w-full"
          >
            {renderLoadingLabel(isPending, t.login.submit)}
          </ActionButton>
        </div>
      </form>

      <p className="mt-x4 border-t border-stroke-neutral-muted pt-x3 text-center t1-regular text-fg-neutral-subtle">
        {t.app.unofficialNotice}{" · "}
        <a
          href="/licenses/seed-design-NOTICE.txt"
          target="_blank"
          rel="noopener noreferrer"
          className="underline"
        >
          {t.app.openSourceNotice}
        </a>
      </p>
    </section>
  );
}
