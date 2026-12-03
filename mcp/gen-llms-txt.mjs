/**
 * llms.txt 생성 — 디자인 시스템 공용을 **MCP 밖에서도** LLM이 읽을 수 있게 냅니다.
 *   실행:  node mcp/gen-llms-txt.mjs           →  public/llms.txt · public/llms-full.txt
 *          node mcp/gen-llms-txt.mjs --check    (낡으면 종료코드 1)
 *
 * 왜 필요한가: 지금 공용에 닿는 경로는 MCP 하나뿐이고, 그건 MCP를 붙인 클라이언트에서만 됩니다.
 *   llms.txt 는 정적 파일이라 브라우저·크롤러·다른 AI 도구가 그대로 읽습니다.
 *   같은 데이터(src/data/*)에서 생성하므로 사이트·MCP·llms.txt 가 어긋날 수 없습니다.
 *
 * 두 파일을 냅니다(llmstxt.org 관례):
 *   · llms.txt      — 색인. 무엇이 있고 어디를 봐야 하는지 + 핵심 규칙
 *   · llms-full.txt — 본문. 토큰 값·컴포넌트·화면·기획 용어 전문
 */
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { COMPONENT_DOCS, TIERS } from '../src/data/components.js';
import { LIBRARY_TEMPLATES } from '../src/data/templates.js';
import { PLAN_TERMS } from '../src/data/plan-terms.js';
import { TOOLS } from './tools.mjs';
import {
  COLOR_PRIMARY, COLOR_STATUS, COLOR_ACCENT, COLOR_NEUTRAL, SEMANTIC,
  TYPOGRAPHY, WEIGHTS, SPACING, ICONS, Z, FONT_FAMILY,
} from '../src/data/tokens.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = process.env.DS_SITE || 'https://pintel-design-system.pages.dev';
const checkOnly = process.argv.includes('--check');

// TIERS 를 훑어 id → {탭, 그룹, 이름}
const entries = [];
for (const [tabId, tier] of Object.entries(TIERS)) {
  if (tier.mcp === false) continue;   // Asset 탭 — 결과물이라 싣지 않음(MCP allComponentEntries 와 같은 필터)
  const groups = tier.groups || (tier.categories ? [{ label: tier.label, categories: tier.categories }] : []);
  for (const g of groups) {
    for (const c of g.categories || []) {
      for (const k of c.children || []) {
        entries.push({ id: k.id, name: k.name, tab: tabId, group: g.label || tabId, category: c.name });
      }
    }
  }
}
const comps = entries.filter((e) => !e.id.startsWith('library-'));
// 승인 전 시안(library-auto-*)은 싣지 않습니다 — MCP tools · resources 와 같은 필터(2026-11-16 코치 K-38 · 「자동 제안 시안 A · 채택」 표기가 llms.txt 로 나가고 있었음).
const screens = Object.entries(LIBRARY_TEMPLATES).filter(([id]) => !id.startsWith('library-auto-'));

