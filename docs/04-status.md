# 현재 상태

> 기준일: 2026-12-02

## 완료

1. **코드·문서 초경량 리셋 & 당근 SEED 디자인**:
   - 당근 SEED Design(`light-only`) + 시간의 오카리나 컬러 토큰 + 자체 제작 3D 아이콘 5종 유지.
   - 메인 화면은 스크롤 없는 Top 3 증강 카드 구조와 멀티 주제 3단계 힌트(`관찰 → 단서 → 해법`)를 유지.
2. **Switch 2판 전 구간 교차 검증 & 한국어 공식 용어 통일**:
   - 실플레이 기록 + GameWith·IGN Switch 2판 교차 검증 결과를 [`docs/05-switch2-master-map.md`](05-switch2-master-map.md)에 반영.
   - Switch 2 원터치 단축키(`방향키 위/아래/왼쪽`), 오카리나 12곡 버튼 악보, 빅고론도 리메이크 타이머(`4분 / 2분 30초 / 3분 30초`), 물의 신전 4열쇠·색상 수위선, 가논 3페이즈 개편, 대요정 6곳 루피 기부 조건을 카드·힌트에 반영.
3. **"슈퍼 헤비 유저" 비선형 추천 엔진 & 전체 32장 카탈로그 구축**:
   - [`src/server/adventure-engine.ts`](../src/server/adventure-engine.ts): 시대 잠금(`era: child/adult/any`), OR 선행 조건(`requiresAnyFlags`), 막힌 메인 카드의 누락 선행 조건을 자동 역추적해 Top 3로 끌어올리는 **목표 인식 구제 부스트**, 카테고리 균형 Top 3 선별, **열린 후보 4장 이상 시 서버 셔플(`POST /api/adventure/shuffle`)**, 엔딩 전환 처리.
   - [`src/server/oot-catalog.ts`](../src/server/oot-catalog.ts): 라이트 유저 무스트레스 완주 & 보스전 스트레스 완화 중심 **32장 카드(필수 메인 19 + 보스/생존·편의 12 + 엔딩 1)** 및 **65개 퍼즐·보스 힌트 주제(195개 3단계 힌트)** 완비. (100% 수집 요소 제외, `어른의 지갑` 10마리만 최소 예외 유지)
   - [`src/server/adventure-engine.test.ts`](../src/server/adventure-engine.test.ts): 시대 잠금, 역순 신전(`숲 → 물 → 화염`, `영혼 → 어둠`), 에포나 스킵, 자동 구제, **Top 3 한정 300회 무작위 + 6종 적대적 플레이스루 100% 엔딩 도달 & 32장 전수 도달** 자동 증명.
4. **Supabase 스키마 단일 원본 동기화 & UI 마감**:
   - [`scripts/sync-supabase-schema.mjs`](../scripts/sync-supabase-schema.mjs) (`npm run sync:schema`)로 [`supabase/schema.sql`](../supabase/schema.sql)에 `era`, `requires_any_flags`, `is_ending` 컬럼과 32장/195개 힌트 시드를 자동 동기화.
   - [`src/components/adventure-shell.tsx`](../src/components/adventure-shell.tsx): 헤더 시대·정령석/메달 진행 배지 및 엔딩 완주 축하 상태 추가, [`mockups/01-card-choice.html`](../mockups/01-card-choice.html) 최신 시안 반영.

## 다음 단계

1. Supabase SQL Editor에서 [`supabase/schema.sql`](../supabase/schema.sql)을 재실행해 32장 카드·195개 힌트 시드 반영.
2. 실제 Switch 2 플레이 중 발견되는 미세 상충 항목(트윈노파 2페이즈 흡수 횟수, 단페이 무덤 낮 입장 여부 등) 확인 시 카탈로그·문서 보정.
