import { getMessages } from "../i18n/index.ts";
import type {
  AdventureProgressView,
  AdventureView,
  CardEra,
  CardId,
  ChoiceCardView,
  GameId,
  HintRevealMode,
  HintTopicView,
  RevealedHintView,
} from "../api/types.ts";
import {
  DEFAULT_OOT_CATALOG,
  type AdventureCatalog,
  type CatalogCard,
} from "./oot-catalog.ts";

const PRIORITY_BOOST_BONUS = 30;
const DIRECT_UNBLOCKER_BONUS = 35;
const RESCUE_UNBLOCKER_BONUS = 50;
const MAX_RECOMMENDED_CHOICES = 3;

const SPIRIT_STONE_FLAGS = ["kokiri-emerald", "goron-ruby", "zora-sapphire"] as const;
const MEDALLION_FLAGS = [
  "light-medallion",
  "forest-medallion",
  "fire-medallion",
  "water-medallion",
  "shadow-medallion",
  "spirit-medallion",
] as const;

export interface AdventureState {
  gameId: GameId;
  currentCardId: CardId;
  selectedHistory: CardId[];
  completedCards: CardId[];
  revealedHints: string[];
}

export function isValidCardId(
  value: unknown,
  catalog: AdventureCatalog = DEFAULT_OOT_CATALOG,
): value is CardId {
  return typeof value === "string" && Object.hasOwn(catalog.cards, value);
}

export function createInitialState(
  catalog: AdventureCatalog = DEFAULT_OOT_CATALOG,
): AdventureState {
  return {
    gameId: catalog.gameId,
    currentCardId: catalog.initialCardId,
    selectedHistory: [],
    completedCards: [],
    revealedHints: [],
  };
}

export function sanitizeState(
  input: Partial<AdventureState> | null | undefined,
  catalog: AdventureCatalog = DEFAULT_OOT_CATALOG,
): AdventureState {
  if (!input) return createInitialState(catalog);
  const currentCardId = isValidCardId(input.currentCardId, catalog)
    ? input.currentCardId
    : catalog.initialCardId;
  const selectedHistory = Array.isArray(input.selectedHistory)
    ? input.selectedHistory.filter((item): item is CardId => isValidCardId(item, catalog))
    : [];
  // 이전 스키마(completedCards 없음)에서 복원 시 selectedHistory를 완료 카드로 승계
  const rawCompleted =
    Array.isArray(input.completedCards) && input.completedCards.length > 0
      ? input.completedCards
      : selectedHistory;
  const completedCards = [
    ...new Set(
      rawCompleted.filter(
        (item): item is CardId => isValidCardId(item, catalog) && item !== currentCardId,
      ),
    ),
  ];
  const revealedHints = Array.isArray(input.revealedHints)
    ? [...new Set(input.revealedHints.filter((item): item is string => typeof item === "string"))]
    : [];
  return {
    gameId: catalog.gameId,
    currentCardId,
    selectedHistory,
    completedCards,
    revealedHints,
  };
}

function collectUnlockedFlags(
  completedCardIds: Iterable<CardId>,
  catalog: AdventureCatalog,
): Set<string> {
  const flags = new Set<string>();
  for (const cardId of completedCardIds) {
    const card = catalog.cards[cardId];
    if (!card) continue;
    for (const flag of card.grantsFlags) {
      flags.add(flag);
    }
  }
  return flags;
}

export function isEraAccessible(
  era: CardEra | undefined,
  unlockedFlags: Set<string>,
): boolean {
  if (!era || era === "any") return true;
  if (era === "adult") return unlockedFlags.has("adult-era");
  // 소년기 전용 카드는 성인기 진입 후 시간의 신전 빛의 프렐류드(can-time-travel) 전까지 일시 잠금
  return !unlockedFlags.has("adult-era") || unlockedFlags.has("can-time-travel");
}

