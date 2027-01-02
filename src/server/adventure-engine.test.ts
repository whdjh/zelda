import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { getMessages } from "../i18n/index.ts";
import {
  applyGoBack,
  applyRevealHint,
  applySelectNext,
  buildAdventureView,
  createInitialState,
  getEligibleNextCards,
  selectRecommendedNextCards,
  type AdventureState,
} from "./adventure-engine.ts";
import { DEFAULT_OOT_CATALOG, type AdventureCatalog } from "./oot-catalog.ts";

const VALID_ICONS = new Set([
  "/assets/zelda/adventure-emblem.webp",
  "/assets/zelda/sword-shield.webp",
  "/assets/zelda/fairy-bottle.webp",
  "/assets/zelda/ocarina.webp",
  "/assets/zelda/hint-fairy.webp",
  "/assets/zelda/gerudo-bow.webp",
  "/assets/zelda/biggoron-sword.webp",
]);

function followPath(cardIds: readonly string[], catalog: AdventureCatalog = DEFAULT_OOT_CATALOG): AdventureState {
  let state = createInitialState(catalog);
  for (const nextId of cardIds) {
    const before = state.currentCardId;
    const next = applySelectNext(state, nextId, catalog);
    assert.equal(
      next.currentCardId,
      nextId,
      `${before}에서 ${nextId} 선택 실패 (열린 후보: ${getEligibleNextCards(state, catalog).map((c) => c.id).join(", ")})`,
    );
    state = next;
  }
  return state;
}

function runTop3Policy(
  picker: (choiceCount: number, stepIndex: number) => number,
  catalog: AdventureCatalog = DEFAULT_OOT_CATALOG,
): { state: AdventureState; visited: string[] } {
  let state = createInitialState(catalog);
  const visited: string[] = [state.currentCardId];
  const maxSteps = Object.keys(catalog.cards).length + 5;

  for (let step = 0; step < maxSteps; step++) {
    const view = buildAdventureView(state, catalog);
    if (view.card.isEnding) {
      assert.equal(view.nextChoices.length, 0, "엔딩 카드에서는 다음 선택지가 비어 있어야 한다");
      return { state, visited };
    }
    assert.ok(
      view.nextChoices.length > 0,
      `막다른 길 발생! 현재=${state.currentCardId}, 경로=${visited.join(" -> ")}`,
    );
    assert.ok(view.nextChoices.length <= 3, "Top 3 제한을 초과하면 안 된다");

    const idx = Math.min(picker(view.nextChoices.length, step), view.nextChoices.length - 1);
    const chosen = view.nextChoices[idx];
    assert.ok(chosen, "유효한 선택 카드가 존재해야 한다");
    state = applySelectNext(state, chosen.id, catalog);
    assert.equal(state.currentCardId, chosen.id);
    visited.push(chosen.id);
  }

  assert.fail(`엔딩에 도달하지 못하고 최대 스텝 초과: ${visited.join(" -> ")}`);
}

test("백엔드 격리: 클라이언트 i18n 사전에는 카드·힌트 원본이 포함되지 않는다", () => {
  const clientMessages = getMessages() as Record<string, unknown>;
  assert.equal("cards" in clientMessages, false);
  assert.equal("hints" in clientMessages, false);
});

