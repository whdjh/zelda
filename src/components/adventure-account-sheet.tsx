"use client";

import { ActionButton, BottomSheet, Portal } from "@seed-design/react";
import { getMessages } from "@/i18n";

interface AdventureAccountSheetProps {
  adventureId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSwitchId: () => void;
}

export function AdventureAccountSheet({
  adventureId,
  open,
  onOpenChange,
  onSwitchId,
}: AdventureAccountSheetProps) {
  const t = getMessages();

  return (
    <BottomSheet.Root open={open} onOpenChange={onOpenChange}>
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
                    src="/assets/zelda/ocarina.webp"
                    alt=""
                    width={44}
                    height={44}
                    decoding="async"
                    className="h-11 w-11 shrink-0 rounded-r3 object-cover"
                  />
                  <p className="t5-bold text-fg-neutral">{adventureId}</p>
                </div>
                <ActionButton
                  variant="neutralWeak"
                  size="large"
                  className="w-full"
                  onClick={onSwitchId}
                >
                  {t.login.switchId}
                </ActionButton>
                <p className="pt-x1 text-center t1-regular text-fg-neutral-subtle">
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
              </div>
            </BottomSheet.Body>
            <BottomSheet.CloseButton aria-label={t.login.closeSheet}>×</BottomSheet.CloseButton>
          </BottomSheet.Content>
        </BottomSheet.Positioner>
      </Portal>
    </BottomSheet.Root>
  );
}
