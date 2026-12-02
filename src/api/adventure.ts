import { useCallback, useEffect, useRef, useState } from "react";
import { apiRequest } from "./client";
import type {
  AdventurePayload,
  GoBackRequest,
  HintRevealMode,
  RevealHintRequest,
  SelectNextRequest,
  ShuffleChoicesRequest,
} from "./types";

const SNAPSHOT_PREFIX = "zelda-highpass:snapshot:";

export const adventureApi = {
  load: (adventureId: string, signal?: AbortSignal) =>
    apiRequest<AdventurePayload>(`/api/adventure?id=${encodeURIComponent(adventureId)}`, { signal }),

  selectNext: (body: SelectNextRequest) =>
    apiRequest<AdventurePayload, SelectNextRequest>("/api/adventure/next", {
      method: "POST",
      body,
    }),

  goBack: (body: GoBackRequest) =>
    apiRequest<AdventurePayload, GoBackRequest>("/api/adventure/back", {
      method: "POST",
      body,
    }),

  revealHint: (body: RevealHintRequest) =>
    apiRequest<AdventurePayload, RevealHintRequest>("/api/adventure/hint", {
      method: "POST",
      body,
    }),

  shuffleChoices: (body: ShuffleChoicesRequest) =>
    apiRequest<AdventurePayload, ShuffleChoicesRequest>("/api/adventure/shuffle", {
      method: "POST",
      body,
    }),
};

function readSnapshot(adventureId: string): AdventurePayload | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(`${SNAPSHOT_PREFIX}${adventureId}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AdventurePayload>;
    if (parsed.adventureId === adventureId && parsed.view?.card?.id) {
      return parsed as AdventurePayload;
    }
  } catch {
    // 손상된 세션 캐시는 무시하고 서버 재조회
  }
  return null;
}

function writeSnapshot(payload: AdventurePayload): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(
      `${SNAPSHOT_PREFIX}${payload.adventureId}`,
      JSON.stringify(payload),
    );
  } catch {
    // 프라이빗 모드 등 저장 불가 환경 무시
  }
}

export type PendingAdventureAction =
  | { kind: "login" }
  | { kind: "next"; cardId: string }
  | { kind: "back" }
  | { kind: "hint"; mode: HintRevealMode }
  | { kind: "shuffle" }
  | null;

export function useAdventureSession(adventureId: string | null | undefined) {
  const [state, setState] = useState<{
    payload: AdventurePayload | null;
    failedId: string | null;
  }>({ payload: null, failedId: null });
  const [pendingAction, setPendingAction] = useState<PendingAdventureAction>(null);
  const [reloadTick, setReloadTick] = useState(0);
  const versionRef = useRef(0);

  const activeData =
    typeof adventureId === "string"
      ? state.payload?.adventureId === adventureId
        ? state.payload
        : readSnapshot(adventureId)
      : null;

  const isError =
    typeof adventureId === "string" && !activeData && state.failedId === adventureId;
  const isInitialLoading =
    typeof adventureId === "string" && !activeData && !isError;

  useEffect(() => {
    if (!adventureId) return;

    // 방금 로그인으로 막 받아온 최신 데이터가 이미 메모리에 있고 수동 재시도가 아니면 중복 GET 생략
    if (reloadTick === 0 && state.payload?.adventureId === adventureId) {
      return;
    }

    const controller = new AbortController();
    const requestVersion = ++versionRef.current;

    adventureApi
      .load(adventureId, controller.signal)
      .then((payload) => {
        if (controller.signal.aborted || versionRef.current !== requestVersion) return;
        writeSnapshot(payload);
        setState({ payload, failedId: null });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted || versionRef.current !== requestVersion) return;
        if (error instanceof DOMException && error.name === "AbortError") return;
        setState((prev) => ({
          payload: prev.payload?.adventureId === adventureId ? prev.payload : null,
          failedId: adventureId,
        }));
      });

    return () => controller.abort();
  }, [adventureId, reloadTick, state.payload?.adventureId]);

  const commitPayload = useCallback((payload: AdventurePayload) => {
    versionRef.current += 1;
    writeSnapshot(payload);
    setState({ payload, failedId: null });
  }, []);

  const login = useCallback(
    async (id: string): Promise<AdventurePayload> => {
      setPendingAction({ kind: "login" });
      try {
        const payload = await adventureApi.load(id);
        commitPayload(payload);
        return payload;
      } finally {
        setPendingAction(null);
      }
    },
    [commitPayload],
  );

  const selectNext = useCallback(
    async (nextCardId: string): Promise<boolean> => {
      if (!adventureId) return false;
      setPendingAction({ kind: "next", cardId: nextCardId });
      try {
        const payload = await adventureApi.selectNext({ adventureId, nextCardId });
        commitPayload(payload);
        return true;
      } catch {
        return false;
      } finally {
        setPendingAction(null);
      }
    },
    [adventureId, commitPayload],
  );

  const goBack = useCallback(async (): Promise<boolean> => {
    if (!adventureId) return false;
    setPendingAction({ kind: "back" });
    try {
      const payload = await adventureApi.goBack({ adventureId });
      commitPayload(payload);
      return true;
    } catch {
      return false;
    } finally {
      setPendingAction(null);
    }
  }, [adventureId, commitPayload]);

  const revealHint = useCallback(
    async (mode: HintRevealMode, topicId?: string): Promise<boolean> => {
      if (!adventureId) return false;
      setPendingAction({ kind: "hint", mode });
      try {
        const payload = await adventureApi.revealHint({ adventureId, mode, topicId });
        commitPayload(payload);
        return true;
      } catch {
        return false;
      } finally {
        setPendingAction(null);
      }
    },
    [adventureId, commitPayload],
  );

  const shuffleChoices = useCallback(
    async (shuffleStep: number, minDurationMs: number = 0): Promise<boolean> => {
      if (!adventureId) return false;
      setPendingAction({ kind: "shuffle" });
      try {
        const beat =
          minDurationMs > 0
            ? new Promise<void>((resolve) => {
                window.setTimeout(resolve, minDurationMs);
              })
            : Promise.resolve();
        const [payload] = await Promise.all([
          adventureApi.shuffleChoices({ adventureId, shuffleStep }),
          beat,
        ]);
        commitPayload(payload);
        return true;
      } catch {
        return false;
      } finally {
        setPendingAction(null);
      }
    },
    [adventureId, commitPayload],
  );

  const retry = useCallback(() => {
    setState((prev) => ({ ...prev, failedId: null }));
    setReloadTick((n) => n + 1);
  }, []);

  const clear = useCallback(() => {
    versionRef.current += 1;
    setState({ payload: null, failedId: null });
    setPendingAction(null);
  }, []);

  return {
    data: activeData,
    isInitialLoading,
    isError,
    pendingAction,
    isMutating: pendingAction !== null,
    login,
    selectNext,
    goBack,
    revealHint,
    shuffleChoices,
    retry,
    clear,
  };
}