test("카탈로그 무결성: 33장 전체 카드·힌트·GameWith 링크·SQL 시드가 일치한다", () => {
  const cards = Object.values(DEFAULT_OOT_CATALOG.cards);
  assert.equal(cards.length, 33);

  const seenHintIds = new Set<string>();
  for (const card of cards) {
    assert.ok(card.steps.length >= 1 && card.steps.length <= 3, `${card.id}: steps는 1~3줄`);
    assert.ok(
      card.referenceUrl.startsWith("https://gamewith.jp/zelda-tokino-ocarina/"),
      `${card.id}: GameWith 단일 URL 규칙 위반 (${card.referenceUrl})`,
    );
    assert.ok(VALID_ICONS.has(card.icon), `${card.id}: 허용되지 않은 아이콘 경로 (${card.icon})`);

    for (const topic of card.hintTopics) {
      assert.deepEqual(
        topic.hints.map((h) => h.level),
        [1, 2, 3],
        `${card.id}/${topic.id}: 힌트는 정확히 1·2·3단계여야 한다`,
      );
      for (const hint of topic.hints) {
        assert.equal(seenHintIds.has(hint.id), false, `중복 hint_id: ${hint.id}`);
        seenHintIds.add(hint.id);
      }
    }
  }

  const schemaSql = readFileSync(path.resolve(process.cwd(), "supabase/schema.sql"), "utf8");
  for (const card of cards) {
    assert.ok(schemaSql.includes(`'${card.id}'`), `supabase/schema.sql에 카드 ${card.id} 누락`);
  }
  for (const hintId of seenHintIds) {
    assert.ok(schemaSql.includes(`'${hintId}'`), `supabase/schema.sql에 힌트 ${hintId} 누락`);
  }
  assert.ok(
    schemaSql.includes(`(${cards.length}장 카드 / ${seenHintIds.size}개 3단계 힌트)`),
    "supabase/schema.sql 헤더와 카탈로그 개수가 일치해야 한다 (npm run sync:schema 필요)",
  );
});

test("서버 엔진: 미공개 힌트는 뷰모델에 포함되지 않는다", () => {
  const initial = createInitialState();
  const view0 = buildAdventureView(initial);
  assert.equal(view0.card.id, "kokiri-gear");
  assert.equal(view0.progress.era, "child");
  assert.equal(view0.progress.stones, 0);
  assert.equal(view0.card.hintTopics.length, 1);
  assert.equal(view0.card.hintTopics[0]?.revealedHints.length, 0);
  assert.equal(view0.card.hintTopics[0]?.nextHintLevel, 1);

  const after1 = applyRevealHint(initial, "next");
  const view1 = buildAdventureView(after1);
  assert.equal(view1.card.hintTopics[0]?.revealedHints.length, 1);
  assert.equal(view1.card.hintTopics[0]?.revealedHints[0]?.isSolution, false);
  assert.equal(view1.card.hintTopics[0]?.nextHintLevel, 2);

  const afterAll = applyRevealHint(after1, "all");
  const viewAll = buildAdventureView(afterAll);
  assert.equal(viewAll.card.hintTopics[0]?.revealedHints.length, 3);
  assert.equal(viewAll.card.hintTopics[0]?.revealedHints[2]?.isSolution, true);
  assert.equal(viewAll.card.hintTopics[0]?.hasMoreHints, false);
});

test("서버 엔진: 멀티 힌트 카드는 선택한 주제만 단계적으로 공개된다", () => {
  const deku = applySelectNext(createInitialState(), "deku-tree");
  const view0 = buildAdventureView(deku);
  assert.deepEqual(
    view0.card.hintTopics.map((topic) => topic.id),
    ["big-skulltula", "floor-web", "b1-gimmick", "deku-scrubs", "boss-gohma"],
  );
  assert.equal(
    view0.card.hintTopics.every((topic) => topic.revealedHints.length === 0),
    true,
  );

  const afterSpider1 = applyRevealHint(deku, "next", undefined, "big-skulltula");
  const afterGohmaAll = applyRevealHint(afterSpider1, "all", undefined, "boss-gohma");
  const afterInvalidTopic = applyRevealHint(afterGohmaAll, "all", undefined, "unknown-topic");
  assert.deepEqual(afterInvalidTopic.revealedHints, afterGohmaAll.revealedHints);

  const view = buildAdventureView(afterInvalidTopic);
  const spiderTopic = view.card.hintTopics.find((topic) => topic.id === "big-skulltula");
  const webTopic = view.card.hintTopics.find((topic) => topic.id === "floor-web");
  const gohmaTopic = view.card.hintTopics.find((topic) => topic.id === "boss-gohma");

  assert.equal(spiderTopic?.revealedHints.length, 1);
  assert.equal(spiderTopic?.nextHintLevel, 2);
  assert.equal(webTopic?.revealedHints.length, 0);
  assert.equal(gohmaTopic?.revealedHints.length, 3);
  assert.equal(gohmaTopic?.hasMoreHints, false);
});

