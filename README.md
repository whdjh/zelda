# 젤다 하이패스

《젤다의 전설 시간의 오카리나》(Nintendo Switch 2) 입문자가 초반 진입장벽과 비선형 동선에서 헤매지 않고 끝까지 완주할 수 있도록 만든 **카드 선택형 모바일 공략 내비게이션**입니다.

---

## 핵심 경험

1. **스크롤 없는 Top 3 카드 추천**: 긴 공략집 대신 현재 시점·보유 장비에서 진행할 수 있는 최적의 갈래 2~3장(`메인 직행` · `안전·보스 준비` · `이동·편의`)만 한 화면에 제시하고, 열린 후보가 4장 이상이면 `다시 뽑기(셔플)`를 지원합니다.
2. **스포일러 방지 3단계 퍼즐·보스 힌트**: 정답을 미리 내려보내지 않고 사용자가 직접 연 단계(`관찰 → 단서 → 해법`)만 서버에서 내려받아 DOM에 렌더링합니다.
3. **공식 `ZELDA NOTES`와의 명확한 역할 분담**:

| 영역 | 공식 ZELDA NOTES | 젤다 하이패스 |
| --- | --- | --- |
| 실시간 지도 · 100% 수집품 추적 | 제공 | **제외** (후반 대요정용 황금 스탈튤라 10마리 지갑만 최소 안내) |
| 다음 행선지 의사결정 | 미제공 | **핵심** (비선형 플래그 역추적 Top 3 추천) |
| 스포일러 없는 퍼즐·보스 힌트 | 미제공 | **핵심** (65개 주제 · 195개 3단계 힌트) |

4. **단일 참고 사이트 통일**: 상세 원문 공략이 더 필요할 때만 카드·힌트 하단에서 **GameWith** 개별 페이지 링크를 엽니다.
5. **개인정보 없는 자유 아이디 동기화**: 이메일·비밀번호·JWT 없이 별명(2~24자) 하나만 입력해 `localStorage`로 유지하고, 진행 기록은 공유 Supabase(`zhp_` 접두사 테이블)에 동기화합니다.

---

## 아키텍처 & 기술 스택

- **프레임워크**: Next.js 16 (App Router) · React 19 · TypeScript (Node 24)
- **디자인 시스템**: 당근 SEED Design (`@seed-design/react`, `light-only`) + 시간의 오카리나 컬러 토큰 오버라이드([`src/app/globals.css`](src/app/globals.css)) + 160×160 WebP 아이콘 5종([`public/assets/zelda/`](public/assets/zelda/))
  - Primary `#16794F` (코키리 에메랄드) · Warning `#9E700D` (트라이포스 골드) · Informative `#245EC7` (오카리나 블루) · Surface `#F7F5EE` (하이랄 파치먼트)
- **비선형 추천 엔진** ([`src/server/adventure-engine.ts`](src/server/adventure-engine.ts)):
  - 소년기·성인기 시대 잠금(`era`), 복합 선행 조건(`requiresFlags` / `requiresAnyFlags`), 막힌 메인 경로의 누락 장비를 자동 역추적해 우선 추천하는 **목표 인식 구제 부스트**
  - [`src/server/adventure-engine.test.ts`](src/server/adventure-engine.test.ts)에서 역순 신전 진행 및 300회 무작위·적대적 시뮬레이션 100% 엔딩 도달 자동 검증
- **단일 카탈로그 & DB 동기화**:
  - Switch 2 한국어판 기준 32장 카드·195개 힌트 원본을 [`src/server/oot-catalog.ts`](src/server/oot-catalog.ts)에서 관리하며, `npm run sync:schema`로 [`supabase/schema.sql`](supabase/schema.sql)(`zhp_adventures`, `zhp_cards`, `zhp_hints`)을 자동 생성합니다. (환경변수 미설정 시 서버 폴백 카탈로그로 동작)
  - Switch 2 리메이크 변경점·플래그 의존성·GameWith URL 대조표는 [`docs/switch2-master-map.md`](docs/switch2-master-map.md)에 정리되어 있습니다.

---

## 로컬 실행 및 검증

```bash
npm ci
cp .env.example .env.local # 선택: SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY 설정
npm run dev
```

- 전체 검증 (문서 링크 · ESLint · TypeScript · 단위 테스트): `npm run check`
- 프로덕션 빌드: `npm run build`
- 카탈로그 → Supabase SQL 동기화: `npm run sync:schema`

---

## 고지 사항

- 본 프로젝트는 비영리·무광고 개인 팬 제작 공략 가이드이며, Nintendo와 무관합니다. 게임 관련 상표 및 권리는 Nintendo에 귀속됩니다.
- UI 컴포넌트는 Apache License 2.0으로 배포되는 당근 SEED Design을 사용합니다 ([라이선스](public/licenses/seed-design-LICENSE.txt) · [고지문](public/licenses/seed-design-NOTICE.txt)).