function areRequirementsMet(card: CatalogCard, unlockedFlags: Set<string>): boolean {
  if (!isEraAccessible(card.era, unlockedFlags)) return false;
  if (!card.requiresFlags.every((flag) => unlockedFlags.has(flag))) return false;
  const anyGroups = card.requiresAnyFlags ?? [];
  return anyGroups.every(
    (group) => group.length === 0 || group.some((flag) => unlockedFlags.has(flag)),
  );
}

function getMissingRequiredFlags(card: CatalogCard, unlockedFlags: Set<string>): string[] {
  const missing: string[] = [];
  for (const flag of card.requiresFlags) {
    if (!unlockedFlags.has(flag)) missing.push(flag);
  }
  if (card.era === "adult" && !unlockedFlags.has("adult-era")) {
    missing.push("adult-era");
  }
  if (card.era === "child" && unlockedFlags.has("adult-era") && !unlockedFlags.has("can-time-travel")) {
    missing.push("can-time-travel");
  }
  return missing;
}

function getUnsatisfiedAnyGroups(
  card: CatalogCard,
  unlockedFlags: Set<string>,
): readonly (readonly string[])[] {
  return (card.requiresAnyFlags ?? []).filter(
    (group) => group.length > 0 && !group.some((flag) => unlockedFlags.has(flag)),
  );
}

// 막힌 메인 카드의 누락 선행 조건을 역추적해, 현재 열린 비메인 카드 중 메인 진행을 풀어주는 구제 카드 식별
function collectUnblockerInfo(
  prospectiveCompleted: Set<CardId>,
  prospectiveFlags: Set<string>,
  eligibleCards: readonly CatalogCard[],
  catalog: AdventureCatalog,
): { directUnblockers: Set<CardId>; rescueUnblockers: Set<CardId> } {
  const eligibleIds = new Set(eligibleCards.map((c) => c.id));
  const eligibleGrantedFlags = new Set<string>();
  const mainGrantedFlags = new Set<string>();

  for (const card of Object.values(catalog.cards)) {
    if (prospectiveCompleted.has(card.id)) continue;
    if (card.category === "main") {
      for (const flag of card.grantsFlags) mainGrantedFlags.add(flag);
    }
    if (eligibleIds.has(card.id)) {
      for (const flag of card.grantsFlags) eligibleGrantedFlags.add(flag);
    }
  }

  // 1) 직전 구제(1-hop): 미완료 메인 카드가 빠진 필수 플래그 중, 메인 카드가 아닌 현재 열린 카드만 줄 수 있는 플래그
  const directNeededFlags = new Set<string>();
  const transitiveNeededFlags = new Set<string>();

  for (const card of Object.values(catalog.cards)) {
    if (prospectiveCompleted.has(card.id) || card.category !== "main") continue;
    if (areRequirementsMet(card, prospectiveFlags)) continue;

    const missing = getMissingRequiredFlags(card, prospectiveFlags);
    const unsatisfiedOr = getUnsatisfiedAnyGroups(card, prospectiveFlags);

    for (const flag of missing) {
      transitiveNeededFlags.add(flag);
    }
    for (const group of unsatisfiedOr) {
      for (const flag of group) transitiveNeededFlags.add(flag);
    }

    // 메인 카드가 '현재 열린 비메인 카드가 주는 플래그'만 채우면 바로 열릴 때 직전 구제 부스트
    if (
      unsatisfiedOr.length === 0 &&
      missing.length > 0 &&
      missing.every((flag) => eligibleGrantedFlags.has(flag) && !mainGrantedFlags.has(flag))
    ) {
      for (const flag of missing) directNeededFlags.add(flag);
    }
  }

  // 2) 전이 폐포(Multi-hop): 막힌 메인 카드를 풀기 위한 다단계 선행 플래그 수집
  let changed = true;
  while (changed) {
    changed = false;
    for (const card of Object.values(catalog.cards)) {
      if (prospectiveCompleted.has(card.id)) continue;
      if (!card.grantsFlags.some((flag) => transitiveNeededFlags.has(flag))) continue;
      for (const flag of getMissingRequiredFlags(card, prospectiveFlags)) {
        if (!transitiveNeededFlags.has(flag)) {
          transitiveNeededFlags.add(flag);
          changed = true;
        }
      }
      for (const group of getUnsatisfiedAnyGroups(card, prospectiveFlags)) {
        for (const flag of group) {
          if (!transitiveNeededFlags.has(flag)) {
            transitiveNeededFlags.add(flag);
            changed = true;
          }
        }
      }
    }
  }

  const directUnblockers = new Set<CardId>();
  const rescueUnblockers = new Set<CardId>();

  for (const card of eligibleCards) {
    if (card.category === "main") continue;
    if (card.grantsFlags.some((flag) => directNeededFlags.has(flag))) {
      directUnblockers.add(card.id);
    }
    if (card.grantsFlags.some((flag) => transitiveNeededFlags.has(flag))) {
      rescueUnblockers.add(card.id);
    }
  }

  return { directUnblockers, rescueUnblockers };
}