test("서버 엔진: 선형 해금 및 이전 카드 복귀 시 완료 상태가 복원된다", () => {
  const initial = createInitialState();
  const invalid = applySelectNext(initial, "hyrule-castle");
  assert.equal(invalid.currentCardId, "kokiri-gear");

  const deku = applySelectNext(initial, "deku-tree");
  assert.equal(deku.currentCardId, "deku-tree");
  assert.deepEqual(deku.completedCards, ["kokiri-gear"]);

  const viewDeku = buildAdventureView(deku);
  assert.equal(viewDeku.canGoBack, true);
  assert.deepEqual(
    viewDeku.nextChoices.map((c) => c.id),
    ["hyrule-castle"],
  );

  const back = applyGoBack(deku);
  assert.equal(back.currentCardId, "kokiri-gear");
  assert.deepEqual(back.completedCards, []);
});

test("하이랄 성 직후: 메인(사리아의 노래) · 안전(카카리코) · 편의(론론) Top 3 및 비선형 진행", () => {
  const castle = followPath(["deku-tree", "hyrule-castle"]);
  const castleView = buildAdventureView(castle);

  assert.equal(castleView.progress.era, "child");
  assert.equal(castleView.progress.stones, 1);
  assert.deepEqual(
    castleView.nextChoices.map((c) => c.id),
    ["lost-woods-saria", "kakariko-prep", "lonlon-child"],
  );

  // 카카리코 → 론론 → 미로숲 순으로 돌아도 도동고의 동굴로 자연 연결
  const afterDetour = followPath([
    "deku-tree",
    "hyrule-castle",
    "kakariko-prep",
    "lonlon-child",
    "lost-woods-saria",
  ]);
  const detourView = buildAdventureView(afterDetour);
  assert.equal(detourView.nextChoices[0]?.id, "dodongo-cavern");
});

test("시대 잠금 검증: 성인기 진입 후 숲의 신전 전까지 어린이 전용 카드가 절대 노출되지 않는다", () => {
  // 선택 소년기 카드(kakariko-prep, lonlon-child, fairy-spin-attack)를 모두 건너뛰고 마스터 소드 직행
  const adultEntry = followPath([
    "deku-tree",
    "hyrule-castle",
    "lost-woods-saria",
    "dodongo-cavern",
    "zora-domain",
    "jabu-jabu",
    "temple-of-time",
  ]);

  // 시간의 신전 완료 직후(성인기, 숲의 신전 미완료)
  const dampe = applySelectNext(adultEntry, "dampe-hookshot");
  const dampeEligibleIds = getEligibleNextCards(dampe).map((c) => c.id);
  const dampeView = buildAdventureView(dampe);

  assert.equal(dampeView.progress.era, "adult");
  assert.equal(dampeView.progress.medallions, 1);
  assert.equal(dampeEligibleIds.includes("kakariko-prep"), false);
  assert.equal(dampeEligibleIds.includes("lonlon-child"), false);
  assert.equal(dampeEligibleIds.includes("fairy-spin-attack"), false);

  // 숲의 신전 직후에는 시간의 신전(빛의 프렐류드)이 최우선 메인으로 열리며, 아직 소년기 카드는 잠금 상태
  const forest = applySelectNext(dampe, "forest-temple");
  const forestView = buildAdventureView(forest);
  assert.equal(forestView.nextChoices[0]?.id, "prelude-of-light");
  const afterForestIds = getEligibleNextCards(forest).map((c) => c.id);
  assert.equal(afterForestIds.includes("kakariko-prep"), false);
  assert.equal(afterForestIds.includes("lonlon-child"), false);

  // 시간의 신전에서 빛의 프렐류드 습득(can-time-travel) 후 놓친 소년기 카드가 다시 열림
  const prelude = applySelectNext(forest, "prelude-of-light");
  const afterPreludeIds = getEligibleNextCards(prelude).map((c) => c.id);
  assert.equal(afterPreludeIds.includes("kakariko-prep"), true);
  assert.equal(afterPreludeIds.includes("lonlon-child"), true);
});