const line = (s = '') => s;
const colorRow = (t) => `- \`${t.key}\` = ${t.value}${t.xamlKey ? ` · XAML \`${t.xamlKey}\`` : ''}${t.role ? ` — ${t.role}` : ''}`;

// ─────────────────────────── llms.txt (색인)
const idx = [];
idx.push('# PINTEL Design System');
idx.push('');
idx.push('> 핀텔 관제 시스템(PREVAX 4)의 디자인 시스템. 다크 우선, 정보 밀도가 높은 관제 화면용입니다.');
idx.push('> **웹(React)과 WPF(XAML) 두 산출물을 같은 토큰에서 냅니다.** 단일 출처는 `src/data/tokens.js` 입니다.');
idx.push('');
idx.push('## 이 문서를 쓰는 법');
idx.push('');
idx.push('화면·컴포넌트를 만들 때는 **상상하지 말고 공용을 먼저 확인하세요.** 값을 지어내면 두 플랫폼이 갈라집니다.');
idx.push('');
idx.push(`- 전체 공용(토큰 값·컴포넌트·화면·기획 용어): [llms-full.txt](${SITE}/llms-full.txt)`);
idx.push(`- 대화형 문서 사이트: [${SITE}](${SITE})`);
// 도구 수 · 이름은 TOOLS 에서 — 손으로 적은 「도구 10종」이 12개가 된 뒤에도 그대로 나갔음(코치 K-28).
idx.push(`- MCP 엔드포인트(도구 ${TOOLS.length}종): \`${SITE}/mcp\` — ${TOOLS.map((t) => `\`${t.name}\``).join(' · ')} · 접속하면 사용 안내(instructions)가 함께 옵니다`);
idx.push('');
idx.push('## 반드시 지킬 것');
idx.push('');
idx.push('- 색·타이포·간격·굵기는 **토큰으로만**. hex 하드코딩 금지 — 자동 검사(`check:tokens --strict`)가 위반 0을 강제합니다.');
idx.push(`- Primary = ${COLOR_PRIMARY.map((c) => `${c.value}(${c.key})`).join(' / ')}`);
idx.push('- Spacing 과 Typography 가 이 시스템의 최우선 기반입니다. 다른 모든 값은 이 둘 위에서 정해집니다.');
idx.push('- 기획서 자연어("투망", "자리 비움", "대리 진입", "동적 칼럼")는 가리키는 대상이 정해져 있습니다 — 아래 기획 용어 사전을 먼저 보세요.');
idx.push('- **공용 화면이 없다고 적힌 것은 비슷한 화면으로 대체하지 마세요.** 없으면 "없음"이 맞는 답입니다.');
idx.push('');
// 토큰·공용이 정해 주지 못하는 배치·위계 판단. 레포 공용은 DESIGN.md "Screen assembly" 이며
//   이 파일은 그 요약을 **공개 채널(llms.txt)** 로 내보내는 유일한 통로다(DESIGN.md 는 레포 안에만 있다).
idx.push('## 화면 조립 규칙');
idx.push('');
idx.push('토큰과 공용 컴포넌트가 정해 주지 못하는 **배치·위계 판단**입니다. 실제로 어긋났던 화면에서 나왔습니다.');
idx.push('');
idx.push('- **확인/취소** — `확인`이 왼쪽(`default`), `취소`가 오른쪽(`outline`). 확정하는 블록 **바로 아래**에 두고, 블록 배경 **안**에는 넣지 않습니다.');
idx.push('- **크기는 역할을 따릅니다** — 경로·제목·설명 = `label1`(14px) / 표·조작 라벨 = `caption1`(12px). 라벨 하나만 크기가 다르면 그 줄이 다른 층으로 읽힙니다.');
idx.push('- 공용이 크기를 못 박고 있으면 호출부에서 덮지 말고 **축을 넓히세요**(예: Checkbox `labelSize`).');
idx.push('- **위계는 화살표가 아니라 경로** — `↳` 는 한 단계만 말할 수 있습니다. 3단계부터는 공용 `Breadcrumb`(breadcrumb-default)을 쓰고, 경로는 화면 어디서나 같은 `size` 로 둡니다.');
idx.push('- **카드 안 세로 배분** — 표에 `flex:1` 을 주지 마세요. 표가 늘어나 아래 블록이 카드 맨 밑으로 밀립니다. 표는 내용 높이 + 넘칠 때만 스크롤, 남는 세로는 마지막 블록 아래의 빈 칸이 먹습니다.');
idx.push('');
idx.push('## 규모');
idx.push('');
const colorCount = [COLOR_PRIMARY, COLOR_STATUS, COLOR_ACCENT, COLOR_NEUTRAL].reduce((n, a) => n + a.length, 0)
  + Object.values(SEMANTIC).reduce((n, a) => n + a.length, 0);
idx.push(`| 항목 | 수 |`);
idx.push(`|---|---|`);
idx.push(`| 색 토큰 | ${colorCount} |`);
idx.push(`| 타이포그래피 스타일 | ${TYPOGRAPHY.length} |`);
idx.push(`| 간격(4/8pt) | ${SPACING.length} |`);
idx.push(`| 굵기 | ${WEIGHTS.length} |`);
idx.push(`| z-index 레이어 | ${Object.keys(Z).length} |`);
idx.push(`| 아이콘 | ${ICONS.length} |`);
idx.push(`| 컴포넌트 문서 | ${comps.length} |`);
idx.push(`| 화면 예시(공용 JSX 포함) | ${screens.length} |`);
idx.push(`| 기획 용어 | ${PLAN_TERMS.length} |`);
idx.push('');
idx.push('## 컴포넌트');
idx.push('');
for (const g of [...new Set(comps.map((c) => c.group))]) {
  const list = comps.filter((c) => c.group === g);
  idx.push(`### ${g}`);
  idx.push('');
  for (const c of list) {
    const d = COMPONENT_DOCS[c.id] || {};
    idx.push(`- [${c.name}](${SITE}/#${c.tab}/${c.id}) \`${c.id}\`${d.description ? ` — ${d.description}` : ''}`);
  }
  idx.push('');
}
idx.push('## 화면 예시 (Library)');
idx.push('');
idx.push('각 화면은 실제 JSX 소스를 공용으로 가지고 있습니다 — `get_component(id)` 로 받으세요.');
idx.push('');
for (const [id, m] of screens) {
  idx.push(`- [${m.title}](${SITE}/#library/${id}) \`${id}\`${(m.uses || []).length ? ` — 구성: ${m.uses.join(', ')}` : ''}`);
}
idx.push('');
idx.push('## 기획 용어 사전');
idx.push('');
idx.push('기획서·회의에서 쓰는 말이 제품에서 무엇을 가리키는지. `maps` 가 비면 **공용 화면이 없다는 뜻**입니다.');
idx.push('');
for (const t of PLAN_TERMS) {
  idx.push(`- **${t.term}** — ${t.meaning}${(t.maps || []).length ? ` → \`${t.maps.join('`, `')}\`` : ' → (공용 화면 없음)'}`);
}
idx.push('');

// ─────────────────────────── llms-full.txt (본문)
const full = [];
full.push('# PINTEL Design System — 공용 전문');
full.push('');
full.push(`> 자동 생성물. 단일 출처는 \`src/data/tokens.js\` · \`src/data/components.js\` 입니다.`);
full.push(`> 색인은 [llms.txt](${SITE}/llms.txt).`);
full.push('');
full.push('## 색 토큰');
full.push('');
full.push('### Primary'); full.push(''); COLOR_PRIMARY.forEach((t) => full.push(colorRow(t))); full.push('');
full.push('### Status'); full.push(''); COLOR_STATUS.forEach((t) => full.push(colorRow(t))); full.push('');
full.push('### Accent — 데이터 계열 구별용(의미 고정 아님)'); full.push(''); COLOR_ACCENT.forEach((t) => full.push(colorRow(t))); full.push('');
full.push('### Neutral — 순수 회색 스케일'); full.push(''); COLOR_NEUTRAL.forEach((t) => full.push(colorRow(t))); full.push('');
full.push('### Semantic — 역할 기반(화면에서 실제로 쓰는 층)');
full.push('');
for (const [slot, arr] of Object.entries(SEMANTIC)) {
  full.push(`**${slot}**`);
  full.push('');
  arr.forEach((t) => full.push(colorRow(t)));
  full.push('');
}
full.push('## 타이포그래피');
full.push('');
full.push(`폰트: ${FONT_FAMILY}`);
full.push('');
full.push('줄높이는 눈대중이 아니라 규칙으로 산출합니다 — ① 11~17px: `line = 2 × size − 8` ② 18~24px: `line = size + 8` ③ 28px 이상: 배율 1.25~1.38. 모든 값은 2px 격자에 정렬합니다.');
full.push('');
full.push('| 이름 | 크기 | 줄높이 | 자간 | 역할 |');
full.push('|---|---|---|---|---|');
TYPOGRAPHY.forEach((t) => full.push(`| ${t.name} (\`${t.key}\`) | ${t.fontSize} | ${t.lineHeight} | ${t.letterSpacing} | ${t.role || ''} |`));
full.push('');
full.push('## 간격 (4/8pt)');
full.push('');
SPACING.forEach((s) => full.push(`- \`SP[${s.key}]\` = ${s.px}px${s.usage ? ` — ${s.usage}` : ''}`));
full.push('');
full.push('## 굵기');
full.push('');
WEIGHTS.forEach((w) => full.push(`- \`W.${w.key}\` = ${w.value}${w.role ? ` — ${w.role}` : ''}`));
full.push('');
full.push('## z-index 레이어');
full.push('');
Object.entries(Z).forEach(([k, v]) => full.push(`- \`Z.${k}\` = ${v}`));
full.push('');
full.push('## 아이콘');
full.push('');
full.push(`\`<Icon name="..." />\` 로 사용합니다. 임의 SVG 대신 이 세트만 쓰세요.`);
full.push('');
full.push(ICONS.map((i) => `\`${i.name}\``).join(' · '));
full.push('');
full.push('## 컴포넌트 상세');
full.push('');
for (const c of comps) {
  const d = COMPONENT_DOCS[c.id];
  if (!d) continue;
  full.push(`### ${c.name} \`${c.id}\``);
  full.push('');
  if (d.description) full.push(d.description);
  if (d.overview) { full.push(''); full.push(d.overview); }
  if (d.usage) { full.push(''); full.push(`**언제 쓰나** — ${d.usage}`); }
  if (Array.isArray(d.aliases) && d.aliases.length) { full.push(''); full.push(`별칭: ${d.aliases.join(' · ')}`); }
  full.push('');
}
full.push('## 화면 예시 상세');
full.push('');
for (const [id, m] of screens) {
  full.push(`### ${m.title} \`${id}\``);
  full.push('');
  if (m.description) full.push(m.description);
  if ((m.uses || []).length) { full.push(''); full.push(`구성: ${m.uses.join(', ')}`); }
  full.push('');
}
full.push('## 기획 용어 사전');
full.push('');
for (const t of PLAN_TERMS) {
  full.push(`### ${t.term}`);
  full.push('');
  full.push(t.meaning);
  full.push('');
  if ((t.aliases || []).length) full.push(`같은 말: ${t.aliases.join(' · ')}`);
  full.push((t.maps || []).length ? `공용: \`${t.maps.join('`, `')}\`` : `**공용 화면 없음** — ${t.note || '기획만 존재. 비슷한 화면으로 대체하지 마세요.'}`);
  if (t.source) full.push(`근거: ${t.source}`);
  full.push('');
}

