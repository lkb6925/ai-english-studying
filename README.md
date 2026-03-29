# AI English Studying

AI 기반 문맥 맞춤형 영어 텍스트 뷰어와 **무지개 랭크 게이미피케이션 단어장** 서비스의 제품/개발 명세 문서입니다.

## 1) Service Overview

- **제품 정의**: 붙여넣은 영어 텍스트를 문맥 기반으로 읽고, 클릭 행동만으로 개인 단어장을 자동 완성하는 학습 서비스
- **타겟 유저**: 영어 원서/뉴스/문서를 자주 읽는 대학생, 직장인, 수험생
- **핵심 가치**: "복붙해서 읽기만 하면, AI가 문맥을 짚어주고 나만의 단어장을 자동으로 완성"

---

## 2) Core Features

### 2.1 텍스트 뷰어 & AI 팝업 사전 (공통)

#### 기본 플로우
1. 사용자가 영어 텍스트를 입력창에 붙여넣음
2. 뷰어 모드 전환 시 토큰 단위(단어) 클릭 가능한 컴포넌트로 파싱
3. 단어 클릭/더블클릭 이벤트에 따라 팝업 노출 + AI API 호출

#### 1회 클릭 (단어 검색)
- 클릭한 단어 주변에 툴팁 팝업 노출
- **LLM 기반 문맥 의미 1~2개**를 최상단에 간결하게 표시
- 단순 사전 뜻이 아닌 **해당 문장 내 의미** 중심

#### 더블 클릭 (통문장 번역)
- 해당 단어 포함 문장을 하이라이트
- 팝업에 문장 전체 번역 표시

### 2.2 오디오 및 확장 읽기

#### TTS 제어
- 설정(톱니바퀴) 모달에 `클릭 시 단어 발음 듣기` 토글

#### 유료 전용 확장
- 문장/문단 전체를 고품질 AI 보이스로 읽기
- PDF/EPUB/TXT 업로드 후 뷰어로 읽기

---

## 3) 🌈 무지개 랭크 단어장 시스템

서비스 차별화 핵심 로직이며 DB 설계의 우선순위 항목입니다.

### 3.1 랭크 규칙 (DB 기반 동적 임계값)

사용자가 단어 클릭 시, 유저-단어 기준 클릭 카운트 `+1`.

중요: **랭크업 기준(클릭 횟수)은 하드코딩하지 않고 DB `rank_rules` 테이블에서 조회**합니다.
관리자 페이지에서 임계값을 변경하면, **개발자 재배포 없이** 즉시 반영되도록 설계합니다.

초기 기본값(시드 데이터) 예시는 아래와 같습니다.

- 🔴 **Red**: 1~2회
- 🟠 **Orange**: 3회
- 🟡 **Yellow**: 4~5회
- 🟢 **Green**: 6~7회
- 🔵 **Blue**: 8~9회
- 🟣 **Purple**: 10회 이상
- ⚪ **Master(무채색)**: 퀴즈 학습으로 마스터 처리된 단어

> 운영 원칙: 랭크 이름/색상/최소-최대 클릭 수를 `rank_rules`에서 관리하고, `user_words.rank_color`는 계산 결과 캐시로 유지

### 3.2 단어장 뷰어 & 퀴즈

- 색상(랭크) 필터링으로 단어장 조회
- `Purple` 랭크를 리스트 최상단 고정 노출
- 미니 퀴즈(객관식/플래시카드) 수행
  - 정답: 랭크 1단계 하락 (예: Purple → Blue)
  - 오답: 유지 또는 Red 초기화 (서비스 설정값)

---

## 4) Monetization & Paywall 전략

### 요금제

| 구분 | 무료 유저 (Freemium) | 유료 유저 (Premium, 월 구독) |
|---|---|---|
| 팝업/번역 | 일일 30~50회 제한 | 무제한 |
| 파일 업로드 | 텍스트 붙여넣기만 | PDF/EPUB/TXT 업로드 |
| 번역 범위 | 문장 단위 | 문단 단위 + 고품질 TTS |
| 단어장 | 잠금(블러) | 전체 오픈 + 퀴즈 |

### UI/UX 훅

1. **그림자 단어장(FOMO)**
   - 무료 유저가 단어 클릭 시 토스트: `현재 N개의 모르는 단어가 저장되었습니다.`
2. **블러 + 자물쇠 잠금 화면**
   - 무료 유저의 단어장 접근 시 흐림 처리 + 구독 유도
3. **공유 기능(바이럴)**
   - 유료 유저 퀴즈 완료 시 주간 성과 카드 이미지 생성
   - 인스타그램/X 공유 지원

---

## 5) 추천 기술 스택

- **Frontend**: Next.js(React) + Tailwind CSS
- **Backend/DB**: Supabase (Postgres + Auth + Realtime) 권장
- **AI API**: Claude 3.5 Sonnet (문맥 의미/번역)
- **TTS**: Web Speech API(기본) + ElevenLabs(프리미엄)
- **결제**: Stripe(글로벌) / Toss Payments(국내)

---

## 6) 데이터베이스 설계 초안 (Supabase/Postgres)

### 핵심 테이블