test("비선형 역순 시나리오: 숲 → 물 → 화염 + 에포나 스킵 + 영혼 → 어둠 역순 완주", () => {
  const ending = followPath([
    "deku-tree",
    "hyrule-castle",
    "lost-woods-saria",
    "dodongo-cavern",
    "fairy-dins-fire",
    "zora-domain",
    "jabu-jabu",
    "temple-of-time",
    "dampe-hookshot",
    "forest-temple",
    "prelude-of-light",
    // 화염의 신전보다 얼음 동굴 → 물의 신전을 먼저 공략! (에포나도 스킵)
    "ice-cavern",
    "water-temple",
    // 물의 신전 longshot으로 에포나 없이 겔드 요새 개방!
    "gerudo-fortress",
    "goron-tunic-prep",
    "fire-temple",
    "bottom-of-well",
    // 어둠의 신전보다 영혼의 신전을 먼저 공략!
    "spirit-temple",
    "shadow-temple",
    "ganon-castle-trials",
    "skulltula-10-wallet",
    "fairy-double-defense",
    "ganon-final-boss",
    "hyrule-ending",
  ]);

  const view = buildAdventureView(ending);
  assert.equal(view.card.isEnding, true);
  assert.equal(view.progress.isEnding, true);
  assert.equal(view.progress.medallions, 6);
  assert.equal(view.nextChoices.length, 0);
});

test("슈퍼 헤비 유저 증명: Top 3만 눌러 어떤 선택 패턴을 타도 100% 막힘 없이 엔딩에 도달한다", () => {
  const deterministicPolicies: Array<[string, (count: number, step: number) => number]> = [
    ["항상 1순위(메인 직진 · 자동 구제 검증)", () => 0],
    ["항상 2순위(생존·보스 준비 우선)", (count) => Math.min(1, count - 1)],
    ["항상 3순위(이동·편의·우회 최우선)", (count) => count - 1],
    ["1순위↔3순위 교차", (count, step) => (step % 2 === 0 ? 0 : count - 1)],
    ["2순위↔1순위 교차", (count, step) => (step % 2 === 0 ? Math.min(1, count - 1) : 0)],
    ["역순 순환(3→2→1)", (count, step) => (count - 1) - (step % count)],
  ];

  for (const [label, policy] of deterministicPolicies) {
    const result = runTop3Policy(policy);
    assert.equal(
      result.state.currentCardId,
      "hyrule-ending",
      `정책 [${label}] 엔딩 도달 실패`,
    );
  }

  // 결정론적 의사난수(LCG)로 300회 무작위 Top 3 플레이스루 전수 검증
  let seed = 20261105;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed;
  };

  const everVisited = new Set<string>();
  for (let trial = 0; trial < 300; trial++) {
    const { state, visited } = runTop3Policy((count) => nextRand() % count);
    assert.equal(state.currentCardId, "hyrule-ending", `무작위 시도 #${trial} 엔딩 실패`);
    for (const id of visited) everVisited.add(id);
  }

  // 카탈로그의 33장 전체가 실제 Top 3 추천 흐름 안에서 100% 도달 가능함을 증명
  const unreachable = Object.keys(DEFAULT_OOT_CATALOG.cards).filter((id) => !everVisited.has(id));
  assert.deepEqual(unreachable, [], `Top 3 흐름에서 도달 불가한 죽은 카드 존재: ${unreachable.join(", ")}`);
});