const files = [['public/llms.txt', `${idx.join('\n')}\n`], ['public/llms-full.txt', `${full.join('\n')}\n`]];

if (checkOnly) {
  const stale = files.filter(([rel, want]) => {
    const p = join(root, rel);
    return !existsSync(p) || readFileSync(p, 'utf8').replace(/\r\n/g, '\n') !== want;
  }).map(([rel]) => rel);
  if (stale.length) {
    console.error(`[gen-llms-txt] ❌ ${stale.join(' · ')} 이(가) 공용과 어긋납니다. node mcp/gen-llms-txt.mjs 로 재생성하세요.`);
    process.exit(1);
  }
  console.log('[gen-llms-txt] ✅ llms.txt · llms-full.txt 최신');
  process.exit(0);
}

for (const [rel, text] of files) writeFileSync(join(root, rel), text, 'utf8');
const kb = (s) => `${(Buffer.byteLength(s, 'utf8') / 1024).toFixed(1)}KB`;
console.log('[gen-llms-txt] ✅ public/llms.txt · public/llms-full.txt 생성');
console.log(`  색인 ${kb(files[0][1])} · 본문 ${kb(files[1][1])} — 컴포넌트 ${comps.length} · 화면 ${screens.length} · 기획 용어 ${PLAN_TERMS.length}`);
