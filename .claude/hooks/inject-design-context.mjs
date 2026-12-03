#!/usr/bin/env node
/**
 * UserPromptSubmit 훅 — 디자인/컴포넌트 작업 의도를 감지하면
 * 핀텔 디자인 시스템 규칙과 **그 요청에 실제로 필요한 공용**을 컨텍스트로 주입한다.
 * stdout 텍스트는 Claude 프롬프트 컨텍스트에 추가된다(additionalContext).
 *
 * 왜 추측까지 하는가 —
 *   문서에는 컴포넌트가 109개 있는데 **공용 코드는 16종뿐**이다.
 *   "문서에 있으니 공용도 있겠지"가 실제로 두 번 틀렸다(Select 는 문서만 있어 없는 줄 알고 읽기 전용으로 뒀다).
 *   그래서 요청에서 역할어를 매칭해 ① 쓸 공용 + 실제 prop ② **문서만 있는 것(공용 코드 없음)** 을 함께 붙인다.
 *
 * 데이터는 전부 레포의 단일 출처를 그대로 읽는다(따로 사전을 만들지 않는다) —
 *   COMPONENT_DOCS.aliases · COMPONENT_PROPS(생성물) · DS_MODULES · PLAN_TERMS.
 *
 * 한계(알고 쓰는 것) —
 *   · 훅은 **프롬프트 텍스트만** 본다. 대화 중간에 방향이 바뀌면 못 따라온다.
 *   · 별칭 사전에 없는 말은 못 잡는다. 못 잡으면 조용히 아무것도 안 붙인다(오탐보다 낫다).
 *   · 매 요청에 붙으므로 상위 4개로 제한한다.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..');

const input = await new Promise((res) => {
  let d = '';
  process.stdin.on('data', (c) => (d += c));
  process.stdin.on('end', () => res(d));
});

let evt = {};
try { evt = JSON.parse(input || '{}'); } catch { /* noop */ }
const prompt = String(evt.prompt || '');

const DESIGN_INTENT = /(만들|구현|추가|화면|페이지|컴포넌트|버튼|체크박스|테이블|표|필터|데이트|날짜|일시|셀렉트|select|드롭다운|배지|badge|카드|폼|form|레이아웃|UI|디자인|스타일|토큰)/i;

if (!DESIGN_INTENT.test(prompt)) process.exit(0); // 디자인 작업이 아니면 주입하지 않음

const cheatsheet = `[PINTEL 디자인 시스템 — 작업 규칙 (자동 주입)]
- 색·타이포·간격·굵기는 토큰으로: T(색) / TYPE(타이포) / W(굵기) / SP(간격). 하드코딩 지양.
- Primary = #0066FF(T.primary) / #3385FF(T.primaryStrong) / #0052CC(T.primaryHeavy). 폐기값 #1751D9·#3471FF·#004DFF 금지.
- 아이콘은 <Icon name="..." />(Foundation 아이콘 세트). 인라인 스타일 기반, 텍스트는 한국어 기준.
- 새 화면은 기존 Library 화면들과 시각적 일관성을 유지하세요.
[화면 조립 — 자주 어기는 것만. 전문: DESIGN.md "Screen assembly"]
- 확인/취소는 **확인이 왼쪽**(확인 default · 취소 outline), 확정하는 블록 **바로 아래**에 둡니다.
- 크기는 역할을 따릅니다: 경로·제목·설명 = TYPE.label1(14px) / 표·입력 라벨 = TYPE.caption1(12px).
- **버튼 글자는 크기 축이 정합니다**(Seed Action Button 기준): xs·sm → TYPE.label2(13px) / default·lg → TYPE.label1(14px).
  정의는 src/data/button.js 한 곳 — 호출부에서 덮지 마세요.
  공용이 크기를 못 박고 있으면 호출부에서 덮지 말고 **축을 넓히세요**(예: Checkbox labelSize='sm').
- 위계는 ↳ 화살표가 아니라 공용 Breadcrumb(breadcrumb-default) 경로로 표시합니다(화살표는 한 단계만 말합니다).
- 카드 안에서 표에 flex:1 을 주지 마세요 — 표가 늘어나 아래 블록이 카드 맨 밑으로 밀립니다.
  남는 세로는 마지막 블록 아래의 빈 칸(flex:1)이 먹습니다.
- **위 · 아래 · 좌 · 우 패딩은 정교하게 맞춰 iOS 형식을 따릅니다**(오너 상시 지시 2026-12-02 — 오너가 따로 적지 않아도 늘 적용).
  ① 알약 · 캡슐 안 가장자리의 배지 · 단추는 옆 여백 = 위 여백(동심 — 높이 40 안 20 배지면 둘 다 10) ② 나란한 배지 · 칩은 같은 크기(폭 · 높이 · 글자)
  ③ 배지 안 아이콘 · 글자는 잉크 여백이 위 = 아래 · 좌 ≈ 우(아이콘이 위아래만 좁으면 안 됨) ④ 눈대중이 아니라 실측 — 확대 캡처 잉크 여백 · verify:screen ⑥(옵션 look 마다).
  전문: DESIGN.md Spacing 「알약 안쪽 여백」.
- Library 예시의 해설은 제품 창 밖 + className="pds-screen-note"(확대에서 자동으로 숨겨집니다).
- 버튼 높이는 공용 Button 의 size 축만 씁니다: xs 24 · sm 32 · default 36 · lg 40 / 정사각 icon-xs 24 · icon-sm 32 · icon 36.
  28·30 같은 축 밖 높이, raw <button>, 화면 전용 버튼 CSS 클래스는 전부 공용 이탈입니다(hover·focus-visible 이 그 자리에서만 사라집니다).
- 문서(COMPONENT_DOCS)에 있어도 src/ds 에 파일이 없으면 공용이 아닙니다 — 보고 옮겨 적지 말고 신설 절차를 밟으세요.
- **데이터 문자열에 마크다운(**굵게**)을 쓰지 마세요** — 화면이 평문으로 그려 별표가 그대로 보입니다.
  해당: components.js 의 description·overview·behavior · templates.js 의 description·interactions.
  (변경 기록 changelog.js 는 예외 — 그 화면만 마크다운을 렌더합니다.)
- **JSX 주석은 「표현식 하나만 받는 자리」에 넣지 마세요** — 넣는 순간 파일 전체가 파싱 실패합니다.
  금지 자리: 화살표 본문 「map((x) => ( 여기 ))」 · 삼항 분기 「cond ? ( 여기 ) : ( 여기 )」.
  ⚠ 이 줄의 코드 표기에 백틱을 쓰지 마세요 — 이 문자열 자체가 템플릿 리터럴이라 **파일 전체가 파싱 실패**합니다
    (2026-09-30 에 실제로 그렇게 깨져 이 훅이 매 프롬프트마다 죽고 있었습니다). 「」 로 감싸세요.
  주석은 그 **구문 위**(JSX 자식 자리)에 두거나, 본문을 「=> { ... return (...) }」 블록으로 바꾸고 // 주석을 쓰세요.`;