test("풀 추천: 열린 후보가 4장 이상일 때 메인 1장 + 최고 추천 2장만 Top 3로 선별한다", () => {
  const richCatalog: AdventureCatalog = {
    gameId: "oot",
    initialCardId: "start",
    cards: {
      start: {
        id: "start",
        category: "main",
        stepLabel: "시작",
        title: "시작",
        icon: "/assets/zelda/adventure-emblem.webp",
        steps: ["출발"],
        referenceUrl: "https://gamewith.jp/zelda-tokino-ocarina/563310",
        hintTopics: [],
        requiresFlags: [],
        grantsFlags: ["open"],
        priority: 100,
        boostWhenFlags: [],
        sortOrder: 1,
      },
      "main-next": {
        id: "main-next",
        category: "main",
        stepLabel: "메인",
        title: "도동고의 동굴",
        icon: "/assets/zelda/sword-shield.webp",
        steps: ["폭탄 확보"],
        referenceUrl: "https://gamewith.jp/zelda-tokino-ocarina/563393",
        hintTopics: [],
        requiresFlags: ["open"],
        grantsFlags: ["bombs"],
        priority: 60,
        boostWhenFlags: [],
        sortOrder: 2,
      },
      "side-low": {
        id: "side-low",
        category: "utility",
        stepLabel: "낮은 우선순위",
        title: "미니게임",
        icon: "/assets/zelda/ocarina.webp",
        steps: ["사격장"],
        referenceUrl: "https://gamewith.jp/zelda-tokino-ocarina/563310",
        hintTopics: [],
        requiresFlags: ["open"],
        grantsFlags: [],
        priority: 40,
        boostWhenFlags: [],
        sortOrder: 3,
      },
      "side-high": {
        id: "side-high",
        category: "safety",
        stepLabel: "높은 추천",
        title: "대요정의 샘",
        icon: "/assets/zelda/fairy-bottle.webp",
        steps: ["회전 베기 획득"],
        referenceUrl: "https://gamewith.jp/zelda-tokino-ocarina/563324",
        hintTopics: [],
        requiresFlags: ["open"],
        grantsFlags: ["magic"],
        priority: 95,
        boostWhenFlags: [],
        sortOrder: 4,
      },
      "side-boosted": {
        id: "side-boosted",
        category: "utility",
        stepLabel: "시점 추천",
        title: "에포나의 노래",
        icon: "/assets/zelda/ocarina.webp",
        steps: ["말 호출 노래"],
        referenceUrl: "https://gamewith.jp/zelda-tokino-ocarina/563310",
        hintTopics: [],
        requiresFlags: ["open"],
        grantsFlags: ["epona"],
        priority: 70,
        boostWhenFlags: ["open"],
        sortOrder: 5,
      },
    },
  };

  const view = buildAdventureView(createInitialState(richCatalog), richCatalog);
  // 메인(main-next)이 1순위 고정, 나머지 풀 중 점수 높은 side-boosted(100)·side-high(95)가 2·3순위, side-low(40)는 제외
  assert.deepEqual(
    view.nextChoices.map((c) => c.id),
    ["main-next", "side-boosted", "side-high"],
  );
  assert.equal(view.canShuffle, true);
  assert.equal(selectRecommendedNextCards(createInitialState(richCatalog), richCatalog).length, 3);

  // 셔플 1회 시 숨겨졌던 side-low가 즉시 노출되며 중복 카드가 없다
  const shuffled1 = buildAdventureView(createInitialState(richCatalog), richCatalog, 1);
  const shuffledIds = shuffled1.nextChoices.map((c) => c.id);
  assert.equal(new Set(shuffledIds).size, 3);
  assert.equal(shuffledIds.includes("side-low"), true);
  assert.equal(shuffledIds[0], "main-next");
});