function computeCardScore(
  card: CatalogCard,
  unlockedFlags: Set<string>,
  bonus: number = 0,
): number {
  const boosted =
    card.boostWhenFlags.length > 0 &&
    card.boostWhenFlags.every((flag) => unlockedFlags.has(flag));
  return card.priority + (boosted ? PRIORITY_BOOST_BONUS : 0) + bonus;
}

export function getEligibleNextCards(
  state: AdventureState,
  catalog: AdventureCatalog = DEFAULT_OOT_CATALOG,
): CatalogCard[] {
  const currentCard = catalog.cards[state.currentCardId];
  if (currentCard?.isEnding) return [];

  const prospectiveCompleted = new Set<CardId>([...state.completedCards, state.currentCardId]);
  const prospectiveFlags = collectUnlockedFlags(prospectiveCompleted, catalog);

  const rawEligible = Object.values(catalog.cards).filter((card) => {
    if (prospectiveCompleted.has(card.id)) return false;
    return areRequirementsMet(card, prospectiveFlags);
  });

  const hasEligibleMain = rawEligible.some((card) => card.category === "main");
  const { directUnblockers, rescueUnblockers } = collectUnblockerInfo(
    prospectiveCompleted,
    prospectiveFlags,
    rawEligible,
    catalog,
  );

  const bonusFor = (card: CatalogCard): number => {
    if (!hasEligibleMain && rescueUnblockers.has(card.id)) return RESCUE_UNBLOCKER_BONUS;
    if (directUnblockers.has(card.id)) return DIRECT_UNBLOCKER_BONUS;
    return 0;
  };

  return [...rawEligible].sort((a, b) => {
    const scoreDiff =
      computeCardScore(b, prospectiveFlags, bonusFor(b)) -
      computeCardScore(a, prospectiveFlags, bonusFor(a));
    if (scoreDiff !== 0) return scoreDiff;
    return a.sortOrder - b.sortOrder;
  });
}

function rotateArray<T>(items: readonly T[], offset: number): T[] {
  if (!items.length) return [];
  const normalized = ((offset % items.length) + items.length) % items.length;
  return [...items.slice(normalized), ...items.slice(0, normalized)];
}

