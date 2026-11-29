-- 젤다 하이패스: 공유 Supabase 프로젝트용 테이블 (prefix: zhp_)
-- Supabase SQL Editor에서 1회 실행하세요. (기존 테이블 위에 재실행해도 안전합니다.)

-- 1) 유저 모험 진행도
create table if not exists public.zhp_adventures (
  adventure_id text primary key
    check (char_length(adventure_id) between 2 and 24),
  current_card_id text,
  selected_history jsonb not null default '[]'::jsonb,
  completed_cards jsonb not null default '[]'::jsonb,
  revealed_hints jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.zhp_adventures
  add column if not exists completed_cards jsonb not null default '[]'::jsonb;

-- 2) 증강 카드 원본 카탈로그 (조건·보상 플래그 + 우선순위 기반 풀 추천)
create table if not exists public.zhp_cards (
  game_id text not null default 'oot',
  card_id text not null,
  is_initial boolean not null default false,
  category text not null default 'main'
    check (category in ('main', 'safety', 'utility')),
  step_label text not null,
  title text not null,
  icon text not null,
  steps jsonb not null default '[]'::jsonb,
  reference_url text not null,
  hint_question text not null default '',
  requires_flags jsonb not null default '[]'::jsonb,
  grants_flags jsonb not null default '[]'::jsonb,
  priority integer not null default 50,
  boost_when_flags jsonb not null default '[]'::jsonb,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now(),
  primary key (game_id, card_id)
);

alter table public.zhp_cards
  add column if not exists category text not null default 'main',
  add column if not exists requires_flags jsonb not null default '[]'::jsonb,
  add column if not exists grants_flags jsonb not null default '[]'::jsonb,
  add column if not exists priority integer not null default 50,
  add column if not exists boost_when_flags jsonb not null default '[]'::jsonb,
  drop column if exists next_card_ids;

-- 3) 3단계 퍼즐 힌트 원본 (한 카드 내 복수 주제 지원 · 관찰=1, 단서=2, 해법=3)
create table if not exists public.zhp_hints (
  game_id text not null default 'oot',
  hint_id text not null,
  card_id text not null,
  topic_id text not null default 'default',
  topic_label text not null default '',
  topic_question text not null default '',
  topic_order integer not null default 0,
  level smallint not null check (level between 1 and 3),
  text text not null,
  updated_at timestamptz not null default now(),
  primary key (game_id, hint_id),
  foreign key (game_id, card_id)
    references public.zhp_cards (game_id, card_id)
    on delete cascade
);

alter table public.zhp_hints
  add column if not exists topic_id text not null default 'default',
  add column if not exists topic_label text not null default '',
  add column if not exists topic_question text not null default '',
  add column if not exists topic_order integer not null default 0;

alter table public.zhp_hints
  drop constraint if exists zhp_hints_game_id_card_id_level_key;

create unique index if not exists zhp_hints_card_topic_level_uidx
  on public.zhp_hints (game_id, card_id, topic_id, level);

-- RLS: 진행도는 개인정보 없는 간편 모험 아이디 전용, 카드·힌트는 읽기 전용
grant usage on schema public to anon, authenticated;
grant select, insert, update on public.zhp_adventures to anon, authenticated;
grant select on public.zhp_cards to anon, authenticated;
grant select on public.zhp_hints to anon, authenticated;

alter table public.zhp_adventures enable row level security;
alter table public.zhp_cards enable row level security;
alter table public.zhp_hints enable row level security;

drop policy if exists "zhp_allow_read_adventures" on public.zhp_adventures;
create policy "zhp_allow_read_adventures"
  on public.zhp_adventures
  for select
  to anon, authenticated
  using (true);

drop policy if exists "zhp_allow_insert_adventures" on public.zhp_adventures;
create policy "zhp_allow_insert_adventures"
  on public.zhp_adventures
  for insert
  to anon, authenticated
  with check (char_length(adventure_id) between 2 and 24);

drop policy if exists "zhp_allow_update_adventures" on public.zhp_adventures;
create policy "zhp_allow_update_adventures"
  on public.zhp_adventures
  for update
  to anon, authenticated
  using (true)
  with check (char_length(adventure_id) between 2 and 24);

drop policy if exists "zhp_allow_read_cards" on public.zhp_cards;
create policy "zhp_allow_read_cards"
  on public.zhp_cards
  for select
  to anon, authenticated
  using (true);

drop policy if exists "zhp_allow_read_hints" on public.zhp_hints;
create policy "zhp_allow_read_hints"
  on public.zhp_hints
  for select
  to anon, authenticated
  using (true);