test("증강 카드 셔플: 열린 후보가 3장 이하일 땐 비활성, 4장 이상일 땐 모든 후보를 순환·선택할 수 있다", () => {
  // 선형 단계(1장) 및 하이랄 성 → 카카리코 완료 직후(3장 이하) → 셔플 비활성
  assert.equal(buildAdventureView(createInitialState()).canShuffle, false);
  const threeLeft = followPath(["deku-tree", "hyrule-castle", "kakariko-prep"]);
  assert.equal(getEligibleNextCards(threeLeft).length, 3);
  assert.equal(buildAdventureView(threeLeft).canShuffle, false);

  // 하이랄 성 직후: 4장 열림(사리아·카카리코·론론·어른의 지갑) → 셔플 활성
  const castle = followPath(["deku-tree", "hyrule-castle"]);
  assert.equal(buildAdventureView(castle).canShuffle, true);

  // 숲의 신전 완료 직후(선택 카드 다수 미완료): 열린 후보 4장 이상 → 셔플 활성
  const afterForest = followPath([
    "deku-tree",
    "hyrule-castle",
    "lost-woods-saria",
    "dodongo-cavern",
    "zora-domain",
    "jabu-jabu",
    "temple-of-time",
    "dampe-hookshot",
    "forest-temple",
  ]);
  const eligibleIds = getEligibleNextCards(afterForest).map((c) => c.id);
  assert.ok(eligibleIds.length > 3, `열린 후보가 4장 이상이어야 한다 (현재 ${eligibleIds.length}장)`);

  const round0 = buildAdventureView(afterForest, DEFAULT_OOT_CATALOG, 0);
  const round1 = buildAdventureView(afterForest, DEFAULT_OOT_CATALOG, 1);
  assert.equal(round0.canShuffle, true);
  assert.equal(round1.canShuffle, true);
  assert.notDeepEqual(
    round1.nextChoices.map((c) => c.id),
    round0.nextChoices.map((c) => c.id),
    "1회 셔플은 기본 Top 3와 다른 조합을 보여줘야 한다",
  );

  // 여러 번 셔플하면 현재 열린 모든 카드가 최소 1회 이상 등장하고, 그중 어떤 카드든 즉시 선택 가능하다
  const seenAcrossShuffles = new Set<string>();
  for (let step = 0; step <= eligibleIds.length; step++) {
    const view = buildAdventureView(afterForest, DEFAULT_OOT_CATALOG, step);
    const ids = view.nextChoices.map((c) => c.id);
    assert.equal(new Set(ids).size, ids.length, "셔플 결과에 중복 카드가 없어야 한다");
    for (const id of ids) {
      seenAcrossShuffles.add(id);
      const transitioned = applySelectNext(afterForest, id);
      assert.equal(transitioned.currentCardId, id, `셔플로 노출된 카드 ${id}는 바로 선택 가능해야 한다`);
    }
  }
  assert.deepEqual(
    [...seenAcrossShuffles].sort(),
    [...eligibleIds].sort(),
    "셔플을 반복하면 열린 모든 후보 카드를 확인할 수 있어야 한다",
  );

  // 최종 보스 직후(엔딩 카드 단일 유도)와 엔딩 화면에서는 셔플 비활성
  const beforeEnding = followPath([
    "deku-tree",
    "hyrule-castle",
    "lost-woods-saria",
    "dodongo-cavern",
    "fairy-dins-fire",
    "zora-domain",
    "jabu-jabu",
    "temple-of-time",
    "dampe-hookshot",
    "forest-temple",
    "prelude-of-light",
    "goron-tunic-prep",
    "fire-temple",
    "ice-cavern",
    "water-temple",
    "bottom-of-well",
    "shadow-temple",
    "gerudo-fortress",
    "spirit-temple",
    "ganon-castle-trials",
    "ganon-final-boss",
  ]);
  const finalBossView = buildAdventureView(beforeEnding);
  assert.equal(finalBossView.canShuffle, false);
  assert.deepEqual(
    finalBossView.nextChoices.map((c) => c.id),
    ["hyrule-ending"],
  );
});