function pickDefaultTopChoices(
  eligible: readonly CatalogCard[],
  maxChoices: number,
): CatalogCard[] {
  const picked: CatalogCard[] = [];
  const hasPicked = (id: CardId) => picked.some((existing) => existing.id === id);

  // 1순위: 최우선 메인 직행 카드 (열린 메인이 없으면 자동 구제된 최상위 카드)
  const topMain = eligible.find((card) => card.category === "main");
  if (topMain) {
    picked.push(topMain);
  } else {
    picked.push(eligible[0]);
  }

  // 2~3순위: 점수 순으로 채우되, 1·2순위가 모두 메인 갈래이고 생존/편의 카드가 열려 있으면
  // 마지막 슬롯(3순위)은 최고 점수 생존·보스 준비 또는 이동 편의 카드로 균형을 맞춘다.
  const topNonMain = eligible.find((card) => card.category !== "main" && !hasPicked(card.id));

  for (const card of eligible) {
    if (picked.length >= maxChoices) break;
    if (hasPicked(card.id)) continue;

    const isLastSlot = picked.length === maxChoices - 1;
    const allPickedAreMain = picked.every((item) => item.category === "main");
    if (isLastSlot && allPickedAreMain && card.category === "main" && topNonMain) {
      picked.push(topNonMain);
      break;
    }

    picked.push(card);
  }

  return picked;
}

export function selectRecommendedNextCards(
  state: AdventureState,
  catalog: AdventureCatalog = DEFAULT_OOT_CATALOG,
  maxChoices: number = MAX_RECOMMENDED_CHOICES,
  shuffleStep: number = 0,
): CatalogCard[] {
  const eligible = getEligibleNextCards(state, catalog);
  if (!eligible.length || maxChoices <= 0) return [];

  // 최종 보스 클리어 직후 엔딩 카드가 열렸다면 군더더기 없이 엔딩으로 단일 유도
  const endingCard = eligible.find((card) => card.isEnding);
  if (endingCard) {
    return [endingCard];
  }

  const basePicked = pickDefaultTopChoices(eligible, maxChoices);
  const normalizedStep =
    Number.isInteger(shuffleStep) && shuffleStep > 0 ? shuffleStep : 0;
  if (normalizedStep === 0 || eligible.length <= maxChoices) {
    return basePicked;
  }

  // 셔플: 열린 후보가 4장 이상일 때 메인 슬롯을 유지·순환하면서 나머지 후보를 겹침 최소화해 회전
  const mains = eligible.filter((card) => card.category === "main");
  const slot1 =
    mains.length > 0
      ? mains[normalizedStep % mains.length]
      : eligible[normalizedStep % eligible.length];
  const rest = eligible.filter((card) => card.id !== slot1.id);
  const restSlots = maxChoices - 1;
  if (restSlots <= 0 || !rest.length) {
    return [slot1];
  }

  let offset = (normalizedStep * restSlots) % rest.length;
  let picked = [slot1, ...rotateArray(rest, offset).slice(0, restSlots)];

  // 1회 셔플 직후 기본 Top 3와 정확히 같은 카드 집합이 나오지 않도록 1칸 추가 회전
  const baseIds = new Set(basePicked.map((card) => card.id));
  if (normalizedStep === 1 && picked.every((card) => baseIds.has(card.id))) {
    offset = (offset + 1) % rest.length;
    picked = [slot1, ...rotateArray(rest, offset).slice(0, restSlots)];
  }

  return picked;
}

export function applySelectNext(
  state: AdventureState,
  nextCardId: string,
  catalog: AdventureCatalog = DEFAULT_OOT_CATALOG,
): AdventureState {
  if (!isValidCardId(nextCardId, catalog)) return state;
  const eligibleIds = new Set(getEligibleNextCards(state, catalog).map((card) => card.id));
  if (!eligibleIds.has(nextCardId)) {
    return state;
  }
  return {
    ...state,
    currentCardId: nextCardId,
    selectedHistory: [...state.selectedHistory, state.currentCardId],
    completedCards: [...new Set([...state.completedCards, state.currentCardId])],
  };
}

export function applyGoBack(state: AdventureState): AdventureState {
  const prev = state.selectedHistory.at(-1);
  if (!prev) return state;
  return {
    ...state,
    currentCardId: prev,
    selectedHistory: state.selectedHistory.slice(0, -1),
    completedCards: state.completedCards.filter((id) => id !== prev),
  };
}