1. `profiles`
   - `id (uuid, pk, auth.users.id fk)`
   - `plan_tier (free|premium)`
   - `daily_lookup_count (int)`
   - `daily_reset_at (timestamptz)`

2. `documents`
   - `id (uuid, pk)`
   - `user_id (uuid, fk)`
   - `title`
   - `source_type (paste|pdf|epub|txt)`
   - `content_plain`
   - `created_at`

3. `sentences`
   - `id (uuid, pk)`
   - `document_id (uuid, fk)`
   - `sentence_index (int)`
   - `text`

4. `word_events`
   - `id (uuid, pk)`
   - `user_id (uuid, fk)`
   - `document_id (uuid, fk)`
   - `sentence_id (uuid, fk)`
   - `lemma` (정규화된 단어)
   - `surface` (원문 표기)
   - `clicked_at`

5. `user_words`
   - `id (uuid, pk)`
   - `user_id (uuid, fk)`
   - `lemma`
   - `click_count (int)`
   - `rank_color (red|orange|yellow|green|blue|purple|master)`
   - `is_mastered (bool)`
   - `updated_at`
   - unique `(user_id, lemma)`

6. `rank_rules` (핵심: 관리자 변경 가능 랭크 정책)
   - `id (uuid, pk)`
   - `rule_set_name` (예: `default_v1`)
   - `rank_color (red|orange|yellow|green|blue|purple|master)`
   - `priority (int)` → 노출/정렬 우선순위 (예: purple 최상단)
   - `min_click_count (int, nullable)`
   - `max_click_count (int, nullable)`
   - `is_master_rule (bool)`
   - `is_active (bool)`
   - `created_at`, `updated_at`
   - unique `(rule_set_name, rank_color)`

7. `quiz_attempts`
   - `id (uuid, pk)`
   - `user_id (uuid, fk)`
   - `lemma`
   - `question_type (mcq|flashcard)`
   - `is_correct (bool)`
   - `attempted_at`

### 랭크 계산 로직 예시 (`rank_rules` 기반)

```ts
type RankRule = {
  rankColor: 'red' | 'orange' | 'yellow' | 'green' | 'blue' | 'purple' | 'master';
  minClickCount: number | null;
  maxClickCount: number | null;
  isMasterRule: boolean;
  priority: number;
};

function computeRankFromRules(
  clickCount: number,
  isMastered: boolean,
  rules: RankRule[],
): string {
  if (isMastered) {
    const master = rules.find((r) => r.isMasterRule);
    return master?.rankColor ?? 'master';
  }

  const matched = rules
    .filter((r) => !r.isMasterRule)
    .find((r) => {
      const minOk = r.minClickCount == null || clickCount >= r.minClickCount;
      const maxOk = r.maxClickCount == null || clickCount <= r.maxClickCount;
      return minOk && maxOk;
    });

  return matched?.rankColor ?? 'red';
}
```

### 관리자 페이지 요구사항 (운영 도구)

- `rank_rules` CRUD UI 제공 (색상, 구간, 우선순위, 활성화 상태)
- 규칙 저장 시 서버에서 **구간 중복/누락 검증**
- 규칙 활성화 시 background job으로 `user_words.rank_color` 재계산(대량 업데이트)
- 변경 이력 감사 로그(`rule_set_name`, 변경자, 변경시각) 저장

---

## 7) API/도메인 규칙 초안

### 공통
- 모든 조회/수정은 `user_id` 스코프 강제
- 번역/사전 요청은 일일 quota 체크 선행

### 엔드포인트 예시
- `POST /api/parse` 텍스트 토큰/문장 파싱
- `POST /api/lookup-word` 단어 문맥 의미 요청 + 클릭 이벤트 적재
- `POST /api/translate-sentence` 문장 번역
- `POST /api/quiz/grade` 퀴즈 채점 + 랭크 조정
- `GET /api/wordbook?rank=purple` 랭크 필터 단어 조회
- `GET /api/admin/rank-rules` 현재 활성 랭크 정책 조회
- `PUT /api/admin/rank-rules/:id` 랭크 임계값/우선순위 수정
- `POST /api/admin/rank-rules/publish` 새 룰셋 활성화 + 재계산 작업 트리거
- `POST /api/billing/checkout` 구독 결제 시작

---

## 8) MVP 구현 우선순위

1. 텍스트 붙여넣기 + 클릭 가능한 단어 렌더링
2. 단어 클릭 시 문맥 의미 팝업(LLM)
3. 클릭 이벤트 누적 + `rank_rules` 기반 랭크 계산/반영
4. 단어장 페이지(랭크 정렬 + 필터)
5. 관리자용 `rank_rules` 관리 화면(임계값 조정/배포 없는 반영)
6. 무료/유료 게이트(쿼터 + 잠금 UI)
7. 퀴즈로 랭크 다운
8. 문서 업로드 + 고품질 TTS
9. 공유 이미지 생성

---

## 9) KPI 제안

- D1/D7 리텐션
- 유저 1인당 일평균 클릭 단어 수
- Purple → Master 전환율
- 무료 → 유료 전환율
- 유료 유저 주간 퀴즈 완료율

