/**
 * Library 화면 4점 등록 스캐폴딩 — 손으로 4곳에 써넣던 작업을 한 번에 실행합니다.
 *
 *   node scripts/scaffold-screen.mjs \
 *     --id library-foo --title "화면 제목" --fn PrevaxFooScreen \
 *     --category tpl-live \
 *     --desc "이 화면이 무엇인지" --uses "Top navigation,Tab,Table" \
 *     [--name "사이드바 라벨"] [--tab-active 실시간영상] [--dry]
 *
 *   새 카테고리를 만들 때:  --group library-monitoring --category tpl-foo --category-name "새 묶음"
 *
 * 무엇을 쓰는가(4곳):
 *   ① src/data/components.js  TIERS            → 사이드바 항목
 *   ② src/data/templates.js   LIBRARY_TEMPLATES → 제목·설명·uses
 *   ③ src/components/Library.jsx RENDERERS      → 렌더 + 화면 함수 골격
 *   ④ mcp/gen-template-code.mjs SCREENS         → MCP 공용 코드 추출 대상
 *
 * 원칙: 이미 있는 id 면 아무것도 쓰지 않고 실패합니다(부분 등록 방지).
 *   화면 "디자인"은 만들어주지 않습니다 — 골격만 넣고, 내용은 공용(get_component)을 보고 채워야 합니다.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const F = {
  components: 'src/data/components.js',
  templates: 'src/data/templates.js',
  library: 'src/components/Library.jsx',
  gen: 'mcp/gen-template-code.mjs',
};

// ── 인자 파싱
const argv = process.argv.slice(2);
const args = {};
for (let i = 0; i < argv.length; i += 1) {
  if (!argv[i].startsWith('--')) continue;
  const key = argv[i].slice(2);
  const next = argv[i + 1];
  if (next === undefined || next.startsWith('--')) args[key] = true;
  else { args[key] = next; i += 1; }
}
const die = (msg) => { console.error(`[scaffold-screen] ❌ ${msg}`); process.exit(1); };

const id = args.id;
const title = args.title;
const fn = args.fn;
const category = args.category;
if (!id || !title || !fn || !category) {
  die('필수 인자: --id --title --fn --category  (사용법은 파일 상단 주석 참조)');
}
if (!/^library-[a-z0-9-]+$/.test(id)) die(`--id 는 library-소문자-하이픈 형식이어야 합니다: ${id}`);
if (!/^Prevax[A-Za-z0-9]*Screen$|^[A-Z][A-Za-z0-9]*$/.test(fn)) die(`--fn 은 대문자로 시작하는 컴포넌트명이어야 합니다: ${fn}`);
const label = args.name || title;
const desc = args.desc || '';
const uses = String(args.uses || '').split(',').map((s) => s.trim()).filter(Boolean);
const tabActive = args['tab-active'] || '설정';
const dry = Boolean(args.dry);

if (!desc) die('--desc 가 비어 있습니다. 설명 없이 등록하면 MCP·문서에서 무엇인지 알 수 없습니다.');
if (uses.length === 0) die('--uses 가 비어 있습니다. plan_screen 추천 정확도가 여기서 나옵니다(예: "Top navigation,Tab,Table").');

// ── 파일 읽기(줄바꿈 보존 — Library.jsx 는 CRLF다)
const src = {};
for (const [k, rel] of Object.entries(F)) src[k] = readFileSync(join(root, rel), 'utf8');
const nl = (s) => (s.includes('\r\n') ? '\r\n' : '\n');

// ── 중복 확인: 4곳 + 화면 함수명
const dup = [];
if (src.components.includes(`'${id}'`)) dup.push(`① ${F.components}`);
if (src.templates.includes(`'${id}'`)) dup.push(`② ${F.templates}`);
if (src.library.includes(`'${id}'`)) dup.push(`③ ${F.library}`);
if (src.gen.includes(`'${id}'`)) dup.push(`④ ${F.gen}`);
if (dup.length) die(`id '${id}' 가 이미 등록돼 있습니다 — ${dup.join(', ')}\n     기존 화면을 고치려면 스캐폴딩이 아니라 직접 수정하세요.`);
if (new RegExp(`function\\s+${fn}\\s*\\(`).test(src.library)) die(`함수 ${fn} 이 이미 Library.jsx 에 있습니다. --fn 을 다른 이름으로 주세요.`);

const out = {};

// ── ① components.js TIERS
{
  const s = src.components;
  const catRe = new RegExp(`\\{\\s*id: '${category}'[\\s\\S]*?children: \\[`, 'm');
  if (catRe.test(s)) {
    // 기존 카테고리의 children 에 추가
    const m = catRe.exec(s);
    const insertAt = m.index + m[0].length;
    const one = `\n            { id: '${id}', name: '${label}' },`;
    out.components = s.slice(0, insertAt) + one + s.slice(insertAt);
  } else {
    const group = args.group;
    const catName = args['category-name'];
    if (!group || !catName) {
      die(`카테고리 '${category}' 를 찾을 수 없습니다. 새로 만들려면 --group <그룹id> --category-name "표시명" 을 함께 주세요.\n`
        + `     그룹 예: library-account · library-monitoring · library-event · library-settings · library-report`);
    }
    // ⚠ 그룹 문장이 **여러 줄로 나눠 있을 수 있습니다.**
    //   전에는 `id:` 와 `label:` 이 **한 줄**일 때만 찾았고, 그러자 `updates-log`(여러 줄)에
    //   등록하려니 「그룹을 찾을 수 없다」로 반집혔습니다 — 사람은 **그룹이 없는 것**으로 오해합니다.
    //   등록은 반드시 이 스크립트가 해야 하므로, 정규식이 파일에 **실제로 있는 모양**을 받아야 합니다.
    // 그룹을 찾는 것은 **정규식 없이** 합니다.
    //   ⚠ 전에는 `id:` 와 `label:` 이 **한 줄**일 때만 맞는 정규식이었고, 그러자
    //     `updates-log`(여러 줄로 나눠진 그룹)에 등록하려니 「그룹을 찾을 수 없다」로
    //     반집혔습니다 — 사람은 그걸 **그룹이 없는 것**으로 오해합니다.
    //   등록은 반드시 이 스크립트가 해야 하므로(사람이 4곳에 손으로 쓰면 하나가 반드시 빠집니다),
    //     별표를 개녕지 말고 **파일에 실제로 있는 모양**을 받아야 합니다.
    //   그렇다고 정규식을 느슨하게 만들면 엉뚱한 그룹에 물 수 있어, 그룹 id 를 먼저 집고
    //     그 **뒤에서 가장 가까운** `categories: [` 를 찾습니다.
    const gKey = `id: '${group}',`;
    const gAt = s.indexOf(gKey);
    if (gAt < 0) die(`그룹 '${group}' 을 찾을 수 없습니다.`);
    const CAT = 'categories: [';
    const catAt = s.indexOf(CAT, gAt);
    if (catAt < 0) die(`그룹 '${group}' 에 categories 배열이 없습니다.`);
    const insertAt = catAt + CAT.length;
    const one = `\n          { id: '${category}', name: '${catName}', children: [{ id: '${id}', name: '${label}' }] },`;
    out.components = s.slice(0, insertAt) + one + s.slice(insertAt);
  }
}

// ── ② templates.js LIBRARY_TEMPLATES (마지막 항목 뒤, 닫는 `};` 앞)
{
  const s = src.templates;
  const close = s.lastIndexOf('\n};');
  if (close === -1) die(`${F.templates} 의 LIBRARY_TEMPLATES 닫는 괄호를 찾을 수 없습니다.`);
  const entry = `\n  '${id}': {\n    title: '${title.replace(/'/g, "\\'")}',\n`
    + `    description: '${desc.replace(/'/g, "\\'")}',\n`
    + `    uses: [${uses.map((u) => `'${u.replace(/'/g, "\\'")}'`).join(', ')}],\n  },`;
  out.templates = s.slice(0, close) + entry + s.slice(close);
}

// ── ③ Library.jsx — 화면 함수 골격 + RENDERERS 항목
{
  const s = src.library;
  const N = nl(s);
  const anchor = 'const RENDERERS = {';
  const at = s.indexOf(anchor);
  if (at === -1) die(`${F.library} 에서 RENDERERS 를 찾을 수 없습니다.`);
  // 함수 골격 — 0열 시작·0열 `}` 종료(추출기 규칙). 창 셸은 기존 화면과 동일한 패턴.
  const stub = [
    `/**`,
    ` * ${title}`,
    ` * TODO: 공용을 보고 본문을 채우세요 — MCP get_component(<기준 화면 id>) 로 구조·간격을 그대로 따릅니다.`,
    ` *   색·타이포·간격은 반드시 토큰(T/TYPE/W/SP/Z)으로. 하드코딩은 check:tokens --strict 에서 실패합니다.`,
    ` */`,
    `function ${fn}() {`,
    `  return (`,
    `    <div style={{`,
    `      width: '100%', maxWidth: '1920px', aspectRatio: '16 / 9',`,
    `      display: 'flex', flexDirection: 'column',`,
    // ⚠ 이 배열은 백틱 템플릿이다. 생성될 코드 안의 백틱·${}는 반드시 이스케이프할 것.
    `      background: SEM.background.normalNormal, border: \`1px solid \${SEM.line.border}\`, borderRadius: '10px',`,
    `      overflow: 'hidden', fontFamily: T.font, color: SEM.label.normal, boxShadow: '0 24px 64px rgba(0,0,0,0.5)',`,
    `    }}>`,
    `      <PrevaxTitleBar datetime="2026.06.08 11:26:32" />`,
    `      <PrevaxTabBar active="${tabActive}" />`,
    ``,
    `      {/* ── 본문 ── */}`,
    `      <div style={{ flex: 1, display: 'flex', minHeight: 0, padding: SP[12], gap: SP[12] }}>`,
    `        <div style={{ ...TYPE.label2, color: SEM.label.secondary }}>본문 미작성 — ${title}</div>`,
    `      </div>`,
    `    </div>`,
    `  );`,
    `}`,
    ``,
    ``,
  ].join(N);
  const withStub = s.slice(0, at) + stub + s.slice(at);
  // RENDERERS 항목은 닫는 `};` 직전에
  const at2 = withStub.indexOf(anchor);
  const closeRel = withStub.slice(at2).indexOf(`${N}};`);
  if (closeRel === -1) die(`${F.library} RENDERERS 의 닫는 괄호를 찾을 수 없습니다.`);
  const insertAt = at2 + closeRel;
  out.library = withStub.slice(0, insertAt) + `${N}  '${id}': { render: () => <${fn} /> },` + withStub.slice(insertAt);
}

// ── ④ gen-template-code.mjs SCREENS
{
  const s = src.gen;
  const anchor = 'const SCREENS = {';
  const at = s.indexOf(anchor);
  if (at === -1) die(`${F.gen} 에서 SCREENS 를 찾을 수 없습니다.`);
  const closeRel = s.slice(at).indexOf('\n};');
  const insertAt = at + closeRel;
  out.gen = s.slice(0, insertAt) + `\n  '${id}': { file: 'src/components/Library.jsx', fn: '${fn}' },` + s.slice(insertAt);
}

// ── 쓰기
if (dry) {
  console.log(`[scaffold-screen] --dry (쓰지 않음) — id=${id} fn=${fn} category=${category}`);
  for (const k of Object.keys(out)) {
    const before = src[k].split(/\r?\n/).length;
    const after = out[k].split(/\r?\n/).length;
    console.log(`  · ${F[k]}  +${after - before}줄`);
  }
  process.exit(0);
}
for (const [k, text] of Object.entries(out)) writeFileSync(join(root, F[k]), text, 'utf8');

console.log(`[scaffold-screen] ✅ 4곳 등록 완료 — ${id}`);
console.log(`  ① ${F.components}  사이드바 '${label}' (${category})`);
console.log(`  ② ${F.templates}    제목·설명·uses ${uses.length}개`);
console.log(`  ③ ${F.library}      함수 ${fn} 골격 + RENDERERS`);
console.log(`  ④ ${F.gen}          MCP 코드 추출 대상`);
console.log(`\n  다음: npm run gen:template-code && npm run check:all`);
console.log(`        그리고 ${fn} 본문을 공용(get_component)대로 채우세요. 골격 그대로 두지 마세요.`);
