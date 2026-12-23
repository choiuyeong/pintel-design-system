/**
 * Pintel Design System — MCP 공유 로직 (transport 비의존)
 *
 * 데이터(components.js)에서 컴포넌트/토큰을 읽어 MCP 도구로 노출하는 순수 로직.
 * stdio 서버(server.mjs)와 HTTP 함수(netlify/functions/mcp.mjs)가 함께 사용합니다.
 */
import { TIERS, COMPONENT_DOCS } from '../src/data/components.js';
import { COMPONENT_PROPS } from '../src/data/components-props.js';
import { LIBRARY_TEMPLATES } from '../src/data/templates.js';
import { TEMPLATE_CODE } from '../src/data/templates-code.js';
import {
  COLORS, TYPOGRAPHY, PROSE_SCALE, WEIGHTS, SPACING, SPACING_NOTE, SPACING_MAP, SPACING_SEMANTIC, CONTROL_HEIGHT, LAYOUT, STATE, FONT_FAMILY, ICONS, SEMANTIC,
  R as TK_R, TYPE as TK_TYPE,
} from '../src/data/tokens.js';
import { COLOR_INDEX_ALL, normColor, parseColor, nearestToken } from '../src/data/color-index.js';
import { contrastRatio, wcagLevel } from '../src/data/contrast.js';
import { PLAN_TERMS, PLAN_TERM_ALIASES } from '../src/data/plan-terms.js';
import { USAGE_BY_TOKEN, USAGE_BY_COMPONENT, USAGE_BY_SCREEN } from '../src/data/usage-index.js';
// 생성된 XAML 토큰 딕셔너리 — **모듈로** 가져온다.
//  이 파일은 Cloudflare Pages Function(functions/mcp.js)에서도 로드되고 거기엔 파일 시스템이 없다.
//  readFileSync 를 쓰면 배포된 /mcp 엔드포인트가 통째로 죽는다(로컬에서는 통과하므로 더 위험).
import { XAML_TOKENS } from '../src/data/xaml-tokens.js';
import { DOCS_CHUNKS } from '../src/data/docs-chunks.js';
import { SCREEN_SHOTS } from '../src/data/screen-shots.js';
import { termHit, buildIndex, search as rankSearch, snippetOf, tokenize, MIN_COVERAGE, WEAK_COVERAGE, NAME_BONUS } from './rag.mjs';

export { termHit };

// 컴포넌트 문서 + Library 화면 예시(Templates) 통합 문서 맵.
// Library 페이지는 화면 예시이므로 kind='template' 로 구분, 실제 JSX 소스(code)도 포함합니다.
const DOCS = { ...COMPONENT_DOCS };
for (const [id, meta] of Object.entries(LIBRARY_TEMPLATES)) {
  const src = TEMPLATE_CODE[id];
  DOCS[id] = {
    name: meta.title,
    kind: 'template',
    description: meta.description,
    uses: meta.uses,
    // 개발 목록 — 이 화면을 제품에 만들 때 개발해야 할 것(번호 순 한 줄씩). Library 화면 위에 같은 목록이 보입니다(오너 2026-11-06).
    //   interactions 보다 앞에 둡니다 — 이식자가 먼저 읽을 요약이고, 자세한 계기 · 결과 · 왜는 interactions 입니다.
    ...(meta.devList?.length ? { devList: meta.devList } : {}),
    // 화면의 **동작**(계기 → 결과 → 왜). 정지 화면과 uses 로는 전해지지 않는 것들입니다.
    //   ⚠ WPF 이식자에게는 이것이 유일한 전달 경로입니다 — 그쪽은 스크린샷과 토큰만 받고,
    //     "5초 뒤 해제" 같은 규칙은 어디에도 안 실려 있었습니다.
    //   ⚠ description 과 역할이 다릅니다: description 은 "무엇인가", 여기는 "어떻게 동작하는가".
    ...(meta.interactions?.length ? { interactions: meta.interactions } : {}),
    ...(src ? { sourceFile: src.file, code: src.code } : {}),
  };
}

// 기획 용어(자연어) 별칭 병합 — 기획서에 쓰인 말("투망","자리 비움","대리 진입","동적 칼럼")로도
//  공용에 도달하게 한다. 컴포넌트 문서와 화면 예시(template)를 같은 자리에서 함께 보강한다.
//  (원본 COMPONENT_DOCS를 건드리지 않도록 새 객체로 교체)
for (const [id, words] of Object.entries(PLAN_TERM_ALIASES)) {
  if (!DOCS[id]) continue;
  const prev = Array.isArray(DOCS[id].aliases) ? DOCS[id].aliases : [];
  DOCS[id] = { ...DOCS[id], aliases: [...prev, ...words.filter((w) => !prev.includes(w))] };
}

export const SERVER_INFO = { name: 'pintel-design-system', version: '1.1.0' };   // 1.1.0(2026-11-16) — 화면 코드 조각(codePart) · 시안 숨김 · 원본 시안 분기 걷어 냄 · 접속 안내 두 줄
/**
 * 서버 안내(initialize.instructions) — 접속한 에이전트가 **도구를 부르기 전에** 받는 사용법 · 규칙 요지입니다.
 *   근거: Penpot MCP 글(docs/penpot-mcp-reference.md · 2026-11-12 오너 「이내용 에이전트가 학습해서 우리 MCP 나갈때도 적용해줘」) —
 *   ① 「MCP 는 데이터를 주지 이해를 주지 않는다 — 규칙 문서 없이 붙이면 그럴듯하지만 규칙을 깨는 컴포넌트가 나온다」 → 규칙 요지를 접속에 싣고
 *   ② Penpot 의 high_level_overview(사용법을 알려 주는 도구)를 도구 하나 더 두지 않고 스펙의 instructions 로(도구 표면을 늘리지 않음 · 같은 글 「도구 스키마가 컨텍스트를 먹는다」)
 *   ③ 「읽기 먼저(read-first)」 — 이 서버는 전부 읽기 전용임을 첫 줄에.
 * ⚠ 길게 쓰지 마세요 — 클라이언트가 매 대화에 싣습니다. 규칙 전문은 search_docs 가 줍니다(여기는 길잡이).
 * ⚠ 여기 적은 도구 이름은 eval-mcp 「instructions-tools-exist」가 TOOLS 와 대조합니다(없는 도구를 안내하면 실패).
 * ⚠ 순서 · 규칙 요지의 정본은 CLAUDE.md 「디자인 프롬프트」 · 「컨벤션」 절이고 PROMPT_BODY['screen-design'] 와 **같은 요약**입니다 —
 *   한쪽에 도구를 넣으면 같은 턴에 둘 다(eval 「instructions-order-matches-prompt」가 순서를 대조 · audit_code 의 CLAUDE.md 줄은 오너 승인 대기 · docs/penpot-mcp-reference.md 4절 · 코치 K-28).
 */
export const SERVER_INSTRUCTIONS = [
  '핀텔 디자인 시스템(PREVAX 4 관제 · 웹 JSX + WPF XAML) MCP 입니다. 전부 읽기 전용이고 레포 밖을 부르지 않습니다.',
  '화면 · 컴포넌트를 상상해서 만들지 말고 공용을 먼저 부르세요: ① 기획서 말이 섞이면 lookup_term(maps 가 비면 공용 화면이 없다는 뜻 — 비슷한 화면으로 대체 금지) ② plan_screen({intent}) 로 출발 화면 · 필요한 공용 ③ get_component({id}) 로 공용 코드 + derivedProps(실제 API) ④ get_design_tokens({section}) 로 필요한 절만(spacing · typography 가 핵심 기반) ⑤ check_contrast.',
  '규칙 · 이유를 물을 때는 search_docs — 결과에 weak:true 면 없을 수 있다는 뜻이니 비슷한 결과로 대체하지 마세요. 토큰 · 공용을 바꾸기 전에는 where_used 로 영향 화면부터.',
  '만든 코드는 audit_code 로 토큰 밖 값(색 · 간격 · 모서리 · 글자 크기 · 굵기)을 점검하세요. WPF 는 hex 를 손으로 적지 말고 get_xaml_tokens({section}) 키를 참조합니다.',
  '규칙 요지: 색 · 타이포 · 간격 · 굵기 · 모서리는 토큰(T · SEM · N · ACCENT · TYPE · W · SP · SPACE · R)만 · 인라인 스타일 · 텍스트는 한국어 · 다크 전용이라 부양은 그림자보다 표면 밝기 · 테두리로 · 화면 1920×1080 고정(열 그리드 · 브레이크포인트 없음) · 버튼 높이는 24 · 32 · 36 · 40 만.',
  '화면 그림(get_component screenshot:true)은 배치를 보는 보조입니다 — 정본은 코드와 토큰이고, 그림에서 값을 추측하지 마세요.',
  // 받아 가는 법(2026-11-16 오너 「개발자가 MCP 링크 가지고 있으니까 잘 반영되도록」 · mcp/README.md 원인 표) — 잘림 · 시안 섞임이 제품 GIS 를 다르게 만든 원인이었습니다.
  '화면 코드가 길면 get_component 가 조각으로 냅니다(codePart · codeParts) — codeParts 만큼 codePart:2, 3 … 을 다 받은 뒤 화면 전체를 판단하세요. 한 조각만 보고 만들지 마세요.',
  'library-auto-* 는 승인 전 시안입니다(list_templates 기본 목록에서 빠짐 · 부르면 draft 경고) — 제품에 옮기지 말고 plan_screen 의 startFrom(원본)에서 출발하세요. 원본 코드에 prunedNote 가 있으면 시안 분기를 걷어 낸 코드입니다.',
].join('\n');
export const DEFAULT_PROTOCOL = '2025-06-18';
/**
 * 우리가 **실제로 말할 줄 아는** 프로토콜. initialize 는 협상이라 모르는 버전에 "안다"고 답하면 안 됩니다.
 *   ⚠ 전에는 클라이언트가 보낸 값을 그대로 되돌려줬습니다 — 2099-01-01 을 보내도 그대로 받았습니다.
 *     그러면 클라이언트는 그 버전의 기능(그 시절 필드)을 기대하고, 없으면 조용히 어긋납니다.
 *   목록에 없으면 우리가 아는 최신을 내려 **클라이언트가 맞추게** 합니다(스펙이 정한 방향).
 */
export const SUPPORTED_PROTOCOLS = ['2025-06-18', '2025-03-26', '2024-11-05'];

// ───────────────────────── 데이터 헬퍼 ─────────────────────────
export function allComponentEntries() {
  const out = [];
  for (const [tierId, tier] of Object.entries(TIERS)) {
    if (tier.mcp === false) continue;   // Asset 탭처럼 결과물만 띄우는 탭은 공용 목록에 싣지 않음(components.js asset 주석)
    const groups = tier.groups
      || (tier.categories ? [{ id: tierId, label: tier.label || tierId, categories: tier.categories }] : []);
    for (const g of groups) {
      for (const cat of (g.categories || [])) {
        for (const child of (cat.children || [])) {
          out.push({
            id: child.id,
            name: child.name,
            category: cat.name,
            group: g.label || g.id,
            tier: tier.label || tierId,
            kind: (DOCS[child.id] && DOCS[child.id].kind) || 'component',
            documented: Boolean(DOCS[child.id]),
          });
        }
      }
    }
  }
  return out;
}

export function findComponent({ id, name } = {}) {
  if (id && DOCS[id]) return { id, doc: DOCS[id] };
  const entries = allComponentEntries();
  if (id) {
    const e = entries.find((x) => x.id === id);
    if (e && DOCS[e.id]) return { id: e.id, doc: DOCS[e.id] };
  }
  if (name) {
    const lc = String(name).toLowerCase();
    const e = entries.find((x) => x.name.toLowerCase() === lc)
      || entries.find((x) => x.name.toLowerCase().includes(lc));
    if (e && DOCS[e.id]) return { id: e.id, doc: DOCS[e.id] };
    for (const [k, d] of Object.entries(DOCS)) {
      if (d.name && d.name.toLowerCase() === lc) return { id: k, doc: d };
    }
    // 별칭(aliases) 매칭 — 자연어 표현("다중 선택","삭제 버튼" 등)으로도 공용에 도달.
    //  과매칭 방지를 위해 "정확히 같음" 또는 "별칭이 질의를 포함"만 허용(띄어쓰기 무시).
    //  (질의가 별칭을 포함하는 방향은 제외 → 짧은 별칭 "버튼"이 "삭제 버튼"을 삼키지 않음)
    const norm = (x) => x.toLowerCase().replace(/\s+/g, '');
    const lcn = norm(lc);
    const aliasHit = Object.entries(DOCS).find(([, d]) =>
      Array.isArray(d.aliases) && d.aliases.some((a) => {
        const al = norm(String(a));
        return al === lcn || al.includes(lcn);
      }));
    if (aliasHit) return { id: aliasHit[0], doc: aliasHit[1] };
  }
  return null;
}

export function designTokens() {
  // 단일 출처(src/data/tokens.js)에서 토큰을 노출합니다.
  // 각 토큰은 값(value)뿐 아니라 코드 키(key)·xamlKey·role(의미)을 함께 반환합니다.
  return {
    // 색상: 의미별 그룹(Primary·Status·Accent·Neutral). 각 항목 {key, value, xamlKey, variable, role}
    colors: {
      primary: COLORS.primary,
      status: COLORS.status,
      accent: COLORS.accent,
      neutral: COLORS.neutral,
    },
    fontFamily: FONT_FAMILY,
    // 글자 굵기 위계: {key, value, xamlKey, role}
    weights: WEIGHTS,
    // 타이포그래피(핵심 기반): Typography.Style 19종 {key, name, fontSize, lineHeight, letterSpacing, xamlSizeKey, xamlLineKey, role}
    typography: TYPOGRAPHY,
    // 긴 글의 위계(조합 토큰) — **크기로 층을 만들고 굵기는 쓰지 않습니다.**
    //   {key, size, weight, color, usage, evidence}. `size` 는 위 typography 의 key 를 가리킵니다.
    //   ⚠ 이 축이 MCP 에 없어서 부르는 쪽이 크기+굵기+색을 매번 손으로 조합했습니다 — PROSE 가
    //     막으려던 바로 그 흩어짐입니다(2026-09-29 추가).
    //   ⚠ xamlKey 가 없습니다: 생성기가 조합 토큰을 낼 줄 모릅니다(tokens.js 머리말 참고).
    prose: PROSE_SCALE,
    spacing: {
      // 핵심 기반: 4/8pt 스케일 {key, px, rem, xamlKey, usage}
      foundation: SPACING,
      note: SPACING_NOTE,
      // 컴포넌트 prop 입력용(WPF Thickness) — token→px 매핑. px=null은 미확정(추정 금지).
      spacingMap: SPACING_MAP,
      // 관계에 이름을 붙인 층 {key, px, axis, xamlKey, usage, evidence} — 당근 Seed 의 spacing-x/y 형식.
      //  값은 foundation 스케일에서 받으며 새 숫자가 아닙니다. px 가 같은 항목(gutter 12·block 12)은
      //  중복이 아니라 **축이 다릅니다**(가로 여백 vs 세로 간격).
      //  ⚠ 관계에 이름이 있으면 SPACE.item 처럼 이름을 쓰고, 없으면 SP[n] 을 씁니다.
      semantic: SPACING_SEMANTIC,
    },
    // 누를 수 있는 것의 높이 축 {key, px, xamlKey, usage} — 공용 Button 의 size 축이 이 값을 물려받습니다.
    //  버튼만의 것이 아닙니다: 칩·셀 콤보·요일 토글·탭·메뉴 항목도 이 축에서 고릅니다.
    //  ⚠ 28·30·44 는 축에 없습니다. 높이를 아예 주지 않고 글자·패딩에 맡기는 것도 정상입니다.
    controlHeight: CONTROL_HEIGHT,
    // 화면 골격 — frame(1920×1080 비율 고정 · 31곳이 반복하던 것) · shell(타이틀바 40 · 탭바 32 · 툴바 44)
    //  · readWidth(문서 본문 760). ⚠ 열 그리드와 브레이크포인트는 **일부러 없습니다** —
    //  관제 화면은 역할별 고정 폭으로 나뉘고 1920 고정이라 반응형이 없습니다(tokens.js 주석 참고).
    layout: LAYOUT,
    // 상호작용 상태 — Seed 의 4상태(Enabled·Pressed + Selected·Disabled) + 우리 hover.
    //  Seed 는 수치를 주지 않아 값은 우리 공용에서 실측했습니다(출처는 tokens.js 주석).
    //  focus-visible 은 **키보드로 도달했을 때만** 뜹니다 — 마우스 클릭에는 링이 없습니다.
    //  variant 를 가진 공용(Button·Badge)은 자기 색으로 링을 만들고 알파만 STATE.focusAlpha 를 씁니다.
    state: STATE,
    // 아이콘 세트(Foundation > Icon) — 렌더 가능한 아이콘 {name, label, usage}. <Icon name=.../>로 사용.
    icons: ICONS,
    // 시맨틱 토큰 계층(Wanted 구조 채택, PREVAX 다크값 기본). 슬롯별 그룹.
    //  각 색상 항목 {key, value(다크 기본), xamlKey, role, semanticLight(라이트 참고값)}.
    //  shadow는 value가 CSS box-shadow 문자열(semanticLight 없음).
    //  Primary는 Pintel 오너 확정값(#0066FF/#3385FF/#0052CC) 사용.
    semantic: {
      label: SEMANTIC.label,
      primary: SEMANTIC.primary,
      status: SEMANTIC.status,
      background: SEMANTIC.background,
      line: SEMANTIC.line,
      fill: SEMANTIC.fill,
      interaction: SEMANTIC.interaction,
      inverse: SEMANTIC.inverse,
      static: SEMANTIC.static,
      material: SEMANTIC.material,
      shadow: SEMANTIC.shadow,
    },
  };
}

