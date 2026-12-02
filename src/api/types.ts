import type { AdventureIdErrorCode } from "../lib/adventure-id.ts";

export type GameId = "oot";
export type CardId = string;
export type CardCategory = "main" | "safety" | "utility";
export type CardEra = "child" | "adult" | "any";
export type HintRevealMode = "next" | "all";

export interface RevealedHintView {
  id: string;
  level: 1 | 2 | 3;
  label: string;
  text: string;
  isSolution: boolean;
}

export interface HintTopicView {
  id: string;
  label: string;
  question: string;
  totalHints: number;
  revealedHints: RevealedHintView[];
  hasMoreHints: boolean;
  nextHintLevel: 1 | 2 | 3 | null;
}

export interface ChoiceCardView {
  id: CardId;
  category: CardCategory;
  badge: string;
  icon: string;
  title: string;
  description: string;
}

export interface AdventureProgressView {
  era: "child" | "adult";
  stones: number;
  medallions: number;
  completedCount: number;
  isEnding: boolean;
}

export interface AdventureView {
  gameId: GameId;
  card: {
    id: CardId;
    stepLabel: string;
    icon: string;
    title: string;
    steps: readonly string[];
    referenceUrl: string;
    hintTopics: HintTopicView[];
    isEnding: boolean;
  };
  progress: AdventureProgressView;
  nextChoices: ChoiceCardView[];
  canShuffle: boolean;
  canGoBack: boolean;
}

export interface AdventurePayload {
  adventureId: string;
  view: AdventureView;
}

export interface SelectNextRequest {
  adventureId: string;
  nextCardId: string;
}

export interface GoBackRequest {
  adventureId: string;
}

export interface RevealHintRequest {
  adventureId: string;
  mode: HintRevealMode;
  topicId?: string;
}

export interface ShuffleChoicesRequest {
  adventureId: string;
  shuffleStep: number;
}

export type ApiErrorCode = AdventureIdErrorCode | "invalid_request" | "network_error";

export type ApiSuccessResponse<T> = {
  ok: true;
  data: T;
};

export type ApiErrorResponse = {
  ok: false;
  code: ApiErrorCode;
};

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;
