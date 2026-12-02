import "server-only";
import type { CardCategory, CardEra, GameId } from "@/api/types";
import {
  ADVENTURES_TABLE,
  CARDS_TABLE,
  createSupabaseClient,
  HINTS_TABLE,
  type AdventureRow,
  type CardRow,
  type HintRow,
} from "@/lib/supabase";
import {
  createInitialState,
  sanitizeState,
  type AdventureState,
} from "@/server/adventure-engine";
import {
  DEFAULT_OOT_CATALOG,
  type AdventureCatalog,
  type CatalogCard,
  type CatalogHint,
  type CatalogHintTopic,
} from "@/server/oot-catalog";

// Supabase 테이블 미생성/오프라인 로컬 개발 시 서버 메모리 폴백
const fallbackStore = new Map<string, AdventureState>();
const fallbackCatalogRefs = new WeakSet<AdventureCatalog>();
fallbackCatalogRefs.add(DEFAULT_OOT_CATALOG);

function isValidLevel(value: unknown): value is 1 | 2 | 3 {
  return value === 1 || value === 2 || value === 3;
}

function normalizeCategory(value: unknown): CardCategory {
  if (value === "main" || value === "safety" || value === "utility") return value;
  return "main";
}

function normalizeEra(value: unknown): CardEra {
  if (value === "child" || value === "adult" || value === "any") return value;
  return "any";
}

function normalizeStringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
}

function normalizeFlagGroups(value: unknown): string[][] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((group): group is unknown[] => Array.isArray(group))
    .map((group) => group.filter((item): item is string => typeof item === "string"))
    .filter((group) => group.length > 0);
}

function buildCatalogFromRows(
  gameId: GameId,
  cardRows: CardRow[],
  hintRows: HintRow[],
): AdventureCatalog | null {
  if (!cardRows.length) return null;

  const topicsByCard = new Map<
    string,
    Map<string, { label: string; question: string; sortOrder: number; hints: CatalogHint[] }>
  >();

  for (const row of hintRows) {
    if (!isValidLevel(row.level)) continue;
    const topicId = (row.topic_id ?? "default").trim() || "default";
    let cardTopics = topicsByCard.get(row.card_id);
    if (!cardTopics) {
      cardTopics = new Map();
      topicsByCard.set(row.card_id, cardTopics);
    }
    let topic = cardTopics.get(topicId);
    if (!topic) {
      topic = {
        label: (row.topic_label ?? "").trim(),
        question: (row.topic_question ?? "").trim(),
        sortOrder: typeof row.topic_order === "number" ? row.topic_order : 0,
        hints: [],
      };
      cardTopics.set(topicId, topic);
    } else {
      if (!topic.label && row.topic_label) topic.label = row.topic_label.trim();
      if (!topic.question && row.topic_question) topic.question = row.topic_question.trim();
    }
    topic.hints.push({ id: row.hint_id, level: row.level, text: row.text });
  }

  const cards: Record<string, CatalogCard> = {};
  let initialCardId: string | null = null;

  for (const row of cardRows) {
    if (row.is_initial && !initialCardId) {
      initialCardId = row.card_id;
    }
    const rawTopics = topicsByCard.get(row.card_id);
    const hintTopics: CatalogHintTopic[] = rawTopics
      ? [...rawTopics.entries()]
          .map(([id, topic]) => ({
            id,
            label: topic.label || row.title,
            question: topic.question || row.hint_question || "",
            sortOrder: topic.sortOrder,
            hints: topic.hints.sort((a, b) => a.level - b.level),
          }))
          .sort((a, b) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id))
      : [];

    cards[row.card_id] = {
      id: row.card_id,
      category: normalizeCategory(row.category),
      era: normalizeEra(row.era),
      isEnding: Boolean(row.is_ending),
      stepLabel: row.step_label,
      title: row.title,
      icon: row.icon,
      steps: normalizeStringArray(row.steps),
      referenceUrl: row.reference_url,
      hintTopics,
      requiresFlags: normalizeStringArray(row.requires_flags),
      requiresAnyFlags: normalizeFlagGroups(row.requires_any_flags),
      grantsFlags: normalizeStringArray(row.grants_flags),
      priority: typeof row.priority === "number" ? row.priority : 50,
      boostWhenFlags: normalizeStringArray(row.boost_when_flags),
      sortOrder: typeof row.sort_order === "number" ? row.sort_order : 0,
    };
  }

  const resolvedInitial = initialCardId ?? cardRows[0]?.card_id;
  if (!resolvedInitial || !(resolvedInitial in cards)) return null;

  return {
    gameId,
    initialCardId: resolvedInitial,
    cards,
  };
}

