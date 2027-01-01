import { writeFile } from "node:fs/promises";
import path from "node:path";
import { DEFAULT_OOT_CATALOG } from "../src/server/oot-catalog.ts";

function sqlString(value) {
  const str = String(value);
  if (str.includes("\n")) {
    return `E'${str.replace(/\\/g, "\\\\").replace(/'/g, "''").replace(/\n/g, "\\n")}'`;
  }
  return `'${str.replace(/'/g, "''")}'`;
}

function sqlJsonb(value) {
  return `${sqlString(JSON.stringify(value))}::jsonb`;
}

const catalog = DEFAULT_OOT_CATALOG;
const cards = Object.values(catalog.cards).sort((a, b) => a.sortOrder - b.sortOrder);

const cardValuesSql = cards
  .map((card) => {
    const isInitial = card.id === catalog.initialCardId;
    const isEnding = Boolean(card.isEnding);
    const era = card.era ?? "any";
    const firstQuestion = card.hintTopics[0]?.question ?? "";
    const requiresAny = card.requiresAnyFlags ?? [];
    return [
      "  (",
      `    ${sqlString(catalog.gameId)},`,
      `    ${sqlString(card.id)},`,
      `    ${isInitial},`,
      `    ${isEnding},`,
      `    ${sqlString(era)},`,
      `    ${sqlString(card.category)},`,
      `    ${sqlString(card.stepLabel)},`,
      `    ${sqlString(card.title)},`,
      `    ${sqlString(card.icon)},`,
      `    ${sqlJsonb(card.steps)},`,
      `    ${sqlString(card.referenceUrl)},`,
      `    ${sqlString(firstQuestion)},`,
      `    ${sqlJsonb(card.requiresFlags)},`,
      `    ${sqlJsonb(requiresAny)},`,
      `    ${sqlJsonb(card.grantsFlags)},`,
      `    ${card.priority},`,
      `    ${sqlJsonb(card.boostWhenFlags)},`,
      `    ${card.sortOrder}`,
      "  )",
    ].join("\n");
  })
  .join(",\n");

const hintRows = [];
for (const card of cards) {
  for (const topic of card.hintTopics) {
    for (const hint of topic.hints) {
      hintRows.push({
        gameId: catalog.gameId,
        hintId: hint.id,
        cardId: card.id,
        topicId: topic.id,
        topicLabel: topic.label,
        topicQuestion: topic.question,
        topicOrder: topic.sortOrder,
        level: hint.level,
        text: hint.text,
      });
    }
  }
}

const hintValuesSql = hintRows
  .map(
    (row) =>
      `  (${sqlString(row.gameId)}, ${sqlString(row.hintId)}, ${sqlString(row.cardId)}, ${sqlString(row.topicId)}, ${sqlString(row.topicLabel)}, ${sqlString(row.topicQuestion)}, ${row.topicOrder}, ${row.level}, ${sqlString(row.text)})`,
  )
  .join(",\n");

const activeCardIdsList = cards.map((card) => sqlString(card.id)).join(", ");
const activeHintIdsList = hintRows.map((row) => sqlString(row.hintId)).join(", ");

const sql = `-- 젤다 하이패스: 공유 Supabase 프로젝트용 테이블 (prefix: zhp_)
-- scripts/sync-supabase-schema.mjs 로 자동 생성됩니다. (src/server/oot-catalog.ts 기준)
-- Supabase SQL Editor에서 재실행해도 안전합니다.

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

-- 2) 증강 카드 원본 카탈로그 (시대·AND/OR 플래그·우선순위 기반 풀 추천)
create table if not exists public.zhp_cards (
  game_id text not null default 'oot',
  card_id text not null,
  is_initial boolean not null default false,
  is_ending boolean not null default false,
  era text not null default 'any'
    check (era in ('child', 'adult', 'any')),
  category text not null default 'main'
    check (category in ('main', 'safety', 'utility')),
  step_label text not null,
  title text not null,
  icon text not null,
  steps jsonb not null default '[]'::jsonb,
  reference_url text not null,
  hint_question text not null default '',
  requires_flags jsonb not null default '[]'::jsonb,
  requires_any_flags jsonb not null default '[]'::jsonb,
  grants_flags jsonb not null default '[]'::jsonb,
  priority integer not null default 50,
  boost_when_flags jsonb not null default '[]'::jsonb,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now(),
  primary key (game_id, card_id)
);

alter table public.zhp_cards
  add column if not exists is_ending boolean not null default false,
  add column if not exists era text not null default 'any',
  add column if not exists category text not null default 'main',
  add column if not exists requires_flags jsonb not null default '[]'::jsonb,
  add column if not exists requires_any_flags jsonb not null default '[]'::jsonb,
  add column if not exists grants_flags jsonb not null default '[]'::jsonb,
  add column if not exists priority integer not null default 50,
  add column if not exists boost_when_flags jsonb not null default '[]'::jsonb,
  drop column if exists next_card_ids;

-- 3) 3단계 퍼즐·보스 힌트 원본 (한 카드 내 복수 주제 지원 · 관찰=1, 단서=2, 해법=3)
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

-- Switch 2 리메이크 《시간의 오카리나》 전체 시드 (${cards.length}장 카드 / ${hintRows.length}개 3단계 힌트)
insert into public.zhp_cards (
  game_id,
  card_id,
  is_initial,
  is_ending,
  era,
  category,
  step_label,
  title,
  icon,
  steps,
  reference_url,
  hint_question,
  requires_flags,
  requires_any_flags,
  grants_flags,
  priority,
  boost_when_flags,
  sort_order
) values
${cardValuesSql}
on conflict (game_id, card_id) do update set
  is_initial = excluded.is_initial,
  is_ending = excluded.is_ending,
  era = excluded.era,
  category = excluded.category,
  step_label = excluded.step_label,
  title = excluded.title,
  icon = excluded.icon,
  steps = excluded.steps,
  reference_url = excluded.reference_url,
  hint_question = excluded.hint_question,
  requires_flags = excluded.requires_flags,
  requires_any_flags = excluded.requires_any_flags,
  grants_flags = excluded.grants_flags,
  priority = excluded.priority,
  boost_when_flags = excluded.boost_when_flags,
  sort_order = excluded.sort_order,
  updated_at = now();

delete from public.zhp_cards
where game_id = ${sqlString(catalog.gameId)}
  and card_id not in (${activeCardIdsList});

delete from public.zhp_hints
where game_id = ${sqlString(catalog.gameId)}
  and hint_id not in (${activeHintIdsList});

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
${hintValuesSql}
on conflict (game_id, hint_id) do update set
  card_id = excluded.card_id,
  topic_id = excluded.topic_id,
  topic_label = excluded.topic_label,
  topic_question = excluded.topic_question,
  topic_order = excluded.topic_order,
  level = excluded.level,
  text = excluded.text,
  updated_at = now();
`;

const targetPath = path.resolve(process.cwd(), "supabase/schema.sql");
await writeFile(targetPath, sql, "utf8");
console.log(`supabase/schema.sql 동기화 완료: 카드 ${cards.length}장 / 힌트 ${hintRows.length}개`);