// ── 여기서부터 추측 — 실패해도 규칙 주입은 살린다 ─────────────────────────
const load = async (rel) => import(pathToFileURL(join(root, rel)).href);
let guess = '';
try {
  const [docsMod, propsMod, modMod, termMod] = await Promise.all([
    load('src/data/components.js'),
    load('src/data/components-props.js'),
    load('mcp/ds-modules.mjs'),
    load('src/data/plan-terms.js'),
  ]);
  const DOCS = docsMod.COMPONENT_DOCS || {};
  const PROPS = propsMod.COMPONENT_PROPS || {};
  const MODULES = modMod.DS_MODULES || {};
  const TERMS = termMod.PLAN_TERMS || [];

  const lower = prompt.toLowerCase();
  // 별칭이 길수록 정확한 신호다("아이콘 버튼" > "버튼"). 길이를 점수로 쓴다.
  const hits = [];
  for (const [id, doc] of Object.entries(DOCS)) {
    if (!Array.isArray(doc.aliases)) continue;
    let best = 0;
    for (const a of doc.aliases) {
      const s = String(a).toLowerCase();
      if (s.length >= 2 && lower.includes(s)) best = Math.max(best, s.length);
    }
    if (best) hits.push({ id, name: doc.name || id, score: best });
  }
  hits.sort((a, b) => b.score - a.score);

  const canon = [];
  const docOnly = [];
  for (const h of hits) {
    if (MODULES[h.id]) { if (canon.length < 4) canon.push(h); }
    else if (docOnly.length < 3) docOnly.push(h);
  }

  const lines = [];
  if (canon.length) {
    lines.push('[이 요청에 해당하는 공용 — 다시 그리지 말고 import 하세요]');
    for (const c of canon) {
      const p = PROPS[c.id];
      const names = p?.props?.map((x) => x.name).join(' · ') || '(prop 추출 없음)';
      lines.push(`- ${c.name}(${c.id}) → import { ${p?.component || c.name} } from '../ds'`);
      lines.push(`  실제 API: ${names}`);
    }
  }
  if (docOnly.length) {
    lines.push('[문서에는 있으나 **공용 코드 없음** — 있는 것처럼 쓰지 마세요]');
    for (const d of docOnly) lines.push(`- ${d.name}(${d.id}) — src/ds 에 구현 없음. 필요하면 공용 신설 절차부터.`);
  }

  const termHits = TERMS.filter((t) => {
    const cands = [t.term, ...(t.aliases || [])].map((x) => String(x).toLowerCase());
    return cands.some((x) => x.length >= 2 && lower.includes(x));
  }).slice(0, 3);
  if (termHits.length) {
    lines.push('[기획 용어 — 가리키는 대상이 정해져 있습니다]');
    for (const t of termHits) {
      const maps = Array.isArray(t.maps) && t.maps.length ? t.maps.join(' · ') : '**공용 화면 없음 — 비슷한 화면으로 대체하지 마세요**';
      lines.push(`- ${t.term}: ${t.meaning || ''} → ${maps}`);
    }
  }

  if (lines.length) {
    lines.push(`(공용 코드 전문·토큰 값은 MCP get_component / get_design_tokens 로 받으세요. 공용 ${Object.keys(MODULES).length}종 · 문서 ${Object.keys(DOCS).length}종)`);
    guess = `\n${lines.join('\n')}`;
  }
} catch (e) {
  // 데이터가 깨져도 훅이 턴을 막으면 안 된다 — 규칙만 주입하고 조용히 넘어간다.
  guess = `\n[공용 추측 실패 — 규칙만 주입됨: ${String(e.message).slice(0, 120)}]`;
}

process.stdout.write(cheatsheet + guess);
process.exit(0);