-- 초기 시드 데이터: 시간의 오카리나 (Switch 2 리메이크 · 1·2단계 실플레이 검증 완료)
insert into public.zhp_cards (
  game_id,
  card_id,
  is_initial,
  category,
  step_label,
  title,
  icon,
  steps,
  reference_url,
  hint_question,
  requires_flags,
  grants_flags,
  priority,
  boost_when_flags,
  sort_order
) values
  (
    'oot',
    'kokiri-gear',
    true,
    'main',
    '1단계',
    '출발 장비 확보',
    '/assets/zelda/sword-shield.png',
    '["데크나무님께 가는 터널은 미도가 막고 있어요. 검과 방패를 둘 다 갖춰야 지나갈 수 있습니다.","숲 연습소에서 주목(ZL)·사이드 점프·백 텀블링 훈련을 마치고, 그 너머 시련의 장에서 코키리의 검을 얻습니다.","풀·항아리로 루피를 모아 상점에서 데크의 방패(40루피)를 산 뒤 미도에게 돌아갑니다."]'::jsonb,
    'https://gamewith.jp/zelda-tokino-ocarina/563396',
    '검과 방패를 어디서 얻는지 모르겠어요.',
    '[]'::jsonb,
    '["kokiri-gear-done"]'::jsonb,
    100,
    '[]'::jsonb,
    10
  ),
  (
    'oot',
    'deku-tree',
    false,
    'main',
    '2단계',
    '데크나무님 속',
    '/assets/zelda/adventure-emblem.png',
    '["2층에서 데크 너츠 탄을 방패로 튕긴 뒤 직접 공격해 지나가고, 요정의 새총(R 선택 · ZR 조준·발사)을 챙겨 3층으로 오릅니다.","3층 꼭대기 점프대에서 1층 중앙 거미줄을 뚫고 지하로 내려갑니다. 이후 나오는 거미줄은 데크의 가지에 불을 옮겨 태워 지나갑니다.","지하 1층 불·물길 기믹과 지하 2층 데크 너츠 3마리를 통과해 보스 갑각기생수 고마를 쓰러뜨리고, 생명의 그릇과 코키리 비취를 얻습니다."]'::jsonb,
    'https://gamewith.jp/zelda-tokino-ocarina/563395',
    '데크나무님 속 퍼즐·보스 공략이 막혔어요.',
    '["kokiri-gear-done"]'::jsonb,
    '["deku-tree-done","fairy-ocarina"]'::jsonb,
    95,
    '[]'::jsonb,
    20
  ),
  (
    'oot',
    'hyrule-castle',
    false,
    'main',
    '3단계',
    '하이랄 성 잠입',
    '/assets/zelda/adventure-emblem.png',
    '["숲 출구 다리에서 요정의 오카리나를 받고 성하마을로 갑니다. (약국 벌레 잡기로 첫 빈 병도 챙길 수 있음)","성 앞 말론에게 신기한 알을 받아 성문을 넘고, 자고 있는 타론을 깨워 안뜰로 들어갑니다.","경비병을 피해 젤다 공주에게 편지를, 임파에게 젤다의 자장가를 배웁니다."]'::jsonb,
    'https://gamewith.jp/zelda-tokino-ocarina/563394',
    '성문이 닫혀 있어서 안으로 못 들어가요.',
    '["deku-tree-done"]'::jsonb,
    '["zelda-letter","zelda-lullaby","talon-awake"]'::jsonb,
    90,
    '[]'::jsonb,
    30
  ),
  (
    'oot',
    'goron-main',
    false,
    'main',
    '메인 직행',
    '데스마운틴 & 고론 시티',
    '/assets/zelda/sword-shield.png',
    '["카카리코 마을 북쪽 관문에서 젤다의 편지를 보여주고 등산로로 오릅니다.","고론 시티 최하층 문 앞에서 젤다의 자장가를 연주해 족장 다루니아를 만납니다.","이후 도돈고의 동굴 진입 준비로 이어집니다."]'::jsonb,
    'https://gamewith.jp/zelda-tokino-ocarina/563393',
    '',
    '["zelda-letter","zelda-lullaby"]'::jsonb,
    '["goron-city-visited"]'::jsonb,
    85,
    '[]'::jsonb,
    40
  ),
  (
    'oot',
    'kakariko-prep',
    false,
    'safety',
    '안전 준비',
    '카카리코 생존 · 태양의 노래',
    '/assets/zelda/fairy-bottle.png',
    '["카카리코 마을에서 흩어진 닭 7마리를 울타리에 모아 빈 병을 챙깁니다.","밤에 마을 뒤 묘지에서 꽃이 놓인 비석을 당겨 하일리아 방패를 무료로 얻습니다. (소년기에는 웅크려 불·낙석을 막는 용도)","묘지 안쪽 왕가의 무덤 앞에서 젤다의 자장가를 연주해 태양의 노래를 배웁니다."]'::jsonb,
    'https://gamewith.jp/zelda-tokino-ocarina/570653',
    '묘지 비석이 안 움직이거나 왕가의 무덤이 안 열려요.',
    '["zelda-lullaby"]'::jsonb,
    '["bottle-kakariko","hylian-shield","suns-song"]'::jsonb,
    80,
    '[]'::jsonb,
    41
  ),
  (
    'oot',
    'songs-route',
    false,
    'utility',
    '노래 선행',
    '론론 목장 · 미혹의 숲',
    '/assets/zelda/ocarina.png',
    '["낮에 하이랄 평원 중앙 론론 목장에서 말론에게 오카리나를 꺼내 에포나의 노래를 배웁니다.","목장 건물 안 타론의 슈퍼 닭 찾기 미니게임으로 빈 병을 하나 더 챙길 수 있습니다.","코키리 숲의 미혹의 숲에서 음악 소리가 커지는 통로를 따라 숲의 성역으로 가면 사리아의 노래를 미리 배웁니다."]'::jsonb,
    'https://gamewith.jp/zelda-tokino-ocarina/570656',
    '미혹의 숲에서 자꾸 입구로 돌아와요.',
    '["zelda-letter","talon-awake"]'::jsonb,
    '["eponas-song","sarias-song","bottle-ranch"]'::jsonb,
    75,
    '["goron-city-visited"]'::jsonb,
    42
  )