// 기획 용어 매칭(termHit)은 mcp/rag.mjs 에 있습니다 — 순위 검색의 이름 가산도 같은 규칙을 씁니다.

/**
 * 지식 검색 재료 — 무엇을 한 순위에 올리나(엔진은 mcp/rag.mjs, 계획은 docs/multimodal-rag-plan.md 트랙 ③).
 *   component · screen  공용·화면 문서(DOCS). 본문은 설명·개요·용례·동작 — **코드는 싣지 않습니다**
 *                       (JSX 의 식별자가 「배지」 같은 한국어 질의와 겹치지는 않지만 문서 길이를 부풀려 순위를 흐립니다).
 *   term                기획 용어 사전. maps 가 빈 용어는 결과에서도 「공용 없음」을 그대로 말합니다.
 *   doc                 DESIGN.md · docs/*.md 의 절(생성물 docs-chunks.js). 규칙과 **그 이유**가 여기 있습니다.
 *   token               토큰의 role·usage·evidence. 「카드 안쪽 좌우 여백」 같은 말은 토큰 설명에만 있습니다.
 * ⚠ 색인은 **처음 부를 때 한 번** 만듭니다. 전역에서 만들면 search_docs 를 안 쓰는 요청까지 매 콜드 스타트에
 *   그 값을 치릅니다(Cloudflare 무료는 요청당 CPU 10ms 입니다 — 첫 호출만 그 비용을 냅니다).
 */
const TEXT_FIELDS = ['description', 'overview', 'usage', 'whenToUse', 'combineRule', 'behavior', 'antiPatterns', 'properties', 'devList', 'interactions', 'uses', 'note'];
function flattenText(v, depth = 0) {
  if (v == null || depth > 4) return '';
  if (typeof v === 'string') return v;
  if (typeof v === 'number') return '';
  if (Array.isArray(v)) return v.map((x) => flattenText(x, depth + 1)).join('\n');
  if (typeof v === 'object') return Object.entries(v).filter(([k]) => !/code|Code|value|xamlKey/.test(k)).map(([, x]) => flattenText(x, depth + 1)).join('\n');
  return '';
}
function tokenUnits() {
  const out = [];
  const walk = (node, path) => {
    if (Array.isArray(node)) {
      for (const item of node) {
        if (!item || typeof item !== 'object') continue;
        const key = item.key || item.name || item.token;
        const text = [item.label, item.role, item.usage, item.evidence, item.px, item.fontSize].filter(Boolean).join(' · ');
        if (!key || !text) continue;
        out.push({
          kind: 'token', id: `${path}.${key}`, title: `${path} · ${key}`, text,
          next: `get_design_tokens({section:"${path.split('.')[0]}"})`,
        });
      }
    } else if (node && typeof node === 'object') {
      for (const [k, v] of Object.entries(node)) walk(v, path ? `${path}.${k}` : k);
    }
  };
  walk(designTokens(), '');
  return out;
}
let KNOWLEDGE = null;
function knowledgeIndex() {
  if (KNOWLEDGE) return KNOWLEDGE;
  const units = [];
  for (const [id, d] of Object.entries(DOCS)) {
    units.push({
      kind: d.kind === 'template' ? 'screen' : 'component', id, title: d.name || id, names: d.aliases || [],
      text: TEXT_FIELDS.map((f) => flattenText(d[f])).filter(Boolean).join('\n'),
      next: `get_component({id:"${id}"})`,
    });
  }
  for (const t of PLAN_TERMS) {
    units.push({
      kind: 'term', id: t.term, title: t.term, names: t.aliases || [], text: [t.meaning, t.note].filter(Boolean).join('\n'),
      next: `lookup_term({term:"${t.term}"})`, extra: { screens: (t.maps || []).length },
    });
  }
  for (const c of DOCS_CHUNKS) {
    units.push({ kind: 'doc', id: c.ref, title: `${c.doc} › ${c.heading}`, text: c.text, next: `search_docs({ref:"${c.ref}"})` });
  }
  units.push(...tokenUnits());
  KNOWLEDGE = buildIndex(units);
  return KNOWLEDGE;
}
export const KNOWLEDGE_KINDS = ['component', 'screen', 'term', 'doc', 'token'];
/**
 * HTTP 진입점이 **모듈 로드 때** 부릅니다. 색인 구축은 ≈60ms(실측 2026-09-30)라 첫 search_docs 요청에서
 *   만들면 Cloudflare 무료의 요청당 CPU 10ms 를 확실히 넘깁니다. 전역에서 치르면 기동 시간(import ≈40ms 에
 *   더해 ≈100ms)으로 갑니다. ⚠ 두 엔드포인트가 **같이** 불러야 합니다 — 성능만 다르고 동작은 같습니다.
 */
export function warmKnowledge() { knowledgeIndex(); }
/** 색인 현황 — 종류별 단위 수와 판정 기준값. 사이트의 지식 검색 페이지가 **같은 값**을 보여 주려고 씁니다(복사하지 않게). */
export function knowledgeStats() {
  const byKind = {};
  for (const u of knowledgeIndex().units) byKind[u.kind] = (byKind[u.kind] || 0) + 1;
  return { byKind, terms: knowledgeIndex().postings.size, rules: { MIN_COVERAGE, WEAK_COVERAGE, NAME_BONUS } };
}

/**
 * 화면 캡처 — 멀티모달 쪽입니다. **보는 일은 부르는 모델이 합니다**(이 서버는 그림을 건네기만 합니다).
 *   캡처는 scripts/capture-screens.mjs 가 만들고(public/screens/*.jpg + src/data/screen-shots.js), 여기서는
 *   「있나 · 낡았나」만 판정합니다. 그림 바이트는 handleRpc 가 동기라 여기서 못 읽고, 각 진입점이
 *   withScreenshot 로 응답 뒤에 붙입니다(로컬은 파일 · Cloudflare 는 ASSETS · Netlify 는 같은 출처 fetch).
 * ⚠ **낡은 그림을 조용히 주지 않습니다** — 찍을 때의 화면 소스 해시와 지금 해시가 다르면 stale 입니다.
 *   그림은 배치를 보는 보조이고 정본은 code 입니다. 공용 컴포넌트나 토큰만 바뀐 경우는 해시가 못 잡습니다.
 */
export const SITE_URL = 'https://pintel-design-system.pages.dev';
export function screenSrcHash(id) {
  const s = (TEMPLATE_CODE[id] && TEMPLATE_CODE[id].code) || '';
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, '0');
}
function screenshotInfo(id) {
  const s = SCREEN_SHOTS[id];
  if (!s) {
    return {
      available: false,
      hint: DOCS[id] && DOCS[id].kind === 'template'
        ? '이 화면은 아직 캡처가 없습니다 — npm run capture:screens (개발 서버 필요).'
        : '캡처는 Library 화면(kind:template)만 있습니다. 컴포넌트는 code·derivedProps 가 정본입니다.',
    };
  }
  const stale = s.srcHash !== screenSrcHash(id);
  const hints = [
    stale ? '⚠ 찍은 뒤 화면 소스가 바뀌었습니다 — 그림이 코드와 다를 수 있습니다. 코드가 정본입니다(npm run capture:screens 로 다시 찍으세요).' : null,
    s.cropped ? `⚠ 위쪽 ${s.h}px 만 담았습니다(전체 ${s.fullH}px) — 긴 문서형 화면은 아래가 잘립니다. 나머지는 code 를 보세요.` : null,
  ].filter(Boolean);
  return {
    available: true, path: s.path, url: `${SITE_URL}/${s.path}`, w: s.w, h: s.h,
    ...(s.cropped ? { cropped: true, fullH: s.fullH } : {}),
    // staleBasis — 낡음을 **무엇으로** 판정했나. 화면 소스만 보므로 공용·토큰만 바뀐 경우는 stale:false 로 나옵니다.
    capturedAt: s.capturedAt, stale, staleBasis: 'screen-source',
    ...(hints.length ? { hint: hints.join(' ') } : {}),
  };
}
function toBase64(bytes) {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(s);
}
/**
 * 진입점 공용 후처리 — get_component({screenshot:true}) 응답에 그림을 image 항목으로 붙입니다.
 *   load(path) → Uint8Array | null. 실패해도 응답은 그대로 성립합니다(그림은 보조입니다).
 *   ⚠ 세 진입점(mcp/server.mjs · functions/mcp.js · netlify/functions/mcp.mjs)이 **모두** 이걸 거쳐야 합니다 —
 *     한쪽만 붙이면 그쪽을 보는 클라이언트만 그림을 받습니다(SSE 405 때 겪은 모양).
 */
export async function withScreenshot(res, load) {
  const sc = res && res.result && res.result.structuredContent && res.result.structuredContent.screenshot;
  if (!sc || !sc.available || !load) return res;
  let bytes = null;
  try { bytes = await load(sc.path); } catch { bytes = null; }
  if (bytes && bytes.length) {
    res.result.content.push({ type: 'image', data: toBase64(bytes), mimeType: 'image/jpeg' });
    sc.attached = true;
  } else {
    // ⚠ 그림 없이도 응답은 성립하지만 **조용히 빼지 않습니다** — available:true 인데 image 가 없으면
    //   받는 쪽은 그림이 원래 없는 화면으로 읽습니다. 본문에 한 줄로 알립니다.
    sc.attached = false;
    res.result.content.push({ type: 'text', text: `⚠ 화면 그림을 읽지 못했습니다(${sc.path}) — 배포물에 파일이 없거나 읽기가 실패했습니다. 코드(code)는 정상입니다.` });
  }
  return res;
}
/** 순위 검색 한 번 — search_docs 와 search_components 의 대체 경로가 같이 씁니다. */
export function searchKnowledge(query, { kinds = null, limit = 8 } = {}) {
  const index = knowledgeIndex();
  const r = rankSearch(index, query, { kinds, limit });
  const qset = new Set(tokenize(query));
  return {
    weak: r.weak,
    hits: r.hits.map(({ unit: u, score, coverage, nameHit }) => ({
      kind: u.kind, id: u.id, title: u.title,
      score: Math.round(score * 100) / 100, coverage: Math.round(coverage * 100) / 100,
      ...(nameHit ? { nameHit: true } : {}),
      ...(u.kind === 'term' && u.extra.screens === 0 ? { noScreen: true } : {}),
      snippet: snippetOf(u.text || u.title, qset),
      next: u.next,
    })),
  };
}

/** 브랜드 결 실험(레이캐스트 · 팔란티어 · 스페이스X) — 색 토큰 밖 값 · PINTEL 화면 틀과 다름 · 오너 결정 대기. 목록에는 두되 출발 화면으로 내주지 않습니다. */
const BRAND_LOOK = /^library-fast-search-0[234]$/;
const BRAND_WARNING = '브랜드 결 실험 화면입니다(색 토큰 밖 값 · 탭 막대 없음 · 오너 결정 대기) — 제품에 옮기지 마세요. 제품 출발점은 library-fast-search · library-fast-search-01 입니다.';

/** 제품 화면 = 사이트 Library 탭에 걸린 화면. plan_screen 의 출발 화면 후보는 여기서만 고릅니다.
 *  ⚠ library-auto-* (승인 전 시안)는 Library 탭에 걸려 있어도 제외합니다 — 오너 2026-11-04 GIS 3D 시안을 「신규 업데이트 화면」에 올렸고,
 *    시안을 출발점으로 내주지 않는다는 2026-10-08 지시는 그대로입니다(탭 위치가 아니라 id 로 거릅니다). */
const PRODUCT_SCREENS = new Set(
  ((TIERS.library && TIERS.library.groups) || []).flatMap((g) => (g.categories || []).flatMap((c) => (c.children || []).map((x) => x.id)))
    .filter((id) => !id.startsWith('library-auto-') && !BRAND_LOOK.test(id)),
);

/** 승인 전 시안(library-auto-*) — 목록 · 문서에 「시안」이라고 말합니다(2026-11-16 오너 「개발자가 MCP 링크 가지고 있으니까 잘 반영되도록」).
 *  plan_screen 만 거르고 list_templates · get_component 는 원본과 나란히 내줘서, 제품 GIS 에 시안 부품(핀 목록 · 판정 색 근거 글)이 섞여 들어갔습니다. */
const isDraft = (id) => String(id).startsWith('library-auto-');
const DRAFT_WARNING = '승인 전 시안입니다 — 제품에 옮기지 마세요. 오너가 채택하면 원본 화면에 합쳐집니다. 제품 출발점은 plan_screen 의 startFrom(원본)입니다.';

/** 화면 코드 나눠 주기 — 한 응답에 다 싣으면 클라이언트 상한(≈25k토큰)에서 **잘립니다**.
 *  잘리면 앞부분만 받고 뒤(가운데 패널 · 목록 배치)는 없는 줄 모릅니다 — 2026-11-16 원본 GIS 165k자가 실제로 그랬습니다.
 *  그래서 CODE_PAGE 자 단위로 나누고, 몇 조각 중 몇 번째인지와 다음 조각 부르는 법을 함께 냅니다.
 *  자르는 자리는 빈 줄(블록 사이)을 고릅니다 — 문 한가운데서 끊지 않게. */
