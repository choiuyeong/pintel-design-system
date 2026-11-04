---
name: idle-watch
description: 유휴 감시 — 오너가 20분 이상 말이 없으면 에이전트 idle-proposer 로 할 일을 찾아 제안하고, 제안 뒤 10분 동안 답이 없으면 「복사본 실행 가능」 1건을 원본은 그대로 둔 채 AI Agent 탭 「자동 제안 (복사본)」에 새 항목으로 만듭니다. `/loop` 로 돌립니다(간격 없이 — 스스로 깰 시각을 정합니다). "유휴 감시 시작", "자리 비우면 알아서 일 찾아줘" 요청에 씁니다.
---

# 유휴 감시 — 조용하면 제안하고, 답이 없으면 복사본으로 만든다

오너 지시(2026-10-08): 「내가 20분 이상 채팅이 없으면 자동으로 일을 찾아서 제안 · 답장이 10분 이상 없다면 AI Agent 탭 리스트에 복사본으로 알아서 생성」
→ 「작업을 복사본으로 실행」(원본은 건드리지 않음)으로 확정.

## 시작

`/loop [idle-watch] .claude/skills/idle-watch/SKILL.md 절차대로 한 바퀴` — 간격을 주지 않습니다(이 절차가 다음 깰 시각을 정합니다).
⚠ 프롬프트에 **`[idle-watch]` 표식**이 꼭 있어야 합니다 — 훅 `.claude/hooks/last-prompt.mjs` 가 이 표식이 있는 턴은 「사람이 말함」으로 세지 않습니다.
⚠ **세션이 열려 있는 동안만** 돕니다. 세션을 닫으면 멈춥니다(클라우드 예약은 이 컴퓨터의 커밋 안 된 작업을 못 봐서 쓰지 않습니다).

## 상태 파일 (둘 다 `.claude/metrics/` · gitignore)

- `last-prompt.json` — `{ at, ms }` 사람이 마지막으로 말한 시각(훅이 씀).
- `idle-state.json` — `{ phase: 'idle'|'proposed'|'executed', proposedAt, proposals: [...], executed: [...] }` (이 절차가 씀). 없으면 `idle` 입니다.

## 한 바퀴 (깰 때마다)

1. 두 파일을 읽고 `idleMin = (지금 − last-prompt.ms) / 60000` 을 셉니다.
2. **사람이 제안 뒤에 말했으면**(`last-prompt.ms > proposedAt`) → `phase: 'idle'` 로 되돌립니다(제안은 사람이 본 것으로 봅니다 — 실행하지 않습니다).
3. `phase: 'idle'` 이고 `idleMin < 20` → 아무것도 안 하고 **(20 − idleMin)분 뒤**에 다시 깹니다(`noop: true`).
4. `phase: 'idle'` 이고 `idleMin ≥ 20` → **에이전트 `idle-proposer`** 를 부릅니다(직전 대화에서 답을 기다리는 질문을 프롬프트에 적어 줍니다).
   - 제안을 채팅에 짧게 올립니다: 「20분째 조용하셔서 할 일을 찾았습니다 — ① … ② … ③ … · 10분 안에 답이 없으면 ①(복사본 실행 가능)을 AI Agent 탭에 복사본으로 만들어 두겠습니다」.
   - 제안할 것이 없으면 그렇게 한 줄로 말하고 `phase` 를 그대로 둔 채 **60분 뒤** 깹니다.
   - `idle-state.json` 에 `phase: 'proposed' · proposedAt · proposals` 를 쓰고 **10분 뒤** 깹니다.
5. `phase: 'proposed'` 이고 제안 뒤 10분이 지났는데 답이 없으면 → 아래 「복사본 실행」을 **1건만** 합니다(`가능` 표시 중 우선순위가 가장 높은 것).
   `가능`이 하나도 없으면 실행하지 않고 「오너 판단이 필요한 것만 남았습니다」라고 적은 뒤 `phase: 'executed'`.
6. `phase: 'executed'` → 사람이 다시 말할 때까지(2번이 되돌릴 때까지) **60분 간격**으로만 깨어 1~2번만 봅니다. 한 유휴 구간에 복사본은 **하나**입니다.

**0. 오너가 즉시 실행을 지시하면**(예: 「자동으로 작업되는거 왜 안해?」, 2026-10-12) — 대기(3~5번)를 건너뛰고 아래 「복사본 실행」으로 갑니다.
   무응답이 아니라 **지시**이므로 1건 상한이 없고, 「가능」 표시가 붙은 제안만 실행합니다. 기록 `note` 에 오너의 지시 원문을 적습니다. 아래 금지 목록은 그대로입니다.

## 복사본 실행 — 원본은 1px 도 바꾸지 않는다

1. 대상 화면 함수에 **꺼진 축(prop) 하나**를 더합니다(예: `autoXxx`). 기본값(꺼짐)에서는 지금과 완전히 같아야 합니다 — `library-selective-ai-real` 의 `real` 축이 선례입니다.
2. 새 id `library-auto-<slug>` 를 **4곳**에 등록합니다 — `components.js` TIERS 의 **AI Agent 탭 `tpl-agent-auto`**(Library 탭이 아닙니다 — Library 에 두면 `plan_screen` 이 출발점으로 추천합니다) ·
   `templates.js` LIBRARY_TEMPLATES · `Library.jsx` RENDERERS(그 축을 켠 렌더) · `mcp/gen-template-code.mjs` SCREENS.
3. `src/data/auto-proposals.js` 의 `AUTO_PROPOSALS` 맨 앞에 한 건을 더합니다(제목 · 왜 · 무엇을 · 원본 id · 복사본 id · 시각 · 상태 `copy`).
4. `npm run gen:template-code && npm run gen:usage-index` → `npm run check:all` · `npm run lint` · `npm run verify:screen -- --id <원본>` · `--id <복사본>`.
   **원본 화면 verify 가 실패하거나 검사가 깨지면 그 복사본을 통째로 되돌립니다**(축 · 등록 · 기록 전부). 반쯤 남기지 않습니다.
   ⚠ `check:motion` 은 `const AFTER_CAPTION_MS = 2000;` 처럼 **상수 선언 줄을 글자 그대로** 읽습니다 — 축 조건은 그 줄에 섞지 말고 다른 상수로 분리하세요(예: `ARRIVE_GAP_MS`, 2026-10-12 실패 사례).
5. 채팅에 한 줄: 「답이 없어 ①을 복사본으로 만들었습니다 — AI Agent › 자동 제안 › <제목>. 원본은 그대로입니다. 원본에 반영할지는 정해 주세요」.

## 금지 (자동으로는 절대)

- 배포 · 커밋 · 기준선 갱신(`--update-baseline`) · 원본 화면의 기본 동작 변경 · 공용(src/ds) · 토큰 · DESIGN.md 규칙 결정 · 다른 레포.
- 제안 하나에 복사본 둘 이상, 한 유휴 구간에 복사본 둘 이상.
- 사람이 말한 뒤에 복사본 실행(2번이 먼저입니다).
