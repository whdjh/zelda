import type { CardCategory, CardId, GameId } from "../api/types.ts";

export interface CatalogHint {
  id: string;
  level: 1 | 2 | 3;
  text: string;
}

export interface CatalogHintTopic {
  id: string;
  label: string;
  question: string;
  sortOrder: number;
  hints: readonly CatalogHint[];
}

export interface CatalogCard {
  id: CardId;
  category: CardCategory;
  stepLabel: string;
  title: string;
  icon: string;
  steps: readonly string[];
  referenceUrl: string;
  hintTopics: readonly CatalogHintTopic[];
  requiresFlags: readonly string[];
  grantsFlags: readonly string[];
  priority: number;
  boostWhenFlags: readonly string[];
  sortOrder: number;
}

export interface AdventureCatalog {
  gameId: GameId;
  initialCardId: CardId;
  cards: Record<CardId, CatalogCard>;
}

// Supabase zhp_cards / zhp_hints 미생성·오프라인 환경용 폴백 시드 카탈로그
export const DEFAULT_OOT_CATALOG: AdventureCatalog = {
  gameId: "oot",
  initialCardId: "kokiri-gear",
  cards: {
    "kokiri-gear": {
      id: "kokiri-gear",
      category: "main",
      stepLabel: "1단계",
      title: "출발 장비 확보",
      icon: "/assets/zelda/sword-shield.png",
      steps: [
        "데크나무님께 가는 터널은 미도가 막고 있어요. 검과 방패를 둘 다 갖춰야 지나갈 수 있습니다.",
        "숲 연습소에서 주목(ZL)·사이드 점프·백 텀블링 훈련을 마치고, 그 너머 시련의 장에서 코키리의 검을 얻습니다.",
        "풀·항아리로 루피를 모아 상점에서 데크의 방패(40루피)를 산 뒤 미도에게 돌아갑니다.",
      ],
      referenceUrl: "https://gamewith.jp/zelda-tokino-ocarina/563396",
      hintTopics: [
        {
          id: "default",
          label: "검과 방패",
          question: "검과 방패를 어디서 얻는지 모르겠어요.",
          sortOrder: 10,
          hints: [
            {
              id: "kokiri-gear-1",
              level: 1,
              text: "연습소 훈련을 끝까지 마치면 검이 있는 곳을 알려줘요. 방패는 상점 진열대를 확인해 보세요.",
            },
            {
              id: "kokiri-gear-2",
              level: 2,
              text: "연습소 벽의 좁은 구멍 너머에서 바위가 굴러다녀요. 바위가 막 지나간 뒤가 움직일 타이밍이고, 중간에 숨을 곳도 있어요. 40루피는 풀과 항아리만으로도 금방 모여요.",
            },
            {
              id: "kokiri-gear-3",
              level: 3,
              text: "바위가 지나가면 반시계 방향으로 돌아 사다리를 오르고, 점프해서 가운데 언덕의 상자를 열면 검이에요. 방패는 상점에서 사면 바로 장착됩니다.",
            },
          ],
        },
      ],
      requiresFlags: [],
      grantsFlags: ["kokiri-gear-done"],
      priority: 100,
      boostWhenFlags: [],
      sortOrder: 10,
    },
    "deku-tree": {
      id: "deku-tree",
      category: "main",
      stepLabel: "2단계",
      title: "데크나무님 속",
      icon: "/assets/zelda/adventure-emblem.png",
      steps: [
        "2층에서 데크 너츠 탄을 방패로 튕긴 뒤 직접 공격해 지나가고, 요정의 새총(R 선택 · ZR 조준·발사)을 챙겨 3층으로 오릅니다.",
        "3층 꼭대기 점프대에서 1층 중앙 거미줄을 뚫고 지하로 내려갑니다. 이후 나오는 거미줄은 데크의 가지에 불을 옮겨 태워 지나갑니다.",
        "지하 1층 불·물길 기믹과 지하 2층 데크 너츠 3마리를 통과해 보스 갑각기생수 고마를 쓰러뜨리고, 생명의 그릇과 코키리 비취를 얻습니다.",
      ],
      referenceUrl: "https://gamewith.jp/zelda-tokino-ocarina/563395",
      hintTopics: [
        {
          id: "big-skulltula",
          label: "큰 거미",
          question: "3층의 큰 거미(빅 스탈튤라)가 칼로 때려도 안 죽어요.",
          sortOrder: 10,
          hints: [
            {
              id: "deku-tree-spider-1",
              level: 1,
              text: "앞쪽 등껍질은 단단해서 정면 공격이 튕겨 나요. 가까이 갔을 때 거미가 몸을 돌리는 움직임을 잘 살펴보세요.",
            },
            {
              id: "deku-tree-spider-2",
              level: 2,
              text: "가까이 다가가면 회전하면서 잠시 부드러운 배 쪽이 드러나요. 딱 그 순간이 약점이에요.",
            },
            {
              id: "deku-tree-spider-3",
              level: 3,
              text: "가까이 접근해 회전을 유도한 뒤, 파란 배가 보일 때 주목 상태에서 점프 베기로 노리면 한 번에 처치할 수 있어요.",
            },
          ],
        },
        {
          id: "floor-web",
          label: "1층 거미줄",
          question: "1층 중앙 바닥 거미줄을 못 뚫고 막혔어요.",
          sortOrder: 20,
          hints: [
            {
              id: "deku-tree-1",
              level: 1,
              text: "바닥 거미줄은 그냥 밟아서는 뚫리지 않아요. 더 높은 층에서 중앙을 내려다보세요.",
            },
            {
              id: "deku-tree-2",
              level: 2,
              text: "2층 높이에서는 뛰어내려도 튕겨 올라와요. 3층까지 올라가야 충분히 힘을 실어 떨어질 수 있어요.",
            },
            {
              id: "deku-tree-3",
              level: 3,
              text: "3층 꼭대기 점프대에서 1층 거미줄 정중앙을 향해 뛰어내리면 뚫고 지하 1층으로 내려갑니다. 이후 만나는 거미줄은 불 붙인 데크의 가지로 태우세요.",
            },
          ],
        },
        {
          id: "b1-gimmick",
          label: "지하 불·물길",
          question: "지하 1층 거미줄과 물이 찬 방에서 진행이 막혔어요.",
          sortOrder: 30,
          hints: [
            {
              id: "deku-tree-b1-1",
              level: 1,
              text: "지하에서는 불이 붙은 기둥, 데크의 가지, 그리고 물속 바닥과 옮길 수 있는 바위를 둘러보세요.",
            },
            {
              id: "deku-tree-b1-2",
              level: 2,
              text: "데크의 가지를 불기둥에 대면 불을 옮겨 거미줄이나 다른 기둥에 붙일 수 있어요. 물이 찬 방은 물속 바닥에 숨은 발판이 있어요.",
            },
            {
              id: "deku-tree-b1-3",
              level: 3,
              text: "불기둥에서 데크의 가지로 불을 옮겨 거미줄과 주변 기둥을 태우고, 물 방은 잠수해 왼쪽 바닥 발판을 눌러 물을 빼세요. 동쪽 위 언덕의 네모 바위를 떨어뜨리면 위아래 지름길이 열려 불을 다시 가져와 바닥 거미줄을 태울 수 있어요.",
            },
          ],
        },
        {
          id: "deku-scrubs",
          label: "데크 너츠 3마리",
          question: "지하 2층 데크 너츠 3마리를 잡아도 문이 안 열려요.",
          sortOrder: 40,
          hints: [
            {
              id: "deku-tree-scrubs-1",
              level: 1,
              text: "무작정 먼저 보이는 녀석부터 잡으면 다시 숨어요. 앞서 지하 1층 데크 너츠가 알려준 숫자를 떠올려 보세요.",
            },
            {
              id: "deku-tree-scrubs-2",
              level: 2,
              text: "지하 1층에서 얻은 숫자 힌트는 '231'이에요. 왼쪽에서부터 차례를 세어 보세요.",
            },
            {
              id: "deku-tree-scrubs-3",
              level: 3,
              text: "왼쪽부터 2번째 → 3번째 → 1번째 순서로 탄을 방패로 반사한 뒤, 튀어나온 데크 너츠를 직접 때리면 보스 방 문이 열립니다.",
            },
          ],
        },
        {
          id: "boss-gohma",
          label: "보스 고마",
          question: "보스 갑각기생수 고마를 어떻게 쓰러뜨려야 할지 모르겠어요.",
          sortOrder: 50,
          hints: [
            {
              id: "deku-tree-gohma-1",
              level: 1,
              text: "평소에는 눈을 감싸고 있지만, 공격하기 직전에 눈 상태가 달라져요. 싸우다 위쪽으로 올라갈 때도 시선을 놓치지 마세요.",
            },
            {
              id: "deku-tree-gohma-2",
              level: 2,
              text: "공격 직전 눈의 방어가 풀릴 때 새총으로 맞추면 기절해요. 주목이 풀리며 천장에 붙었을 때도 새총으로 눈을 노릴 수 있어요.",
            },
            {
              id: "deku-tree-gohma-3",
              level: 3,
              text: "공격 직전 눈이 열릴 때 새총(R 선택 · ZR 발사)으로 맞춰 기절시킨 뒤 검으로 몰아치세요. 천장에 올라가면 눈을 조준해 쏴서 떨어뜨린 뒤 같은 패턴으로 마무리하면 됩니다.",
            },
          ],
        },
      ],
      requiresFlags: ["kokiri-gear-done"],
      grantsFlags: ["deku-tree-done", "fairy-ocarina"],
      priority: 95,
      boostWhenFlags: [],
      sortOrder: 20,
    },
    "hyrule-castle": {
      id: "hyrule-castle",
      category: "main",
      stepLabel: "3단계",
      title: "하이랄 성 잠입",
      icon: "/assets/zelda/adventure-emblem.png",
      steps: [
        "숲 출구 다리에서 요정의 오카리나를 받고 성하마을로 갑니다. (약국 벌레 잡기로 첫 빈 병도 챙길 수 있음)",
        "성 앞 말론에게 신기한 알을 받아 성문을 넘고, 자고 있는 타론을 깨워 안뜰로 들어갑니다.",
        "경비병을 피해 젤다 공주에게 편지를, 임파에게 젤다의 자장가를 배웁니다.",
      ],
      referenceUrl: "https://gamewith.jp/zelda-tokino-ocarina/563394",
      hintTopics: [
        {
          id: "default",
          label: "성문 잠입",
          question: "성문이 닫혀 있어서 안으로 못 들어가요.",
          sortOrder: 10,
          hints: [
            {
              id: "hyrule-castle-1",
              level: 1,
              text: "닫힌 성문 앞에서 말론이 서 있는 쪽 벽면을 살펴보세요.",
            },
            {
              id: "hyrule-castle-2",
              level: 2,
              text: "담쟁이덩굴을 타고 성문 위로 올라가면 반대편 사다리로 내려갈 수 있어요.",
            },
            {
              id: "hyrule-castle-3",
              level: 3,
              text: "말론 옆 담쟁이덩굴로 성문을 넘은 뒤, 부화한 꼬꼬로 해자 옆 타론을 깨우고 상자를 밀어 배수구로 들어가세요.",
            },
          ],
        },
      ],
      requiresFlags: ["deku-tree-done"],
      grantsFlags: ["zelda-letter", "zelda-lullaby", "talon-awake"],
      priority: 90,
      boostWhenFlags: [],
      sortOrder: 30,
    },
    "goron-main": {
      id: "goron-main",
      category: "main",
      stepLabel: "메인 직행",
      title: "데스마운틴 & 고론 시티",
      icon: "/assets/zelda/sword-shield.png",
      steps: [
        "카카리코 마을 북쪽 관문에서 젤다의 편지를 보여주고 등산로로 오릅니다.",
        "고론 시티 최하층 문 앞에서 젤다의 자장가를 연주해 족장 다루니아를 만납니다.",
        "이후 도돈고의 동굴 진입 준비로 이어집니다.",
      ],
      referenceUrl: "https://gamewith.jp/zelda-tokino-ocarina/563393",
      hintTopics: [],
      requiresFlags: ["zelda-letter", "zelda-lullaby"],
      grantsFlags: ["goron-city-visited"],
      priority: 85,
      boostWhenFlags: [],
      sortOrder: 40,
    },
    "kakariko-prep": {
      id: "kakariko-prep",
      category: "safety",
      stepLabel: "안전 준비",
      title: "카카리코 생존 · 태양의 노래",
      icon: "/assets/zelda/fairy-bottle.png",
      steps: [
        "카카리코 마을에서 흩어진 닭 7마리를 울타리에 모아 빈 병을 챙깁니다.",
        "밤에 마을 뒤 묘지에서 꽃이 놓인 비석을 당겨 하일리아 방패를 무료로 얻습니다. (소년기에는 웅크려 불·낙석을 막는 용도)",
        "묘지 안쪽 왕가의 무덤 앞에서 젤다의 자장가를 연주해 태양의 노래를 배웁니다.",
      ],
      referenceUrl: "https://gamewith.jp/zelda-tokino-ocarina/570653",
      hintTopics: [
        {
          id: "default",
          label: "묘지·왕가의 무덤",
          question: "묘지 비석이 안 움직이거나 왕가의 무덤이 안 열려요.",
          sortOrder: 10,
          hints: [
            {
              id: "kakariko-prep-1",
              level: 1,
              text: "묘지에서는 낮과 밤에 할 수 있는 행동이 달라요. 민가 침대로도 밤을 만들 수 있습니다.",
            },
            {
              id: "kakariko-prep-2",
              level: 2,
              text: "방패가 숨겨진 비석은 밤에만 당길 수 있고, 왕가의 무덤 앞 바닥에는 트라이포스 문양이 있어요.",
            },
            {
              id: "kakariko-prep-3",
              level: 3,
              text: "밤에 꽃이 놓인 비석 뒤에서 당겨 방패를 챙기고, 가장 안쪽 왕가의 무덤 문양 위에서 젤다의 자장가를 연주하세요.",
            },
          ],
        },
      ],
      requiresFlags: ["zelda-lullaby"],
      grantsFlags: ["bottle-kakariko", "hylian-shield", "suns-song"],
      priority: 80,
      boostWhenFlags: [],
      sortOrder: 41,
    },
    "songs-route": {
      id: "songs-route",
      category: "utility",
      stepLabel: "노래 선행",
      title: "론론 목장 · 미혹의 숲",
      icon: "/assets/zelda/ocarina.png",
      steps: [
        "낮에 하이랄 평원 중앙 론론 목장에서 말론에게 오카리나를 꺼내 에포나의 노래를 배웁니다.",
        "목장 건물 안 타론의 슈퍼 닭 찾기 미니게임으로 빈 병을 하나 더 챙길 수 있습니다.",
        "코키리 숲의 미혹의 숲에서 음악 소리가 커지는 통로를 따라 숲의 성역으로 가면 사리아의 노래를 미리 배웁니다.",
      ],
      referenceUrl: "https://gamewith.jp/zelda-tokino-ocarina/570656",
      hintTopics: [
        {
          id: "default",
          label: "미혹의 숲",
          question: "미혹의 숲에서 자꾸 입구로 돌아와요.",
          sortOrder: 10,
          hints: [
            {
              id: "songs-route-1",
              level: 1,
              text: "갈림길 통로 입구에 가까이 서서 배경 음악 소리가 커지는지 들어보세요.",
            },
            {
              id: "songs-route-2",
              level: 2,
              text: "음악 소리가 또렷하게 커지는 통로가 다음 정답 방향이에요.",
            },
            {
              id: "songs-route-3",
              level: 3,
              text: "미혹의 숲 입구에서 오른쪽 → 왼쪽 → 오른쪽 → 왼쪽 → 직진 → 왼쪽 → 오른쪽 순서로 가면 숲의 성역에 도착합니다.",
            },
          ],
        },
      ],
      requiresFlags: ["zelda-letter", "talon-awake"],
      grantsFlags: ["eponas-song", "sarias-song", "bottle-ranch"],
      priority: 75,
      boostWhenFlags: ["goron-city-visited"],
      sortOrder: 42,
    },
  },
};