export const CODE_PAGE = 20000;
export function codePages(code) {
  if (!code || code.length <= CODE_PAGE) return [code];
  const NL = String.fromCharCode(10);
  const lines = code.split(NL);
  const pages = [];
  let cur = [];
  let len = 0;
  let lastBlank = -1;
  for (const l of lines) {
    cur.push(l); len += l.length + 1;
    if (!l.trim()) lastBlank = cur.length;
    if (len >= CODE_PAGE) {
      const cut = lastBlank > cur.length * 0.6 ? lastBlank : cur.length;
      pages.push(cur.slice(0, cut).join(NL));
      cur = cur.slice(cut); len = cur.reduce((a, x) => a + x.length + 1, 0); lastBlank = -1;
    }
  }
  if (cur.length) pages.push(cur.join(NL));
  return pages;
}

// 화면 설계 플랜 — 의도(intent)에 맞는 화면/컴포넌트 "포인터"만 최소로 반환(온디맨드 로딩).
//  전체 문서·토큰을 미리 붓지 않고, 관련 id + 다음 단계만 돌려줘 토큰 소비를 줄인다.
export function planScreen({ intent = '', limit = 8 } = {}) {
  const q = String(intent).toLowerCase();
  const kws = Array.from(new Set(q.split(/[^a-z0-9가-힣]+/i).filter((w) => w && w.length >= 2)));
  const score = (text) => {
    if (!text) return 0;
    const t = String(text).toLowerCase();
    let s = 0;
    for (const k of kws) if (t.includes(k)) s += 1;
    return s;
  };

  // 0) 기획 용어 사전 — 기획서 자연어("투망","자리 비움","대리 진입","동적 칼럼")를 먼저 해석한다.
  //    용어가 잡히면 그 용어가 가리키는 공용 화면 id에 가중치를 주고, 뜻·출처를 함께 돌려준다.
  //    maps 가 빈 용어는 "공용 화면 없음"을 note 로 알려 다른 화면으로 대체하는 것을 막는다.
  //    매칭은 "낱말 겹침"이 아니라 "용어·별칭이 의도문에 통째로 들어있는지"로 판정한다.
  //    낱말 겹침으로 하면 "관제" 하나 때문에 무관한 용어가 줄줄이 붙는다(투망 관제 → 다중 모니터 관제).
  //    낱말 경계는 termHit 가 봅니다(위 머리말 — "멀티모달"이 "모달"에 걸리지 않게).
  const terms = PLAN_TERMS
    .map((t) => {
      const words = [t.term, ...(t.aliases || [])];
      const hit = Math.max(0, ...words.map((w) => termHit(q, w)));
      return { t, _s: hit };   // 길게 일치한 용어를 우선
    })
    .filter((x) => x._s > 0)
    .sort((a, b) => b._s - a._s)
    .slice(0, 5);
  const termBoost = new Set(terms.flatMap((x) => x.t.maps || []));

  // 1) 관련 화면(Templates) — 출발점으로 삼을 공용 화면
  //   ⚠ **Library 탭의 제품 화면만** 후보입니다. Updates(변경 기록·MCP 현황)·AI Agent(UX 리뷰·스킬·지식 검색 기록)도
  //     LIBRARY_TEMPLATES 에 있지만 이 시스템의 도구 기록이라, 「멀티모달 RAG 검색 화면」을 물었을 때 지식 검색 기록
  //     페이지가 1순위 출발 화면으로 나왔습니다(2026-10-02) — 제품 화면을 문서 페이지에서 출발해 만들게 됩니다.
  //   ⚠ 낱말마다 **드문 정도(idf)** 로 셉니다 — 전에는 겹친 낱말 수를 같은 무게로 세서, 「GIS 지도 관제 화면 — 스냅샷 · 정탐 오탐 · 이벤트 목록」에
  //     흔한 말(이벤트 · 카메라 · 목록)을 많이 가진 선별관제 상세가 이기고 GIS 관제는 후보 셋에도 없었습니다(2026-11-16 · 개발자가 MCP 로 만든 GIS 가 다르게 나온 원인 중 하나).
  const prodRows = Object.entries(LIBRARY_TEMPLATES).filter(([id]) => PRODUCT_SCREENS.has(id));
  const hayOf = (id, m) => [m.title, m.description, ...(m.uses || []), ...(PLAN_TERM_ALIASES[id] || [])].join(' ').toLowerCase();
  const idf = Object.fromEntries(kws.map((k) => {
    const df = prodRows.filter(([id, m]) => hayOf(id, m).includes(k)).length;
    return [k, df ? Math.log(1 + prodRows.length / df) : 0];
  }));
  const wscore = (text) => { const t = String(text || '').toLowerCase(); return kws.reduce((a, k) => a + (t.includes(k) ? idf[k] : 0), 0); };
  const templates = prodRows
    .map(([id, m]) => {
      let s = wscore(hayOf(id, m)) + wscore(m.title);
      if (termBoost.has(id)) s += 4;   // 기획 용어가 직접 가리킨 화면을 우선
      return { id, title: m.title, uses: m.uses || [], _s: s };
    })
    .filter((t) => t._s > 0)
    .sort((a, b) => b._s - a._s)
    .slice(0, 3);

  // 화면 구성에 쓰인 컴포넌트 이름 → 가중치 부여용
  const usesNames = new Set();
  templates.forEach((t) => (t.uses || []).forEach((u) => usesNames.add(String(u).toLowerCase())));

  // 2) 관련 컴포넌트 — id + 공용 코드 유무 플래그만
  const components = allComponentEntries()
    .filter((e) => e.kind === 'component')
    .map((e) => {
      const d = DOCS[e.id] || {};
      const hay = [e.name, e.category, e.group, d.description, d.overview, d.usage, ...(d.aliases || [])].join(' ');
      let s = score(hay);
      if (usesNames.has(String(e.name).toLowerCase())) s += 3;
      if (termBoost.has(e.id)) s += 3;   // 기획 용어가 직접 가리킨 컴포넌트
      return { id: e.id, name: e.name, category: e.category, hasCanonicalCode: Boolean(d.code), importPath: d.importPath || null, documented: Boolean(DOCS[e.id]), _s: s };
    })
    .filter((c) => c._s > 0)
    .sort((a, b) => b._s - a._s)
    .slice(0, Math.max(1, limit));

  return {
    intent,
    foundation: {
      priority: 'Spacing(SP)·Typography(TYPE)가 최우선 기반입니다. 색은 T, 굵기는 W 토큰을 사용하고 하드코딩하지 마세요.',
      tokens: '전체 토큰은 필요할 때 get_design_tokens 로 로드하세요(전량 미리 로드 금지).',
    },
    // 기획서 자연어 해석 결과 — 이 말이 제품에서 무엇을 가리키는지, 어느 공용으로 가는지
    planTerms: terms.map(({ t }) => ({
      term: t.term, meaning: t.meaning, kind: t.kind, maps: t.maps, source: t.source,
      ...(t.note ? { note: t.note } : {}),
    })),
    startFrom: templates.map((t) => ({ id: t.id, title: t.title, note: 'get_component(id)로 이 화면의 공용 JSX 소스를 받아 출발점으로 삼으세요.' })),
    recommendedComponents: components.map(({ _s, ...c }) => c),
    nextSteps: [
      'importPath 가 있는 항목은 그 경로에서 import 해 그대로 사용하세요(예: import { FilterButton } from "../ds"). 재작성 금지.',
      'importPath 가 없고 hasCanonicalCode=true 면 get_component(id)의 공용 코드를 붙여넣어 일관성을 유지하세요.',
      '색 조합은 check_contrast 로 WCAG AA를 확인하고, 기존 Library 화면들과 시각적 일관성을 유지하세요.',
    ],
  };
}

