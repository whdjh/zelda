import type { CardCategory, CardEra, CardId, GameId } from "../api/types.ts";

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
  era?: CardEra;
  isEnding?: boolean;
  stepLabel: string;
  title: string;
  icon: string;
  steps: readonly string[];
  referenceUrl: string;
  hintTopics: readonly CatalogHintTopic[];
  requiresFlags: readonly string[];
  requiresAnyFlags?: readonly (readonly string[])[];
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

const ICONS = {
  emblem: "/assets/zelda/adventure-emblem.webp",
  combat: "/assets/zelda/sword-shield.webp",
  safety: "/assets/zelda/fairy-bottle.webp",
  utility: "/assets/zelda/ocarina.webp",
  gerudo: "/assets/zelda/gerudo-bow.webp",
  biggoron: "/assets/zelda/biggoron-sword.webp",
} as const;

// Switch 2 리메이크 《시간의 오카리나》 전체 카탈로그 (라이트 유저 무스트레스 완주 · 보스 완화 중심)
// Supabase zhp_cards / zhp_hints 시드 생성 및 오프라인·로컬 폴백의 단일 원본
export const DEFAULT_OOT_CATALOG: AdventureCatalog = {
  gameId: "oot",
  initialCardId: "kokiri-gear",
  cards: {
    // =========================================================================
    // A. 소년기 (정령석 3개 → 시간의 신전)
    // =========================================================================
    "kokiri-gear": {
      id: "kokiri-gear",
      category: "main",
      era: "child",
      stepLabel: "1단계 · 소년기",
      title: "출발 장비 확보",
      icon: ICONS.combat,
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
              text: "바위가 지나가면 반시계 방향으로 돌아 사다리를 오르고, 점프(X)해서 가운데 언덕의 상자를 열면 검이에요. 방패는 상점에서 사면 바로 장착됩니다.",
            },
          ],
        },
      ],
      requiresFlags: [],
      requiresAnyFlags: [],
      grantsFlags: ["kokiri-gear-done"],
      priority: 100,
      boostWhenFlags: [],
      sortOrder: 10,
    },

    "deku-tree": {
      id: "deku-tree",
      category: "main",
      era: "child",
      stepLabel: "2단계 · 정령석 1",
      title: "데크나무님 속",
      icon: ICONS.emblem,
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
              text: "불기둥에서 데크의 가지로 불을 옮겨 거미줄·주변 기둥 점화\n물 방: 잠수해 왼쪽 바닥 발판을 눌러 물 빼기\n위쪽 언덕 네모 바위를 떨어뜨려 지름길을 연 뒤 불로 바닥 거미줄 태우기",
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
      requiresAnyFlags: [],
      grantsFlags: ["deku-tree-done", "kokiri-emerald", "fairy-ocarina"],
      priority: 95,
      boostWhenFlags: [],
      sortOrder: 20,
    },

    "hyrule-castle": {
      id: "hyrule-castle",
      category: "main",
      era: "child",
      stepLabel: "3단계 · 핵심 분기",
      title: "하이랄 성 잠입",
      icon: ICONS.emblem,
      steps: [
        "코키리의 숲 출구에서 오카리나를 받고 하이랄 성 시내로 갑니다. 물약 가게 벌레 잡기 의뢰로 최속 첫 빈 병과 빨간물약을 먼저 챙기세요.",
        "성 앞 마론에게 신기한 알을 받아 성문 위를 넘고, 부화한 아침을 깨우는 새를 해자 옆 타론에게 사용해 배수구로 들어갑니다.",
        "경비병을 피해 안뜰에서 젤다 공주에게 젤다의 편지를 받고, 임파에게 젤다의 자장가(YXA-YXA)를 배웁니다.",
      ],
      referenceUrl: "https://gamewith.jp/zelda-tokino-ocarina/563394",
      hintTopics: [
        {
          id: "castle-gate",
          label: "성문·해자 진입",
          question: "성문이 닫혀 있고 해자 앞 배수구로도 못 들어가요.",
          sortOrder: 10,
          hints: [
            {
              id: "hyrule-castle-1",
              level: 1,
              text: "닫힌 성문 앞 마론이 서 있는 벽면과, 해자 옆에 놓인 나무 상자를 유심히 살펴보세요.",
            },
            {
              id: "hyrule-castle-2",
              level: 2,
              text: "마론 뒤쪽 덩굴로 성문을 넘을 수 있고, 이동 중 자연 부화한 닭으로 해자 북동쪽 잠든 타론을 깨울 수 있어요.",
            },
            {
              id: "hyrule-castle-3",
              level: 3,
              text: "덩굴로 성문을 넘어 덩굴 언덕을 지난 뒤, 부화한 아침을 깨우는 새로 타론을 깨우고 나무 상자 2개를 배수구 쪽으로 밀어 올라타세요.",
            },
          ],
        },
        {
          id: "castle-guards",
          label: "경비병 잠입",
          question: "안뜰 경비병에게 자꾸 들켜서 쫓겨나요.",
          sortOrder: 20,
          hints: [
            {
              id: "hyrule-castle-guard-1",
              level: 1,
              text: "정면으로 뛰기보다 주변 장애물 위나 병사가 시선을 돌리는 짧은 순간을 노려보세요.",
            },
            {
              id: "hyrule-castle-guard-2",
              level: 2,
              text: "첫 구간은 옆 나무 상자 위로 돌아갈 수 있고, 안뜰과 창고 순찰병은 지나간 직후 등을 따라 이동하면 안전해요.",
            },
            {
              id: "hyrule-castle-guard-3",
              level: 3,
              text: "① 첫 병사는 옆 상자 위로 우회 → ② 안뜰은 앞 병사가 걷기 시작할 때 바로 건너편 직행 → ③ 창고는 반시계 순찰병이 지나간 직후 들어가 감시병이 뒤돌 때 통과하세요.",
            },
          ],
        },
      ],
      requiresFlags: ["deku-tree-done"],
      requiresAnyFlags: [],
      grantsFlags: ["zelda-letter", "zelda-lullaby", "talon-awake", "bottle-market"],
      priority: 92,
      boostWhenFlags: [],
      sortOrder: 30,
    },

    "lost-woods-saria": {
      id: "lost-woods-saria",
      category: "main",
      era: "child",
      stepLabel: "메인 · 헛걸음 방지",
      title: "미로숲 · 사리아의 노래",
      icon: ICONS.utility,
      steps: [
        "고론 시티에 바로 가면 노래가 없어 되돌아오게 됩니다. 먼저 코키리의 숲 위쪽 미로숲으로 들어가세요.",
        "갈림길마다 배경 음악이 커지고 초록색 악보 이펙트가 보이는 통로를 따라 숲의 성역까지 이동합니다.",
        "숲의 성역 안쪽에서 사리아를 만나 사리아의 노래(RAY-RAY)를 배웁니다.",
      ],
      referenceUrl: "https://gamewith.jp/zelda-tokino-ocarina/570659",
      hintTopics: [
        {
          id: "lost-woods-path",
          label: "미로숲 길 찾기",
          question: "미로숲에서 자꾸 입구로 되돌아가요.",
          sortOrder: 10,
          hints: [
            {
              id: "lost-woods-1",
              level: 1,
              text: "통로 입구 가까이에 서서 음악 소리가 커지는지 듣고, 화면에 미세한 빛이 뜨는지 살펴보세요.",
            },
            {
              id: "lost-woods-2",
              level: 2,
              text: "정답 통로에 반쯤 들어가면 오카리나 소리가 또렷해지며 초록색 악보 이펙트가 나타나요.",
            },
            {
              id: "lost-woods-3",
              level: 3,
              text: "코키리의 숲 입구 기준으로 오른쪽 → 왼쪽 → 오른쪽 → 왼쪽 → 직진 → 왼쪽 → 오른쪽 순서로 가면 숲의 성역입니다.",
            },
          ],
        },
        {
          id: "sacred-meadow-foes",
          label: "성역 늑대·몬스터",
          question: "숲의 성역 입구 늑대와 탄 쏘는 적이 까다로워요.",
          sortOrder: 20,
          hints: [
            {
              id: "lost-woods-foe-1",
              level: 1,
              text: "늑대는 정면 공격을 막아내고, 통로 몬스터는 멀리서 탄을 쏴서 접근을 방해해요.",
            },
            {
              id: "lost-woods-foe-2",
              level: 2,
              text: "늑대는 데크의 열매로 기절시키면 단번에 빈틈이 생기고, 탄을 쏘는 적은 방패를 활용하면 돼요.",
            },
            {
              id: "lost-woods-foe-3",
              level: 3,
              text: "늑대는 공격을 유도하거나 데크의 열매로 기절시킨 뒤 베고, 통로 몬스터는 탄을 방패로 튕겨내 기절시킨 뒤 다가가 처치하세요.",
            },
          ],
        },
      ],
      requiresFlags: ["zelda-letter"],
      requiresAnyFlags: [],
      grantsFlags: ["sarias-song"],
      priority: 90,
      boostWhenFlags: [],
      sortOrder: 40,
    },

    "kakariko-prep": {
      id: "kakariko-prep",
      category: "safety",
      era: "child",
      stepLabel: "안전 준비 · 추천",
      title: "카카리코 생존 · 방패 & 태양",
      icon: ICONS.safety,
      steps: [
        "카카리코 마을에서 꼬꼬걸의 닭 7마리를 울타리에 모아 두 번째 빈 병을 챙깁니다.",
        "묘지 안쪽 2·5 배열 비석 중 5개 줄의 왼쪽에서 두 번째 비석을 당겨(낮에도 가능) 성인기 필수 장비인 하일리아의 방패를 무료로 얻습니다.",
        "묘지 안쪽 왕가의 묘비 앞 문양에서 젤다의 자장가(YXA-YXA)를 연주해 태양의 노래(ARX-ARX)를 배웁니다.",
      ],
      referenceUrl: "https://gamewith.jp/zelda-tokino-ocarina/570653",
      hintTopics: [
        {
          id: "cuccos",
          label: "꼬꼬 7마리",
          question: "높은 곳이나 울타리 너머에 있는 닭을 못 데려오겠어요.",
          sortOrder: 10,
          hints: [
            {
              id: "kakariko-cucco-1",
              level: 1,
              text: "닭을 든 채 점프하면 활공할 수 있고, 마을 안쪽 나무 상자나 풍차 옆 낮은 울타리 주변을 잘 보세요.",
            },
            {
              id: "kakariko-cucco-2",
              level: 2,
              text: "흔들리는 나무 상자를 부수면 닭이 나와요. 풍차 문 앞 왼쪽의 낮은 울타리는 다른 닭을 들고 활공해서 넘어가야 해요.",
            },
            {
              id: "kakariko-cucco-3",
              level: 3,
              text: "벽돌 위 닭은 다른 닭을 들고 활공해 올라가고, 풍차 왼쪽 울타리 너머 닭 2마리는 들고 넘어간 닭과 함께 울타리 밖으로 던지거나(ZR) 사다리 위에서 마을로 활공해 데려오세요.",
            },
          ],
        },
        {
          id: "graveyard-tomb",
          label: "방패 무덤·왕가의 묘비",
          question: "왕가의 묘비가 안 열리거나 지하 리데드가 무서워요.",
          sortOrder: 20,
          hints: [
            {
              id: "kakariko-prep-1",
              level: 1,
              text: "방패 비석은 밤으로 바꿀 필요 없이 낮에도 당길 수 있어요. 왕가의 묘비는 앞 바닥 문양을 확인하고, 리데드에게 잡히면 스틱과 버튼을 빠르게 흔들면 풀려나요.",
            },
            {
              id: "kakariko-prep-2",
              level: 2,
              text: "묘지 안쪽 2·5 배열 비석 중 5개 줄의 왼쪽에서 두 번째 비석을 당기면 방패 상자가 나와요. 왕가의 묘비 문양 위에서 젤다의 자장가(YXA-YXA)를 연주해 들어가고, 지하 2번째 방 리데드 3마리는 중앙으로 통과해도 됩니다.",
            },
            {
              id: "kakariko-prep-3",
              level: 3,
              text: "방패는 5개 줄 왼쪽에서 두 번째 비석을 뒤로 당겨 상자에서 바로 챙기세요. 왕가의 묘비에서 태양의 노래(ARX-ARX)를 배우면 리데드를 연주로 마비시켜 안전하게 지나갈 수 있어요.",
            },
          ],
        },
      ],
      requiresFlags: ["zelda-lullaby"],
      requiresAnyFlags: [],
      grantsFlags: ["bottle-kakariko", "hylian-shield", "suns-song"],
      priority: 82,
      boostWhenFlags: ["zora-sapphire"],
      sortOrder: 41,
    },

    "lonlon-child": {
      id: "lonlon-child",
      category: "utility",
      era: "child",
      stepLabel: "이동 편의 · 선행",
      title: "론론 목장 · 에포나의 노래",
      icon: ICONS.utility,
      steps: [
        "하이랄 평원 중앙의 론론 목장으로 가서 목장 안 타론의 슈퍼 꼬꼬 찾기(10루피)를 깨고 세 번째 빈 병(론론 우유)을 받습니다.",
        "낮에 목장 안쪽 마론에게 말을 걸고 오카리나(방향키 왼쪽)를 꺼내 에포나의 노래(XYA-XYA)를 배웁니다.",
        "성인기가 되기 전에 미리 배워 두면 나중에 바로 말(에포나)을 얻어 평원 이동이 엄청 편해집니다.",
      ],
      referenceUrl: "https://gamewith.jp/zelda-tokino-ocarina/570656",
      hintTopics: [
        {
          id: "super-cuccos",
          label: "슈퍼 꼬꼬 30초",
          question: "30초 안에 슈퍼 꼬꼬 3마리를 못 찾겠어요.",
          sortOrder: 10,
          hints: [
            {
              id: "lonlon-child-1",
              level: 1,
              text: "게임이 시작되는 순간 닭들이 흩어지는 모습을 놓치지 말고 눈으로 쫓아보세요.",
            },
            {
              id: "lonlon-child-2",
              level: 2,
              text: "타론이 던진 슈퍼 꼬꼬 3마리가 어느 구석에 착지하는지만 기억하면 다른 닭을 들 필요 없이 바로 찾을 수 있어요.",
            },
            {
              id: "lonlon-child-3",
              level: 3,
              text: "시작 직후 카메라를 돌려 3마리의 낙하 지점을 찍어두고, 가까운 녀석부터 A로 들어 올려 타론에게 말하면 15초 안에 끝납니다. 에포나의 노래(XYA-XYA)는 론론 우유 무료 리필(소 앞 연주)에도 쓰여요.",
            },
          ],
        },
      ],
      requiresFlags: ["zelda-letter", "talon-awake"],
      requiresAnyFlags: [],
      grantsFlags: ["eponas-song", "bottle-ranch"],
      priority: 80,
      boostWhenFlags: ["zora-sapphire"],
      sortOrder: 42,
    },

    "dodongo-cavern": {
      id: "dodongo-cavern",
      category: "main",
      era: "child",
      stepLabel: "4단계 · 정령석 2",
      title: "고론 시티 · 도동고의 동굴",
      icon: ICONS.combat,
      steps: [
        "카카리코 북쪽 관문에 젤다의 편지를 보여주고 고론 시티 최하층으로 내려가, 젤다의 자장가(YXA-YXA) → 사리아의 노래(RAY-RAY) 순으로 연주해 고론의 팔찌를 받습니다.",
        "등산로 폭탄꽃으로 입구 바위를 깨고 도동고의 동굴에 들어가 폭탄주머니를 확보한 뒤, 거대 해골의 두 눈에 폭탄을 떨어뜨려 입을 엽니다.",
        "보스 전 돌 큐브 퍼즐을 통과해 맹염고대용 킹 도동고를 쓰러뜨리고 생명의 그릇과 화염 정령석(고론의 루비)을 얻습니다.",
      ],
      referenceUrl: "https://gamewith.jp/zelda-tokino-ocarina/563393",
      hintTopics: [
        {
          id: "dodongo-1f-2f",
          label: "1·2층 핵심 퍼즐",
          question: "도동고의 동굴 1·2층 횃불·불길 플랫폼에서 막혔어요.",
          sortOrder: 10,
          hints: [
            {
              id: "dodongo-mid-1",
              level: 1,
              text: "1층 도동고 방은 꺼진 횃불을, 2층 불길 플랫폼은 정면뿐 아니라 왼쪽 벽 위도 둘러보세요.",
            },
            {
              id: "dodongo-mid-2",
              level: 2,
              text: "1층은 데크의 가지로 모든 횃불을 켜고 북쪽 거대 기둥에 폭탄꽃을 써 계단을 만드세요. 2층 불길은 숨은 눈 스위치가 2개예요.",
            },
            {
              id: "dodongo-mid-3",
              level: 3,
              text: "2층 불길 플랫폼은 정면 문 위 눈을 새총으로 쏴 첫 불길을 끈 뒤, 건너가서 왼쪽 벽 위 숨은 두 번째 눈을 쏘면 다음 불길도 꺼집니다. 폭탄주머니 획득 후 다리 구멍 양옆에 폭탄을 떨어뜨려 해골 눈을 밝히세요.",
            },
          ],
        },
        {
          id: "dodongo-cube-puzzle",
          label: "보스 앞 돌 큐브",
          question: "해골 입 안쪽의 돌 큐브 퍼즐을 못 풀겠어요.",
          sortOrder: 20,
          hints: [
            {
              id: "dodongo-cube-1",
              level: 1,
              text: "먼저 날아다니는 불꽃 박쥐를 새총으로 없앤 뒤, 위아래 큐브를 서로 발판이나 밀기 도구로 연결할 수 있는지 보세요.",
            },
            {
              id: "dodongo-cube-2",
              level: 2,
              text: "아래 큐브를 위쪽 큐브 옆에 붙여 발판 삼아 올라가면, 위쪽 큐브를 아래로 떨어뜨려 다음 통로를 막은 큐브를 밀어낼 수 있어요.",
            },
            {
              id: "dodongo-cube-3",
              level: 3,
              text: "두 큐브를 맞붙여 위쪽 큐브를 아래로 떨어뜨린 뒤, 떨어진 큐브로 다음 방 통로 큐브를 밀어내세요. 열린 길로 올라가 위쪽 돌을 중앙 홈에 밀어 넣으면 보스 방이 열립니다.",
            },
          ],
        },
        {
          id: "boss-king-dodongo",
          label: "보스 킹 도동고",
          question: "맹염고대용 킹 도동고에게 칼이 안 들어가고 구르기에 자꾸 맞아요.",
          sortOrder: 30,
          hints: [
            {
              id: "dodongo-boss-1",
              level: 1,
              text: "단단한 몸통에는 검이 통하지 않아요. 구르기가 끝난 뒤 불을 뿜기 직전에 어떤 동작을 하는지 보세요.",
            },
            {
              id: "dodongo-boss-2",
              level: 2,
              text: "불을 뿜기 전에 입을 크게 벌리고 숨을 들이마셔요. 그때 폭발하는 것을 입 안으로 넣어주면 쓰러집니다.",
            },
            {
              id: "dodongo-boss-3",
              level: 3,
              text: "구르기 중엔 용암 가장자리나 바깥쪽을 따라 회피하고, 입을 크게 벌릴 때 폭탄(또는 폭탄꽃)을 입에 던져 넣으세요. 폭발로 쓰러지면 내민 머리와 혓바닥을 집중 공격해 반복합니다.",
            },
          ],
        },
      ],
      requiresFlags: ["zelda-letter", "zelda-lullaby", "sarias-song"],
      requiresAnyFlags: [],
      grantsFlags: ["goron-bracelet", "bomb-bag", "goron-ruby"],
      priority: 89,
      boostWhenFlags: [],
      sortOrder: 50,
    },

    "fairy-dins-fire": {
      id: "fairy-dins-fire",
      category: "safety",
      era: "any",
      stepLabel: "필수급 준비 · 25R",
      title: "등산로 정상 대요정 · 딘의 불꽃",
      icon: ICONS.safety,
      steps: [
        "도동고의 동굴 직후 25루피를 챙겨 데스마운틴 등산로 꼭대기(분화구 입구 왼쪽)의 바위를 폭탄으로 부수고 들어갑니다.",
        "트라이포스 문양 위에서 젤다의 자장가(YXA-YXA)를 연주해 마력 게이지와 딘의 불꽃을 얻습니다. (다른 모든 대요정 출현의 선행 조건!)",
        "물의 신전 보스 안전 공략과 후반 어둠의 신전에 꼭 쓰이며, 나오면 밖의 올빼미가 카카리코 마을로 바로 데려다줍니다.",
      ],
      referenceUrl: "https://gamewith.jp/zelda-tokino-ocarina/563324",
      hintTopics: [
        {
          id: "dins-fire-loc",
          label: "정상 바위 위치",
          question: "데스마운틴 정상 대요정의 샘 입구를 못 찾겠어요.",
          sortOrder: 10,
          hints: [
            {
              id: "fairy-din-1",
              level: 1,
              text: "고론 시티 앞을 지나 등산로 꼭대기까지 올라가면 거대한 분화구 입구 옆에 부술 수 있는 바위가 있어요.",
            },
            {
              id: "fairy-din-2",
              level: 2,
              text: "낙석을 피하며 정상까지 오른 뒤, 분화구 입구 왼편 바위를 폭탄으로 깨면 동굴이 열립니다. 최소 25루피가 필요해요.",
            },
            {
              id: "fairy-din-3",
              level: 3,
              text: "분화구 입구 왼쪽 바위를 폭탄으로 부수고 들어가 문양 위에서 젤다의 자장가(YXA-YXA)를 연주하고 25루피를 기부하세요. 퇴장 후 올빼미에게 말을 걸면 카카리코 마을로 즉시 귀환합니다.",
            },
          ],
        },
      ],
      requiresFlags: ["bomb-bag", "zelda-lullaby"],
      requiresAnyFlags: [],
      grantsFlags: ["dins-fire", "magic-meter"],
      priority: 86,
      boostWhenFlags: ["goron-ruby"],
      sortOrder: 51,
    },

    "fairy-spin-attack": {
      id: "fairy-spin-attack",
      category: "safety",
      era: "child",
      stepLabel: "전투 완화 · 50R",
      title: "하이랄 성 대요정 · 회전 베기 강화",
      icon: ICONS.safety,
      steps: [
        "어린이 링크일 때 50루피를 챙겨 하이랄 성 정문 안쪽 오른쪽 길 끝의 금 간 바위를 폭탄으로 부수고 들어갑니다.",
        "트라이포스 문양 위에서 젤다의 자장가(YXA-YXA)를 연주해 대요정의 가호 - 회전 베기를 얻습니다.",
        "Switch 2판 회전 베기는 마력을 소모하지 않아 다수의 잡몹과 던전 난전 스트레스를 크게 줄여 줍니다.",
      ],
      referenceUrl: "https://gamewith.jp/zelda-tokino-ocarina/563324",
      hintTopics: [
        {
          id: "spin-attack-loc",
          label: "성 대요정 위치",
          question: "하이랄 성 대요정의 샘이 어디에 있는지 모르겠어요.",
          sortOrder: 10,
          hints: [
            {
              id: "fairy-spin-1",
              level: 1,
              text: "성 안뜰까지 잠입할 필요는 없어요. 성 앞 정문(또는 덩굴) 바로 안쪽 바깥길을 둘러보세요.",
            },
            {
              id: "fairy-spin-2",
              level: 2,
              text: "어린이 링크로 성문을 지나 오른쪽 벽을 따라가면 표지판 옆에 폭탄으로 깨지는 바위와 좁은 구멍이 있어요.",
            },
            {
              id: "fairy-spin-3",
              level: 3,
              text: "성문 안쪽 오른쪽 끝 바위를 폭탄으로 깨고 어린이 전용 구멍으로 들어가 문양 위에서 젤다의 자장가(YXA-YXA)를 연주하고 50루피를 기부하세요. (등산로 대요정 선행 필수)",
            },
          ],
        },
      ],
      requiresFlags: ["bomb-bag", "zelda-lullaby", "dins-fire"],
      requiresAnyFlags: [],
      grantsFlags: ["spin-attack"],
      priority: 84,
      boostWhenFlags: ["dins-fire"],
      sortOrder: 52,
    },

    "goron-big-bomb-bag": {
      id: "goron-big-bomb-bag",
      category: "utility",
      era: "any",
      stepLabel: "숨은 편의 · 30발",
      title: "고론 시티 · 큰 폭탄주머니",
      icon: ICONS.utility,
      steps: [
        "폭탄주머니를 얻은 뒤 고론 시티 2층에서 빙글빙글 구르는 커다란 고론족을 멈춰 세우면 보상을 받습니다.",
        "표지판 부근 통로에 서서 구르는 고론족이 가까이 다가올 때 타이밍에 맞춰 폭탄을 터뜨려 멈추세요.",
        "공식 ZELDA NOTES에도 나오지 않는 숨은 업그레이드로, 폭탄 최대 소지량이 30발로 늘고 즉시 가득 채워집니다.",
      ],
      referenceUrl: "https://gamewith.jp/zelda-tokino-ocarina/570651",
      hintTopics: [
        {
          id: "rolling-goron",
          label: "고론 멈추기 타이밍",
          question: "구르는 고론족이 너무 빨라서 폭탄을 못 맞추겠어요.",
          sortOrder: 10,
          hints: [
            {
              id: "goron-bag-1",
              level: 1,
              text: "고론족을 쫓아가지 말고, 그가 반드시 지나가는 2층 통로 표지판 근처에서 기다려 보세요.",
            },
            {
              id: "goron-bag-2",
              level: 2,
              text: "폭탄을 던지는 것보다, 통로 옆에 미리 꺼내 들고 있다가 고론족이 정면에 왔을 때 터지게 맞추면 훨씬 쉬워요.",
            },
            {
              id: "goron-bag-3",
              level: 3,
              text: "2층 표지판 앞 구석에서 고론족이 반대편 코너를 돌 때 폭탄을 꺼내 앞길에 내려놓으세요. 폭발에 멈춘 고론족에게 말을 걸면 큰 폭탄주머니(30발)를 줍니다.",
            },
          ],
        },
      ],
      requiresFlags: ["bomb-bag"],
      requiresAnyFlags: [],
      grantsFlags: ["big-bomb-bag"],
      priority: 74,
      boostWhenFlags: ["goron-ruby"],
      sortOrder: 53,
    },

    "zora-domain": {
      id: "zora-domain",
      category: "main",
      era: "child",
      stepLabel: "5단계 · 조라 준비",
      title: "조라강 · 조라의 마을 & 호수",
      icon: ICONS.emblem,
      steps: [
        "하이랄 평원 동쪽 조라강 입구 바위를 폭탄으로 깨고 안쪽 폭포 앞 문양에서 젤다의 자장가(YXA-YXA)를 연주해 조라의 마을로 들어갑니다.",
        "폭포 위 잠수 미니게임(40초 내 비늘 5개)으로 은 비늘을 얻고, 수중 통로로 하일리아호 바닥의 쪽지가 든 병(빈 병 #4)을 줍습니다.",
        "킹 조라에게 편지를 보여준 뒤, 마을 아래 얕은 물에서 빈 병에 물고기 1마리를 잡아 조라의 샘 자부자부님 앞 조개 그릇에 놓습니다.",
      ],
      referenceUrl: "https://gamewith.jp/zelda-tokino-ocarina/570648",
      hintTopics: [
        {
          id: "zora-diving",
          label: "40초 비늘 5개",
          question: "조라의 마을 잠수 게임에서 시간이 자꾸 부족해요.",
          sortOrder: 10,
          hints: [
            {
              id: "zora-div-1",
              level: 1,
              text: "물속에서 오래 헤엄치려 하면 속도가 느려져요. 수면과 잠수의 역할을 나눠 보세요.",
            },
            {
              id: "zora-div-2",
              level: 2,
              text: "수면 위에서 비늘 바로 위까지 빠르게 헤엄쳐 간 뒤, 수직으로 한 번씩 잠수해 줍는 게 가장 빨라요.",
            },
            {
              id: "zora-div-3",
              level: 3,
              text: "비늘 5개 바로 위로 수면 이동 → 수직 잠수 회수를 반복해 은 비늘을 받으세요. 그다음 왼쪽 수중 통로로 잠수하면 바로 하일리아호로 이어집니다.",
            },
          ],
        },
        {
          id: "ruto-bottle",
          label: "루토의 편지·물고기",
          question: "편지를 주웠는데 자부자부님이 입을 안 열어요.",
          sortOrder: 20,
          hints: [
            {
              id: "zora-ruto-1",
              level: 1,
              text: "편지의 '배'는 선박이 아니라 거대한 신수의 뱃속이에요. 먼저 마을 왕에게 편지를 보여줘야 길이 열립니다.",
            },
            {
              id: "zora-ruto-2",
              level: 2,
              text: "킹 조라에게 편지를 보여주고 뒤쪽 조라의 샘으로 나가세요. 자부자부님 앞 조개 그릇에 먹을 것을 바쳐야 해요.",
            },
            {
              id: "zora-ruto-3",
              level: 3,
              text: "조라의 마을 아래층 얕은 물에서 빈 병으로 물고기를 한 마리 잡은 뒤, 자부자부님 앞 조개 모양 그릇에 물고기를 올려놓으면 입을 엽니다.",
            },
          ],
        },
      ],
      requiresFlags: ["bomb-bag", "zelda-lullaby"],
      requiresAnyFlags: [],
      grantsFlags: ["silver-scale", "ruto-letter", "bottle-zora"],
      priority: 88,
      boostWhenFlags: [],
      sortOrder: 60,
    },

    "scarecrow-song": {
      id: "scarecrow-song",
      category: "utility",
      era: "any",
      stepLabel: "이동 편의 · 선택",
      title: "하일리아호 · 허수아비의 노래",
      icon: ICONS.utility,
      steps: [
        "소년 링크로 하일리아호 연구소 앞 보눌(허수아비)에게 오카리나(방향키 왼쪽)를 꺼내 AXAX-AXAX를 들려줍니다.",
        "성인 링크가 된 뒤 하일리아호 보눌에게 다시 오카리나를 꺼내 똑같이 AXAX-AXAX를 입력하면 악보가 등록됩니다.",
        "이미 성인기라면 빛의 프렐류드(XAX-AYX · 시간의 신전)와 물의 세레나데(LRA-AY · 하일리아호) 워프로 소년↔성인을 오가며 1분 만에 등록할 수 있습니다.",
      ],
      referenceUrl: "https://gamewith.jp/zelda-tokino-ocarina/563310",
      hintTopics: [
        {
          id: "scarecrow-register",
          label: "보눌 등록 순서",
          question: "보눌 위치와 소년·성인 2회 등록 방법이 헷갈려요.",
          sortOrder: 10,
          hints: [
            {
              id: "scarecrow-reg-1",
              level: 1,
              text: "보눌은 하일리아호 물가(호수 연구소 주변)에 서 있는 허수아비예요. 소년기 때 한 번, 성인기 때 한 번 같은 8음을 들려줘야 등록됩니다.",
            },
            {
              id: "scarecrow-reg-2",
              level: 2,
              text: "같은 음 8연타나 기존 노래와 겹치면 등록이 안 되므로, 외우기 쉬운 AXAX-AXAX(4-4 묶음)를 추천해요.\n소년기에 놓쳤더라도 빛의 프렐류드(XAX-AYX)와 물의 세레나데(LRA-AY)가 있으면 금방 다녀올 수 있어요.",
            },
            {
              id: "scarecrow-reg-3",
              level: 3,
              text: "소년 링크로 하일리아호 보눌(호수 연구소 옆)에게 오카리나(방향키 왼쪽) 제시 → AXAX-AXAX 입력\n성인 링크로 전환(빛의 프렐류드 XAX-AYX → 마스터 소드) 후 하일리아호 이동(물의 세레나데 LRA-AY)\n성인 링크로 보눌에게 다시 오카리나 제시 → AXAX-AXAX 입력해 악보 등록 완료\n팁: 이미 성인기에서 시작했다면 빛의 프렐류드(XAX-AYX)로 소년 복귀 → 물의 세레나데(LRA-AY)로 호수 워프해 소년기 등록부터 진행하세요",
            },
          ],
        },
        {
          id: "scarecrow-usage",
          label: "피에르 소환 활용",
          question: "허수아비의 노래를 등록했는데 언제 어떻게 쓰나요?",
          sortOrder: 20,
          hints: [
            {
              id: "scarecrow-use-1",
              level: 1,
              text: "후크샷·롱샷을 얻은 뒤, 던전이나 필드에서 나비가 초록색으로 빛나며 특정 공중 위치로 날아가는 곳을 눈여겨보세요.",
            },
            {
              id: "scarecrow-use-2",
              level: 2,
              text: "나비가 초록색으로 반응하는 자리에서 허수아비의 노래(AXAX-AXAX)를 연주하면 허수아비 피에르가 나타납니다.\n피에르를 과녁 삼아 후크샷·롱샷으로 올라가면 지름길이나 숨겨진 보상을 챙길 수 있어요.",
            },
            {
              id: "scarecrow-use-3",
              level: 3,
              text: "나비가 초록색으로 날아가 멈추는 위치 확인 (주로 높은 절벽·던전 상층)\n그 자리에서 오카리나(방향키 왼쪽)로 AXAX-AXAX 연주 → 허수아비 피에르 소환\n소환된 피에르에게 후크샷·롱샷을 걸어 이동\n팁: 메인 스토리 완주 자체는 피에르 없이도 가능하지만, 등록해 두면 물의 신전·필드 이동이 훨씬 편해집니다",
            },
          ],
        },
      ],
      requiresFlags: ["silver-scale"],
      requiresAnyFlags: [],
      grantsFlags: ["scarecrow-song"],
      priority: 72,
      boostWhenFlags: ["serenade-of-water"],
      sortOrder: 62,
    },

    "jabu-jabu": {
      id: "jabu-jabu",
      category: "main",
      era: "child",
      stepLabel: "6단계 · 정령석 3",
      title: "자부자부님의 배",
      icon: ICONS.combat,
      steps: [
        "입구 천장 스위치를 새총으로 쏴 들어가고, 전기 해파리(찌릿)는 데크의 열매로 기절시킵니다. 구멍 방에서 루토 공주가 빠진 구멍으로 따라 내려가 두 번 말을 걸어 들어 올려 동행하세요.",
        "루토를 안고 수위 방을 건너(물 뺀 뒤 루토를 건너편에 던지고 물 채우기) 분기 방 바닥 발판에 루토를 올려 오른쪽 방에서 부메랑을 얻은 뒤, 빨강·파랑·초록 3종 촉수를 모두 제거합니다.",
        "구멍 방으로 돌아가 열린 구멍으로 내려가 중간보스 빅 옥타를 쓰러뜨리고, 2층 전기 기둥을 부메랑으로 굳혀 건넌 뒤 무게 발판에 돌 큐브를 올려 보스 방에 진입합니다. 전기회전충 배리네이드를 부메랑과 검으로 쓰러뜨려 조라 사파이어를 얻습니다.",
      ],
      referenceUrl: "https://gamewith.jp/zelda-tokino-ocarina/563392",
      hintTopics: [
        {
          id: "jabu-ruto-water",
          label: "루토·부메랑·촉수",
          question: "입구·루토 동행·수위 방·부메랑·3종 촉수 진행에서 막혔어요.",
          sortOrder: 10,
          hints: [
            {
              id: "jabu-ruto-1",
              level: 1,
              text: "입구 천장 스위치는 새총으로 쏘세요. 루토는 구멍 아래에서 두 번 말을 걸면 들 수 있고, 던지거나(ZR) 발판 무게추로 쓸 수 있어요.",
            },
            {
              id: "jabu-ruto-2",
              level: 2,
              text: "수위 방은 물을 뺀 상태에서 루토를 건너편 턱에 던져두고 물을 채워 건너세요. 분기 방 발판에 루토를 올리고 오른쪽 방 적을 전멸시키면 부메랑이 나옵니다.",
            },
            {
              id: "jabu-ruto-3",
              level: 3,
              text: "입구 천장 새총 → 구멍 방에서 루토 따라 낙하·2번 대화\n수위 방 지나 분기 방 발판에 루토 배치 → 오른쪽 방 부메랑 획득\n빨강·파랑·초록 3종 촉수를 ZL+부메랑으로 제거 후 새 구멍 하강",
            },
          ],
        },
        {
          id: "boss-big-octo",
          label: "빅 옥타·2층 전기 기둥",
          question: "빅 옥타가 어렵거나 2층 전기 기둥·보스 방 진입에서 막혔어요.",
          sortOrder: 20,
          hints: [
            {
              id: "jabu-octo-1",
              level: 1,
              text: "빅 옥타는 앞쪽이 막혀 있으니 뒤쪽 약점을 부메랑으로 노리세요. 2층의 출렁이는 전기 기둥에도 부메랑을 써 보세요.",
            },
            {
              id: "jabu-octo-2",
              level: 2,
              text: "빅 옥타 뒤쪽 꽁무니를 부메랑으로 맞춰 멈춘 뒤 2~3대만 치고 물러나세요(기상 직후 역회전 주의). 2층 전기 기둥은 부메랑으로 맞추면 잠시 굳어 발판이 됩니다.",
            },
            {
              id: "jabu-octo-3",
              level: 3,
              text: "빅 옥타 처치 후 2층 이동 발판 → 전기 기둥을 부메랑으로 굳혀 점프(X)\n다음 방 무게 발판에 작은 돌 큐브를 올려 문 개방\n마지막 방 덩굴 벽 너머 천장 스위치를 부메랑으로 쳐 보스 방 개방",
            },
          ],
        },
        {
          id: "boss-barinade",
          label: "보스 배리네이드",
          question: "전기회전충 배리네이드 감전 때문에 가까이 못 가겠어요.",
          sortOrder: 30,
          hints: [
            {
              id: "jabu-boss-1",
              level: 1,
              text: "처음부터 본체를 치려 하지 말고 천장에 붙은 촉수와 주변을 도는 해파리의 보호막 타이밍을 보세요.",
            },
            {
              id: "jabu-boss-2",
              level: 2,
              text: "먼저 위쪽 촉수 3개를 부메랑으로 끊고, 해파리는 전기 보호막이 꺼진 틈에 하나씩 정리하거나 본체를 기절시켜 보호막을 끄세요.",
            },
            {
              id: "jabu-boss-3",
              level: 3,
              text: "① 천장 촉수 3개 부메랑 절단 → ② 본체 살덩어리가 보일 때 부메랑으로 맞춰 기절시키면 주변 해파리 보호막도 꺼지므로 해파리 정리 → ③ 본체에 부메랑 기절 후 검으로 집중 공격을 반복하세요.",
            },
          ],
        },
      ],
      requiresFlags: ["silver-scale", "ruto-letter"],
      requiresAnyFlags: [],
      grantsFlags: ["boomerang", "zora-sapphire"],
      priority: 87,
      boostWhenFlags: [],
      sortOrder: 70,
    },

    "skulltula-10-wallet": {
      id: "skulltula-10-wallet",
      category: "safety",
      era: "any",
      stepLabel: "후반 보험 열쇠",
      title: "어른의 지갑 (스탈튤라 10마리)",
      icon: ICONS.safety,
      steps: [
        "100% 수집은 필요 없지만, 후반 대요정 2곳(넬의 사랑 300R · 방어력 2배 500R)을 열려면 500루피 지갑이 꼭 필요합니다.",
        "지나가다 눈에 띄는 황금 스탈튤라를 10마리만 모은 뒤 카카리코 마을의 저주받은 부자 집을 방문하세요.",
        "10마리 보상인 어른의 지갑(500루피)만 챙기고, 나머지 90마리는 깔끔히 넘겨도 엔딩에 전혀 지장이 없습니다.",
      ],
      referenceUrl: "https://gamewith.jp/zelda-tokino-ocarina/570654",
      hintTopics: [
        {
          id: "easy-10-skulltulas",
          label: "쉽게 모으는 10마리",
          question: "복잡한 파밍 없이 10마리를 가장 쉽게 채우는 곳이 어디예요?",
          sortOrder: 10,
          hints: [
            {
              id: "wallet-1",
              level: 1,
              text: "이미 방문한 초반 마을과 던전 밤 시간대 벽·나무만 훑어도 금방 10마리가 채워져요.",
            },
            {
              id: "wallet-2",
              level: 2,
              text: "카카리코 마을(낮 나무 1 + 밤 건물 벽·망루 등 4)과 데크나무님 속(3~4), 하이랄 성 시내 입구 상자(1), 론론 목장 밤 벽(2~3)이 가장 쉬워요.",
            },
            {
              id: "wallet-3",
              level: 3,
              text: "태양의 노래(ARX-ARX)로 밤 만들기\n카카리코(5) · 성 시내 입구 오른쪽 집 상자(1) · 론론 목장(2) · 코키리의 숲(2)\n10마리 달성 후 카카리코 스탈튤라의 집 부자에게 보고",
            },
          ],
        },
      ],
      requiresFlags: ["zelda-letter"],
      requiresAnyFlags: [],
      grantsFlags: ["adult-wallet"],
      priority: 62,
      boostWhenFlags: ["water-medallion"],
      sortOrder: 75,
    },

    "temple-of-time": {
      id: "temple-of-time",
      category: "main",
      era: "child",
      stepLabel: "7단계 · 성인기 진입",
      title: "시간의 신전 · 마스터 소드",
      icon: ICONS.emblem,
      steps: [
        "정령석 3개를 모두 모은 뒤 하이랄 성 시내로 가면 성 해자 이벤트가 벌어지고, 물속에서 시간의 오카리나와 시간의 노래(ALR-ALR)를 얻습니다.",
        "성 시내 북동쪽 시간의 신전 제단 앞에서 시간의 노래(ALR-ALR)를 연주해 문을 열고 마스터 소드를 뽑아 성인기로 진입합니다.",
        "성인기 초반에는 숲의 신전을 깰 때까지 소년기로 돌아올 수 없으니, 원하면 전환 전에 에포나의 노래·하일리아의 방패를 먼저 챙기세요.",
      ],
      referenceUrl: "https://gamewith.jp/zelda-tokino-ocarina/587159",
      hintTopics: [
        {
          id: "temple-of-time-entry",
          label: "시간의 문 개방",
          question: "시간의 신전에 왔는데 문이 안 열려요.",
          sortOrder: 10,
          hints: [
            {
              id: "tot-1",
              level: 1,
              text: "성 시내 다리 앞 해자에서 일어난 이벤트 직후, 물속에 떨어진 빛나는 물건을 주웠는지 확인해 보세요.",
            },
            {
              id: "tot-2",
              level: 2,
              text: "해자 물속에서 시간의 오카리나를 주워야 시간의 노래를 배울 수 있어요.",
            },
            {
              id: "tot-3",
              level: 3,
              text: "해자 앞 물속에서 시간의 오카리나를 회수한 뒤, 시간의 신전 안쪽 제단 앞에서 시간의 노래(ALR-ALR)를 연주하면 시간의 문이 열립니다.",
            },
          ],
        },
      ],
      requiresFlags: ["kokiri-emerald", "goron-ruby", "zora-sapphire"],
      requiresAnyFlags: [],
      grantsFlags: ["adult-era", "song-of-time", "master-sword", "light-medallion"],
      priority: 91,
      boostWhenFlags: [],
      sortOrder: 80,
    },

    // =========================================================================
    // B. 성인기 초·중반 (필수 장비 & 3대 신전 비선형 구간)
    // =========================================================================
    "dampe-hookshot": {
      id: "dampe-hookshot",
      category: "main",
      era: "adult",
      stepLabel: "8단계 · 성인 필수",
      title: "카카리코 묘지 · 단페이 & 후크샷",
      icon: ICONS.combat,
      steps: [
        "성인 링크는 데크의 방패를 못 쓰므로, 방패가 없다면 카카리코 마을 상점(80루피)에서 하일리아의 방패부터 챙기세요.",
        "밤(태양의 노래 ARX-ARX 또는 여관)에 묘지 북서쪽 하얀 기운이 올라오는 단페이의 무덤 뒤쪽을 당겨 지하로 들어갑니다.",
        "단페이 유령을 따라가는 레이스를 1회 완주하고 상자에서 후크샷(ZR 조준·발사)을 얻어 풍차로 탈출합니다.",
      ],
      referenceUrl: "https://gamewith.jp/zelda-tokino-ocarina/570653",
      hintTopics: [
        {
          id: "dampe-grave",
          label: "단페이 무덤·레이스",
          question: "단페이의 무덤 위치를 못 찾겠거나 레이스에서 놓쳐요.",
          sortOrder: 10,
          hints: [
            {
              id: "dampe-1",
              level: 1,
              text: "밤 시간대에 묘지 왼쪽(북서쪽) 첫 번째 꽃 비석을 확인해 보세요. 레이스에서는 욕심내지 말고 앞 유령과의 거리 유지가 핵심이에요.",
            },
            {
              id: "dampe-2",
              level: 2,
              text: "밤에 하얀 기운이 피어오르는 북서쪽 끝 무덤 뒤쪽을 당기면 입장해요. 레이스 중 단페이가 떨어뜨리는 불꽃만 살짝 옆으로 피하며 따라가세요.",
            },
            {
              id: "dampe-3",
              level: 3,
              text: "1회차 레이스는 제한시간이 넉넉하니 구르기로 불꽃을 피하며 끝까지 쫓아가기만 하면 후크샷을 얻습니다. 출구 시간의 블록은 시간의 노래(ALR-ALR)로 없애고 풍차로 나가세요.",
            },
          ],
        },
      ],
      requiresFlags: ["adult-era"],
      requiresAnyFlags: [],
      grantsFlags: ["hookshot"],
      priority: 93,
      boostWhenFlags: [],
      sortOrder: 90,
    },

    "epona-adult": {
      id: "epona-adult",
      category: "utility",
      era: "adult",
      stepLabel: "이동 편의 · 강추",
      title: "론론 목장 · 에포나 획득",
      icon: ICONS.utility,
      steps: [
        "40루피 이상 챙겨 론론 목장(인고 목장)에 들어가 말 타기(10~20R) 중 에포나의 노래(XYA-XYA)로 에포나를 부릅니다.",
        "에포나를 탄 채 인고에게 말을 걸어 말 경주에서 2연승하세요. 박차(A)는 다 쓰지 말고 1개 남기며 코너 안쪽을 타는 게 핵심입니다.",
        "2연승 후 닫힌 목장 정문 울타리를 에포나를 탄 채 달려 점프해 탈출하면, 이후 평원 어디서나 에포나를 부르고 겔드 협곡도 바로 넘을 수 있습니다.",
      ],
      referenceUrl: "https://gamewith.jp/zelda-tokino-ocarina/563329",
      hintTopics: [
        {
          id: "ingo-race",
          label: "인고 경주·탈출",
          question: "인고와의 말 경주에서 자꾸 지거나 문이 잠겨 못 나가요.",
          sortOrder: 10,
          hints: [
            {
              id: "epona-1",
              level: 1,
              text: "당근(박차)을 한꺼번에 전부 쓰면 지쳐서 느려져요. 마지막에 문이 잠겼을 때는 말에서 내리지 마세요.",
            },
            {
              id: "epona-2",
              level: 2,
              text: "당근은 1개 이상 남기며 일정 간격으로 A를 누르고 안쪽 펜스를 바짝 돌면 역전할 수 있어요. 갇혔을 땐 정문 울타리를 향해 정면으로 달리세요.",
            },
            {
              id: "epona-3",
              level: 3,
              text: "2연승 직후 말에서 내리지 말고 목장 입구(또는 낮은 외곽 울타리)를 향해 속도를 붙여 정면으로 달리면 에포나가 뛰어넘으며 목장을 탈출합니다.",
            },
          ],
        },
      ],
      requiresFlags: ["adult-era", "eponas-song"],
      requiresAnyFlags: [],
      grantsFlags: ["epona"],
      priority: 85,
      boostWhenFlags: ["adult-era"],
      sortOrder: 91,
    },

    "goron-tunic-prep": {
      id: "goron-tunic-prep",
      category: "safety",
      era: "adult",
      stepLabel: "화염 필수 준비",
      title: "고론 시티 · 고론의 옷 확보",
      icon: ICONS.safety,
      steps: [
        "Switch 2판 데스마운틴 분화구와 화염의 신전은 내열 옷이 없으면 지속 화염 데미지를 입어 진행이 어렵습니다.",
        "성인 링크로 고론 시티 2층에 굴러다니는 아이 고론 '링크'를 폭탄으로 멈춰 세우고 끝까지 대화하면 고론의 옷을 무료로 받습니다.",
        "바로 최하층 다르니아 방의 거대 조각상을 뒤로 당겨 샛길을 확인해 두면 화염의 신전 진입이 매끄럽습니다.",
      ],
      referenceUrl: "https://gamewith.jp/zelda-tokino-ocarina/570651",
      hintTopics: [
        {
          id: "goron-link-stop",
          label: "아이 고론·분화구 샛길",
          question: "고론 시티가 텅 비어 있는데 고론의 옷과 분화구 길을 못 찾겠어요.",
          sortOrder: 10,
          hints: [
            {
              id: "goron-tunic-1",
              level: 1,
              text: "2층을 빠르게 굴러다니는 작은 고론을 멈춰 세워 말을 걸어 보세요. 최하층 방의 커다란 석상도 살펴보세요.",
            },
            {
              id: "goron-tunic-2",
              level: 2,
              text: "통로 길목에 폭탄을 내려놓아 아이 고론을 멈춘 뒤 끝까지 대화하면 무료로 고론의 옷을 줘요. 최하층 다르니아 방 석상은 뒤로 당길 수 있어요.",
            },
            {
              id: "goron-tunic-3",
              level: 3,
              text: "2층 구르는 아이 고론을 폭탄으로 세워 고론의 옷을 받은 뒤 착용하고, 최하층 다르니아 방 거대 조각상을 당기면 데스마운틴 분화구로 직결되는 샛길이 열립니다.",
            },
          ],
        },
      ],
      requiresFlags: ["adult-era", "bomb-bag"],
      requiresAnyFlags: [],
      grantsFlags: ["goron-tunic"],
      priority: 84,
      boostWhenFlags: ["forest-medallion"],
      sortOrder: 92,
    },

    "forest-temple": {
      id: "forest-temple",
      category: "main",
      era: "adult",
      stepLabel: "9단계 · 숲의 메달",
      title: "숲의 신전",
      icon: ICONS.emblem,
      steps: [
        "미로숲에서 미도에게 사리아의 노래(RAY-RAY)를 들려주고 숲의 성역에서 시크에게 숲의 미뉴에트(LXY-AYA)를 배워 후크샷으로 입장합니다.",
        "요정의 활을 얻은 뒤 4자매 유령(조엘·베스·에이미·메그)을 쓰러뜨리고, 뒤틀린 복도는 눈 표식에 활을 쏴 정상화·비틀기를 반복하며 보스 방의 열쇠를 챙깁니다.",
        "보스 이차원악령 팬텀 가논을 쓰러뜨려 생명의 그릇과 숲의 메달을 얻습니다.",
      ],
      referenceUrl: "https://gamewith.jp/zelda-tokino-ocarina/563391",
      hintTopics: [
        {
          id: "forest-well-lift",
          label: "기본 열쇠·요정의 활",
          question: "열쇠가 모자라거나 요정의 활을 얻고 방에서 나가는 길을 못 찾겠어요.",
          sortOrder: 10,
          hints: [
            {
              id: "forest-well-1",
              level: 1,
              text: "입구 로비 나무 상자와 1층 스탈포스 방에서 기본 열쇠를 먼저 챙기세요. 중앙 홀 서쪽에는 오카리나로 치울 수 있는 파란 블록이 있어요.",
            },
            {
              id: "forest-well-2",
              level: 2,
              text: "파란 블록 앞에서 시간의 노래(ALR-ALR)를 연주해 길을 연 뒤 2층 스탈포스 방(1+2마리)을 깨세요. 활을 얻은 뒤엔 들어왔던 문 위를 올려다보세요.",
            },
            {
              id: "forest-well-3",
              level: 3,
              text: "입구 로비 나무 위·1층 스탈포스 방 열쇠 확보 → 중앙 홀 서쪽 파란 블록에 시간의 노래(ALR-ALR) → 2층 스탈포스 처치로 요정의 활 획득 → 들어왔던 문 위의 눈 스위치를 화살로 쏴서 탈출하세요.",
            },
          ],
        },
        {
          id: "forest-twisted-hall",
          label: "뒤틀린 복도·보스 열쇠",
          question: "복도가 뒤틀려 있고 보스 방의 열쇠를 못 찾겠어요. 열쇠로 들어가서도 막혀요.",
          sortOrder: 20,
          hints: [
            {
              id: "forest-twist-1",
              level: 1,
              text: "1·2번 유령을 진행한 뒤 뒤틀린 공간 입구 앞의 눈 표식에 화살을 쏘면 공간이 정상으로 돌아오거나 다시 비틀립니다.",
            },
            {
              id: "forest-twist-2",
              level: 2,
              text: "정상으로 복구된 복도를 걸어가 보스 방의 열쇠를 먼저 챙긴 뒤, 다시 나와 눈을 쏴 공간을 비틀고 열쇠로 진입하세요. 안쪽에선 불꽃 뒤에서 얼어 있는 눈을 쏘세요.",
            },
            {
              id: "forest-twist-3",
              level: 3,
              text: "1·2번 유령 후 입구 앞 눈 스위치 사격 → 복도 정상화\n걸어가 보스 방의 열쇠 확보 → 다시 나와 눈 스위치 사격(비틀기)\n안쪽에서 불 뒤로 활을 쏴 얼어 있는 눈을 켜 내부 비틀기",
            },
          ],
        },
        {
          id: "forest-poes-ice",
          label: "포우 4자매·얼음 눈",
          question: "유령 자매 순서와 4유령 이후 지하 보스방 철창 여는 법을 모르겠어요.",
          sortOrder: 30,
          hints: [
            {
              id: "forest-poe-1",
              level: 1,
              text: "벽의 유령 그림은 가까이 가면 사라지니 멀리서 활로 쏘세요. 4유령을 다 잡고 엘리베이터로 내려가면 벽을 돌려 얼음 눈 스위치 앞에 불을 맞출 수 있어요.",
            },
            {
              id: "forest-poe-2",
              level: 2,
              text: "1번 빨간 유령(조엘)→작은 열쇠, 2번 파란 유령(베스)→나침반 순서로 잡으세요. 지하의 얼어 있는 눈은 화살에 불을 붙여 얼음을 먼저 깬 뒤 한 번 더 쏴야 합니다.",
            },
            {
              id: "forest-poe-3",
              level: 3,
              text: "4유령(빨강 조엘·파랑 베스·초록·보라) 처치 → 중앙 홀 엘리베이터 하강\n지하에서 벽을 돌려 얼음 눈 스위치 앞에 불 맞추기\n불화살로 얼음을 깬 뒤 한 번 더 쏴 보스방 철창 개방",
            },
          ],
        },
        {
          id: "boss-phantom-ganon",
          label: "보스 팬텀 가논",
          question: "팬텀 가논 액자 구분법과 2페이즈 구슬 받아치기, 찌르기 대처법을 모르겠어요.",
          sortOrder: 40,
          hints: [
            {
              id: "forest-boss-1",
              level: 1,
              text: "1페이즈는 그림 두 개에서 나오는 진짜와 가짜의 색감이 달라요. 2페이즈 에너지 구슬은 링크 코앞에 왔을 때 ZR로 받아치고, 돌진 찌르기는 맞으면 하트 3칸이 날아가니 무조건 피하세요.",
            },
            {
              id: "forest-boss-2",
              level: 2,
              text: "1페이즈는 어둡고 선명하게 튀어나오는 진짜에게 화살을 쏘세요. 2페이즈는 ZL 주목 + 거리 유지 후 구슬이 코앞일 때 ZR로 랠리하고, 찌를 때는 옆 구르기/백덤블링(A)으로 피하세요.",
            },
            {
              id: "forest-boss-3",
              level: 3,
              text: "1P: 선명한 진짜가 나올 때 활 사격\n2P: 거리를 벌리고 구슬이 코앞일 때 ZR로 반사 ('챙!' 리듬)\n창 찌르기(하트 3칸)는 옆 구르기·백덤블링으로 회피\n구슬에 맞아 떨어지면 달려가 ZR 연타",
            },
          ],
        },
      ],
      requiresFlags: ["adult-era", "hookshot", "sarias-song"],
      requiresAnyFlags: [],
      grantsFlags: ["fairy-bow", "forest-medallion"],
      priority: 92,
      boostWhenFlags: [],
      sortOrder: 100,
    },

    "prelude-of-light": {
      id: "prelude-of-light",
      category: "main",
      era: "adult",
      stepLabel: "메인 · 시간 워프",
      title: "시간의 신전 · 빛의 프렐류드",
      icon: ICONS.utility,
      steps: [
        "숲의 신전 클리어 후 코키리의 숲에서 나와 하이랄 평원 → 하이랄 성 시내로 이동합니다.",
        "하이랄 성 시내 광장에서 오른쪽 길로 빠지면 바로 시간의 신전 입구가 나옵니다.",
        "신전 안에서 시크를 만나 워프 악보 〈빛의 프렐류드〉(XAX-AYX)를 배우면, 시간의 신전으로 즉시 워프하고 마스터 소드를 꽂아 소년↔성인 시대를 오갈 수 있습니다.",
      ],
      referenceUrl: "https://gamewith.jp/zelda-tokino-ocarina/587159",
      hintTopics: [
        {
          id: "prelude-route",
          label: "시간의 신전 가는 길",
          question: "숲의 신전 이후 시간의 신전으로 가는 길과 시크 만나는 법을 모르겠어요.",
          sortOrder: 10,
          hints: [
            {
              id: "prelude-1",
              level: 1,
              text: "코키리의 숲을 빠져나가 하이랄 평원 북쪽의 하이랄 성 시내로 먼저 이동해 보세요.",
            },
            {
              id: "prelude-2",
              level: 2,
              text: "하이랄 성 시내 광장에서 오른쪽 길로 빠지면 바로 시간의 신전 입구예요. 안쪽 제단까지 들어가면 시크가 나타납니다.",
            },
            {
              id: "prelude-3",
              level: 3,
              text: "코키리의 숲 → 하이랄 평원 → 하이랄 성 시내 광장 오른쪽 길 → 시간의 신전 입구\n안쪽에서 시크에게 〈빛의 프렐류드〉(XAX-AYX) 습득 후 워프·소년기 복귀 해금",
            },
          ],
        },
      ],
      requiresFlags: ["adult-era", "forest-medallion"],
      requiresAnyFlags: [],
      grantsFlags: ["can-time-travel", "prelude-of-light"],
      priority: 91,
      boostWhenFlags: [],
      sortOrder: 105,
    },

    "fire-temple": {
      id: "fire-temple",
      category: "main",
      era: "adult",
      stepLabel: "10단계 · 화염의 메달",
      title: "화염의 신전",
      icon: ICONS.combat,
      steps: [
        "고론의 옷을 입고 다르니아 방 샛길로 분화구에 들어가, 후크샷으로 다리를 건너 시크에게 화염의 볼레로(RLRL-ARAR)를 배웁니다.",
        "1~4층에서 갇힌 고론족을 구해 작은 열쇠를 모으고, 플레어 댄서 1차전을 넘겨 5층에서 메가톤 해머를 확보합니다. (3층 바닥 가운데 구멍을 먼저 뚫고 내려가야 헛걸음을 막을 수 있어요.)",
        "해머로 3층 거대 기둥을 1층에 떨어뜨려 보스 방 발판을 만들고, 1층 입구 오른쪽 3단 기둥·플레어 댄서 2차전을 뚫어 보스 방의 열쇠를 챙긴 뒤 보스 작열용암용 밸버지아를 쓰러뜨립니다.",
      ],
      referenceUrl: "https://gamewith.jp/zelda-tokino-ocarina/563390",
      hintTopics: [
        {
          id: "fire-1f-2f-basics",
          label: "1~2층 점프·시간의 노래·기둥",
          question: "다르니아 방 왼쪽 길이나 1층 화염 발판, 2층 파랑·분홍 기둥에서 막혔어요.",
          sortOrder: 10,
          hints: [
            {
              id: "fire-1f-1",
              level: 1,
              text: "다르니아 방 왼쪽 발판은 점프로 건널 수 있어요. 1층 화염 발판 앞은 오카리나를, 2층 파랑·분홍 기둥은 무기로 색을 바꿔 보세요.",
            },
            {
              id: "fire-1f-2",
              level: 2,
              text: "1층 왼쪽 점프(1번 열쇠) → 오른쪽 잠긴 문(오른쪽·왼쪽 2·3번 열쇠) 순으로 모으세요.\n화염 발판 앞은 시간의 노래(ALR-ALR), 2층은 기둥 색 변경 후 안쪽 상자를 밀어 올라갑니다.",
            },
            {
              id: "fire-1f-3",
              level: 3,
              text: "다르니아 방 왼쪽 점프 → 1번 열쇠 획득\n1층 오른쪽 문 → 오른쪽(폭탄)·왼쪽 2·3번 열쇠 → 화염 발판 앞 시간의 노래(ALR-ALR)로 2층 이동\n2층 파랑→분홍 기둥 타격 → 안쪽 상자 계단 → 올라가 활로 기둥 재사격 후 3층 진입",
            },
          ],
        },
        {
          id: "fire-3f-maze-hole",
          label: "3층 가짜 문·가운데 구멍·불기둥",
          question: "3층 가짜 문과 불기둥을 못 뚫겠거나 작은 열쇠가 모자라요.",
          sortOrder: 20,
          hints: [
            {
              id: "fire-3f-1",
              level: 1,
              text: "열려고 하면 앞으로 쓰러지는 가짜 문, 바닥 가운데 구멍, 불기둥을 끄는 발판 3가지를 살펴보세요.",
            },
            {
              id: "fire-3f-2",
              level: 2,
              text: "가짜 문은 폭탄(꽃)으로 부숴 확인하세요.\n철길 구간은 던전 맵보다 바닥 가운데 구멍을 먼저 뚫고 내려가야 열쇠 헛걸음을 막을 수 있어요.",
            },
            {
              id: "fire-3f-3",
              level: 3,
              text: "오른쪽 눈알 문(나침반) → 정면 철길 끝 상자 계단\n바닥 가운데 폭탄으로 뚫고 먼저 내려가 고론족 구출\n왼쪽 가짜 문 폭탄 파괴 → 왼쪽 돌을 오른쪽 발판에 올려 불기둥 제거",
            },
          ],
        },
        {
          id: "fire-4f-5f-hammer",
          label: "4~5층 플레어 댄서·메가톤 해머",
          question: "플레어 댄서 공략법과 4층 빛나는 기둥 올라가는 길을 모르겠어요.",
          sortOrder: 30,
          hints: [
            {
              id: "fire-4f-1",
              level: 1,
              text: "플레어 댄서는 불갑옷을 벗겨야 본체가 나와요. 4층 빛나는 기둥은 폭탄이 터지는 시간차를 이용해 보세요.",
            },
            {
              id: "fire-4f-2",
              level: 2,
              text: "플레어 댄서는 근처 폭탄꽃으로 멈추고 본체를 때리면 엘리베이터가 열려요.\n4층 기둥은 색을 바꿔 올라온 뒤 폭탄꽃을 던져두고 먼저 건너가세요.",
            },
            {
              id: "fire-4f-3",
              level: 3,
              text: "플레어 댄서(폭탄꽃 → 본체 연타) 처치 후 엘리베이터 탑승\n4층 빛나는 기둥 색 변경 → 올라와 폭탄꽃 던지고 먼저 건너기\n색이 바뀌면 5층 진입 → 발판 밟아 메가톤 해머 획득\n팁: 5층 요정의 기억에서 태양의 노래(ARX-ARX)로 하트 풀 회복",
            },
          ],
        },
        {
          id: "fire-hammer-route",
          label: "해머 후 기둥 낙하·보스 열쇠",
          question: "메가톤 해머를 얻었는데 1층 거대 기둥 내리는 법과 보스 방 열쇠를 못 찾겠어요.",
          sortOrder: 40,
          hints: [
            {
              id: "fire-hammer-1",
              level: 1,
              text: "메가톤 해머로 5층 원형 판, 단단한 돌덩이, 3단 기둥을 부술 수 있어요. 1층 보스 방 앞 거대 기둥은 3층에서 한 번 더 내려쳐야 떨어집니다.",
            },
            {
              id: "fire-hammer-2",
              level: 2,
              text: "5층 원형 판 하강 → 4층 3단 기둥·계단 스위치 → 3층 시간의 노래(ALR-ALR · 8번 열쇠) 후 거대 기둥을 해머로 내려치세요.\n그다음 1층 입구 오른쪽 3단 기둥을 부수고 8번 열쇠로 들어갑니다.",
            },
            {
              id: "fire-hammer-3",
              level: 3,
              text: "5층 원형 판 → 4층 3단 기둥·계단 스위치 → 3층 돌덩이 파괴·시간의 노래(ALR-ALR)로 8번 열쇠\n그 앞 3층 거대 기둥을 해머로 내려쳐 1층 보스 방 발판 완성\n1층 입구 오른쪽 3단 기둥 해머 파괴 → 8번 열쇠 문 진입\n플라잉 타일(방패)·조아조아(회피 후 타격/딘의 불꽃)·플레어 댄서 2차전(해머→본체) → 9번 고론족(보스 방의 열쇠)",
            },
          ],
        },
        {
          id: "boss-volvagia",
          label: "보스 밸버지아",
          question: "작열용암용 밸버지아를 어떻게 쓰러뜨려야 할지 모르겠어요.",
          sortOrder: 50,
          hints: [
            {
              id: "fire-boss-1",
              level: 1,
              text: "용암 구멍에서 고개를 내밀 때 새로 얻은 무기가 약점이에요. 입장 전 오른쪽 후크샷 구역에 회복 항아리가 있어요.",
            },
            {
              id: "fire-boss-2",
              level: 2,
              text: "구멍이 빛나며 머리가 올라오면 메가톤 해머로 내려찍어 기절시키세요.\n하늘을 날며 불을 뿜거나 돌을 떨굴 땐 용암 가장자리로 피해 기다립니다.",
            },
            {
              id: "fire-boss-3",
              level: 3,
              text: "구멍에서 머리가 나오면 메가톤 해머(ZR)로 가격 → 기절 중 검 연타\n공중 브레스·낙석 패턴은 용암 가장자리 이동·옆 구르기로 회피\n팁: 보스 방 진입 직전 오른쪽 후크샷 항아리에서 하트·마력 보충 가능",
            },
          ],
        },
      ],
      requiresFlags: ["adult-era", "hookshot", "bomb-bag", "goron-tunic", "fairy-bow"],
      requiresAnyFlags: [],
      grantsFlags: ["megaton-hammer", "fire-medallion"],
      priority: 89,
      boostWhenFlags: [],
      sortOrder: 110,
    },

    "fairy-double-magic": {
      id: "fairy-double-magic",
      category: "safety",
      era: "adult",
      stepLabel: "마력 여유 · 200R",
      title: "분화구 대요정 · 마력 2배",
      icon: ICONS.safety,
      steps: [
        "메가톤 해머를 얻은 직후 200루피(기본 지갑으로 결제 가능!)를 챙겨 데스마운틴 분화구 남서쪽 입구로 갑니다.",
        "입구를 막은 커다란 바위를 메가톤 해머로 부수고 들어가 문양 위에서 젤다의 자장가(YXA-YXA)를 연주하세요.",
        "마력 게이지가 2배로 늘어나, 이후 물의 신전 딘의 불꽃·사막 진실의 렌즈·가논전 빛의 화살 운용 스트레스가 확 줄어듭니다.",
      ],
      referenceUrl: "https://gamewith.jp/zelda-tokino-ocarina/563324",
      hintTopics: [
        {
          id: "double-magic-loc",
          label: "분화구 대요정 위치",
          question: "데스마운틴 분화구 안의 대요정의 샘을 못 찾겠어요.",
          sortOrder: 10,
          hints: [
            {
              id: "fairy-magic-1",
              level: 1,
              text: "화염의 신전 앞이 아니라, 분화구 상단 등산로에서 들어오는 쪽(남서쪽) 외곽 벽을 확인해 보세요.",
            },
            {
              id: "fairy-magic-2",
              level: 2,
              text: "데스마운틴 정상 입구로 분화구에 들어가 오른쪽(남서쪽) 벽을 따라가면 메가톤 해머로 깨지는 큰 바위가 있어요.",
            },
            {
              id: "fairy-magic-3",
              level: 3,
              text: "고론의 옷을 입고 분화구 남서쪽 바위를 해머로 부순 뒤 들어가 문양 위에서 젤다의 자장가(YXA-YXA)를 연주하고 200루피를 기부하세요. (등산로 정상 대요정 선행 필수)",
            },
          ],
        },
      ],
      requiresFlags: ["adult-era", "megaton-hammer", "dins-fire", "zelda-lullaby"],
      requiresAnyFlags: [],
      grantsFlags: ["double-magic"],
      priority: 86,
      boostWhenFlags: ["megaton-hammer"],
      sortOrder: 115,
    },

    "ice-cavern": {
      id: "ice-cavern",
      category: "main",
      era: "adult",
      stepLabel: "11단계 · 수중 준비",
      title: "얼음 동굴 · 헤비 부츠 & 조라의 옷",
      icon: ICONS.emblem,
      steps: [
        "빈 병을 최소 2개 비운 뒤 조라강 → 얼어붙은 조라의 마을 → 조라의 샘 얼음 다리를 건너 얼음 동굴로 들어갑니다.",
        "회전 칼날 방과 거대 빙판 얼음 밀기 퍼즐을 풀며 푸른 불을 빈 병에 담아 붉은 얼음을 녹이고, 화이트 울포스를 물리쳐 헤비 부츠와 물의 세레나데(LRA-AY)를 얻습니다.",
        "나가기 전 푸른 불을 빈 병에 하나 더 담아 조라의 마을로 돌아가, 킹 조라의 붉은 얼음을 녹이고 무료로 조라의 옷을 받습니다.",
      ],
      referenceUrl: "https://gamewith.jp/zelda-tokino-ocarina/563389",
      hintTopics: [
        {
          id: "ice-block-puzzle",
          label: "거대 빙판 퍼즐",
          question: "거대 빙판 방에서 얼음 블록을 어디로 밀어야 할지 모르겠어요.",
          sortOrder: 10,
          hints: [
            {
              id: "ice-block-1",
              level: 1,
              text: "얼음 블록은 빙판 밖 구멍으로 밀어 떨어뜨리면 처음 위치로 초기화돼요. 한 번에 다 해결하지 말고 단계별로 나눠 보세요.",
            },
            {
              id: "ice-block-2",
              level: 2,
              text: "먼저 조각 1~4와 푸른 불을 챙긴 뒤 초기화 → 붉은 얼음 속 5번 조각을 푸른 불로 녹이고 초기화 → 마지막으로 남쪽 열린 문 앞 발판으로 보내는 3단계예요.",
            },
            {
              id: "ice-block-3",
              level: 3,
              text: "푸른 불/조각: 왼 → 앞 → 오른 → 뒤 → 앞 후 낙하 초기화\n5번 조각 붉은 얼음: 앞 → 오른 → 푸른 불로 녹인 뒤 초기화\n출구: 왼 → 앞 → 오른 → 뒤 → 왼 순으로 밀어 등반",
            },
          ],
        },
        {
          id: "ice-wolfos-exit",
          label: "화이트 울포스·킹 조라",
          question: "화이트 울포스 공략과 얼음 동굴 탈출 후 킹 조라 해동법이 궁금해요.",
          sortOrder: 20,
          hints: [
            {
              id: "ice-wolfos-1",
              level: 1,
              text: "화이트 울포스는 먼저 공격하지 말고 방패를 들어 보세요. 출구 수중 통로에서는 방금 얻은 부츠를 켜야 내려갑니다.",
            },
            {
              id: "ice-wolfos-2",
              level: 2,
              text: "울포스 공격을 방패로 막은 직후 1~2대 반격하면 안전해요. 동굴 동쪽 '요정의 기억'에서 태양의 노래(ARX-ARX)를 연주하면 체력·마력이 회복됩니다.",
            },
            {
              id: "ice-wolfos-3",
              level: 3,
              text: "헤비 부츠는 Switch 2에서 '아래 방향키'로 원터치 ON/OFF 됩니다. 탈출 전 푸른 불을 병에 더 담아 킹 조라 앞 붉은 얼음에 사용하면 조라의 옷을 무료로 받습니다.",
            },
          ],
        },
      ],
      requiresFlags: ["adult-era", "bottle-zora"],
      requiresAnyFlags: [],
      grantsFlags: ["iron-boots", "zora-tunic", "serenade-of-water", "king-zora-thawed"],
      priority: 87,
      boostWhenFlags: [],
      sortOrder: 120,
    },

    "water-temple": {
      id: "water-temple",
      category: "main",
      era: "adult",
      stepLabel: "12단계 · 물의 메달",
      title: "물의 신전",
      icon: ICONS.emblem,
      steps: [
        "조라의 옷을 입고 하일리아호 바닥에서 헤비 부츠(방향키 아래 토글)·후크샷으로 입장합니다. 먼저 1층 맵 오른쪽(3시) 루토 → 3층 지도·젤다의 자장가(YXA-YXA)로 물을 다 빼고(수위 1단계) 시작하세요.",
        "1층에서 열쇠 2개를 모아 가운데 탑(수위 2단계) → 2층 맵 오른쪽(3시·열쇠 3) → 2층 맵 왼쪽(9시·수위 3단계)으로 올라가, 3층 맵 왼쪽(9시) 다크 링크를 꺾고 롱샷을 얻습니다.",
        "수위를 1단계 → 2단계로 다시 맞춘 뒤 2층 맵 위쪽(12시) 4번 열쇠 → 1층 맵 위쪽(12시) 보스 방의 열쇠를 챙기고, 수위 3단계에서 3층 맵 위쪽(12시) 보스 수생핵세포 모파를 쓰러뜨립니다.",
      ],
      referenceUrl: "https://gamewith.jp/zelda-tokino-ocarina/563388",
      hintTopics: [
        {
          id: "water-1f-keys",
          label: "1층 · 열쇠 1~2",
          question: "입장 직후 수위 1단계 낮추기와 1층 열쇠 1·2번, 수위 2단계 순서를 모르겠어요.",
          sortOrder: 10,
          hints: [
            {
              id: "water-1f-1",
              level: 1,
              text: "입장 직후 갈 수 있는 곳은 1층 맵 오른쪽(3시)뿐입니다. 물속에서는 후크샷만 쓸 수 있고, 수위를 내리면 다른 무기를 쓸 수 있어요.",
            },
            {
              id: "water-1f-2",
              level: 2,
              text: "1층 맵 오른쪽(3시) 루토를 만난 뒤 헤비 부츠를 벗고 그대로 3층으로 올라가 젤다의 자장가(YXA-YXA)를 연주하세요.\n이후 1층 오른쪽(열쇠 1) → 왼쪽(열쇠 2) → 가운데 탑(수위 2단계) 순서로 진행합니다.",
            },
            {
              id: "water-1f-3",
              level: 3,
              text: "헤비 부츠로 바닥 잠수 → 후크샷으로 물의 신전 입장\n1층 맵 오른쪽(3시) 루토 대면 → 부츠 벗고 3층 상승 → 지도 획득 → 젤다의 자장가(YXA-YXA)로 수위 1단계\n열쇠 1(1층 맵 오른쪽·3시): 켜진 횃불에 화살촉 불을 붙여 양쪽 등불 점화(가까이서 사격) → 스파이크 처치\n열쇠 2(1층 맵 왼쪽·9시): 큰 상자 밀기 → 부츠 잠수 → 조개 처치 → 수면 위 용 석상 후크샷 → 조개 2마리 처치 후 부츠 벗고 획득\n수위 2단계(1층 가운데 탑): 열쇠로 입장 → 후크샷 상단 이동 → 젤다의 자장가(YXA-YXA) → 2층 밖으로 퇴장\n팁: 나침반(선택)은 1층 맵 아래쪽(6시) 돌을 폭탄/해머로 깨고 조개 처치 후 획득 (방패·옷을 삼키는 조아조아 주의)",
            },
          ],
        },
        {
          id: "water-2f-level3",
          label: "2층 · 열쇠 3·수위 3",
          question: "2층에서 3번 열쇠를 얻고 수위를 3단계(최대)로 올리는 길을 모르겠어요.",
          sortOrder: 20,
          hints: [
            {
              id: "water-2f-1",
              level: 1,
              text: "2층 맵 오른쪽(3시) 문은 돌로 막혀 있고, 안쪽의 물줄기는 빛나는 기둥을 후크샷으로 쳐서 제어할 수 있어요.",
            },
            {
              id: "water-2f-2",
              level: 2,
              text: "2층 맵 오른쪽(3시)에서 빛나는 기둥을 한 번 쳐 물줄기를 멈춘 뒤, 맨홀 위로 올라가 기둥을 다시 쳐서 올라가세요.\n열쇠 3을 얻은 뒤 2층 맵 왼쪽(9시) 잠긴 문도 똑같은 방식으로 올라갑니다.",
            },
            {
              id: "water-2f-3",
              level: 3,
              text: "2층 맵 오른쪽(3시) 문 앞 돌을 폭탄 또는 메가톤 해머로 파괴 후 진입\n빛나는 기둥을 후크샷으로 타격(물줄기 정지) → 맨홀 위로 올라가 기둥 재타격 → 상승해 열쇠 3 획득\n2층 맵 왼쪽(9시) 잠긴 문으로 이동해 열쇠 사용\n오른쪽 방과 같은 기둥·맨홀 방식으로 위로 올라가 젤다의 자장가(YXA-YXA) 연주 → 수위 3단계(최대)",
            },
          ],
        },
        {
          id: "water-3f-pillars",
          label: "3층 · 빛나는 기둥",
          question: "3층 맵 왼쪽(9시) 빛나는 기둥과 물줄기 발판을 어떻게 넘어가야 할지 모르겠어요.",
          sortOrder: 30,
          hints: [
            {
              id: "water-3f-1",
              level: 1,
              text: "후크샷으로 계속 이동해 최상층에 오르면 빛나는 기둥이 나옵니다. 기둥을 칠 때마다 물줄기 발판이 오르내리는 구조예요.",
            },
            {
              id: "water-3f-2",
              level: 2,
              text: "먼저 요정의 활로 방해 몬스터를 정리하세요.\n기둥을 쳐서 발판을 올려 후크샷으로 건너고, 다시 쳐서 내린 동안 반대편이나 맨홀 발판으로 옮기는 리듬을 반복합니다.",
            },
            {
              id: "water-3f-3",
              level: 3,
              text: "3층 맵 왼쪽(9시) 문 진입 후 후크샷으로 이동 → 최상층 도착 시 요정의 활로 적 정리\n기둥 후크샷(상승) → 앞쪽 발판 이동 → 기둥 후크샷(하강) → 내려가는 동안 반대편 이동\n기둥 후크샷(상승) → 올라오면 옆 발판으로 후크샷 이동\n기둥 후크샷(하강) → 내려오면 맨홀 발판 탑승 → 발판 위에서 기둥 원격 후크샷으로 문 앞 도착\n팁: 이동 중 '요정의 기억'에서 태양의 노래(ARX-ARX)로 체력 풀 회복, 문 앞 항아리에서 저장 추천",
            },
          ],
        },
        {
          id: "water-dark-link",
          label: "다크 링크·회오리강",
          question: "다크 링크가 내 검을 다 막고, 롱샷 후 2층 회오리강도 통과가 안 돼요.",
          sortOrder: 40,
          hints: [
            {
              id: "water-dark-1",
              level: 1,
              text: "안개 방 반대편으로 걸어가면 문이 잠기고 다크 링크가 나타납니다. 정면 검 연타는 방패로 막히니 마법·해머나 공격 직후 빈틈을 노리세요.",
            },
            {
              id: "water-dark-2",
              level: 2,
              text: "1페이즈는 딘의 불꽃 2회로 빠르게 넘기고, 2페이즈는 공격 패턴이 끝난 찰나를 노리거나 메가톤 해머로 찍으면 반사를 무시합니다.\n2층 회오리강은 헤비 부츠로 걸어가 눈 스위치를 활로 쏜 뒤 닫히기 전에 롱샷으로 건너세요.",
            },
            {
              id: "water-dark-3",
              level: 3,
              text: "1페이즈: 딘의 불꽃 2회로 돌파 (마력 부족 시 메가톤 해머 활용)\n2페이즈: 검 연타 금지 → 공격 패턴이 끝난 찰나에 반격하거나 메가톤 해머로 내려찍기\n안개가 걷히면 안쪽 상자에서 롱샷 획득 → 최상단으로 이동해 2층 회오리강 진입\n헤비 부츠로 회오리를 피해 걸어가 상단 눈 스위치를 요정의 활로 사격\n문이 잠깐 열렸다 점차 닫히기 전에 롱샷으로 통과 → 용 석상 방으로 나와 1층 복귀",
            },
          ],
        },
        {
          id: "water-boss-key",
          label: "4번·보스 방 열쇠",
          question: "롱샷을 얻고 나왔는데 수위를 어디서 낮추고 4번 열쇠·보스 열쇠를 얻나요?",
          sortOrder: 50,
          hints: [
            {
              id: "water-key-1",
              level: 1,
              text: "수위 3단계에서는 2층·1층 맵 위쪽(12시)에 못 갑니다. 처음 루토를 만났던 방에서 물을 완전히 뺀 뒤, 가운데 탑에서 수위 2단계로 다시 맞추세요.",
            },
            {
              id: "water-key-2",
              level: 2,
              text: "1층 맵 오른쪽(3시)→3층에서 수위 1단계 → 1층 가운데 탑에서 롱샷으로 올라가 수위 2단계로 맞춥니다.\n2층 맵 위쪽(12시)은 천장 과녁 롱샷으로 안쪽에 들어가 상자를 밀어야 4번 열쇠가 나오고, 1층 맵 위쪽(12시)에서 보스 열쇠를 얻어요.",
            },
            {
              id: "water-key-3",
              level: 3,
              text: "수위 1→2단계: 1층 맵 오른쪽(3시·루토 방)→3층 젤다의 자장가(YXA-YXA) → 1층 가운데 탑 롱샷 상단 이동 후 젤다의 자장가(YXA-YXA)\n열쇠 4(2층 맵 위쪽·12시): 활로 눈 스위치 사격 → 롱샷 이동 → 수면 아래 상자 당긴 뒤 천장 과녁 롱샷으로 안쪽 진입 → 상자를 다시 밀어 획득\n보스 열쇠 진입(1층 맵 위쪽·12시): 롱샷+열쇠 4 입장 → 적 활 정리 → 헤비 부츠로 큰 돌·회오리 피해 건너편 이동\n버튼·다리 기믹: 물속 적 처치 → 수면 아래 버튼으로 수위 상승 → 해머/폭탄으로 돌 전부 파괴 → 상자를 수면 아래 버튼에 밀어 고정 → 발판으로 맨홀 뚜껑 다리 생성\n보스 열쇠 획득: 큰 돌이 앞을 막 지나간 직후 폭포수 안쪽 길로 진입(조개·돌 주의) → 보스 방의 열쇠 획득\n보스 방 입장: 2층 맵 왼쪽(9시)에서 젤다의 자장가(YXA-YXA)로 수위 3단계 → 3층 맵 위쪽(12시) 롱샷 이동 → 헤비 부츠로 오르막 등반",
            },
          ],
        },
        {
          id: "boss-morpha",
          label: "보스 모파",
          question: "보스 수생핵세포 모파 촉수에 자꾸 잡혀서 체력이 녹아요.",
          sortOrder: 60,
          hints: [
            {
              id: "water-boss-1",
              level: 1,
              text: "보스 방 안쪽 발판으로 이동하면 모파가 등장합니다. 물속으로 내려가면 승산이 없고 촉수에 잡히면 하트가 크게 닳으니 발판 가장자리를 지키세요.",
            },
            {
              id: "water-boss-2",
              level: 2,
              text: "여러 촉수 중 빨간 핵이 든 진짜 촉수가 바닥에 드러누울 때 롱샷으로 핵을 끌어내 검으로 연타하세요.\n딘의 불꽃이 있다면 물촉수를 지우고 핵만 남길 수 있어 훨씬 편합니다.",
            },
            {
              id: "water-boss-3",
              level: 3,
              text: "입장 전 항아리에서 회복·저장 후 안쪽 발판으로 이동해 전투 시작\n물속 진입 금지, 방 구석·발판 가장자리에서 촉수 회피\n핵이 든 진짜 촉수가 바닥에 부딪혀 드러누울 때 롱샷으로 빨간 핵을 끌어내 검 연타 반복\n격파 후 물의 메달 획득 & 하일리아호 해빙\n팁: 딘의 불꽃을 쓰면 주변 물촉수가 사라져 빨간 핵을 훨씬 안전하게 노릴 수 있어요",
            },
          ],
        },
      ],
      requiresFlags: ["adult-era", "hookshot", "iron-boots", "zora-tunic", "fairy-bow", "bomb-bag", "zelda-lullaby"],
      requiresAnyFlags: [],
      grantsFlags: ["longshot", "water-medallion"],
      priority: 88,
      boostWhenFlags: [],
      sortOrder: 130,
    },

    "biggoron-sword": {
      id: "biggoron-sword",
      category: "safety",
      era: "adult",
      stepLabel: "보스 딜 2배 · 선택",
      title: "최강 양손검 · 빅고론도",
      icon: ICONS.biggoron,
      steps: [
        "마스터 소드의 2배 화력으로 후반 보스전 난이도를 크게 낮춰 줍니다. (절대 고론 시티 200R 거인도를 사지 마세요!)",
        "카카리코 꼬꼬걸(포켓 달걀 → 타론 기상 → 꼬꼬이) → 미로숲 목수의 아들(괴짜 버섯, 4분) → 카카리코 할머니(마법약 가게 안쪽 문으로 뒤돌아가 대화, 수상한 약) → 미로숲(밀렵꾼의 톱) → 겔드 협곡 보스(부러진 고론도) → 데스마운틴 정상 빅고론(처방전) 순으로 교환합니다.",
        "파란 불꽃으로 얼음을 녹인 킹 조라(눈알 개구리, 2분 30초) → 호수 연구소 박사(특제 안약, 3분 30초) → 빅고론에게 배달 후 3일(태양의 노래 ARX-ARX) 기다리면 완성! (배달 중 워프 노래 금지·에포나 권장, 수령 직후 저장해 두면 실수 시 바로 재도전 가능)",
      ],
      referenceUrl: "https://gamewith.jp/zelda-tokino-ocarina/563323",
      hintTopics: [
        {
          id: "biggoron-npcs",
          label: "NPC 위치 찾기",
          question: "물약 가게 할머니나 꼬꼬걸 오빠가 어디에 있는지 모르겠어요.",
          sortOrder: 10,
          hints: [
            {
              id: "biggoron-npc-1",
              level: 1,
              text: "꼬꼬걸 오빠는 미로숲 입구 바로 근처에 있고, 할머니는 일반 물약 가게 안쪽 문 너머 별도 건물에 있어요.",
            },
            {
              id: "biggoron-npc-2",
              level: 2,
              text: "목수의 아들은 미로숲 첫 갈림길 왼쪽 나무 아래에 있어요. 물약 가게 할머니는 카카리코 물약 가게 내부 왼쪽 문으로 나가 뒤쪽 건물로 들어가세요.",
            },
            {
              id: "biggoron-npc-3",
              level: 3,
              text: "포켓 달걀 부화 → 카카리코 중앙 집 타론 기상 → 꼬꼬걸(꼬이)\n미로숲 왼쪽(버섯) → 물약 가게 뒤 할머니(약) → 미로숲 파도(톱) → 겔드 협곡 목수(부러진 고론도)",
            },
          ],
        },
        {
          id: "biggoron-timers",
          label: "시간제한 배달 3구간",
          question: "눈알 개구리나 특제 안약 배달 시간이 자꾸 모자라요.",
          sortOrder: 20,
          hints: [
            {
              id: "biggoron-time-1",
              level: 1,
              text: "시간제한 아이템을 들고 워프 노래를 부르면 즉시 실패해요. 물의 신전을 깨 두면 조라→하일리아호 지름길이 열려 훨씬 빠릅니다.",
            },
            {
              id: "biggoron-time-2",
              level: 2,
              text: "눈알 개구리(2분 30초)는 조라의 마을 수중 통로(해빙 후)로 바로 호수로 내려가거나 에포나로 달리세요. 안약(3분 30초)은 호수→평원→카카리코→등산로 직행!",
            },
            {
              id: "biggoron-time-3",
              level: 3,
              text: "배달 전 에포나를 입구에 세워두고 시작 (워프 금지)\n안약: 에포나로 카카리코 관문 질주 → 등산로 정상 빅고론 직행\n교환권 수령 후 태양의 노래(ARX-ARX)로 3일 넘기면 완료",
            },
          ],
        },
      ],
      requiresFlags: ["adult-era", "king-zora-thawed"],
      requiresAnyFlags: [["epona", "longshot"]],
      grantsFlags: ["biggoron-sword"],
      priority: 76,
      boostWhenFlags: ["water-medallion"],
      sortOrder: 135,
    },

    // =========================================================================
    // C. 성인기 후반 (우물 바닥 · 어둠 ↔ 영혼 자유 순서!)
    // =========================================================================
    "bottom-of-well": {
      id: "bottom-of-well",
      category: "main",
      era: "any",
      stepLabel: "13단계 · 렌즈 확보",
      title: "폭풍의 노래 & 우물 바닥",
      icon: ICONS.emblem,
      steps: [
        "성인 링크로 카카리코 마을(어둠의 녹턴 YAAL-YAR 워프) 풍차에 들어가, 오르골 아저씨 앞에서 오카리나(방향키 왼쪽)를 꺼내 폭풍의 노래(LRX-LRX)를 배웁니다.",
        "빛의 프렐류드(XAX-AYX)로 시간의 신전에 가서 소년 링크로 복귀한 뒤, 다시 어둠의 녹턴(YAAL-YAR) → 풍차에서 폭풍의 노래(LRX-LRX)를 연주해 우물 물을 빼고 내려갑니다.",
        "우물 바닥 정면 가짜 벽 → 끝 문양에서 젤다의 자장가(YXA-YXA) → 입구 방 구멍 너머 데드핸드를 처치해 진실의 렌즈(방향키 위 토글)를 얻고, 빛의 프렐류드(XAX-AYX)로 즉시 탈출하세요.",
      ],
      referenceUrl: "https://gamewith.jp/zelda-tokino-ocarina/563387",
      hintTopics: [
        {
          id: "well-entry",
          label: "폭풍의 노래·진입",
          question: "폭풍의 노래를 배우고 우물 물을 빼서 들어가는 순서가 헷갈려요.",
          sortOrder: 10,
          hints: [
            {
              id: "well-entry-1",
              level: 1,
              text: "노래를 배우는 시대(성인)와 우물 물을 빼고 들어가는 시대(소년)가 서로 달라요. 워프 노래 2곡을 쓰면 왕복이 아주 빠릅니다.",
            },
            {
              id: "well-entry-2",
              level: 2,
              text: "성인 링크로 풍차에서 오카리나를 꺼내 폭풍의 노래(LRX-LRX)를 배운 뒤, 빛의 프렐류드(XAX-AYX)로 소년기로 돌아가세요.\n소년 링크로 다시 풍차에 가서 폭풍의 노래(LRX-LRX)를 연주하면 우물 물이 빠집니다.",
            },
            {
              id: "well-entry-3",
              level: 3,
              text: "성인 링크로 카카리코 마을 진입(3신전 완료 시 어둠의 녹턴 YAAL-YAR 워프) → 풍차 진입\n오르골 아저씨 앞에서 오카리나(방향키 왼쪽) 제시 → 폭풍의 노래(LRX-LRX) 습득\n빛의 프렐류드(XAX-AYX)로 시간의 신전 워프 → 마스터 소드를 꽂아 소년 링크 복귀\n다시 카카리코 풍차 이동(어둠의 녹턴 YAAL-YAR → 묘지 밖 풍차)\n아저씨 앞에서 폭풍의 노래(LRX-LRX) 연주 → 우물 물이 빠지면 사다리로 우물 바닥 진입",
            },
          ],
        },
        {
          id: "well-dead-hand",
          label: "우물 최단 루트",
          question: "우물 바닥에서 길을 잃었거나 데드핸드 공략이 어려워요.",
          sortOrder: 20,
          hints: [
            {
              id: "well-dead-1",
              level: 1,
              text: "입구 비석 정면의 벽은 그냥 걸어서 통과할 수 있는 가짜 벽이에요. 안쪽 끝 문양에서 물을 먼저 빼야 합니다.",
            },
            {
              id: "well-dead-2",
              level: 2,
              text: "가짜 벽을 지나 쭉 직진한 끝 트라이포스 문양에서 젤다의 자장가(YXA-YXA)를 연주하세요.\n물이 빠지면 바로 뒤돌아 입구 방으로 돌아와, 바닥 아래 드러난 작은 구멍으로 기어들어가면 데드핸드 방입니다.",
            },
            {
              id: "well-dead-3",
              level: 3,
              text: "입구 비석 정면의 가짜 벽을 그냥 걸어서 통과\n쭉 직진해 정면 끝 트라이포스 문양에서 젤다의 자장가(YXA-YXA) 연주 → 물 빠짐\n바로 뒤돌아 입구 방으로 복귀 → 바닥 아래 드러난 작은 구멍으로 기어들어가기\n데드핸드전: 바닥 팔에 잡히지 않게 피하다가 본체가 다가와 머리를 숙일 때 검 연타\n상자에서 진실의 렌즈(방향키 위 토글) 획득",
            },
          ],
        },
        {
          id: "well-exit-next",
          label: "즉시 탈출·어둠 직행",
          question: "진실의 렌즈를 얻었는데 밖으로 걸어 나가야 하나요? 다음은 어디로 가나요?",
          sortOrder: 30,
          hints: [
            {
              id: "well-exit-1",
              level: 1,
              text: "나머지 방은 수집 구간이라 돌아다닐 필요가 없어요. 상자를 열자마자 워프 노래로 바로 빠져나갈 수 있습니다.",
            },
            {
              id: "well-exit-2",
              level: 2,
              text: "상자 앞에서 바로 빛의 프렐류드(XAX-AYX)를 연주해 시간의 신전으로 돌아가 성인 링크로 복귀하세요.\n그다음 어둠의 녹턴(YAAL-YAR)으로 묘지 안쪽에 워프하면 바로 어둠의 신전 앞입니다.",
            },
            {
              id: "well-exit-3",
              level: 3,
              text: "상자를 열자마자 걸어 나가지 말고 그 자리에서 빛의 프렐류드(XAX-AYX) 연주\n시간의 신전에서 마스터 소드를 뽑아 성인 링크로 복귀\n어둠의 녹턴(YAAL-YAR)으로 카카리코 묘지 안쪽 워프 → 바로 앞 어둠의 신전 직행\n팁: 어둠의 신전 입구는 딘의 불꽃으로 주변 불을 모두 켜서 진입하세요",
            },
          ],
        },
      ],
      requiresFlags: ["can-time-travel", "zelda-lullaby"],
      requiresAnyFlags: [],
      grantsFlags: ["song-of-storms", "lens-of-truth"],
      priority: 86,
      boostWhenFlags: ["water-medallion"],
      sortOrder: 140,
    },

    "shadow-temple": {
      id: "shadow-temple",
      category: "main",
      era: "adult",
      stepLabel: "14단계 · 어둠의 메달",
      title: "어둠의 신전",
      icon: ICONS.combat,
      steps: [
        "숲·화염·물 3신전을 깨고 카카리코 마을에 가면 화재 이벤트로 어둠의 녹턴(YAAL-YAR)을 배웁니다. 묘지 언덕 제단에서 딘의 불꽃으로 입장하세요.",
        "진실의 렌즈(방향키 위)로 가짜 벽과 진짜 해골을 간파해 호버 부츠(방향키 아래 토글)를 얻고, B3 해골 우물(폭탄 투척)과 선풍기 복도를 지나 유령선에 탑승합니다.",
        "유령선 도착 후 새 석상 밑동을 메가톤 해머로 내리쳐 다리를 만들고, 보스 방 열쇠를 챙겨 오른쪽 호버 부츠로 건넌 뒤 보스 암흑환영수 봉고봉고를 쓰러뜨립니다.",
      ],
      referenceUrl: "https://gamewith.jp/zelda-tokino-ocarina/563386",
      hintTopics: [
        {
          id: "shadow-b1-skull",
          label: "입구·진실의 해골",
          question: "어둠의 신전 입구와 진실의 해골 조각상 방에서 막혔어요.",
          sortOrder: 10,
          hints: [
            {
              id: "shadow-b1-1",
              level: 1,
              text: "이 던전의 막힌 문과 기둥들은 진실의 렌즈(방향키 위)를 켜야 진짜와 가짜가 갈려요. 마력 절약을 위해 필요할 때만 켜세요.",
            },
            {
              id: "shadow-b1-2",
              level: 2,
              text: "입구는 딘의 불꽃으로 원형 횃불을 한꺼번에 켜고 롱샷으로 건너세요.\n해골 조각상은 렌즈로 진짜 해골 1개를 찾은 뒤, 손잡이 반대편 부리가 그쪽을 보게 돌리세요.",
            },
            {
              id: "shadow-b1-3",
              level: 3,
              text: "원형 횃불을 딘의 불꽃으로 점화 → 롱샷으로 건너 입장\n해골 조각상 방: 진실의 렌즈로 진짜 해골 1개를 확인해 부리가 그쪽을 향하게 회전\n철창이 열려도 바로 못 건너므로 왼쪽 위 가짜 문으로 우회 → 데드핸드 처치 후 호버 부츠(방향키 아래) 획득\n팁: 리데드·기브도는 태양의 노래(ARX-ARX)로 얼리면 안전하게 지나갈 수 있어요",
            },
          ],
        },
        {
          id: "shadow-b3-traps",
          label: "B3 해골 우물·선풍기",
          question: "지하 3층 가시 천장이나 거대 해골 항아리(해골 우물)·선풍기 복도를 못 넘겠어요.",
          sortOrder: 20,
          hints: [
            {
              id: "shadow-b3-1",
              level: 1,
              text: "가시 천장 방은 렌즈로 숨겨진 돌 블록을 찾고, 회전하는 거대 해골 항아리(해골 우물) 방은 뚫린 위쪽 구멍을 노려 보세요.",
            },
            {
              id: "shadow-b3-2",
              level: 2,
              text: "거대 해골 항아리는 주변 적을 정리한 뒤 위쪽 구멍에 폭탄(또는 폭탄꽃)을 던져 넣으면 작은 열쇠가 나옵니다.\n선풍기 복도는 깃발이 멈추는 타이밍과 호버 부츠(방향키 아래)를 활용하세요.",
            },
            {
              id: "shadow-b3-3",
              level: 3,
              text: "가시 천장 방: 진실의 렌즈로 투명 돌 큐브를 찾아 천장을 받치며 끝까지 밀어 통과\n해골 우물(거대 해골 항아리): 적 정리 후 회전하는 해골 위쪽 구멍에 폭탄 투척 → 작은 열쇠 획득 (앞으로 한 걸음 걸으며 던지거나 위층 난간에서 떨어뜨리면 쉬움)\n선풍기 복도: 다음 방 비석 확인 후 마지막 선풍기에서 호버 부츠로 바람을 타고 숨겨진 문 진입 → 오른쪽 바위 폭파+투명 상자에서 열쇠 획득\n팁: 해골에서 루피만 나왔다면 진실의 렌즈를 켜고 방 안의 숨겨진 해골이나 상자를 확인하세요",
            },
          ],
        },
        {
          id: "shadow-b4-ship",
          label: "유령선·새 석상·보스 문",
          question: "지하 4층 유령선 이후 건너편 이동이나 보스 방 입장 문으로 못 건너가겠어요.",
          sortOrder: 30,
          hints: [
            {
              id: "shadow-b4-1",
              level: 1,
              text: "유령선은 갑판 문양에서 노래를 연주해 출발하고, 도착 후 건너편으로 가려면 배에서 내린 쪽의 커다란 새 석상을 살펴보세요.",
            },
            {
              id: "shadow-b4-2",
              level: 2,
              text: "유령선 문양에서 젤다의 자장가(YXA-YXA) → 내린 곳으로 돌아가 커다란 새 석상 밑동을 메가톤 해머로 내리쳐 다리를 만드세요.\n건너편 문을 열고 보스 방 문이 보이면 오른쪽으로 호버 부츠를 신고 건너갑니다.",
            },
            {
              id: "shadow-b4-3",
              level: 3,
              text: "유령선 갑판 문양에서 젤다의 자장가(YXA-YXA) 연주 → 반대편 도착\n배에서 내린 곳으로 돌아가 커다란 새 석상의 밑동을 메가톤 해머로 내리쳐 다리 생성\n쓰러진 석상 다리를 건너 투명 미로 진입 → 진실의 렌즈로 투명 플로어마스터 처치(열쇠) & 다가오는 나무 가시 벽을 딘의 불꽃으로 태워 보스 방의 열쇠 획득\n열쇠로 문을 연 뒤 건너편 보스 방 입장 문이 보이면 오른쪽 방향으로 호버 부츠(방향키 아래)를 신고 건너 입장",
            },
          ],
        },
        {
          id: "boss-bongo-bongo",
          label: "보스 봉고봉고",
          question: "암흑환영수 봉고봉고 공략법과 북 진동 대처법을 모르겠어요.",
          sortOrder: 40,
          hints: [
            {
              id: "shadow-boss-1",
              level: 1,
              text: "북 위에서 튕겨 오를 때 발 장비를 바꾸면 안정적입니다. 먼저 움직이는 양손을 활로 멈춰야 투명한 본체가 드러나요.",
            },
            {
              id: "shadow-boss-2",
              level: 2,
              text: "북 진동 때는 호버 부츠(방향키 아래) ON으로 튕김을 막고, ZL 주목 + 요정의 활로 양손을 멈춘 뒤 진실의 렌즈(방향키 위)를 켜 본체의 눈을 노리세요.\n박수·내려치기 회피나 기절 후 달려가 검으로 때릴 때는 미끄러지지 않게 호버 부츠를 OFF 하세요.",
            },
            {
              id: "shadow-boss-3",
              level: 3,
              text: "북 칠 때 호버 부츠(방향키 아래) ON → ZL 주목 후 요정의 활로 양손을 차례로 사격해 무력화\n양손이 멈추면 진실의 렌즈(방향키 위) ON → 돌진해 오는 본체의 약점(눈)에 화살 사격\n기절해 쓰러지면 호버 부츠 OFF 후 달려가 검 연타(또는 점프 베기) → 2~3회 반복해 격파\n팁: 호버 부츠 ON = 북 진동·활 조준 / OFF = 박수·내려치기 구르기 회피 & 기절 후 검 극딜",
            },
          ],
        },
      ],
      requiresFlags: [
        "forest-medallion",
        "fire-medallion",
        "water-medallion",
        "lens-of-truth",
        "dins-fire",
        "longshot",
        "fairy-bow",
        "bomb-bag",
        "zelda-lullaby",
      ],
      requiresAnyFlags: [],
      grantsFlags: ["hover-boots", "shadow-medallion"],
      priority: 88,
      boostWhenFlags: ["lens-of-truth"],
      sortOrder: 150,
    },

    "gerudo-fortress": {
      id: "gerudo-fortress",
      category: "main",
      era: "adult",
      stepLabel: "15단계 · 사막 개방",
      title: "겔드 협곡 · 겔드 요새 잠입",
      icon: ICONS.gerudo,
      steps: [
        "겔드 협곡의 끊어진 다리를 에포나 전속력 점프(또는 천막 위 롱샷)로 넘어 겔드 요새에 잠입합니다.",
        "경비병은 롱샷·활로 기절시키며 지나가고, 감옥마다 겔드의 도적 처치 → 작은 열쇠 획득 → 감옥 문 열기 → 목수 대화로 4명을 모두 구출합니다.",
        "목수 4명을 모두 구출하면 겔드 허가증을 받습니다. 수련장(얼음 화살)은 패스하고 바로 환영의 사막 관문을 열어 이동하세요. (사막 진입 전 롱샷·진실의 렌즈 필수)",
      ],
      referenceUrl: "https://gamewith.jp/zelda-tokino-ocarina/563385",
      hintTopics: [
        {
          id: "gerudo-stealth",
          label: "감옥 탈출·요새 길 찾기",
          question: "자꾸 감옥에 갇히고 요새 복층 문 위치가 너무 헷갈려요.",
          sortOrder: 10,
          hints: [
            {
              id: "gerudo-1",
              level: 1,
              text: "감옥에 갇혀도 당황하지 마세요. 창문 위쪽 나무 지붕을 올려다보면 바로 빠져나올 수 있고, 요새 실내 복도는 서로 다 연결되어 있습니다.",
            },
            {
              id: "gerudo-2",
              level: 2,
              text: "감옥 창문 위쪽 나무 지붕에 후크샷·롱샷을 걸어 탈출하고, 순찰 경비병은 롱샷·활로 기절시키세요.\n문이 많아 헷갈릴 땐 바깥 절벽을 따라 한 바퀴 돌며 아직 안 들어간 나무 문 위주로 들어가면 모든 감옥을 찾을 수 있어요.",
            },
            {
              id: "gerudo-3",
              level: 3,
              text: "협곡 진입: 천막 위 판자 롱샷보다 에포나 탑승 후 전속력 점프가 훨씬 쉬워요\n감옥 탈출: 창문 위쪽 나무 지붕에 후크샷·롱샷으로 탈출 → 순찰 경비병은 롱샷·활로 기절\n길 찾기 기준: 안쪽 좁은 실내 복도는 서로 연결돼 있고, 바깥쪽 절벽을 따라 한 바퀴 돌면 모든 입구가 보입니다\n감옥 아래 1층 → 나와서 왼쪽 덩굴 위층 → 지붕 너머 오른쪽 → 왼쪽 위 높은 문 순으로 안 들어간 나무 문 위주 탐색\n팁: 허가증 획득 후 겔드의 수련장(얼음 화살)은 선택이라 패스 가능! 사막 관문 통과 전 롱샷·진실의 렌즈 필수 확인",
            },
          ],
        },
        {
          id: "gerudo-fighters",
          label: "겔드의 도적·열쇠 구출",
          question: "겔드의 도적 회전 공격 한 방에 바로 감옥으로 끌려가고 감옥 문이 안 열려요.",
          sortOrder: 20,
          hints: [
            {
              id: "gerudo-fight-1",
              level: 1,
              text: "2회차부터 쓰는 회전 검무는 맞으면 체력과 무관하게 즉시 패배해요. 무리하게 붙어 있지 말고 동작을 보세요.",
            },
            {
              id: "gerudo-fight-2",
              level: 2,
              text: "일반 연속 베기는 방패 가드나 옆 점프로 피한 뒤 반격하고, 몸을 돌리며 회전 검무를 준비하면 뒤구르기로 크게 물러나세요.\n도적을 쓰러뜨려도 감옥 문은 자동으로 안 열리니 떨어진 작은 열쇠를 꼭 주워야 합니다.",
            },
            {
              id: "gerudo-fight-3",
              level: 3,
              text: "ZL 주목 상태에서 연속 베기는 옆 점프 2회 후 점프 베기로 반격\n몸을 돌리는 회전 검무 모션이 보이면 뒤구르기로 완전히 거리를 벌린 뒤 끝나는 틈을 공략\n도적을 쓰러뜨리면 떨어지는 작은 열쇠를 주워 감옥 문을 열고 목수에게 말을 걸어야 구출 완료\n목수 4명 구출 → 겔드 허가증 획득 → 사막 관문으로 바로 이동",
            },
          ],
        },
      ],
      requiresFlags: ["adult-era", "hookshot"],
      requiresAnyFlags: [["epona", "longshot"]],
      grantsFlags: ["gerudo-pass"],
      priority: 84,
      boostWhenFlags: ["shadow-medallion"],
      sortOrder: 160,
    },

    "spirit-temple": {
      id: "spirit-temple",
      category: "main",
      era: "any",
      stepLabel: "16단계 · 영혼의 메달",
      title: "환영의 사막 · 영혼의 신전",
      icon: ICONS.emblem,
      steps: [
        "겔드 요새 사막 문 너머 모래 강을 롱샷(또는 호버 부츠)으로 건너, 진실의 렌즈로 환영의 안내인을 따라 거대사신상에 도착해 영혼의 레퀴엠(LRL-ARL)을 배웁니다.",
        "시간의 신전(빛의 프렐류드 XAX-AYX)에서 소년기로 돌아와 영혼의 레퀴엠(LRL-ARL)으로 워프 → 소년 구간에서 아이언 너클을 물리치고 은 글러브를 얻습니다.",
        "다시 성인기로 복귀해 미러 실드를 얻고 빛 반사 퍼즐을 푼 뒤, 보스 쌍생마도사 트윈노파를 물리쳐 마지막 영혼의 메달을 얻습니다.",
      ],
      referenceUrl: "https://gamewith.jp/zelda-tokino-ocarina/563384",
      hintTopics: [
        {
          id: "wasteland-guide",
          label: "환영의 사막 유령",
          question: "사막에서 모래 폭풍 때문에 길을 잃고 마력도 바닥나요.",
          sortOrder: 10,
          hints: [
            {
              id: "spirit-desert-1",
              level: 1,
              text: "깃발을 따라 중앙 건축물까지 간 뒤, 지붕 위 비석에서 진실의 렌즈(방향키 위)를 켜면 안내인이 나타납니다.",
            },
            {
              id: "spirit-desert-2",
              level: 2,
              text: "유령을 따라갈 때 렌즈를 계속 켜두면 마력이 금방 닳아요. 유령 방향만 잠깐 확인하고 껐다 켜기를 반복하세요.",
            },
            {
              id: "spirit-desert-3",
              level: 3,
              text: "입구 모래 강은 롱샷(또는 호버 부츠) 횡단 → 깃발 따라 중앙 석조 건축물 비석에서 렌즈 ON → 유령이 멈춘 방향만 보고 렌즈를 끄며 전진(주변 적으로 마력 항아리 보급)하면 거대사신상에 도착합니다.",
            },
          ],
        },
        {
          id: "spirit-child-adult-puzzles",
          label: "소년·성인 왕복 & 빛 반사",
          question: "영혼의 신전 입구가 막혔거나 거대 조각상 얼굴·가짜 문에서 막혔어요.",
          sortOrder: 20,
          hints: [
            {
              id: "spirit-puz-1",
              level: 1,
              text: "처음엔 소년 링크로 왼쪽 작은 구멍으로 들어가 은 글러브를 얻어야, 성인 링크가 오른쪽 거대 블록을 밀 수 있어요.",
            },
            {
              id: "spirit-puz-2",
              level: 2,
              text: "소년 2층 금 간 바위는 던전 상자에서 얻는 찍폭탄으로 폭파하세요. 성인 후반 보스 열쇠 방은 가짜 문을 부수면 눈 스위치가 나오고, 조명 장치 2개를 엘리베이터 쪽으로 릴레이 연결해야 해요.",
            },
            {
              id: "spirit-puz-3",
              level: 3,
              text: "성인 2층은 왼손 젤다의 자장가(YXA-YXA) → 오른손 열쇠, 후반은 조명 2개를 엘리베이터로 연결 후 미러 실드로 내려가 거대 조각상 얼굴에 빛을 반사시키세요. 얼굴이 무너지면 롱샷으로 보스 방에 진입합니다.",
            },
          ],
        },
        {
          id: "boss-twinrova",
          label: "아이언 너클·보스 트윈노파",
          question: "아이언 너클과 쌍생마도사 트윈노파 공략이 어려워요.",
          sortOrder: 30,
          hints: [
            {
              id: "spirit-boss-1",
              level: 1,
              text: "아이언 너클은 근접이 부담되면 폭발물과 마법이 잘 통해요. 트윈노파는 1페이즈엔 교차 반사, 2페이즈엔 같은 속성 연속 흡수가 핵심입니다.",
            },
            {
              id: "spirit-boss-2",
              level: 2,
              text: "아이언 너클은 폭탄과 딘의 불꽃으로 안전하게 갑옷을 벗길 수 있어요. 트윈노파 1페이즈는 한쪽 마녀의 빔을 미러 실드로 막아 다른 마녀에게 반사하세요.",
            },
            {
              id: "spirit-boss-3",
              level: 3,
              text: "트윈노파 2페이즈(합체)는 불·얼음 중 '같은 속성' 공격만 미러 실드로 연속 가드 흡수하세요(다른 속성을 막으면 누적 초기화되니 회피!). 방패가 가득 차 자동 발사되어 보스가 추락하면 즉시 달려가 극딜합니다.",
            },
          ],
        },
      ],
      requiresFlags: [
        "gerudo-pass",
        "lens-of-truth",
        "can-time-travel",
        "megaton-hammer",
        "dins-fire",
        "fairy-bow",
        "longshot",
        "zelda-lullaby",
      ],
      requiresAnyFlags: [["longshot", "hover-boots"]],
      grantsFlags: ["silver-gauntlets", "mirror-shield", "spirit-medallion"],
      priority: 86,
      boostWhenFlags: ["shadow-medallion"],
      sortOrder: 170,
    },

    "fairy-nayru": {
      id: "fairy-nayru",
      category: "safety",
      era: "adult",
      stepLabel: "보스 무적 보험 · 300R",
      title: "거대사신상 대요정 · 넬의 사랑",
      icon: ICONS.safety,
      steps: [
        "어른의 지갑(500R)과 300루피를 챙겨 거대사신상 앞 북동쪽(오른쪽) 야자수 근처 금 간 벽을 폭탄으로 부수고 들어갑니다.",
        "트라이포스 문양 위에서 젤다의 자장가(YXA-YXA)를 연주해 마법 넬의 사랑을 얻습니다.",
        "마력을 소모해 일정 시간 완전 무적 보호막을 두르므로, 아이언 너클·트윈노파·가논돌프 성 난전에서 최고의 보험이 됩니다.",
      ],
      referenceUrl: "https://gamewith.jp/zelda-tokino-ocarina/563324",
      hintTopics: [
        {
          id: "nayru-loc",
          label: "거대사신상 대요정 위치",
          question: "거대사신상 근처 대요정의 샘 입구가 안 보여요.",
          sortOrder: 10,
          hints: [
            {
              id: "fairy-nayru-1",
              level: 1,
              text: "영혼의 신전 정면을 바라보고 오른편(북동쪽) 절벽과 야자수 사이 벽면을 살펴보세요.",
            },
            {
              id: "fairy-nayru-2",
              level: 2,
              text: "야자수 2그루 사이 절벽에 금이 간 바위 벽이 있어요. 폭탄으로 깨면 대요정의 샘이 열립니다.",
            },
            {
              id: "fairy-nayru-3",
              level: 3,
              text: "거대사신상 동쪽 야자수 사이 벽을 폭탄으로 부수고 들어가 문양 위에서 젤다의 자장가(YXA-YXA)를 연주해 300루피를 기부하세요. (어른의 지갑·등산로 대요정 선행 필수)",
            },
          ],
        },
      ],
      requiresFlags: [
        "adult-era",
        "gerudo-pass",
        "lens-of-truth",
        "dins-fire",
        "adult-wallet",
        "bomb-bag",
        "zelda-lullaby",
      ],
      requiresAnyFlags: [["longshot", "hover-boots"]],
      grantsFlags: ["nayrus-love"],
      priority: 82,
      boostWhenFlags: ["gerudo-pass"],
      sortOrder: 175,
    },

    // =========================================================================
    // D. 최종 결전 & 엔딩 (가논돌프 성 → 방어력 2배 → 최종 보스 → 엔딩)
    // =========================================================================
    "ganon-castle-trials": {
      id: "ganon-castle-trials",
      category: "main",
      era: "adult",
      stepLabel: "17단계 · 최종 던전",
      title: "가논돌프 성 · 6개의 방 & 금 글러브",
      icon: ICONS.emblem,
      steps: [
        "6메달을 완성하고 시간의 신전에 가면 젤다 공주에게 빛의 화살을 받습니다. 이후 가논돌프 성에 입장해 6개 방의 장벽을 해제합니다.",
        "반드시 '어둠의 방'을 가장 먼저 깨서 금 글러브를 챙기세요! 그래야 금색 바위로 막힌 '불의 방'과 '빛의 방'에 들어갈 수 있습니다.",
        "불의 화살은 없어도 모든 구간을 일반 화살(횃불 관통)로 풀 수 있고, 영혼의 방 찍폭탄이 없으면 장사꾼 너츠의 열매로 즉석 구매하세요.",
      ],
      referenceUrl: "https://gamewith.jp/zelda-tokino-ocarina/563383",
      hintTopics: [
        {
          id: "ganon-order",
          label: "방 순서·금 글러브",
          question: "불의 방과 빛의 방 입구가 막혀 있고 6개 방 순서가 헷갈려요.",
          sortOrder: 10,
          hints: [
            {
              id: "ganon-ord-1",
              level: 1,
              text: "커다란 금색 바위를 들 수 있는 장비가 성 내부 6개 방 중 하나에 숨어 있어요.",
            },
            {
              id: "ganon-ord-2",
              level: 2,
              text: "'어둠의 방' 안쪽 보물 상자에서 금 글러브를 얻으면 불의 방·빛의 방 입구 바위를 치울 수 있어요.",
            },
            {
              id: "ganon-ord-3",
              level: 3,
              text: "어둠의 방(금 글러브 획득) → 불의 방 → 빛의 방 → 숲·물·영혼의 방 순으로 돌면 가장 깔끔합니다. 각 방 끝의 장벽 구슬은 빛의 화살로 쏴서 깨세요.",
            },
          ],
        },
        {
          id: "ganon-forest-water-shadow",
          label: "숲·물·어둠의 방",
          question: "숲·물·어둠의 방 기믹에서 막혔어요.",
          sortOrder: 20,
          hints: [
            {
              id: "ganon-fws-1",
              level: 1,
              text: "숲의 방은 횃불과 바람·호버 부츠를, 물의 방은 푸른 불을, 어둠의 방은 진실의 렌즈와 원거리 스위치 사격을 활용하세요.",
            },
            {
              id: "ganon-fws-2",
              level: 2,
              text: "숲의 방 문 위 횃불은 딘의 불꽃으로 주변 횃불을 켠 뒤 그 불꽃 사이로 일반 화살을 쏴 점화하세요. 물의 방은 빈 병에 푸른 불을 담아 붉은 얼음을 녹여요.",
            },
            {
              id: "ganon-fws-3",
              level: 3,
              text: "숲의 방: 시간의 노래(ALR-ALR) 큐브 + 호버 부츠·선풍기 연계\n물의 방: 푸른 불 + 해머로 녹슨 스위치 타격\n어둠의 방: 진실의 렌즈(방향키 위) + 호버 부츠로 건너 금 글러브 획득",
            },
          ],
        },
        {
          id: "ganon-fire-light-spirit",
          label: "불·빛·영혼의 방",
          question: "불·빛·영혼의 방에서 길이 없거나 찍폭탄이 모자라요.",
          sortOrder: 30,
          hints: [
            {
              id: "ganon-fls-1",
              level: 1,
              text: "빛의 방은 가짜 상자와 숨겨진 출구를 진실의 렌즈로 확인하고, 영혼의 방은 천장 거미줄을 태워 빛을 끌어들여야 해요.",
            },
            {
              id: "ganon-fls-2",
              level: 2,
              text: "불의 방은 고론의 옷을 입고 금 글러브로 거대 기둥을 던져 다리를 만드세요. 빛의 방 트라이포스 상자(1루피)는 함정이고, 끝 벽을 렌즈로 보면 진짜 출구가 있어요.",
            },
            {
              id: "ganon-fls-3",
              level: 3,
              text: "빛의 방: 상자를 쳐 가짜 구분 → 구르는 바위 지나 렌즈로 숨은 문 개방\n영혼의 방: 찍폭탄은 장사꾼 너츠의 열매로 구매 가능\n딘의 불꽃으로 천장 거미줄 태운 뒤 미러 실드로 정답 태양 문양 반사",
            },
          ],
        },
      ],
      requiresFlags: [
        "light-medallion",
        "forest-medallion",
        "fire-medallion",
        "water-medallion",
        "shadow-medallion",
        "spirit-medallion",
        "dins-fire",
        "lens-of-truth",
        "hover-boots",
        "mirror-shield",
        "megaton-hammer",
        "goron-tunic",
        "longshot",
        "fairy-bow",
        "bomb-bag",
        "bottle-zora",
      ],
      requiresAnyFlags: [],
      grantsFlags: ["light-arrows", "golden-gauntlets", "ganon-barrier-down"],
      priority: 94,
      boostWhenFlags: [],
      sortOrder: 180,
    },

    "fairy-double-defense": {
      id: "fairy-double-defense",
      category: "safety",
      era: "adult",
      stepLabel: "최종전 최고 보험 · 500R",
      title: "가논 성 외부 대요정 · 방어력 2배",
      icon: ICONS.safety,
      steps: [
        "가논돌프 성에서 금 글러브를 얻은 직후 잠깐 성 밖으로 나가, 성 앞 다리 동쪽(오른쪽)의 거대한 금색 바위를 던져 치우세요.",
        "어른의 지갑(500R)에 500루피를 채워 들어가 문양 위에서 젤다의 자장가(YXA-YXA)를 연주하면 방어력 2배(금색 하트 테두리)를 받습니다.",
        "모든 피격 대미지가 절반으로 줄어 최종전 가논돌프·가논 연전 스트레스가 극적으로 내려갑니다!",
      ],
      referenceUrl: "https://gamewith.jp/zelda-tokino-ocarina/563324",
      hintTopics: [
        {
          id: "double-defense-loc",
          label: "위치·500루피 마련",
          question: "가논 성 외부 대요정 위치와 500루피 빠르게 모으는 법을 알고 싶어요.",
          sortOrder: 10,
          hints: [
            {
              id: "fairy-def-1",
              level: 1,
              text: "성 안으로 들어가는 무지개 다리 바깥쪽 구역을 둘러보세요. 금 글러브로 들어 올릴 수 있는 거대한 기둥이 길을 막고 있어요.",
            },
            {
              id: "fairy-def-2",
              level: 2,
              text: "가논돌프 성 정문 다리 밖 동쪽 막다른 길의 거대 기둥을 금 글러브로 던지면 샘이 열려요. 루피가 부족하면 빈 병 판매를 활용하세요.",
            },
            {
              id: "fairy-def-3",
              level: 3,
              text: "500루피가 부족하면 하이랄 성 시내 성문 옆 항아리 방을 털거나, 조라의 마을·얼음 동굴의 물고기·푸른 불을 상점에 팔면 빠르게 채울 수 있어요. (어른의 지갑·등산로 대요정 선행 필수)",
            },
          ],
        },
      ],
      requiresFlags: ["adult-era", "golden-gauntlets", "dins-fire", "adult-wallet", "zelda-lullaby"],
      requiresAnyFlags: [],
      grantsFlags: ["double-defense"],
      priority: 92,
      boostWhenFlags: ["golden-gauntlets"],
      sortOrder: 185,
    },

    "ganon-final-boss": {
      id: "ganon-final-boss",
      category: "main",
      era: "adult",
      stepLabel: "최종 결전 · 보스 연전",
      title: "대마왕 가논돌프 & 가논",
      icon: ICONS.combat,
      steps: [
        "중앙 탑 진입 전 빈 병에 요정(자동 부활)·빨간물약·초록물약을 채워두세요. 탑 내부 아이언 너클 2마리는 폭탄과 딘의 불꽃으로 안전 처리합니다.",
        "대마왕 가논돌프는 모서리에서 붉은 구체를 검으로 반사 → 빛의 화살 추락 → 롱샷 이동 타격을 반복한 뒤, 젤다와 성을 탈출합니다.",
        "Switch 2 개편 가논 3페이즈(1P 빛의 화살→꼬리 해머/빅고론도 · 2P 마스터 소드→팔 · 3P 이마 눈 빛의 화살→마무리)를 돌파하면 엔딩입니다!",
      ],
      referenceUrl: "https://gamewith.jp/zelda-tokino-ocarina/563383",
      hintTopics: [
        {
          id: "final-prep",
          label: "최종전 1분 준비",
          question: "보스 연전 전에 뭘 챙겨 가면 제일 안전한가요?",
          sortOrder: 10,
          hints: [
            {
              id: "ganon-prep-1",
              level: 1,
              text: "연전 중간에 회복할 빈 병과 빛의 화살용 마력 확보가 가장 중요해요.",
            },
            {
              id: "ganon-prep-2",
              level: 2,
              text: "대요정의 샘이나 가십 스톤(젤다의 자장가 YXA-YXA)에서 요정을 2~3병 담고, 초록물약이나 빨간물약을 1병 챙겨두면 한 번 실수해도 자동 부활해요.",
            },
            {
              id: "ganon-prep-3",
              level: 3,
              text: "방어력 2배(500R) + 마력 2배(200R) + 빈 병 요정 2~3마리·초록물약 1개 + 넬의 사랑까지 갖추면 첫 도전에도 여유롭게 완주할 수 있습니다.",
            },
          ],
        },
        {
          id: "boss-ganondorf",
          label: "대마왕 가논돌프",
          question: "가논돌프가 ZL 주목도 안 되고 구체 패턴을 안 써요.",
          sortOrder: 20,
          hints: [
            {
              id: "ganon-dorf-1",
              level: 1,
              text: "나비가 사라져 ZL 주목이 안 되니 직접 시선을 맞추세요. 중앙 발판에 서 있으면 공격 패턴이 달라져요.",
            },
            {
              id: "ganon-dorf-2",
              level: 2,
              text: "외곽 모서리 발판으로 물러나면 붉은 구체를 쏩니다. 구체를 검으로 반사해 기절시킨 뒤 빛의 화살을 쏘고, 바닥이 무너지면 벽 그물에 롱샷을 걸어 이동하세요.",
            },
            {
              id: "ganon-dorf-3",
              level: 3,
              text: "모서리 대기 → 붉은 구체 검 반사 랠리 → 기절 시 빛의 화살 1발 → 추락하면 롱샷으로 중앙에 날아가 검 극딜! 검은 광구 여러 개를 모을 땐 회전 베기로 한꺼번에 튕겨내거나 빛의 화살로 끊으세요.",
            },
          ],
        },
        {
          id: "castle-escape",
          label: "성 붕괴 탈출",
          question: "성 탈출 중 길이 막히거나 다리 위 리데드에게 잡혀요.",
          sortOrder: 30,
          hints: [
            {
              id: "ganon-esc-1",
              level: 1,
              text: "젤다가 멈춰 서면 반대편이나 주변에 링크가 먼저 처리해야 할 장애물·적이 있어요.",
            },
            {
              id: "ganon-esc-2",
              level: 2,
              text: "젤다 반대편 막힌 바위를 부숴 길을 열고, 다리 위 리데드 무리는 젤다가 막아주는 사이 광역 공격으로 뚫고 나가세요.",
            },
            {
              id: "ganon-esc-3",
              level: 3,
              text: "스탈포스 2마리는 점프 베기·회전 베기로 빠르게 정리하고, 막힌 바위는 해머·폭탄으로 파괴, 다리 리데드는 회전 베기로 밀어내며 젤다와 함께 계단 아래까지 달리세요.",
            },
          ],
        },
        {
          id: "boss-dark-beast-ganon",
          label: "가논 1~3페이즈",
          question: "마스터 소드를 빼앗긴 뒤 가논 공략 순서가 헷갈려요.",
          sortOrder: 40,
          hints: [
            {
              id: "ganon-beast-1",
              level: 1,
              text: "Switch 2판 가논은 3단계로 나뉘어요. 1페이즈는 얼굴을 멈춰 꼬리를, 2페이즈는 젤다의 도움을 받아 팔을, 3페이즈는 이마를 노립니다.",
            },
            {
              id: "ganon-beast-2",
              level: 2,
              text: "1P는 빛의 화살로 얼굴을 맞춰 멈춘 뒤 꼬리를 메가톤 해머(또는 빅고론도)로 때리세요. 2P는 젤다가 던져준 마스터 소드로 내려찍기를 피하고 팔 약점을 베세요.",
            },
            {
              id: "ganon-beast-3",
              level: 3,
              text: "1P: 얼굴 빛의 화살 → 꼬리 해머/빅고론도 반복\n2P: 젤다가 던진 마스터 소드 회수 → 옆 점프 회피 후 팔 공격\n3P: 젤다가 이마 눈을 열면 빛의 화살 → 쓰러진 가논에 마스터 소드 마무리",
            },
          ],
        },
      ],
      requiresFlags: ["ganon-barrier-down", "light-arrows", "master-sword", "megaton-hammer", "longshot"],
      requiresAnyFlags: [],
      grantsFlags: ["ganon-defeated"],
      priority: 95,
      boostWhenFlags: [],
      sortOrder: 190,
    },

    "hyrule-ending": {
      id: "hyrule-ending",
      category: "main",
      era: "adult",
      isEnding: true,
      stepLabel: "엔딩 완료",
      title: "하이랄의 평화 · 모험 완주!",
      icon: ICONS.emblem,
      steps: [
        "축하합니다! 《젤다의 전설 시간의 오카리나》(Switch 2) 대마왕 가논돌프와 가논을 모두 물리치고 엔딩에 도달했습니다.",
        "엔딩 후 이어하기를 선택하면 최종 보스전 직전으로 돌아가며, 성 밖으로 나가 남은 대요정이나 만마전(보스 재전)을 즐길 수 있습니다.",
        "이전 단계로 돌아가 방어력 2배·빅고론도 같은 준비 카드를 확인하거나, 상단 아이디 메뉴에서 새 모험을 시작할 수도 있습니다.",
      ],
      referenceUrl: "https://gamewith.jp/zelda-tokino-ocarina/563310",
      hintTopics: [],
      requiresFlags: ["ganon-defeated"],
      requiresAnyFlags: [],
      grantsFlags: ["ending-clear"],
      priority: 100,
      boostWhenFlags: [],
      sortOrder: 200,
    },
  },
};