on conflict (game_id, card_id) do update set
  is_initial = excluded.is_initial,
  category = excluded.category,
  step_label = excluded.step_label,
  title = excluded.title,
  icon = excluded.icon,
  steps = excluded.steps,
  reference_url = excluded.reference_url,
  hint_question = excluded.hint_question,
  requires_flags = excluded.requires_flags,
  grants_flags = excluded.grants_flags,
  priority = excluded.priority,
  boost_when_flags = excluded.boost_when_flags,
  sort_order = excluded.sort_order,
  updated_at = now();

insert into public.zhp_hints (
  game_id,
  hint_id,
  card_id,
  topic_id,
  topic_label,
  topic_question,
  topic_order,
  level,
  text
) values
  -- 1단계: 출발 장비 확보
  ('oot', 'kokiri-gear-1', 'kokiri-gear', 'default', '검과 방패', '검과 방패를 어디서 얻는지 모르겠어요.', 10, 1, '연습소 훈련을 끝까지 마치면 검이 있는 곳을 알려줘요. 방패는 상점 진열대를 확인해 보세요.'),
  ('oot', 'kokiri-gear-2', 'kokiri-gear', 'default', '검과 방패', '검과 방패를 어디서 얻는지 모르겠어요.', 10, 2, '연습소 벽의 좁은 구멍 너머에서 바위가 굴러다녀요. 바위가 막 지나간 뒤가 움직일 타이밍이고, 중간에 숨을 곳도 있어요. 40루피는 풀과 항아리만으로도 금방 모여요.'),
  ('oot', 'kokiri-gear-3', 'kokiri-gear', 'default', '검과 방패', '검과 방패를 어디서 얻는지 모르겠어요.', 10, 3, '바위가 지나가면 반시계 방향으로 돌아 사다리를 오르고, 점프해서 가운데 언덕의 상자를 열면 검이에요. 방패는 상점에서 사면 바로 장착됩니다.'),

  -- 2단계: 데크나무님 속 (주제 5개)
  ('oot', 'deku-tree-spider-1', 'deku-tree', 'big-skulltula', '큰 거미', '3층의 큰 거미(빅 스탈튤라)가 칼로 때려도 안 죽어요.', 10, 1, '앞쪽 등껍질은 단단해서 정면 공격이 튕겨 나요. 가까이 갔을 때 거미가 몸을 돌리는 움직임을 잘 살펴보세요.'),
  ('oot', 'deku-tree-spider-2', 'deku-tree', 'big-skulltula', '큰 거미', '3층의 큰 거미(빅 스탈튤라)가 칼로 때려도 안 죽어요.', 10, 2, '가까이 다가가면 회전하면서 잠시 부드러운 배 쪽이 드러나요. 딱 그 순간이 약점이에요.'),
  ('oot', 'deku-tree-spider-3', 'deku-tree', 'big-skulltula', '큰 거미', '3층의 큰 거미(빅 스탈튤라)가 칼로 때려도 안 죽어요.', 10, 3, '가까이 접근해 회전을 유도한 뒤, 파란 배가 보일 때 주목 상태에서 점프 베기로 노리면 한 번에 처치할 수 있어요.'),

  ('oot', 'deku-tree-1', 'deku-tree', 'floor-web', '1층 거미줄', '1층 중앙 바닥 거미줄을 못 뚫고 막혔어요.', 20, 1, '바닥 거미줄은 그냥 밟아서는 뚫리지 않아요. 더 높은 층에서 중앙을 내려다보세요.'),
  ('oot', 'deku-tree-2', 'deku-tree', 'floor-web', '1층 거미줄', '1층 중앙 바닥 거미줄을 못 뚫고 막혔어요.', 20, 2, '2층 높이에서는 뛰어내려도 튕겨 올라와요. 3층까지 올라가야 충분히 힘을 실어 떨어질 수 있어요.'),
  ('oot', 'deku-tree-3', 'deku-tree', 'floor-web', '1층 거미줄', '1층 중앙 바닥 거미줄을 못 뚫고 막혔어요.', 20, 3, '3층 꼭대기 점프대에서 1층 거미줄 정중앙을 향해 뛰어내리면 뚫고 지하 1층으로 내려갑니다. 이후 만나는 거미줄은 불 붙인 데크의 가지로 태우세요.'),

  ('oot', 'deku-tree-b1-1', 'deku-tree', 'b1-gimmick', '지하 불·물길', '지하 1층 거미줄과 물이 찬 방에서 진행이 막혔어요.', 30, 1, '지하에서는 불이 붙은 기둥, 데크의 가지, 그리고 물속 바닥과 옮길 수 있는 바위를 둘러보세요.'),
  ('oot', 'deku-tree-b1-2', 'deku-tree', 'b1-gimmick', '지하 불·물길', '지하 1층 거미줄과 물이 찬 방에서 진행이 막혔어요.', 30, 2, '데크의 가지를 불기둥에 대면 불을 옮겨 거미줄이나 다른 기둥에 붙일 수 있어요. 물이 찬 방은 물속 바닥에 숨은 발판이 있어요.'),
  ('oot', 'deku-tree-b1-3', 'deku-tree', 'b1-gimmick', '지하 불·물길', '지하 1층 거미줄과 물이 찬 방에서 진행이 막혔어요.', 30, 3, '불기둥에서 데크의 가지로 불을 옮겨 거미줄과 주변 기둥을 태우고, 물 방은 잠수해 왼쪽 바닥 발판을 눌러 물을 빼세요. 동쪽 위 언덕의 네모 바위를 떨어뜨리면 위아래 지름길이 열려 불을 다시 가져와 바닥 거미줄을 태울 수 있어요.'),

  ('oot', 'deku-tree-scrubs-1', 'deku-tree', 'deku-scrubs', '데크 너츠 3마리', '지하 2층 데크 너츠 3마리를 잡아도 문이 안 열려요.', 40, 1, '무작정 먼저 보이는 녀석부터 잡으면 다시 숨어요. 앞서 지하 1층 데크 너츠가 알려준 숫자를 떠올려 보세요.'),
  ('oot', 'deku-tree-scrubs-2', 'deku-tree', 'deku-scrubs', '데크 너츠 3마리', '지하 2층 데크 너츠 3마리를 잡아도 문이 안 열려요.', 40, 2, '지하 1층에서 얻은 숫자 힌트는 ''231''이에요. 왼쪽에서부터 차례를 세어 보세요.'),
  ('oot', 'deku-tree-scrubs-3', 'deku-tree', 'deku-scrubs', '데크 너츠 3마리', '지하 2층 데크 너츠 3마리를 잡아도 문이 안 열려요.', 40, 3, '왼쪽부터 2번째 → 3번째 → 1번째 순서로 탄을 방패로 반사한 뒤, 튀어나온 데크 너츠를 직접 때리면 보스 방 문이 열립니다.'),

  ('oot', 'deku-tree-gohma-1', 'deku-tree', 'boss-gohma', '보스 고마', '보스 갑각기생수 고마를 어떻게 쓰러뜨려야 할지 모르겠어요.', 50, 1, '평소에는 눈을 감싸고 있지만, 공격하기 직전에 눈 상태가 달라져요. 싸우다 위쪽으로 올라갈 때도 시선을 놓치지 마세요.'),
  ('oot', 'deku-tree-gohma-2', 'deku-tree', 'boss-gohma', '보스 고마', '보스 갑각기생수 고마를 어떻게 쓰러뜨려야 할지 모르겠어요.', 50, 2, '공격 직전 눈의 방어가 풀릴 때 새총으로 맞추면 기절해요. 주목이 풀리며 천장에 붙었을 때도 새총으로 눈을 노릴 수 있어요.'),
  ('oot', 'deku-tree-gohma-3', 'deku-tree', 'boss-gohma', '보스 고마', '보스 갑각기생수 고마를 어떻게 쓰러뜨려야 할지 모르겠어요.', 50, 3, '공격 직전 눈이 열릴 때 새총(R 선택 · ZR 발사)으로 맞춰 기절시킨 뒤 검으로 몰아치세요. 천장에 올라가면 눈을 조준해 쏴서 떨어뜨린 뒤 같은 패턴으로 마무리하면 됩니다.'),

  -- 3단계 이후 (실플레이 검증 대기)
  ('oot', 'hyrule-castle-1', 'hyrule-castle', 'default', '성문 잠입', '성문이 닫혀 있어서 안으로 못 들어가요.', 10, 1, '닫힌 성문 앞에서 말론이 서 있는 쪽 벽면을 살펴보세요.'),
  ('oot', 'hyrule-castle-2', 'hyrule-castle', 'default', '성문 잠입', '성문이 닫혀 있어서 안으로 못 들어가요.', 10, 2, '담쟁이덩굴을 타고 성문 위로 올라가면 반대편 사다리로 내려갈 수 있어요.'),
  ('oot', 'hyrule-castle-3', 'hyrule-castle', 'default', '성문 잠입', '성문이 닫혀 있어서 안으로 못 들어가요.', 10, 3, '말론 옆 담쟁이덩굴로 성문을 넘은 뒤, 부화한 꼬꼬로 해자 옆 타론을 깨우고 상자를 밀어 배수구로 들어가세요.'),

  ('oot', 'kakariko-prep-1', 'kakariko-prep', 'default', '묘지·왕가의 무덤', '묘지 비석이 안 움직이거나 왕가의 무덤이 안 열려요.', 10, 1, '묘지에서는 낮과 밤에 할 수 있는 행동이 달라요. 민가 침대로도 밤을 만들 수 있습니다.'),
  ('oot', 'kakariko-prep-2', 'kakariko-prep', 'default', '묘지·왕가의 무덤', '묘지 비석이 안 움직이거나 왕가의 무덤이 안 열려요.', 10, 2, '방패가 숨겨진 비석은 밤에만 당길 수 있고, 왕가의 무덤 앞 바닥에는 트라이포스 문양이 있어요.'),
  ('oot', 'kakariko-prep-3', 'kakariko-prep', 'default', '묘지·왕가의 무덤', '묘지 비석이 안 움직이거나 왕가의 무덤이 안 열려요.', 10, 3, '밤에 꽃이 놓인 비석 뒤에서 당겨 방패를 챙기고, 가장 안쪽 왕가의 무덤 문양 위에서 젤다의 자장가를 연주하세요.'),

  ('oot', 'songs-route-1', 'songs-route', 'default', '미혹의 숲', '미혹의 숲에서 자꾸 입구로 돌아와요.', 10, 1, '갈림길 통로 입구에 가까이 서서 배경 음악 소리가 커지는지 들어보세요.'),
  ('oot', 'songs-route-2', 'songs-route', 'default', '미혹의 숲', '미혹의 숲에서 자꾸 입구로 돌아와요.', 10, 2, '음악 소리가 또렷하게 커지는 통로가 다음 정답 방향이에요.'),
  ('oot', 'songs-route-3', 'songs-route', 'default', '미혹의 숲', '미혹의 숲에서 자꾸 입구로 돌아와요.', 10, 3, '미혹의 숲 입구에서 오른쪽 → 왼쪽 → 오른쪽 → 왼쪽 → 직진 → 왼쪽 → 오른쪽 순서로 가면 숲의 성역에 도착합니다.')
on conflict (game_id, hint_id) do update set
  card_id = excluded.card_id,
  topic_id = excluded.topic_id,
  topic_label = excluded.topic_label,
  topic_question = excluded.topic_question,
  topic_order = excluded.topic_order,
  level = excluded.level,
  text = excluded.text,
  updated_at = now();