// ───────────────────────── 도구 정의 ─────────────────────────
export const TOOLS = [
  {
    name: 'list_components',
    description: '핀텔 디자인 시스템의 모든 항목 목록을 반환합니다. 각 항목은 kind 로 구분됩니다 — "component"(UI 컴포넌트) 또는 "template"(Library 화면 예시 페이지). **기본은 그룹별 한 줄 요약(id · 이름)이고**, 그룹/카테고리/문서화 여부까지 필요하면 detail:"full" 을 주세요(약 9k토큰). kind·group 으로 미리 좁힐 수 있습니다. 키워드로 찾을 때는 이 도구 대신 search_components 를 쓰세요.',
    inputSchema: {
      type: 'object',
      properties: {
        detail: { type: 'string', description: 'summary(기본, 그룹별 한 줄) | full(전체 필드)', enum: ['summary', 'full'] },
        kind: { type: 'string', description: 'component | template 로 한정', enum: ['component', 'template'] },
        group: { type: 'string', description: '그룹 이름 부분일치로 한정 (예: "기본", "관제")' },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'list_templates',
    description: 'Library 화면 예시(Templates) 페이지 목록을 반환합니다. **기본은 한 줄 요약(id · 제목 · 공용 n종 · 동작 n건)** 이고, 설명 전문까지 필요하면 detail:"full" 입니다(약 11k토큰). query 로 제목·설명·구성 컴포넌트를 부분일치 검색해 미리 좁히세요. 화면 하나의 설명·동작·JSX 소스는 get_component({id}) 가 냅니다. (예: Login, Dashboard(CS), Event Search(CS), History(CS), Settings(권한 설정) 등)',
    inputSchema: {
      type: 'object',
      properties: {
        detail: { type: 'string', description: 'summary(기본, 한 줄) | full(설명 전문)', enum: ['summary', 'full'] },
        query: { type: 'string', description: '제목·설명·uses 부분일치 (예: "이벤트", "권한")' },
        includeDrafts: { type: 'boolean', description: 'true 면 승인 전 시안(library-auto-*)도 싣습니다. 기본 false — 시안은 제품에 옮기지 않습니다.' },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'get_component',
    description: '특정 컴포넌트 또는 Library 화면 예시(template) 문서를 반환합니다. 화면에 devList(이 화면을 제품에 만들 때 개발해야 할 것 — 번호 순 한 줄씩, Library 화면 위 목록과 같음)와 interactions(계기·결과·왜)가 있으면 함께 반환합니다 — 정지 화면으로는 알 수 없는 동작 규칙이라 WPF 이식 시 반드시 확인하세요. 컴포넌트는 name/description/overview/properties/behavior/usage/code에 더해, 일부 컴포넌트는 공용 일관성 필드 — tokensUsed(쓰는 토큰 목록)·aliases(자연어 별칭)·antiPatterns(하지 말 것)·examples(올바른 사용 스니펫) — 를 함께 반환합니다. 템플릿(kind:template)은 title/description/uses + 실제 화면 JSX 소스(code, sourceFile)를 반환합니다. name 인자는 컴포넌트 이름뿐 아니라 aliases(예: "다중 선택","우클릭 메뉴")로도 매칭됩니다. id 또는 name 중 하나를 지정하세요.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string', description: '컴포넌트 id (예: button-primary, control-checkbox)' },
        name: { type: 'string', description: '컴포넌트 이름 또는 자연어 별칭 (예: Button, 체크박스, 우클릭 메뉴)' },
        screenshot: { type: 'boolean', description: 'true 면 Library 화면(kind:template)의 캡처를 image 로 함께 받습니다(≈100~250KB). 기본 false — 코드가 정본이고 그림은 배치를 보는 보조입니다.' },
        codePart: { type: 'number', description: '화면 코드가 길면 조각으로 나뉩니다(응답의 codeParts). 몇 번째 조각을 받을지 — 기본 1.' },
      },
      // ⚠ "둘 중 하나" 를 설명 문장이 아니라 **스키마**에 적습니다 — 문장은 클라이언트가 강제하지 않습니다.
      //   전에는 빈 인자로 불러 오류를 받아야 규칙을 알 수 있었습니다.
      anyOf: [{ required: ['id'] }, { required: ['name'] }],
      additionalProperties: false,
    },
  },
  {
    name: 'search_components',
    description: '이름·설명·Overview·자연어 별칭에서 **키워드로** 공용을 찾습니다(부분일치, 띄어쓰기 무시). 언제 이걸 고르나 — 찾는 것의 **이름이나 성질을 말로 댈 수 있을 때**("배지", "체크박스", "페이지네이션"). 대신 부를 것: 만들 화면 전체를 말할 수 있으면 plan_screen(출발 화면까지 함께 줍니다) · 기획서 말투("투망", "자리 비움")면 lookup_term · id 나 정확한 이름을 이미 알면 get_component. 이 도구는 후보 목록만 주므로, 고른 뒤에는 get_component(id) 로 실제 API 와 코드를 받으세요.',
    inputSchema: {
      type: 'object',
      properties: { query: { type: 'string', description: '검색어' } },
      required: ['query'],
      additionalProperties: false,
    },
  },
  {
    name: 'search_docs',
    description: '지식 검색 — 규칙·이유를 묻는 질문(「버튼 높이 28 써도 돼?」 「그림자 써도 돼?」 「확인 취소 버튼 순서」)이나 공용 이름이 섞인 문장(「Push badge 이것도 진행해줘」)을 **문서(DESIGN.md·docs) · 공용 · 화면 · 기획 용어 · 토큰 전체에서 한 순위로** 찾습니다(한국어 bigram + BM25, 모델 없음). 각 결과는 kind · 근거 문장(snippet) · 다음에 부를 도구(next)를 줍니다. 문서 결과는 search_docs({ref}) 로 그 절 전문(≈1k토큰 이하)을 받으세요. **weak:true 면 찾는 것이 이 시스템에 없을 수 있습니다** — 비슷한 결과로 대체하지 말고 lookup_term·plan_screen 으로 확인하세요. 언제 다른 걸 부르나: 공용 이름을 정확히 알면 get_component · 만들 화면을 말할 수 있으면 plan_screen · 기획서 말투면 lookup_term. 뜻이 같고 글자가 다른 말(「여러 개 고르기」↔「다중 선택」)은 별칭이 있을 때만 이어집니다.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: '질문이나 문장 그대로 (예: "그림자 써도 돼?", "카드 안쪽 여백")' },
        kind: { type: 'string', description: '한 종류로 좁히기', enum: ['component', 'screen', 'term', 'doc', 'token'] },
        limit: { type: 'number', description: '결과 수(기본 8, 최대 20)' },
        ref: { type: 'string', description: '문서 결과의 ref — 주면 그 절 전문을 돌려줍니다(query 대신)' },
      },
      anyOf: [{ required: ['query'] }, { required: ['ref'] }],
      additionalProperties: false,
    },
  },
  {
    name: 'plan_screen',
    description: '화면/기능을 만들 때 필요한 것만 최소로 안내하는 설계 플랜 도구입니다. 자연어 의도(intent, 예: "로그인 화면", "관제 대시보드", "카메라 우클릭 메뉴")를 받아 ① 출발점으로 삼을 관련 Library 화면(startFrom, id) ② 필요한 컴포넌트 목록(recommendedComponents — id/name/category/hasCanonicalCode/documented) ③ Foundation 우선순위·다음 단계만 반환합니다. 전체 문서/토큰을 미리 붓지 않으므로, 반환된 id를 get_component(id)·get_design_tokens 로 필요할 때 로드하세요(온디맨드, 토큰 절약). 새 화면·컴포넌트 작업 전에 먼저 호출하는 것을 권장합니다.',
    inputSchema: {
      type: 'object',
      properties: {
        intent: { type: 'string', description: '만들려는 화면/기능의 자연어 설명 (예: "로그인 화면", "카메라 우클릭 메뉴")' },
        limit: { type: 'number', description: '추천 컴포넌트 최대 개수 (기본 8)' },
      },
      required: ['intent'],
      additionalProperties: false,
    },
  },
  {
    name: 'check_contrast',
    description: '두 색의 WCAG 대비비(contrast ratio)를 계산하고 접근성 등급을 판정합니다. 텍스트 색(foreground)과 배경 색(background)을 hex(#RRGGBB 또는 #RGB)로 받아 ratio(1~21)와 AA/AAA 통과 여부를 반환합니다. large=true 는 큰 텍스트(굵은 14pt/일반 18pt↑) 기준(AA 3.0). 색 조합을 고르거나 텍스트 색을 정할 때 호출하세요. 다크 표면 위 텍스트는 일반적으로 neutral70 이상을 권장합니다.',
    inputSchema: {
      type: 'object',
      properties: {
        foreground: { type: 'string', description: '텍스트/전경 색 hex (예: #CCCCCC)' },
        background: { type: 'string', description: '배경 색 hex (예: #1A1A1A)' },
        large: { type: 'boolean', description: '큰 텍스트 기준 여부(기본 false)' },
      },
      required: ['foreground', 'background'],
      additionalProperties: false,
    },
  },
  {
    name: 'audit_code',
    description: '토큰 감사 — JSX · CSS 코드 조각을 받아 **토큰 밖 값**을 줄 번호와 함께 찾습니다: hex 색(같은 값 토큰이 있으면 그 이름 · 가까운 토큰이 있으면 「거의 같은 색」) · 간격(padding · margin · gap — SP 축 밖 px) · 모서리(borderRadius — R 축 밖) · 글자 크기(fontSize — TYPE 에 없는 크기) · 굵기(fontWeight 숫자 → W). 언제 쓰나 — 화면 · 컴포넌트 코드를 다 쓴 뒤, 또는 남의 코드를 이 시스템으로 옮길 때. 읽기만 하고 고치지 않습니다(고칠 이름을 제안만). 정규식 기반이라 변수로 계산한 값 · 클래스 CSS 는 못 봅니다.',
    inputSchema: {
      type: 'object',
      properties: {
        code: { type: 'string', description: '점검할 JSX · CSS 코드(최대 40,000자)' },
      },
      required: ['code'],
      additionalProperties: false,
    },
  },
  {
    name: 'get_xaml_tokens',
    description: 'WPF/XAML용 토큰 ResourceDictionary를 반환합니다. src/data/tokens.js 를 단일 출처로 생성된 것이며(xaml/PintelTokens.generated.xaml), 키는 토큰의 xamlKey 그대로입니다 — 예: {StaticResource Pintel.Color.Primary} · {StaticResource Pintel.Size.Label2} · {StaticResource Pintel.Weight.Bold} · {StaticResource Pintel.Space.12}. **인자 없이 부르면 섹션 색인**이고, section 으로 필요한 부분만 받으세요(all|colors|typography|weights|spacing|radius|shadow|state|controlHeight|layout|layers|motion|icons|button|eventSeverity). section:"all" 은 전부이며 약 24.4k토큰이라, 쓰는 섹션만 부르는 쪽이 낫습니다. CSS #RRGGBBAA 는 XAML #AARRGGBB 로 변환돼 있습니다. WPF 화면을 만들 때 hex 를 손으로 적지 말고 이 키를 참조하세요. icons 는 20×20 좌표계로 정규화돼 있어 Viewbox>Canvas 20×20>Path Stretch="None" 으로 감싸 쓰세요. 이식 불가 항목은 notPortable 로 함께 반환합니다 — 없는 것을 있는 것처럼 쓰지 마세요.',
    inputSchema: {
      type: 'object',
      properties: {
        section: {
          type: 'string',
          description: 'index(기본, 섹션 색인) | all(전부 · 약 24.4k토큰) | colors | typography | weights | spacing | radius | shadow | state | controlHeight | layout | layers | motion | icons | button | eventSeverity',
          enum: ['index', 'all', 'colors', 'typography', 'weights', 'spacing', 'radius', 'shadow', 'state', 'controlHeight', 'layout', 'layers', 'motion', 'icons', 'button', 'eventSeverity'],
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'where_used',
    description: '역참조 — 토큰이나 컴포넌트를 바꿀 때 검수해야 할 화면 목록을 반환합니다. 근거는 손으로 적은 선언이 아니라 실제 화면 소스(templates-code.js)에서 추출한 참조입니다. 인자: token(예: "SP[12]", "TYPE.caption1", "T.primary", "Z.modal", "W.bold", "SEM.*") 또는 component(JSX 태그명, 예: "Icon", "PrevaxTitleBar") 또는 screen(화면 id — 그 화면이 쓰는 토큰·컴포넌트를 역으로 반환). 인자를 모두 생략하면 사용 빈도 상위 목록만 요약합니다. 토큰 값을 고치기 전에 이 도구로 영향 범위를 먼저 확인하세요.',
    inputSchema: {
      type: 'object',
      properties: {
        token: { type: 'string', description: '토큰 참조 형태 (예: SP[12], TYPE.label2, T.primary, Z.modal)' },
        component: { type: 'string', description: 'JSX 태그명 (예: Icon, PrevaxTabBar)' },
        screen: { type: 'string', description: 'Library 화면 id (예: library-event-display)' },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'lookup_term',
    description: '기획 용어 사전 — 기획서·회의에서 쓰는 도메인 자연어가 제품에서 무엇을 가리키고 어느 공용 화면·컴포넌트로 가는지 반환합니다. 예: "투망", "자리 비움", "대리 진입", "3단 우선", "동적 칼럼", "검지", "verdict", "리스킨". 각 항목은 term/meaning(기획서에 적힌 정의)/kind(screen|data|ui|process)/maps(공용 id 목록)/source(근거 문서)를 가지며, maps 가 빈 항목은 note 로 "공용 화면 없음"을 밝힙니다(다른 화면으로 대체하지 마세요). term 을 생략하면 **용어 색인**(용어 · 종류 · 공용 유무)만 반환합니다 — 사전 전문은 detail:"full". 기획서 문장을 그대로 설계에 옮기기 전에 이 도구로 어휘를 먼저 맞추세요.',
    inputSchema: {
      type: 'object',
      properties: {
        term: { type: 'string', description: '찾을 용어 또는 문장 (예: "투망", "자리 비움 화면 만들어줘"). 생략하면 용어 색인(한 줄)' },
        detail: { type: 'string', description: 'summary(기본) | full — term 을 생략했을 때 사전 전문을 받습니다(약 10.7k토큰)', enum: ['summary', 'full'] },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'get_design_tokens',
    description: '디자인 토큰을 단일 출처(src/data/tokens.js)에서 반환합니다. **인자 없이 부르면 색인**(어떤 섹션이 몇 항목인지)이고, 값이 필요하면 section 을 지정합니다 — 화면 하나를 만들 때는 보통 spacing·typography 두 섹션이면 충분합니다(핵심 기반 둘). 전부는 section:"all" 이며 약 9.6k토큰입니다. 모든 토큰은 코드 키(key)·xamlKey·role(의미)을 함께 가집니다. colors는 의미별 그룹 객체 { primary(3) · status(3) · accent(11) · neutral(14) } (각 항목 key/value/xamlKey/variable/role, Primary는 #0066FF). weights(굵기 6종 key/value/xamlKey/role), typography(핵심 기반 Typography.Style 19종 — key/fontSize/lineHeight/letterSpacing/xamlSizeKey/xamlLineKey/role), spacing.foundation(핵심 기반 4/8pt 스케일 + 반 칸 6·20 — key/px/rem/xamlKey/usage) + spacing.spacingMap(컴포넌트 prop용 token→px 매핑, px=null은 미확정) + spacing.semantic(관계에 이름을 붙인 층 7종 — tight 4 · betweenText 6 · item 8 · gutter 12(가로) · block 12(세로) · section 16 · group 24. key/px/axis/usage/evidence. 코드에서는 SPACE.item 처럼 쓰고, 관계에 이름이 없으면 SP[n]). state(상호작용 상태 — hoverOverlay 흰색 6% · pressedShift 0.5px(색이 아니라 위치만 밈) · selectedTint primary 22% · disabledOpacity 0.5 · focusWidth 3px · focusColor primaryStrong 50% · focusAlpha 0.5. 당근 Seed 의 4상태 개념틀에 hover 를 더한 것이고 수치는 우리 공용 실측입니다). layout(화면 골격 — frame: 관제 화면 프레임 {width:100%, maxWidth:1920px, aspectRatio:16/9} 를 그대로 펼쳐 쓰는 값 · shell: 타이틀바 40·탭바 32·툴바 44 · designWidth/Height 1920×1080 · readWidth 760. 열 그리드·브레이크포인트는 일부러 없습니다 — 관제 화면은 역할별 고정 폭이고 1920 고정입니다). controlHeight(누를 수 있는 것의 높이 축 4종 24·32·36·40 — key/px/xamlKey/usage. 공용 Button size 축이 이 값을 물려받고, 칩·셀 콤보·요일 토글도 이 축에서 고릅니다. 28·30·44 는 축에 없습니다). icons(Foundation 아이콘 세트 27종 — name/label/usage, 코드에서 <Icon name=.../>로 사용). semantic(시맨틱 토큰 계층 — Wanted 구조 채택, PREVAX 다크값 기본: label(6)·primary(3, Pintel #0066FF 계열)·status(3)·background(4)·line(7)·fill(3)·interaction(2)·inverse(3)·static(2)·material(1)·shadow(4). 각 색상 항목 key/value(다크)/xamlKey/role/semanticLight(라이트 참고값), shadow는 CSS box-shadow 문자열). 더 자세한 표·설명은 get_component(color-primary|color-status|color-accent|color-neutral|typo-style|spacing-style|icon-symbol).',
    inputSchema: {
      type: 'object',
      properties: {
        section: {
          type: 'string',
          description: 'index(기본, 색인) | all(전부 · 약 9.6k토큰) | colors | fontFamily | weights | typography | prose | spacing | controlHeight | layout | state | icons | semantic',
          enum: ['index', 'all', 'colors', 'fontFamily', 'weights', 'typography', 'prose', 'spacing', 'controlHeight', 'layout', 'state', 'icons', 'semantic'],
        },
      },
      additionalProperties: false,
    },
  },
];

/**
 * 도구 어노테이션 — **이 서버의 도구는 전부 읽기 전용입니다.**
 *   레포에 묶인 데이터를 읽거나 계산만 하고, 파일을 쓰거나 바깥을 부르지 않습니다.
 *   ⚠ 말하지 않으면 클라이언트는 안전한 도구도 위험한 도구와 같게 다룹니다(확인 창·자동 승인 정책이
 *     여기를 봅니다). 나중에 쓰기 도구가 생기면 **그 하나만** 다른 값을 갖게 되어 눈에 띕니다.
 *   ⚠ 힌트는 힌트일 뿐 보증이 아닙니다 — 클라이언트가 이 값을 믿고 권한을 넓혀도 되게 하려면
 *     실제로 읽기 전용이어야 합니다. 그래서 값을 10곳에 손으로 적지 않고 한 곳에서 붙입니다.
 */
const READ_ONLY = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };
const TOOL_TITLE = {
  list_components: '공용 항목 목록',
  list_templates: '화면 예시 목록',
  get_component: '공용·화면 문서',
  search_components: '공용 검색',
  search_docs: '지식 검색(문서·공용·화면·용어·토큰)',
  plan_screen: '화면 설계 플랜',
  check_contrast: '색 대비 판정',
  get_xaml_tokens: 'WPF 토큰',
  where_used: '영향 범위(역참조)',
  lookup_term: '기획 용어 사전',
  get_design_tokens: '디자인 토큰',
  audit_code: '토큰 감사(코드 조각)',
};

/**
 * 출력 스키마(스펙 2025-06-18) — 응답의 **모양**을 선언합니다. 선언하면 응답을 text 로만 주지 않고
 *   structuredContent 로도 주게 되어, 받는 쪽이 JSON.parse 로 더듬지 않습니다.
 *
 * ⚠ **required 를 넉넉하게 쓰지 않습니다.** 도구마다 분기가 달라(색인·부분·전부·모르는 section)
 *   한 분기라도 스키마를 어기면 클라이언트가 응답 전체를 버립니다 — 덜 주는 것보다 나쁩니다.
 *   그래서 분기 전부가 공통으로 내는 키에만 required 를 겁니다.
 * ⚠ 오류(isError)는 여기 해당하지 않습니다 — 오류는 구조가 아니라 **읽을 문장**으로 돌려줍니다.
 */
const OUTPUT_SCHEMA = {
  list_components: {
    type: 'object',
    properties: {
      count: { type: 'number', description: '필터 뒤 항목 수' },
      detail: { type: 'string' },
      groups: { type: 'object', description: '그룹 이름 → "id · 이름" 한 줄 목록(요약 모드)' },
      components: { type: 'array', description: '전체 필드(detail:"full")', items: { type: 'object' } },
    },
    required: ['count'],
  },
  list_templates: {
    type: 'object',
    properties: {
      count: { type: 'number' },
      detail: { type: 'string' },
      templates: { type: 'array', description: '요약은 문자열, full 은 객체' },
    },
    required: ['count', 'templates'],
  },
  get_component: {
    type: 'object',
    properties: {
      id: { type: 'string' },
      name: { type: 'string' },
      kind: { type: 'string', description: 'component | template' },
      description: { type: 'string' },
      code: { type: 'string', description: '공용 JSX 소스(있을 때)' },
      sourceFile: { type: 'string' },
      derivedProps: { type: 'array', description: '소스에서 AST 로 뽑은 실제 prop 스펙', items: { type: 'object' } },
      devList: { type: 'array', description: '이 화면을 제품에 만들 때 개발해야 할 것 — 번호 순 한 줄씩(Library 화면 위 목록과 같음)', items: { type: 'string' } },
      interactions: { type: 'array', description: '화면의 동작 규칙(계기·결과·왜)', items: { type: 'object' } },
      screenshot: { type: 'object', description: 'screenshot:true 일 때 — {available, path, url, w, h, capturedAt, stale}. 그림 자체는 content 의 image 항목입니다' },
    },
    required: ['id'],
  },
  search_components: {
    type: 'object',
    properties: {
      query: { type: 'string' }, count: { type: 'number' }, matches: { type: 'array', items: { type: 'object' } },
      ranked: { type: 'boolean', description: 'true 면 부분일치가 0건이라 순위 검색으로 찾은 후보입니다' },
    },
    required: ['count', 'matches'],
  },
  search_docs: {
    type: 'object',
    properties: {
      query: { type: 'string' },
      count: { type: 'number' },
      weak: { type: 'boolean', description: 'true 면 1위도 질의를 절반 남짓밖에 못 덮었습니다 — 없을 수 있습니다' },
      hits: { type: 'array', description: '{kind, id, title, score, coverage, snippet, next}', items: { type: 'object' } },
      ref: { type: 'string', description: 'ref 로 불렀을 때 그 절의 ref' },
      text: { type: 'string', description: 'ref 로 불렀을 때 그 절 전문' },
    },
  },
  plan_screen: {
    type: 'object',
    properties: {
      intent: { type: 'string' },
      startFrom: { type: 'array', description: '출발점으로 삼을 Library 화면', items: { type: 'object' } },
      recommendedComponents: { type: 'array', items: { type: 'object' } },
      nextSteps: { type: 'array', items: { type: 'string' } },
    },
  },
  audit_code: {
    type: 'object',
    properties: {
      summary: { type: 'object', description: '종류별 건수(color · spacing · radius · fontSize · fontWeight) · 토큰으로 바꿀 수 있는 것(fixable)' },
      findings: { type: 'array', description: '줄 · 종류 · 값 · 판정(exact · near · offScale) · 제안', items: { type: 'object' } },
    },
    required: ['summary', 'findings'],
  },
  check_contrast: {
    type: 'object',
    properties: {
      ratio: { type: 'number', description: '1~21' },
      passes: { type: 'object', description: 'AA · AAA · AA_large' },
      recommendation: { type: 'string' },
    },
    required: ['ratio', 'passes'],
  },
  get_xaml_tokens: {
    type: 'object',
    properties: {
      section: { type: 'string' },
      available: { type: 'array', description: '고를 수 있는 섹션(색인·모르는 section 일 때)', items: { type: 'string' } },
      xaml: { type: 'string', description: 'ResourceDictionary 조각' },
      notPortable: { type: 'array', items: { type: 'string' } },
      error: { type: 'string' },
    },
  },
  where_used: {
    type: 'object',
    properties: {
      count: { type: 'number' },
      screens: { type: 'array', items: { type: 'object' } },
      tokens: { type: 'array', description: 'screen 인자로 물었을 때', items: { type: 'string' } },
      components: { type: 'array', items: { type: 'string' } },
      similar: { type: 'array', description: '못 찾았을 때 비슷한 표기', items: { type: 'string' } },
    },
  },
  lookup_term: {
    type: 'object',
    properties: {
      count: { type: 'number' },
      terms: { type: 'array', description: '색인(문자열) 또는 전문(객체)' },
      matches: { type: 'array', items: { type: 'object' } },
      hint: { type: 'string' },
    },
    required: ['count'],
  },
  get_design_tokens: {
    type: 'object',
    properties: {
      section: { type: 'string' },
      sections: { type: 'array', description: '색인일 때 "이름 · n항목"', items: { type: 'string' } },
      available: { type: 'array', items: { type: 'string' } },
      error: { type: 'string' },
    },
  },
};

for (const t of TOOLS) {
  t.annotations = { title: TOOL_TITLE[t.name] || t.name, ...READ_ONLY };
  if (OUTPUT_SCHEMA[t.name]) t.outputSchema = OUTPUT_SCHEMA[t.name];
}

export function textResult(obj) {
  const text = typeof obj === 'string' ? obj : JSON.stringify(obj, null, 2);
  // ⚠ text 를 **없애지 않습니다.** structuredContent 는 2025-06-18 에 생긴 자리라 모르는 클라이언트가
  //   있고, 그쪽에는 빈 응답으로 보입니다. 스펙도 둘을 함께 내라고 합니다.
  if (typeof obj === 'string') return { content: [{ type: 'text', text }] };
  return { content: [{ type: 'text', text }], structuredContent: obj };
}

/**
 * 못 찾았을 때의 **근접 후보** — 오류가 "없습니다"로 끝나면 부르는 쪽은 이름만 바꿔 가며 다시 부릅니다.
 *   ⚠ 정확도보다 **다음 수가 보이는 것**이 중요합니다. 없으면 빈 목록을 주고, 그때는 문구가
 *     search_components 로 보냅니다.
 */
function nearComponents(args, n = 5) {
  const q = String(args.name || args.id || '').toLowerCase().replace(/\s+/g, '');
  if (q.length < 2) return [];
  const label = (e) => `${e.id} · ${e.name}`;
  const entries = allComponentEntries();
  const hay = (e) => [e.id, e.name, ...((DOCS[e.id] || {}).aliases || [])].join(' ').toLowerCase().replace(/\s+/g, '');
  const hit = entries.filter((e) => hay(e).includes(q));
  if (hit.length) return hit.slice(0, n).map(label);
  // 부분도 안 걸리면 **앞 두 글자**로 넓힙니다(오타·어미 차이).
  const loose = entries.filter((e) => hay(e).includes(q.slice(0, 2)));
  return loose.slice(0, n).map(label);
}

/**
 * 토큰 감사(audit_code) — Penpot MCP 글의 「가장 실용적인 쓰임은 생성이 아니라 감사」(토큰 목록 → 거의 같은 값 · 축 밖 값 표시 → 토큰 제안).
 *   레포 안 검사(check:tokens · check:spacing · check:radius)가 하는 일을 **레포 밖 에이전트**도 코드 조각으로 받게 합니다.
 *   ⚠ 정규식 근사입니다 — 변수 · 계산 값 · className CSS 는 안 봅니다(응답 note 에 적음). 정본 판정은 레포 검사입니다.
 *   ⚠ **레포 검사의 사본입니다** — 색 판정(토큰 색 인덱스 · 거리 · 알파)은 레포 검사와 같은 모듈(src/data/color-index.js)에서 읽고,
 *     한쪽을 바꾼 턴에는 같은 표본(SEM 알파 · rgba · 음수 · 1px)을 양쪽에 돌려 결과가 같은지 eval 로 남깁니다(코치 K-28).
 */
function auditCode(code) {
  const spPx = SPACING.map((s) => s.px);
  const rPx = Object.entries(TK_R).filter(([k]) => k !== 'full').map(([k]) => Number(k));
  const fsMap = new Map();
  for (const [k, v] of Object.entries(TK_TYPE)) { const n = parseFloat(v.fontSize); if (!fsMap.has(n)) fsMap.set(n, []); fsMap.get(n).push(`TYPE.${k}`); }
  const wMap = new Map(WEIGHTS.map((w) => [w.value, `W.${w.key}`]));
  const near = (arr, v) => { const lo = [...arr].filter((x) => x < v).pop(); const hi = arr.find((x) => x > v); return [lo, hi].filter((x) => x != null); };
  const findings = [];
  const lines = String(code).split(/\r?\n/);
  lines.forEach((line, i) => {
    const ln = i + 1;
    if (/^\s*(\/\/|\*|\/\*)/.test(line)) return;   // 주석 줄은 건너뜀
    for (const m of line.matchAll(/#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{4}|[0-9a-fA-F]{3})\b|rgba?\([^)]*\)/g)) {
      const raw = m[0];
      const p = parseColor(raw); if (!p) continue;
      // XAML · HTML 속성 자리(Background="#…" · Value="#…") — 화면이 문자열로 만드는 WPF 미리보기 등. check:tokens 는 AST 로 style 리터럴만 봐 이 자리를 건너뜁니다.
      //   그 자리도 규칙 위반이지만 고칠 이름이 다릅니다(XAML 은 StaticResource 키) — 따로 분류해 셉니다.
      if (/[A-Za-z]+="$/.test(line.slice(0, m.index))) { findings.push({ line: ln, kind: 'color', context: 'xaml', value: raw, verdict: COLOR_INDEX_ALL.has(normColor(raw)) ? 'exact' : 'offScale', suggest: ['get_xaml_tokens({section:"colors"})'], hint: 'XAML 속성 — hex 대신 {StaticResource Pintel.Color.*} 키로(CSS #RRGGBBAA → XAML #AARRGGBB 주의)' }); continue; }
      const exact = COLOR_INDEX_ALL.get(normColor(raw));
      if (exact) { findings.push({ line: ln, kind: 'color', value: raw, verdict: 'exact', suggest: exact.slice(0, 3), hint: '같은 값 토큰이 있습니다 — 하드코딩 대신 토큰 이름으로(check:tokens --strict 위반)' }); continue; }
      const best = nearestToken(raw);
      const isWB = p.a < 1 && (p.rgb.every((x) => x >= 250) || p.rgb.every((x) => x <= 5));
      if (isWB) { findings.push({ line: ln, kind: 'color', value: raw, verdict: 'offScale', suggest: [p.rgb[0] > 128 ? 'hexA(SEM.static.white, a)' : 'hexA(SEM.static.black, a)'], hint: '흰 · 검정 알파 오버레이 — 아직 축이 없습니다(hover · pressed 만 STATE 토큰). 면 구분이면 SEM.fill · SEM.line 을 먼저 보세요' }); continue; }
      if (best && best.d <= 16) findings.push({ line: ln, kind: 'color', value: raw, verdict: 'near', suggest: [best.name], hint: `거의 같은 색(${best.name} ${best.value} · RGB 거리 ${best.d}${p.a < 1 ? ' · 알파 토큰 우선' : ''}) — 같은 뜻이면 토큰으로 합치세요` });
      else findings.push({ line: ln, kind: 'color', value: raw, verdict: 'offScale', suggest: best ? [best.name] : [], hint: '팔레트에 가까운 색이 없습니다 — 새 색이 정말 필요한지 get_design_tokens({section:"semantic"}) 으로 먼저 확인' });
    }
    const pxList = (raw) => [...String(raw).matchAll(/(-?\d+(?:\.\d+)?)px/g)].map((x) => Number(x[1]));
    const valOf = (rest) => { const q = rest.match(/^\s*(['"`])([^'"`]*)\1/); if (q) return q[2]; const n = rest.match(/^\s*(-?\d+(?:\.\d+)?)(?![\w.])/); return n ? `${n[1]}px` : null; };
    for (const m of line.matchAll(/\b(padding|margin|gap|rowGap|columnGap)(Top|Right|Bottom|Left|Inline|Block)?\s*:/g)) {
      const v = valOf(line.slice(m.index + m[0].length)); if (!v) continue;
      for (const px of pxList(v)) {
        const a = Math.abs(px); if (a === 0) continue;
        if (spPx.includes(a)) findings.push({ line: ln, kind: 'spacing', value: `${px}px`, verdict: 'exact', suggest: [`SP[${a}]`], hint: px < 0 ? '축 안 값 — 음수 margin 은 템플릿으로 부호를 붙입니다: `calc(-1 * ${SP[n]})`(문자열 그대로 붙이면 잘못된 CSS 라 조용히 사라짐)' : a === 1 ? '1px — 광학 보정일 수 있습니다(check:spacing 도 따로 표시) · 간격이면 SP[2]' : '축 안 값 — raw px 대신 SP 토큰으로(관계에 이름이 있으면 SPACE.*)' });
        else findings.push({ line: ln, kind: 'spacing', value: `${px}px`, verdict: 'offScale', suggest: near(spPx, a).map((x) => `SP[${x}]`), hint: '간격 축(SP 19단) 밖 값 — 가까운 단계로' });
      }
    }
    for (const m of line.matchAll(/\bborderRadius\s*:/g)) {
      const v = valOf(line.slice(m.index + m[0].length)); if (!v) continue;
      for (const px of pxList(v)) {
        if (rPx.includes(px)) findings.push({ line: ln, kind: 'radius', value: `${px}px`, verdict: 'exact', suggest: [`R[${px}]`], hint: '축 안 값 — R 토큰으로' });
        else if (px >= 999) findings.push({ line: ln, kind: 'radius', value: `${px}px`, verdict: 'exact', suggest: ['R.full'], hint: '알약 — R.full' });
        else findings.push({ line: ln, kind: 'radius', value: `${px}px`, verdict: 'offScale', suggest: near(rPx, px).map((x) => `R[${x}]`), hint: '모서리 축 밖 값' });
      }
    }
    for (const m of line.matchAll(/\bfontSize\s*:/g)) {
      const v = valOf(line.slice(m.index + m[0].length)); if (!v) continue;
      for (const px of pxList(v)) {
        const hit = fsMap.get(px);
        if (hit) findings.push({ line: ln, kind: 'fontSize', value: `${px}px`, verdict: 'exact', suggest: hit.slice(0, 3), hint: '글자 크기만 따로 적지 말고 TYPE 스타일을 펼치세요(...TYPE.x — 줄높이 · 자간까지 함께)' });
        else findings.push({ line: ln, kind: 'fontSize', value: `${px}px`, verdict: 'offScale', suggest: near([...fsMap.keys()].sort((a, b) => a - b), px).flatMap((x) => fsMap.get(x).slice(0, 1)), hint: '타이포 스케일에 없는 크기' });
      }
    }
    for (const m of line.matchAll(/\bfontWeight\s*:\s*['"]?(\d{3})\b/g)) {
      const w = Number(m[1]);
      findings.push({ line: ln, kind: 'fontWeight', value: String(w), verdict: wMap.has(w) ? 'exact' : 'offScale', suggest: wMap.has(w) ? [wMap.get(w)] : [...wMap.values()], hint: wMap.has(w) ? '숫자 대신 W 토큰으로' : '굵기 축 밖 값' });
    }
  });
  const kinds = ['color', 'spacing', 'radius', 'fontSize', 'fontWeight'];
  const summary = Object.fromEntries(kinds.map((k) => [k, findings.filter((f) => f.kind === k).length]));
  summary.total = findings.length;
  summary.xaml = findings.filter((f) => f.context === 'xaml').length;
  summary.fixable = findings.filter((f) => f.verdict === 'exact').length;
  summary.near = findings.filter((f) => f.verdict === 'near').length;
  summary.offScale = findings.filter((f) => f.verdict === 'offScale').length;
  const MAX = 80;
  return {
    summary,
    findings: findings.slice(0, MAX),
    truncated: findings.length > MAX ? findings.length - MAX : 0,
    note: '정규식 근사 — 변수로 계산한 값 · className CSS · 템플릿 안 변수(${SP[8]} 등)는 판정하지 않습니다(토큰을 쓴 자리는 정상이라 안 나옴). hsl() · boxShadow(그림자 축은 check:shadow)도 보지 않습니다. 숫자만 쓴 간격(padding: 8)은 여기서만 셉니다(check:spacing 은 따옴표 값만). exact = 같은 값 토큰이 있음(바꾸기만 하면 됨) · near = 거의 같은 색(같은 뜻이면 합침) · offScale = 축 밖(가까운 단계 제안).',
    next: findings.length ? '값을 고르기 전에 get_design_tokens({section:"spacing"}) · ({section:"typography"}) · ({section:"semantic"}) 로 역할을 확인하세요. 색 조합은 check_contrast.' : '토큰 밖 값을 찾지 못했습니다.',
  };
}

/**
 * where_used 의 인자 고르기 — 「이 값이 토큰인가 · 화면 id 인가 · 컴포넌트인가」를 **정본 색인 키로** 정합니다.
 *   CLI(mcp/cli.mjs)가 이것만 부릅니다 — 처음 CLI 는 접두사 정규식을 따로 들고 있어 LAYOUT · STATE 가 빠졌고,
 *   `where LAYOUT.frame` 이 컴포넌트로 가 0 을 냈습니다(MCP 직접 호출은 70 · 코치 K-31). 「바꿔도 된다」로 읽히는 0 이라 위험한 오답입니다.
 *   색인에 없는 값은 표기에 . · [ 가 있으면 토큰(도구가 비슷한 토큰을 제안), 아니면 컴포넌트.
 */
export function whereArgsOf(q) {
  const v = String(q || '');
  if (USAGE_BY_TOKEN[v]) return { token: v };
  if (USAGE_BY_SCREEN[v]) return { screen: v };
  if (USAGE_BY_COMPONENT[v]) return { component: v };
  return /[.[]/.test(v) ? { token: v } : { component: v };
}

export function callTool(name, args = {}) {
  switch (name) {
    case 'list_components': {
      // ⚠ **기본은 요약입니다.** 전에는 인자가 없어 전부 아니면 전무였고, 한 번 부르면 35KB(≈9k토큰)가
      //   통째로 들어왔습니다 — 목록을 훑으려던 것뿐인데 컨텍스트 한 칸을 크게 먹습니다.
      //   요약은 한 줄 문자열입니다: 응답은 JSON.stringify(_, null, 2) 로 나가므로 **객체 하나당 줄바꿈·들여쓰기가
      //   붙습니다** — 같은 내용이라도 배열 안의 문자열이 객체보다 3배 가볍습니다.
      // ⚠ count·components 키는 **그대로 둡니다** — verify:deploy 가 그 둘로 살아 있는지 봅니다.
      const detail = String(args.detail || 'summary');
      const kind = args.kind ? String(args.kind) : null;
      const group = args.group ? String(args.group).toLowerCase() : null;
      let components = allComponentEntries();
      if (kind) components = components.filter((e) => e.kind === kind);
      if (group) components = components.filter((e) => String(e.group).toLowerCase().includes(group));
      if (detail === 'full') return textResult({ count: components.length, detail, components });
      const byGroup = new Map();
      for (const e of components) {
        if (!byGroup.has(e.group)) byGroup.set(e.group, []);
        byGroup.get(e.group).push(`${e.id} · ${e.name}${e.kind === 'template' ? ' · 화면' : ''}${e.documented ? '' : ' · 문서없음'}`);
      }
      return textResult({
        count: components.length,
        detail,
        filter: { kind: kind || null, group: group || null },
        groups: Object.fromEntries(byGroup),
        next: '자세한 문서는 get_component({id}) · 키워드 검색은 search_components({query}) · 이 목록의 전체 필드는 list_components({detail:"full"}).',
      });
    }
    case 'get_component': {
      const found = findComponent(args);
      if (!found) {
        const near = nearComponents(args);
        return {
          ...textResult([
            `컴포넌트를 찾을 수 없습니다: ${JSON.stringify(args)}`,
            near.length ? `근접 후보 — ${near.join(' / ')}` : '근접 후보 없음.',
            near.length
              ? '다음: get_component({id:"<위 id>"}) 로 부르세요. 역할만 알고 이름을 모르면 search_components({query:"<역할>"}) · plan_screen({intent:"<만들 것>"}).'
              : '다음: search_components({query:"<역할>"}) 로 역할 기반 후보를 찾거나, 기획서 말투라면 lookup_term({term:"<그 말>"}) 으로 어휘를 먼저 맞추세요.',
          ].join('\n')),
          isError: true,
        };
      }
      // derivedProps: 공용 소스(src/ds/*.jsx)에서 AST로 추출한 실제 prop 스펙(이름·타입·기본값).
      // 손으로 쓴 doc.properties 와 달리 소스에서 뽑습니다 — 일치는 빌드(prebuild) · check:props 가 강제합니다(그 사이엔 낡을 수 있어 2026-11-04 검사를 더함). 공용 코드가 있는 컴포넌트만 포함.
      const derived = COMPONENT_PROPS[found.id];
      // 화면 코드는 조각으로(codePages 머리말) — 조각이 하나면 전처럼 code 전문입니다.
      const pages = found.doc.kind === 'template' && found.doc.code ? codePages(found.doc.code) : null;
      const part = pages ? Math.max(1, Math.min(pages.length, Number(args.codePart) || 1)) : null;
      const paged = pages && pages.length > 1;
      const pruned = (TEMPLATE_CODE[found.id] || {}).pruned;
      return textResult({
        id: found.id,
        ...(isDraft(found.id) ? { draft: true, warning: DRAFT_WARNING } : {}),
        ...(BRAND_LOOK.test(found.id) ? { warning: BRAND_WARNING } : {}),
        ...found.doc,
        ...(paged ? { code: pages[part - 1], codePart: part, codeParts: pages.length, codeNote: `코드가 길어 ${pages.length}조각으로 나눴습니다(지금 ${part}번째). 나머지는 get_component({id:"${found.id}", codePart:n}) — 한 조각만 보고 화면 전체라고 판단하지 마세요.` } : {}),
        ...(pruned ? { prunedNote: `원본 화면 코드에서 승인 전 시안 분기(${pruned.join(' · ')})를 걷어 냈습니다 — 같은 함수를 시안들과 공유합니다. 여기 없는 모양(3D 지도 · 카메라 그림 등)은 시안이라 옮기지 마세요.` } : {}),
        ...(derived ? { derivedProps: derived.props, derivedFrom: derived.file } : {}),
        ...(args.screenshot ? { screenshot: screenshotInfo(found.id) } : {}),
      });
    }
    case 'search_components': {
      const q = String(args.query || '').toLowerCase();
      const qn = q.replace(/\s+/g, '');
      const matches = allComponentEntries().filter((e) => {
        const d = DOCS[e.id] || {};
        const hay = [e.name, d.description, d.overview, d.usage, ...(d.aliases || [])]
          .filter(Boolean).join(' \n ').toLowerCase();
        // 원문 + 공백 제거본 둘 다로 대조(띄어쓰기 차이 흡수)
        return hay.includes(q) || hay.replace(/\s+/g, '').includes(qn);
      }).map((e) => ({ id: e.id, name: e.name, group: e.group, kind: e.kind, description: (DOCS[e.id] || {}).description, aliases: (DOCS[e.id] || {}).aliases }));
      if (matches.length) return textResult({ query: args.query, count: matches.length, matches });
      // 부분일치 0건이면 **순위 검색으로 한 번 더** 봅니다 — 「Push badge 이것도 진행해줘」처럼 이름이 문장 안에
      //   있으면 질의 전체가 어느 문서에도 통째로 들어 있지 않아 0건이었습니다(실제 지시 29개 중 27개).
      //   ⚠ 약한 결과는 싣지 않습니다(weak) — 없는 것에 비슷한 것을 주면 그걸로 대체합니다.
      const r = searchKnowledge(args.query, { kinds: ['component', 'screen'], limit: 5 });
      if (r.weak || !r.hits.length) {
        return textResult({
          query: args.query, count: 0, matches: [],
          hint: '맞는 공용이 없습니다. 규칙·이유를 묻는 말이면 search_docs, 기획서 말투면 lookup_term, 만들 화면을 말할 수 있으면 plan_screen 으로 확인하세요 — 비슷한 것으로 대체하지 마세요.',
        });
      }
      const ranked = r.hits.map((h) => {
        const e = allComponentEntries().find((x) => x.id === h.id);
        return { id: h.id, name: h.title, ...(e ? { group: e.group } : {}), kind: h.kind === 'screen' ? 'template' : 'component', description: (DOCS[h.id] || {}).description, score: h.score, snippet: h.snippet };
      });
      return textResult({
        query: args.query, count: ranked.length, ranked: true, matches: ranked,
        note: '부분일치 0건 — 문장 속 이름·설명을 순위로 찾은 후보입니다(1위부터). 고른 뒤 get_component(id) 로 실제 API 를 받으세요.',
      });
    }
    case 'search_docs': {
      // ref 로 부르면 그 절 전문 — RAG 의 「가져오기」 단계입니다. 목록에서 고른 것만 전문을 받게 합니다.
      if (args.ref) {
        const c = DOCS_CHUNKS.find((x) => x.ref === String(args.ref));
        if (!c) {
          const near = DOCS_CHUNKS.filter((x) => x.file === String(args.ref).split('#')[0]).slice(0, 8).map((x) => x.ref);
          return {
            ...textResult([
              `문서 절을 찾지 못했습니다: ${args.ref}`,
              near.length ? `같은 파일의 절: ${near.join(' · ')}` : 'ref 는 search_docs({query}) 결과의 id 를 그대로 넣으세요.',
            ].join('\n')),
            isError: true,
          };
        }
        return textResult({ ref: c.ref, file: c.file, doc: c.doc, heading: c.heading, text: c.text });
      }
      const query = String(args.query || '').trim();
      if (!query) {
        return {
          ...textResult('query 또는 ref 가 필요합니다. 예: search_docs({query:"그림자 써도 돼?"}) · 결과의 문서 절 전문은 search_docs({ref:"<결과 id>"}).'),
          isError: true,
        };
      }
      const limit = Math.max(1, Math.min(20, Number(args.limit) || 8));
      const kinds = args.kind ? [String(args.kind)] : null;
      const r = searchKnowledge(query, { kinds, limit });
      return textResult({
        query, count: r.hits.length, weak: r.weak, hits: r.hits,
        ...(r.weak ? { hint: '확신이 낮습니다 — 찾는 것이 이 시스템에 없을 수 있습니다. 기획서 말이면 lookup_term, 화면이면 plan_screen 으로 확인하고, 비슷한 결과로 대체하지 마세요.' } : {}),
      });
    }
    case 'list_templates': {
      // ⚠ 목록에는 동작을 **통째로 싣지 않고 개수만** 냅니다 — 59화면 × 6항목이면 목록이
      //   본문보다 길어져 훑을 수가 없습니다. 자세한 것은 get_component 로 받으세요.
      // ⚠ **설명까지 다 실으면 42KB(≈11k토큰)입니다.** 그래서 기본은 한 줄 요약이고,
      //   설명 전문이 필요하면 detail:'full' 입니다(그 무게를 **부르는 쪽이 고르게** 합니다).
      const detail = String(args.detail || 'summary');
      const q = args.query ? String(args.query).toLowerCase().replace(/\s+/g, '') : null;
      const hit = (id, m) => !q || [id, m.title, m.description, ...(m.uses || [])]
        .filter(Boolean).join(' ').toLowerCase().replace(/\s+/g, '').includes(q);
      // 승인 전 시안은 기본으로 빼고 몇 개 뺐는지만 말합니다(isDraft 머리말).
      const matched = Object.entries(LIBRARY_TEMPLATES).filter(([id, m]) => hit(id, m));
      const rows = args.includeDrafts ? matched : matched.filter(([id]) => !isDraft(id));
      const hiddenDrafts = matched.length - rows.length;
      const draftNote = hiddenDrafts ? { draftsHidden: hiddenDrafts, draftNote: `승인 전 시안 ${hiddenDrafts}개는 뺐습니다(제품에 옮기지 않음). 보려면 includeDrafts:true.` } : {};
      if (detail === 'full') {
        const templates = rows.map(([id, m]) => ({
          id, title: m.title, description: m.description, uses: m.uses,
          ...(m.devList?.length ? { devList: m.devList.length } : {}),
          ...(m.interactions?.length ? { interactions: m.interactions.length } : {}),
        }));
        return textResult({ count: templates.length, detail, query: args.query || null, ...draftNote, templates });
      }
      const templates = rows.map(([id, m]) => `${id} · ${m.title} · 공용 ${(m.uses || []).length}종${m.devList?.length ? ` · 개발 ${m.devList.length}건` : ''}${m.interactions?.length ? ` · 동작 ${m.interactions.length}건` : ''}`);
      return textResult({
        count: templates.length,
        detail,
        query: args.query || null,
        ...draftNote,
        templates,
        next: '화면 하나의 설명·동작·JSX 소스는 get_component({id}) · 설명 전문 목록은 list_templates({detail:"full"}).',
      });
    }
    case 'plan_screen':
      return textResult(planScreen(args));
    case 'get_xaml_tokens': {
      // ⚠ **인자 없이 부르면 색인입니다**(전에는 전부라 95KB·≈24.4k토큰이 한 번에 들어왔습니다).
      //   전부가 필요하면 section:'all' 이고, 그 무게를 부르는 쪽이 알고 고르게 됩니다.
      //   ⚠ 색인도 available 을 냅니다 — verify:deploy 가 **섹션 목록을 도구에서 받아** 전수 호출하기 때문입니다.
      const section = args.section === undefined ? 'index' : String(args.section);
      const lines = XAML_TOKENS.split('\n');
      // 섹션은 생성물의 주석 헤더로 구분된다(생성기와 같은 어휘).
      //   ⚠ 이 목록은 생성물이 늘어날 때 **함께 늘려야 합니다.** 5종뿐이던 시절에
      //     새로 생긴 radius·icons·button 을 부르면 정규식이 undefined 라 서버가 죽었습니다
      //     ("Cannot read properties of undefined"). 모르는 섹션은 이제 목록을 돌려줍니다.
      const HEADERS = /^\s*<!-- (Primary|Status|Accent|Neutral|Semantic\.|Typography|Weights|Spacing|Radius|Control height|State|Layout|Layer|Motion|Icon|Button|Event severity)/;
      const MARK = {
        colors: /^\s*<!-- (Primary|Status|Accent|Neutral|Semantic\.(background|fill|interaction|inverse|label|line|material|primary|static|status))/,
        typography: /^\s*<!-- Typography/,
        weights: /^\s*<!-- Weights/,
        spacing: /^\s*<!-- Spacing/,
        radius: /^\s*<!-- Radius/,
        shadow: /^\s*<!-- Semantic\.shadow/,
        state: /^\s*<!-- State/,
        controlHeight: /^\s*<!-- Control height/,
        layout: /^\s*<!-- Layout/,
        layers: /^\s*<!-- Layer/,
        motion: /^\s*<!-- Motion/,
        icons: /^\s*<!-- Icon/,
        button: /^\s*<!-- Button/,
        eventSeverity: /^\s*<!-- Event severity/,
      };
      // 이식 불가 목록 — 생성물 하단 주석이 공용입니다.
      //   ⚠ 전에는 이유를 정규식 화이트리스트(LetterSpacing·Shadow)로 걸렀는데 **새 이유가 생기면
      //     조용히 빠집니다.** 그림자가 이식 가능해지고 합성 아이콘 3건이 생겼는데 못 세었습니다.
      const npStart = lines.findIndex((l) => l.includes('생성하지 않은 항목'));
      const npRest = npStart < 0 ? [] : lines.slice(npStart + 1);
      const npEnd = npRest.findIndex((l) => l.trim() === '-->');
      const notPortable = (npEnd < 0 ? [] : npRest.slice(0, npEnd)).map((l) => l.trim()).filter(Boolean);
      if (section === 'index') {
        return textResult({
          section: 'index',
          file: 'xaml/PintelTokens.generated.xaml',
          note: '기본은 색인입니다 — 필요한 섹션만 부르세요. 전부는 get_xaml_tokens({section:"all"}) 이고 95KB(≈24.4k토큰)입니다.',
          available: ['all', ...Object.keys(MARK)],
          notPortable: notPortable.length ? notPortable : undefined,
          next: 'get_xaml_tokens({section:"colors"}) 처럼 부르고, 받은 키를 {StaticResource <xamlKey>} 로 참조하세요.',
        });
      }
      let body = XAML_TOKENS;
      if (section !== 'all') {
        const want = MARK[section];
        if (!want) {
          return textResult({ error: `모르는 section: "${section}"`, available: ['all', ...Object.keys(MARK)] });
        }
        const out = [];
        let on = false;
        for (const l of lines) {
          if (HEADERS.test(l)) on = want.test(l);
          if (on) out.push(l);
        }
        body = out.join('\n');
      }
      return textResult({
        section,
        file: 'xaml/PintelTokens.generated.xaml',
        source: 'src/data/tokens.js (단일 출처) — 직접 수정 금지, npm run gen:xaml 로 재생성',
        usage: '<ResourceDictionary Source="pack://application:,,,/PREVAXCommon;component/Themes/PintelTokens.generated.xaml"/> 로 머지 후 {StaticResource <xamlKey>} 로 참조',
        conversions: {
          color: 'CSS #RRGGBBAA → XAML #AARRGGBB (알파가 앞으로 이동)',
          size: 'px → DIP 1:1 (96dpi 기준 동일)',
        },
        notPortable: notPortable.length ? notPortable : undefined,
        xaml: body,
      });
    }
    case 'where_used': {
      const { token, component, screen } = args || {};
      const withTitles = (ids) => ids.map((id) => ({ id, title: (LIBRARY_TEMPLATES[id] || {}).title || null }));
      if (token) {
        const ids = USAGE_BY_TOKEN[token];
        if (!ids) {
          const near = Object.keys(USAGE_BY_TOKEN).filter((k) => k.toLowerCase().includes(String(token).toLowerCase())).slice(0, 10);
          return textResult({ token, count: 0, screens: [], hint: '이 토큰을 쓰는 화면이 없습니다(또는 표기가 다릅니다).', similar: near });
        }
        return textResult({ token, count: ids.length, screens: withTitles(ids), note: '이 토큰 값을 바꾸면 위 화면을 모두 검수해야 합니다.' });
      }
      if (component) {
        const ids = USAGE_BY_COMPONENT[component];
        if (!ids) {
          const near = Object.keys(USAGE_BY_COMPONENT).filter((k) => k.toLowerCase().includes(String(component).toLowerCase())).slice(0, 10);
          return textResult({ component, count: 0, screens: [], hint: '이 컴포넌트를 쓰는 화면이 없습니다.', similar: near });
        }
        return textResult({ component, count: ids.length, screens: withTitles(ids) });
      }
      if (screen) {
        const e = USAGE_BY_SCREEN[screen];
        if (!e) {
          const near = Object.keys(USAGE_BY_SCREEN).filter((k) => k.includes(String(screen).replace(/^library-/, ''))).slice(0, 5);
          return {
            ...textResult([
              `화면을 찾을 수 없습니다: ${screen}`,
              near.length ? `근접 id — ${near.join(' / ')}` : '근접 id 없음.',
              '다음: list_templates({query:"<제목 일부>"}) 로 id 를 먼저 찾으세요.',
            ].join('\n')),
            isError: true,
          };
        }
        return textResult({ screen, title: (LIBRARY_TEMPLATES[screen] || {}).title || null, tokens: e.tokens, components: e.components });
      }
      const topT = Object.entries(USAGE_BY_TOKEN).slice(0, 15).map(([k, v]) => ({ token: k, screens: v.length }));
      const topC = Object.entries(USAGE_BY_COMPONENT).slice(0, 15).map(([k, v]) => ({ component: k, screens: v.length }));
      return textResult({
        totals: { tokens: Object.keys(USAGE_BY_TOKEN).length, components: Object.keys(USAGE_BY_COMPONENT).length, screens: Object.keys(USAGE_BY_SCREEN).length },
        topTokens: topT, topComponents: topC,
        note: 'token / component / screen 인자로 구체적인 영향 범위를 조회하세요.',
      });
    }
    case 'lookup_term': {
      const q = String(args.term || '').trim();
      const shape = (t) => ({
        term: t.term, meaning: t.meaning, kind: t.kind, aliases: t.aliases, maps: t.maps,
        source: t.source, ...(t.note ? { note: t.note } : {}),
        screens: (t.maps || []).map((id) => ({ id, name: (DOCS[id] || {}).name || null, kind: (DOCS[id] || {}).kind || null })),
      });
      // ⚠ 용어를 생략하면 전에는 **사전 전문 42KB(≈10.7k토큰)** 였습니다. 어휘를 맞추려고 부른 것뿐인데
      //   정의·근거·매핑까지 다 들어왔습니다. 기본은 한 줄 색인이고 전문은 detail:'full' 입니다.
      // ⚠ maps 가 빈 용어는 색인에서도 **공용 없음**을 그대로 말합니다 — 여기서 지우면
      //   "없다"가 안 보여 비슷한 화면으로 대체하게 됩니다.
      const detail = String(args.detail || 'summary');
      if (!q && detail === 'full') return textResult({ count: PLAN_TERMS.length, detail, terms: PLAN_TERMS.map(shape) });
      if (!q) {
        return textResult({
          count: PLAN_TERMS.length,
          detail,
          terms: PLAN_TERMS.map((t) => `${t.term} · ${t.kind} · ${(t.maps || []).length ? `공용 ${t.maps.length}건` : '공용 없음'}`),
          next: '뜻·근거·공용 매핑은 lookup_term({term:"<용어>"}) · 사전 전문은 lookup_term({detail:"full"}).',
        });
      }
      // 용어·별칭이 질의에 들어 있거나(문장을 그대로 던져도 걸리게) 질의가 용어의 한 낱말이면 매칭.
      //   양쪽 다 **낱말 시작 자리**에서만 봅니다(termHit) — "모달"을 물었을 때 "멀티모달"이 딸려 오지 않게.
      const hits = PLAN_TERMS.filter((t) => [t.term, ...(t.aliases || [])].some((w) => termHit(q, w) || termHit(w, q)));
      if (hits.length === 0) {
        return textResult({
          term: q, count: 0, matches: [],
          hint: '사전에 없는 말입니다. 기획서에 정의가 있으면 src/data/plan-terms.js 에 추가하세요. 뜻을 추측해 화면을 만들지 마세요 — search_components 나 plan_screen 으로 역할 기반 후보를 먼저 찾으세요.',
        });
      }
      return textResult({ term: q, count: hits.length, matches: hits.map(shape) });
    }
    case 'audit_code': {
      const code = typeof args.code === 'string' ? args.code : '';
      if (!code.trim()) return { ...textResult('code 가 비었습니다. 점검할 JSX · CSS 코드를 문자열로 넣으세요(예: audit_code({code:"<div style={{ padding: \'7px\', color: \'#0066ff\' }} />"})).'), isError: true };
      if (code.length > 40000) return { ...textResult(`code 가 너무 깁니다(${code.length}자 · 최대 40,000자). 파일을 나눠 부르세요.`), isError: true };
      return textResult(auditCode(code));
    }
    case 'check_contrast': {
      const { foreground, background, large = false } = args || {};
      const ratio = contrastRatio(foreground, background);
      if (ratio == null) {
        return {
          ...textResult([
            `색상 hex를 해석할 수 없습니다: foreground=${foreground}, background=${background}`,
            '형식은 #RRGGBB 또는 #RGB 입니다(알파가 붙은 #RRGGBBAA 는 배경과 합성된 뒤의 색을 넣으세요).',
            '다음: 토큰 값이 필요하면 get_design_tokens({section:"colors"}) · ({section:"semantic"}) 으로 받아 그 value 를 넣으세요.',
          ].join('\n')),
          isError: true,
        };
      }
      const lvl = wcagLevel(ratio, { large });
      return textResult({
        foreground, background, large,
        ratio: lvl.ratio,
        passes: { AA: lvl.aa, AAA: lvl.aaa, AA_large: lvl.aaLarge },
        recommendation: lvl.aa
          ? 'AA 통과'
          : (lvl.aaLarge ? 'AA 미달 — 큰 텍스트에만 사용 가능. 일반 텍스트면 전경색을 밝게 조정하세요.' : 'AA 미달 — 대비가 낮습니다. 전경색을 밝게 하거나 배경을 어둡게 조정하세요.'),
      });
    }
    case 'get_design_tokens': {
      // ⚠ **기본이 전부가 아니라 색인입니다.** 전부는 37KB(≈9.6k토큰)이고, 화면 하나를 만들 때
      //   그 전부가 필요한 적은 없었습니다. 옆 도구 get_xaml_tokens 는 처음부터 section 으로
      //   잘라 줬는데 웹 쪽만 전부 아니면 전무였습니다 — 같은 토큰인데 손잡이만 없던 것입니다.
      // ⚠ 색인은 **무엇이 있는지와 다음에 뭘 부를지**를 반드시 함께 냅니다. 그러지 않으면
      //   "조용히 덜 주는" 것이 되어, 덜 받은 줄 모르고 값을 지어내게 됩니다.
      const all = designTokens();
      const section = args.section === undefined ? 'index' : String(args.section);
      if (section === 'all') return textResult({ section, ...all });
      if (section !== 'index') {
        if (!(section in all)) {
          return textResult({ error: `모르는 section: "${section}"`, available: ['index', 'all', ...Object.keys(all)] });
        }
        return textResult({ section, [section]: all[section] });
      }
      const size = (v) => (Array.isArray(v) ? v.length
        : (v && typeof v === 'object' ? Object.values(v).reduce((n, x) => n + (Array.isArray(x) ? x.length : 1), 0) : 1));
      return textResult({
        section: 'index',
        source: 'src/data/tokens.js (단일 출처)',
        note: '기본은 색인입니다 — 값이 필요하면 section 을 지정하세요. 전부는 get_design_tokens({section:"all"}) 이고 37KB(≈9.6k토큰)입니다.',
        sections: Object.keys(all).map((k) => `${k} · ${size(all[k])}항목`),
        foundation: '핵심 기반 둘은 spacing 과 typography 입니다 — 화면을 시작할 때 이 둘을 먼저 받으세요.',
        next: 'get_design_tokens({section:"spacing"}) · ({section:"typography"}) · ({section:"colors"}) · ({section:"semantic"}) · WPF 는 get_xaml_tokens({section}).',
      });
    }
    default:
      // ⚠ 이름을 틀렸을 때도 **고를 수 있는 목록**을 줍니다 — 「Unknown tool」 한 줄이면 다시 찍어 봅니다.
      throw new Error(`Unknown tool: ${name} — 이 서버가 가진 도구: ${TOOLS.map((t) => t.name).join(', ')}`);
  }
}

// ───────────────────────── Resources (MCP 3요소 ②) ─────────────────────────
/**
 * Resources — LLM 이 **호출**하지 않고 **읽어 들이는** 참조 데이터.
 *
 * ⚠ 전부 **import 한 모듈에서 만듭니다.** 파일을 읽지 않습니다 — 이 파일 맨 위 주석과 같은 이유로
 *   Cloudflare Pages Function 에는 파일 시스템이 없습니다. 그래서 대시보드 후보에 있던
 *   `public/llms.txt` · `src/styles/tokens.generated.css` 는 **아직 Resource 가 아닙니다**(JS 모듈이 아닙니다).
 *   있는 척하지 않습니다 — 없는 URI 를 목록에 적으면 클라이언트가 읽다가 죽습니다.
 * ⚠ Tools 와 내용이 겹치는 것은 **일부러**입니다. 쓰는 쪽이 다릅니다:
 *   도구는 LLM 이 판단해서 부르고, Resource 는 사람·클라이언트가 **대화에 붙입니다**(선택이 사용자 쪽에 있습니다).
 * ⚠ 큰 것을 일부러 넣었습니다(`pintel://tokens/xaml` 90KB) — 도구 응답은 컨텍스트에 그대로 쏟아지지만
 *   Resource 는 클라이언트가 **골라서** 붙이므로 전문(全文)은 도구가 아니라 여기가 제자리입니다.
 */
const RESOURCE_BODY = {
  'pintel://tokens': () => ({
    mimeType: 'application/json',
    text: JSON.stringify(designTokens(), null, 2),
  }),
  'pintel://tokens/xaml': () => ({
    // 생성물 전문. 섹션만 필요하면 도구 get_xaml_tokens({section}) 쪽이 낫습니다.
    mimeType: 'application/xml',
    text: XAML_TOKENS,
  }),
  'pintel://terms': () => ({
    mimeType: 'application/json',
    text: JSON.stringify({
      count: PLAN_TERMS.length,
      note: 'maps 가 빈 용어는 **공용 화면이 없다는 뜻**입니다 — 비슷한 화면으로 대체하지 마세요.',
      terms: PLAN_TERMS,
    }, null, 2),
  }),
  'pintel://usage-index': () => ({
    mimeType: 'application/json',
    text: JSON.stringify({
      note: '실제 화면 소스에서 추출한 역참조입니다. 토큰 값을 바꾸기 전에 검수 대상 화면을 여기서 확인하세요.',
      totals: {
        tokens: Object.keys(USAGE_BY_TOKEN).length,
        components: Object.keys(USAGE_BY_COMPONENT).length,
        screens: Object.keys(USAGE_BY_SCREEN).length,
      },
      byToken: USAGE_BY_TOKEN,
      byComponent: USAGE_BY_COMPONENT,
      byScreen: USAGE_BY_SCREEN,
    }, null, 2),
  }),
  'pintel://components': () => ({
    mimeType: 'application/json',
    text: JSON.stringify({
      note: 'documented=false 는 문서가 없다는 뜻입니다(공용이 없다는 뜻이 아닙니다).',
      items: allComponentEntries(),
    }, null, 2),
  }),
  'pintel://screens': () => ({
    mimeType: 'application/json',
    text: JSON.stringify({
      // 승인 전 시안(library-auto-*)은 빼고 개수만 — tools 의 list_templates 와 같은 필터(2026-11-16 코치 K-38 「고친 원인이 다른 통로로 남음」).
      note: '각 화면의 JSX 전문은 pintel://screens/<id> 로 읽습니다. 긴 화면은 get_component({id, codePart}) 로 나눠 받는 편이 잘리지 않습니다. 승인 전 시안(library-auto-*)은 목록에서 뺐습니다 — 제품에 옮기지 마세요.',
      draftsHidden: Object.keys(LIBRARY_TEMPLATES).filter(isDraft).length,
      items: Object.entries(LIBRARY_TEMPLATES).filter(([id]) => !isDraft(id)).map(([id, meta]) => ({
        id,
        title: meta.title,
        description: meta.description,
        uri: 'pintel://screens/' + id,
        sourceFile: (TEMPLATE_CODE[id] || {}).file || null,
      })),
    }, null, 2),
  }),
};

export const RESOURCES = [
  {
    uri: 'pintel://tokens',
    name: 'design-tokens',
    title: '디자인 토큰 전체(웹)',
    description: '단일 출처 src/data/tokens.js 의 색·타이포·굵기·간격·상태·레이아웃 전문. 각 항목에 key·xamlKey·role 이 붙어 있습니다.',
    mimeType: 'application/json',
  },
  {
    uri: 'pintel://tokens/xaml',
    name: 'xaml-tokens',
    title: 'WPF 토큰 ResourceDictionary',
    description: '생성물 xaml/PintelTokens.generated.xaml 전문. 키는 토큰의 xamlKey 그대로이고 색은 #AARRGGBB 로 변환돼 있습니다. 하단 주석에 이식 불가 목록이 있습니다.',
    mimeType: 'application/xml',
  },
  {
    uri: 'pintel://terms',
    name: 'plan-terms',
    title: '기획 용어 사전',
    description: '기획서 자연어(투망·자리 비움·대리 진입)와 공용 화면의 대응표. 사전에 없는 말은 뜻을 추측하지 말고 정의를 확인해 추가합니다.',
    mimeType: 'application/json',
  },
  {
    uri: 'pintel://usage-index',
    name: 'usage-index',
    title: '토큰·컴포넌트 역참조 인덱스',
    description: '어느 토큰·컴포넌트가 어느 화면에 쓰이는지. 토큰을 바꾸기 전 검수 범위를 여기서 봅니다(근거는 화면 소스 추출).',
    mimeType: 'application/json',
  },
  {
    uri: 'pintel://components',
    name: 'component-index',
    title: '공용 컴포넌트·화면 색인',
    description: 'Tier·그룹·카테고리까지 펼친 전체 목록(문서 유무 포함). 개별 문서는 도구 get_component 로 받습니다.',
    mimeType: 'application/json',
  },
  {
    uri: 'pintel://screens',
    name: 'screen-index',
    title: 'Library 화면 목록',
    description: '화면 id·제목·소스 경로. 각 화면의 JSX 전문은 pintel://screens/<id>.',
    mimeType: 'application/json',
  },
];

export const RESOURCE_TEMPLATES = [
  {
    uriTemplate: 'pintel://screens/{id}',
    name: 'screen-source',
    title: '화면 JSX 전문',
    description: '관제 화면 예시의 실제 JSX 소스. id 는 pintel://screens 목록의 값입니다(예: library-sdr-style).',
    mimeType: 'text/jsx',
  },
];

/** 리소스 하나를 읽는다. 없는 URI 는 **던집니다** — 빈 본문을 돌려주면 「내용이 없는 자료」로 읽힙니다. */
export function readResource(uri) {
  const u = String(uri || '');
  const fixed = RESOURCE_BODY[u];
  if (fixed) {
    const body = fixed();
    return { contents: [{ uri: u, mimeType: body.mimeType, text: body.text }] };
  }
  const m = /^pintel:\/\/screens\/(.+)$/.exec(u);
  if (m) {
    const id = decodeURIComponent(m[1]);
    const src = TEMPLATE_CODE[id];
    if (!src) {
      const near = Object.keys(TEMPLATE_CODE).filter((k) => k.includes(id)).slice(0, 8);
      const hint = near.length ? ' — 비슷한 id: ' + near.join(', ') : '';
      throw new Error(`화면을 찾을 수 없습니다: ${id}${hint} (목록은 pintel://screens)`);
    }
    // 머리 주석 — 시안이면 경고 · 길면 조각으로 받는 길 · 원본에서 시안 분기를 걷어 냈으면 그 사실(get_component 의 draft · codeNote · prunedNote 와 같은 말 · 코치 K-38).
    const head = [
      ...(isDraft(id) ? ['// ⚠ ' + DRAFT_WARNING] : []),
      ...(BRAND_LOOK.test(id) ? ['// ⚠ ' + BRAND_WARNING] : []),
      ...(src.pruned ? ['// 원본 화면 코드에서 승인 전 시안 분기(' + src.pruned.join(' · ') + ')를 걷어 냈습니다 — 같은 함수를 시안들과 공유합니다.'] : []),
      ...(src.code.length > CODE_PAGE ? ['// 이 화면은 ' + src.code.length.toLocaleString() + '자입니다 — 클라이언트 상한에서 잘릴 수 있으니 get_component({id:"' + id + '", codePart:n}) 로 나눠 받으세요(조각 ' + codePages(src.code).length + '개).'] : []),
    ];
    return { contents: [{ uri: u, mimeType: 'text/jsx', text: (head.length ? head.join('\n') + '\n\n' : '') + src.code }] };
  }
  throw new Error(`알 수 없는 리소스 URI: ${u} — 목록은 resources/list 로 받으세요.`);
}

// ───────────────────────── Prompts (MCP 3요소 ③) ─────────────────────────
/**
 * Prompts — 재사용 가능한 **프롬프트 템플릿**. 사용자가 골라 꽂는 것이라 도구와 달리 LLM 이 부르지 않습니다.
 *
 * ⚠ **얇게 유지합니다.** 절차 본문(docs/prompting-guide.md · .claude/skills 의 SKILL.md)을 여기 복사하지 않습니다 —
 *   복사하면 정본이 두 곳이 되고, 파일 시스템이 없어 자동 동기화도 못 합니다. 대신 템플릿이 하는 일은
 *   **「어느 도구를 어떤 순서로 부를지」 + 「이 레포에서 어기면 안 되는 규칙」** 뿐입니다.
 *   그 순서의 정본은 CLAUDE.md 이고 여기 적힌 것은 그 요약입니다.
 * ⚠ 인자는 **문자열만** 받습니다(MCP prompts 규격). 선택 인자가 비면 그 줄은 통째로 빠집니다 —
 *   빈 항목이 섞인 목록은 지시로 읽히지 않습니다.
 */
const PROMPT_BODY = {
  'screen-design': (a) => [
    a.terms
      ? `기획서 용어가 섞여 있습니다: ${a.terms}. 먼저 lookup_term 으로 어휘를 맞추세요.`
      : '요청에 기획서 자연어가 섞여 있으면 lookup_term 을 먼저 부르세요.',
    '',
    `설계할 것: ${a.intent}`,
    '',
    '순서대로 공용을 **먼저 불러오고** 상상해서 만들지 마세요:',
    '1. lookup_term — 기획 용어 → 공용 화면 대응. maps 가 비어 있으면 공용 화면이 없다는 뜻이니 비슷한 화면으로 대체하지 마세요.',
    '2. plan_screen — 의도에 맞는 화면·컴포넌트 후보. 컴포넌트 이름을 모르면 역할만 적어 이 도구에 맡기세요.',
    '3. get_component(id) — 공용 코드 + derivedProps(실제 API) + whenToUse/combineRule.',
    '   화면 코드가 길면 조각(codePart · codeParts)으로 옵니다 — codeParts 만큼 다 받은 뒤 판단하세요. library-auto-* 는 승인 전 시안이라 옮기지 말고 startFrom(원본)에서 출발하세요.',
    '4. get_design_tokens({section:"spacing"}) · ({section:"typography"}) — 색·타이포·간격은 반드시 토큰에서. 인자 없이 부르면 색인이 오니 필요한 절만 받으세요. hex·raw px 를 손으로 적지 마세요.',
    '5. check_contrast — 새로 고른 전경/배경 조합마다.',
    '6. audit_code({code}) — 만든 코드의 토큰 밖 값(색 · 간격 · 모서리 · 글자 크기 · 굵기)을 점검.',
    '',
    '지킬 것: 인라인 스타일 · 토큰(T/TYPE/W/SP) · 화면 프레임은 ...LAYOUT.frame 을 펼쳐 쓰기 · 한국어 텍스트 · TypeScript 미사용.',
    '끝나면 화면을 **4곳**(components.js TIERS · templates.js LIBRARY_TEMPLATES · Library.jsx RENDERERS · gen-template-code.mjs SCREENS)에 등록하고 `npm run check:all` 과 `npm run lint` 를 돌리세요. 하나만 빠져도 화면은 그럴듯하게 동작해 눈으로는 못 잡습니다.',
  ],
  'design-review': (a) => [
    `점검 대상 화면: ${a.screen}`,
    a.focus ? `특히 볼 것: ${a.focus}` : '',
    '',
    '가이드 준수만 봅니다 — 새 기능을 만들거나 구조를 바꾸지 마세요. **명백한 이탈만** 고칩니다.',
    '1. where_used({screen}) — 이 화면이 쓰는 토큰·컴포넌트를 먼저 확인.',
    '2. get_component — 화면이 인라인으로 다시 만든 것이 공용에 이미 있는지 대조.',
    '3. audit_code({code}) — 하드코딩된 색·간격·모서리·글자 크기·굵기 → 같은 값 토큰 · 가까운 단계(정규식 근사 · 레포 안 정본은 npm run check:tokens --strict).',
    '4. check_contrast — 라벨/배경 조합의 AA 통과 여부.',
    '',
    '보고에는 근거를 file:line 과 실측 값으로 적으세요. 검사를 통과시키려고 예외 목록을 늘리지 마세요.',
  ],
  'port-to-xaml': (a) => [
    `WPF/XAML 로 옮길 것: ${a.screen}`,
    '',
    '1. get_component(id) — 웹 공용의 실제 API 와 동작 규칙(interactions)을 먼저 읽으세요. 스크린샷과 토큰만 보고 옮기면 「5초 뒤 해제」 같은 규칙이 사라집니다.',
    `2. get_xaml_tokens({section:'${a.section || 'all'}'}) — hex 를 손으로 적지 말고 {StaticResource Pintel.*} 키를 참조하세요.`,
    '3. 반환된 notPortable 을 확인하세요 — 없는 것을 있는 것처럼 쓰지 마세요(자간은 WPF TextBlock 에 속성이 없습니다).',
    '',
    '변환 함정:',
    '- CSS #RRGGBBAA → XAML #AARRGGBB(알파가 앞으로 이동). 자리를 안 바꾸면 색이 완전히 달라집니다. px→DIP 는 1:1.',
    '- 아이콘은 20×20 정규화라 Viewbox > Canvas 20×20 > Path Stretch="None" 으로 감싸세요.',
    '- 알약(pill)은 반드시 Border 로 그리세요 — Rectangle.RadiusX/Y 는 깨집니다.',
    '- XAML 주석에 이음표 두 개를 쓰지 마세요 — 파일 전체가 파싱 실패합니다.',
    '- BasedOn 은 병합 순서를 만듭니다(EventBadge 는 Badge 뒤).',
  ],
  'token-change': (a) => [
    `바꿀 토큰: ${a.token}`,
    a.reason ? `이유: ${a.reason}` : '',
    '',
    '값을 고치기 **전에** 영향 범위를 확인하세요 — 이 레포는 토큰 하나가 수십 화면에 걸립니다.',
    '1. where_used({token}) — 검수해야 할 화면 목록. 결과가 0이면 표기가 다를 수 있으니 similar 를 보세요.',
    '2. get_design_tokens — 같은 축에 이미 있는 칸인지 확인. **스케일에 칸을 늘리면 코드를 한 줄 안 바꿔도 이탈률이 좋아집니다**(「스케일 안」은 토큰이 아니라 축에 맞는 raw px 이기 때문) — 칸을 늘릴 때는 **같은 턴에 치환까지** 하세요.',
    '3. 바꾼 뒤 `npm run check:all` · `npm run lint`, XAML 축이면 `npm run gen:xaml`.',
    '',
    '근사 치환을 하지 마세요 — 간격·모서리와 달리 그림자 blur 30 → 40 은 눈에 보입니다.',
  ],
};

export const PROMPTS = [
  {
    name: 'screen-design',
    title: '관제 화면 설계(공용 먼저)',
    description: '새 화면·컴포넌트를 설계할 때. 상상해서 만들지 않도록 lookup_term → plan_screen → get_component → get_design_tokens → check_contrast 순서를 꽂아 줍니다.',
    arguments: [
      { name: 'intent', description: '무엇을 만드는지 한 줄(예: 카메라 그룹별 이벤트 통계 화면)', required: true },
      { name: 'terms', description: '기획서에서 가져온 말이 있으면 그대로(예: 투망, 자리 비움)', required: false },
    ],
  },
  {
    name: 'design-review',
    title: '디자인 가이드 점검',
    description: '이미 있는 화면을 가이드 기준으로 감사할 때. 토큰·타이포·간격·대비·공용 재사용을 근거(file:line)와 함께 보게 합니다.',
    arguments: [
      { name: 'screen', description: '화면 id 또는 파일 경로', required: true },
      { name: 'focus', description: '특히 의심되는 축(예: 간격, 배지 색)', required: false },
    ],
  },
  {
    name: 'port-to-xaml',
    title: 'WPF/XAML 이식',
    description: '웹 화면·컴포넌트를 WPF 로 옮길 때. 토큰 키 참조와 변환 함정(#AARRGGBB · Viewbox · pill · XAML 주석)을 먼저 짚습니다.',
    arguments: [
      { name: 'screen', description: '옮길 화면 id 또는 컴포넌트 이름', required: true },
      { name: 'section', description: 'get_xaml_tokens 섹션(colors|typography|spacing|… 기본 all)', required: false },
    ],
  },
  {
    name: 'token-change',
    title: '토큰 변경 전 영향 범위',
    description: '토큰 값·스케일을 바꿀 때. where_used 로 검수 대상 화면을 먼저 뽑고, 축에 칸을 늘릴 때의 대가를 함께 확인합니다.',
    arguments: [
      { name: 'token', description: '바꿀 토큰 표기(예: SP[12], T.primary)', required: true },
      { name: 'reason', description: '왜 바꾸는지(판단 근거를 남기기 위해)', required: false },
    ],
  },
];

export function getPrompt(name, args = {}) {
  const meta = PROMPTS.find((p) => p.name === name);
  const build = PROMPT_BODY[name];
  if (!meta || !build) {
    throw new Error(`알 수 없는 프롬프트: ${name} — 목록은 prompts/list (${PROMPTS.map((p) => p.name).join(' · ')})`);
  }
  const missing = (meta.arguments || [])
    .filter((x) => x.required && !String(args[x.name] || '').trim())
    .map((x) => x.name);
  if (missing.length) throw new Error(`필수 인자가 비어 있습니다: ${missing.join(', ')}`);
  const lines = build(args).filter((line, i, all) => !(line === '' && (i === 0 || all[i - 1] === '')));
  return {
    description: meta.description,
    messages: [{ role: 'user', content: { type: 'text', text: lines.join('\n') } }],
  };
}

// ───────────────────────── JSON-RPC 핸들러 (transport 공통) ─────────────────────────
// 단일 메시지를 받아 응답 객체(또는 null=알림이라 응답 없음)를 반환합니다.
export function handleRpc(msg) {
  const { id, method, params } = msg || {};
  const ok = (result) => ({ jsonrpc: '2.0', id, result });
  const err = (code, message) => ({ jsonrpc: '2.0', id, error: { code, message } });

  switch (method) {
    case 'initialize': {
      const asked = params && params.protocolVersion;
      const agreed = SUPPORTED_PROTOCOLS.includes(asked) ? asked : DEFAULT_PROTOCOL;
      return ok({
        protocolVersion: agreed,
        // ⚠ 여기 적은 것은 **선언**입니다. 선언만 늘리고 처리부를 안 만들면 클라이언트는
        //   「있다」고 읽고 부르다가 -32601 을 받습니다(xamlKey 는 있는데 생성기가 내지 않아
        //   산출이 0 이던 것과 같은 함정). 아래 case 3벌과 **같은 수**여야 합니다 —
        //   `npm run check:mcp-index` 가 선언과 처리부를 대조합니다.
        capabilities: { tools: {}, resources: {}, prompts: {} },
        serverInfo: SERVER_INFO,
        instructions: SERVER_INSTRUCTIONS,
      });
    }
    case 'ping':
      return ok({});
    case 'tools/list':
      return ok({ tools: TOOLS });
    case 'resources/list':
      return ok({ resources: RESOURCES });
    case 'resources/templates/list':
      return ok({ resourceTemplates: RESOURCE_TEMPLATES });
    case 'resources/read':
      try {
        return ok(readResource(params && params.uri));
      } catch (e) {
        // ⚠ 리소스 실패는 도구와 달리 **프로토콜 오류**입니다(-32002 Resource not found).
        //   도구처럼 isError 본문으로 돌려주면 클라이언트가 「읽혔는데 내용이 이렇다」로 취급합니다.
        return err(-32002, e.message);
      }
    case 'prompts/list':
      return ok({ prompts: PROMPTS });
    case 'prompts/get':
      try {
        return ok(getPrompt(params && params.name, (params && params.arguments) || {}));
      } catch (e) {
        return err(-32602, e.message);
      }
    case 'tools/call':
      try {
        return ok(callTool(params && params.name, (params && params.arguments) || {}));
      } catch (e) {
        // ⚠ 마지막 그물 — 여기 걸리는 것은 대개 **인자가 스키마와 다른** 호출입니다.
        //   메시지만 돌려주면 같은 인자로 다시 부릅니다. 스키마를 어디서 다시 받는지까지 말합니다.
        return ok({
          content: [{
            type: 'text',
            text: [
              'Error: ' + e.message,
              '다음: tools/list 로 도구 목록과 인자 스키마를 다시 받으세요. 역할만 알고 무엇을 부를지 모르면 search_components({query:"<역할>"}) · plan_screen({intent:"<만들 것>"}).',
            ].join('\n'),
          }],
          isError: true,
        });
      }
    default:
      if (method && method.startsWith('notifications/')) return null; // 알림은 응답 없음
      if (id !== undefined) return err(-32601, `Method not found: ${method}`);
      return null;
  }
}