export function applyRevealHint(
  state: AdventureState,
  mode: HintRevealMode,
  catalog: AdventureCatalog = DEFAULT_OOT_CATALOG,
  topicId?: string,
): AdventureState {
  const current = catalog.cards[state.currentCardId];
  if (!current || !current.hintTopics.length) return state;
  const targetTopic = topicId
    ? current.hintTopics.find((topic) => topic.id === topicId)
    : current.hintTopics[0];
  if (!targetTopic || !targetTopic.hints.length) return state;
  const hintIds = targetTopic.hints.map((hint) => hint.id);
  if (mode === "all") {
    return {
      ...state,
      revealedHints: [...new Set([...state.revealedHints, ...hintIds])],
    };
  }
  const nextHint = hintIds.find((id) => !state.revealedHints.includes(id));
  if (!nextHint) return state;
  return {
    ...state,
    revealedHints: [...state.revealedHints, nextHint],
  };
}

function buildProgressView(
  state: AdventureState,
  card: CatalogCard,
  catalog: AdventureCatalog,
): AdventureProgressView {
  const completedFlags = collectUnlockedFlags(state.completedCards, catalog);
  const stones = SPIRIT_STONE_FLAGS.filter((flag) => completedFlags.has(flag)).length;
  const medallions = MEDALLION_FLAGS.filter((flag) => completedFlags.has(flag)).length;
  return {
    era: completedFlags.has("adult-era") ? "adult" : "child",
    stones,
    medallions,
    completedCount: state.completedCards.length,
    isEnding: Boolean(card.isEnding),
  };
}

export function buildAdventureView(
  state: AdventureState,
  catalog: AdventureCatalog = DEFAULT_OOT_CATALOG,
  shuffleStep: number = 0,
): AdventureView {
  const t = getMessages();
  const card = catalog.cards[state.currentCardId] ?? catalog.cards[catalog.initialCardId];

  const hintTopics: HintTopicView[] = [...card.hintTopics]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((topic) => {
      const revealedHints: RevealedHintView[] = topic.hints
        .filter((hint) => state.revealedHints.includes(hint.id))
        .map((hint) => ({
          id: hint.id,
          level: hint.level,
          label: t.guide.hintLevels[hint.level],
          text: hint.text,
          isSolution: hint.level === 3,
        }));

      const hasMoreHints = revealedHints.length < topic.hints.length;
      const nextHintLevel = hasMoreHints
        ? (topic.hints.find((hint) => !state.revealedHints.includes(hint.id))?.level ?? null)
        : null;

      return {
        id: topic.id,
        label: topic.label,
        question: topic.question,
        totalHints: topic.hints.length,
        revealedHints,
        hasMoreHints,
        nextHintLevel,
      };
    });

  const eligible = getEligibleNextCards(state, catalog);
  const hasEndingNext = eligible.some((nextCard) => nextCard.isEnding);
  const canShuffle = !card.isEnding && !hasEndingNext && eligible.length > MAX_RECOMMENDED_CHOICES;

  const nextChoices: ChoiceCardView[] = selectRecommendedNextCards(
    state,
    catalog,
    MAX_RECOMMENDED_CHOICES,
    shuffleStep,
  ).map((nextCard) => ({
    id: nextCard.id,
    category: nextCard.category,
    badge: nextCard.stepLabel,
    icon: nextCard.icon,
    title: nextCard.title,
    description: nextCard.steps[0] ?? "",
  }));

  return {
    gameId: state.gameId,
    card: {
      id: card.id,
      stepLabel: card.stepLabel,
      icon: card.icon,
      title: card.title,
      steps: card.steps,
      referenceUrl: card.referenceUrl,
      hintTopics,
      isEnding: Boolean(card.isEnding),
    },
    progress: buildProgressView(state, card, catalog),
    nextChoices,
    canShuffle,
    canGoBack: state.selectedHistory.length > 0,
  };
}