export async function readAdventureCatalog(gameId: GameId = "oot"): Promise<AdventureCatalog> {
  const supabase = createSupabaseClient();
  if (!supabase) return DEFAULT_OOT_CATALOG;

  const [cardsResult, hintsResult] = await Promise.all([
    supabase
      .from(CARDS_TABLE)
      .select(
        "game_id, card_id, is_initial, is_ending, era, category, step_label, title, icon, steps, reference_url, hint_question, requires_flags, requires_any_flags, grants_flags, priority, boost_when_flags, sort_order",
      )
      .eq("game_id", gameId)
      .order("sort_order", { ascending: true }),
    supabase
      .from(HINTS_TABLE)
      .select("game_id, hint_id, card_id, topic_id, topic_label, topic_question, topic_order, level, text")
      .eq("game_id", gameId)
      .order("topic_order", { ascending: true })
      .order("level", { ascending: true }),
  ]);

  if (cardsResult.error || hintsResult.error) {
    console.warn("[zhp] Supabase catalog lookup failed; using fallback catalog", {
      cardsError: cardsResult.error?.message,
      hintsError: hintsResult.error?.message,
    });
    return DEFAULT_OOT_CATALOG;
  }

  const catalog = buildCatalogFromRows(
    gameId,
    (cardsResult.data ?? []) as CardRow[],
    (hintsResult.data ?? []) as HintRow[],
  );
  return catalog ?? DEFAULT_OOT_CATALOG;
}

function rowToState(row: AdventureRow, catalog: AdventureCatalog): AdventureState {
  return sanitizeState(
    {
      currentCardId: row.current_card_id ?? undefined,
      selectedHistory: row.selected_history,
      completedCards: Array.isArray(row.completed_cards) ? row.completed_cards : undefined,
      revealedHints: row.revealed_hints,
    },
    catalog,
  );
}

export async function readAdventureState(
  adventureId: string,
  catalog: AdventureCatalog = DEFAULT_OOT_CATALOG,
): Promise<AdventureState> {
  const supabase = createSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from(ADVENTURES_TABLE)
      .select(
        "adventure_id, current_card_id, selected_history, completed_cards, revealed_hints, updated_at",
      )
      .eq("adventure_id", adventureId)
      .maybeSingle<AdventureRow>();

    if (!error) {
      if (data) {
        const state = rowToState(data, catalog);
        fallbackStore.set(adventureId, state);
        return state;
      }
      const initial = createInitialState(catalog);
      await writeAdventureState(adventureId, initial, catalog);
      return initial;
    }

    console.warn("[zhp] Supabase adventure read failed; using memory fallback", {
      adventureId,
      error: error.message,
    });
  }

  const cached = fallbackStore.get(adventureId);
  if (cached) return sanitizeState(cached, catalog);
  const initial = createInitialState(catalog);
  fallbackStore.set(adventureId, initial);
  return initial;
}

export async function writeAdventureState(
  adventureId: string,
  state: AdventureState,
  catalog: AdventureCatalog = DEFAULT_OOT_CATALOG,
): Promise<void> {
  const clean = sanitizeState(state, catalog);
  fallbackStore.set(adventureId, clean);

  const supabase = createSupabaseClient();
  if (!supabase) return;

  // DB 카탈로그 조회에 실패해 폴백 카탈로그로 동작 중이면 DB 진행도 덮어쓰기 방지
  if (fallbackCatalogRefs.has(catalog)) {
    return;
  }

  const { error } = await supabase.from(ADVENTURES_TABLE).upsert({
    adventure_id: adventureId,
    current_card_id: clean.currentCardId,
    selected_history: clean.selectedHistory,
    completed_cards: clean.completedCards,
    revealed_hints: clean.revealedHints,
    updated_at: new Date().toISOString(),
  });

  if (error) {
    console.warn("[zhp] Supabase adventure write failed", {
      adventureId,
      error: error.message,
    });
  }
}
