/**
 * 공개 레지스트리 생성 — 구성원이 아닌 사람이 shadcn CLI 로 **당겨 쓰는** 공개판입니다.
 *   실행:  node mcp/gen-public-registry.mjs           →  registry/r/*.json
 *          node mcp/gen-public-registry.mjs --check    (낡았거나 금지어가 있으면 종료코드 1)
 *
 * 쓰는 쪽(공개판을 받는 프로젝트):
 *   components.json 에  "registries": { "@pintel": "https://<호스트>/r/{name}.json" }
 *   npx shadcn@latest add @pintel/button       → pintel/ds/Button.jsx + 의존(토큰 등)이 프로젝트에 복사됩니다.
 *
 * 왜 이렇게 만드나(2026-12-09 오너 「레지스트리 방식으로 공개판 만들어줘」):
 *   ① 무엇이 나가는지는 **계산이 아니라 결정**입니다 — 정책 파일(public-registry-policy.mjs)의 PUBLIC 공용과, 그 공용이 import 하는 CORE 목록 파일만 나갑니다.
 *      src/ds 에 PUBLIC 에도 EXCLUDE 에도 없는 공용이 생기면 **생성이 실패**합니다(누가 고르기 전에는 안 나갑니다).
 *      화면(Library) · 기획 용어 · docs · 사례집은 import 경로에 없으므로 나가지 않습니다.
 *      ⚠ 파일 안의 **글**은 금지어(FORBIDDEN)만 거릅니다 — 통과는 「사내 내용 없음」이 아니라 「그 몇 종 없음」입니다.
 *   ② 정본은 하나 — 공개판은 이 레포 소스에서 매번 생성합니다. 손으로 고친 복제본을 두지 않습니다.
 *   ③ 주석은 걷습니다 — 정본 주석에는 사내 기록(고객 화면 · 날짜별 지시 · 사내 문서 경로)이 섞여 있습니다.
 *      아이콘 목록(ICONS)의 usage 도 사내 화면 id 를 담고 있어 뺍니다(공용 코드가 읽지 않는 문서용 필드).
 *   ④ 금지어 검사 — 걷고 난 뒤에도 FORBIDDEN 이 남으면 **생성이 실패**합니다(경고가 아니라 실패).
 *
 * ⚠ 공개 범위(누구에게 · 어디에 올릴지)는 오너 결정 대기입니다(docs/design-guide-compliance.md 2절).
 *   이 스크립트는 파일만 만들고 어디에도 올리지 않습니다. registry/ 는 사이트 빌드(dist)에 들어가지 않습니다.
 */
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync, rmSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join, resolve, relative, basename, extname } from 'node:path';
import ts from 'typescript';
import postcss from 'postcss';
import { PUBLIC, EXCLUDE, CORE, FORBIDDEN, kebab, SCREEN_GROUPS, SCREENS, SCREEN_EXCLUDE, SUPPORT, SANITIZE, STRIP_IMG_SRC } from './public-registry-policy.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(root, 'registry', 'r');
const checkOnly = process.argv.includes('--check');
const NS = '@pintel';
const TARGET_ROOT = 'pintel'; // 받는 프로젝트 안 위치 — src/ 아래 상대 import 구조를 그대로 둡니다.

// 공개 정책(PUBLIC · EXCLUDE · CORE · FORBIDDEN)은 mcp/public-registry-policy.mjs 한 곳에 있습니다.

// ── 1. 공개 목록 = PUBLIC 공용 + 그 import 를 따라간 닫힌 집합 ────────────────
const dsDir = join(root, 'src', 'ds');
const stem = (f) => f.replace(/\.(jsx?|mjs)$/, '');
const dsAll = readdirSync(dsDir).filter((f) => /\.(jsx?|mjs)$/.test(f) && f !== 'index.js').sort();
const undecided = dsAll.filter((f) => !PUBLIC.includes(stem(f)) && !(stem(f) in EXCLUDE));
const missing = PUBLIC.filter((n) => !dsAll.some((f) => stem(f) === n));
if (undecided.length || missing.length) {
  console.error(`[gen-public-registry] ❌ 공개 여부가 정해지지 않은 공용이 있습니다 — ${undecided.map(stem).join(' · ') || '없음'}` +
    `${missing.length ? ` · PUBLIC 에 있는데 파일 없음: ${missing.join(' · ')}` : ''}. mcp/public-registry-policy.mjs 의 PUBLIC 에 넣거나 EXCLUDE 에 이유를 적으세요.`);
  process.exit(1);
}
const dsFiles = dsAll.filter((f) => PUBLIC.includes(stem(f)));

function resolveImport(fromAbs, spec) {
  if (!spec.startsWith('.')) return null; // npm 패키지(react 등)
  const base = resolve(dirname(fromAbs), spec);
  for (const c of [base, `${base}.js`, `${base}.jsx`, join(base, 'index.js')]) {
    if (existsSync(c) && !c.endsWith('\\') && extname(c)) return c;
  }
  throw new Error(`import 를 못 찾음: ${spec} (${relative(root, fromAbs)})`);
}
function importsOf(abs) {
  const src = readFileSync(abs, 'utf8');
  const out = [];
  for (const m of src.matchAll(/(?:import|export)\s[^'"]*?from\s+['"]([^'"]+)['"]/g)) out.push(m[1]);
  return out;
}
const npmDepsOf = (abs) => [...new Set(importsOf(abs).filter((s) => !s.startsWith('.')))];
const localDepsOf = (abs) => importsOf(abs).map((s) => resolveImport(abs, s)).filter(Boolean);

// ── 2. 항목 나누기 ────────────────────────────────────────────────────────
// core  = 공용이 import 하는 src/ds 밖 파일(토큰 · 아이콘 · 공용 데이터) — CORE 목록 밖이면 실패. 공용 대부분이 토큰을 보므로 한 항목으로 묶습니다.
// 공용 = src/ds 파일 하나당 한 항목. 훅(use*)은 registry:hook.
const itemOfDs = new Map(); // abs → item name
for (const f of dsFiles) if (f !== 'index.js') itemOfDs.set(join(dsDir, f), kebab(f));

const coreFiles = new Set();
(function walk(list, seen = new Set()) {
  for (const abs of list) {
    if (seen.has(abs)) continue;
    seen.add(abs);
    const deps = localDepsOf(abs);
    for (const d of deps) if (!d.startsWith(dsDir)) coreFiles.add(d);
    walk(deps, seen);
  }
})([...itemOfDs.keys()]);

// 공개 공용이 목록 밖 파일을 끌고 가면 실패합니다 — 공개 여부가 import 한 줄로 조용히 정해지지 않게.
{
  const srcDir = join(root, 'src');
  const offCore = [...coreFiles].map((a) => relative(srcDir, a).replace(/\\/g, '/')).filter((r) => !CORE.includes(r));
  const toHidden = [];
  for (const abs of itemOfDs.keys()) for (const d of localDepsOf(abs)) if (d.startsWith(dsDir) && !itemOfDs.has(d)) toHidden.push(`${basename(abs)} → ${basename(d)}`);
  if (offCore.length || toHidden.length) {
    console.error(`[gen-public-registry] ❌ 공개 공용이 정하지 않은 파일을 import 합니다 — ${[...offCore.map((r) => `CORE 밖 ${r}`), ...toHidden.map((t) => `공개 안 하는 공용 ${t}`)].join(' · ')}. mcp/public-registry-policy.mjs 의 CORE · PUBLIC 에 넣을지(오너 결정) 정하거나 import 를 바꾸세요.`);
    process.exit(1);
  }
}

// ── 3. 공개판 소스 만들기: 주석 걷기 + ICONS.usage 빼기 ─────────────────────
function dropIconUsage(ctx) {
  const f = ctx.factory;
  const visit = (node) => {
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.name.escapedText === 'ICONS' && node.initializer && ts.isArrayLiteralExpression(node.initializer)) {
      const arr = f.updateArrayLiteralExpression(node.initializer, node.initializer.elements.map((el) =>
        ts.isObjectLiteralExpression(el)
          ? f.updateObjectLiteralExpression(el, el.properties.filter((p) => !(p.name && ts.isIdentifier(p.name) && p.name.escapedText === 'usage')))
          : el));
      return f.updateVariableDeclaration(node, node.name, node.exclamationToken, node.type, arr);
    }
    return ts.visitEachChild(node, visit, ctx);
  };
  return (sf) => ts.visitNode(sf, visit);
}
// <img src="/brand/…"> 처럼 STRIP_IMG_SRC 경로를 부르는 그림은 걷어 냅니다 — JSX 자식이면 빼고, 식 자리면 null 로.
function stripImgSrc(ctx) {
  const f = ctx.factory;
  const isStrip = (n) => {
    const el = ts.isJsxSelfClosingElement(n) ? n : ts.isJsxElement(n) ? n.openingElement : null;
    return !!el && el.attributes.properties.some((a) => {
      if (!ts.isJsxAttribute(a) || !ts.isIdentifier(a.name) || a.name.escapedText !== 'src' || !a.initializer) return false;
      const v = ts.isStringLiteral(a.initializer) ? a.initializer
        : ts.isJsxExpression(a.initializer) && a.initializer.expression && ts.isStringLiteralLike(a.initializer.expression) ? a.initializer.expression : null;
      return !!v && STRIP_IMG_SRC.test(v.text);
    });
  };
  const visit = (node) => {
    if (ts.isJsxElement(node) || ts.isJsxFragment(node)) {
      const kids = node.children.filter((c) => !isStrip(c));
      if (kids.length !== node.children.length) {
        node = ts.isJsxElement(node)
          ? f.updateJsxElement(node, node.openingElement, f.createNodeArray(kids), node.closingElement)
          : f.updateJsxFragment(node, node.openingFragment, f.createNodeArray(kids), node.closingFragment);
      }
    } else if (isStrip(node)) return f.createNull();
    return ts.visitEachChild(node, visit, ctx);
  };
  return (sf) => ts.visitNode(sf, visit);
}
function publicSource(abs, text) {
  let src = text ?? readFileSync(abs, 'utf8');
  for (const [re, to] of SANITIZE) src = src.replace(re, to);
  // 배럴(index.js)에서는 내보내지 않는 공용의 export 줄을 뺍니다 — 남기면 받는 쪽에서 없는 파일을 import 합니다.
  if (abs === join(dsDir, 'index.js')) {
    src = src.split('\n').filter((l) => !Object.keys(EXCLUDE).some((n) => l.includes(`from './${n}.`) || l.includes(`from './${n}'`))).join('\n');
  }
  const r = ts.transpileModule(src, {
    fileName: basename(abs).replace(/\.js$/, '.jsx'),
    compilerOptions: { jsx: ts.JsxEmit.Preserve, target: ts.ScriptTarget.ESNext, module: ts.ModuleKind.ESNext, removeComments: true },
    transformers: { before: [dropIconUsage, stripImgSrc] },
  });
  return r.outputText.replace(/^export \{\};\n?/m, '');
}

// ── 3-1. 공용 CSS 고르기 ─────────────────────────────────────────────────
// 공용의 hover · focus-visible · 눌림 · 움직임은 사이트 전역 CSS(src/index.css)의 .pds-* 규칙과 토큰 CSS 변수에 있습니다.
// 사이트 CSS 전체가 아니라 **공용 코드가 실제로 쓰는 pds- 클래스를 겨누는 규칙만** 고릅니다 — 화면 전용 .pds-sdr-* 같은 것은 빠집니다.
// 클래스 이름을 이어 붙여 만드는 자리(`pds-check${…}`)가 있어 「쓰는 이름으로 시작하는 클래스」까지 겨눈 것으로 봅니다.
// :not(.pds-…) 안에만 나오는 것은 겨누는 게 아니라 제외입니다.
// @keyframes 는 고른 규칙이나 공용 코드가 이름을 부를 때만 넣습니다. 주석은 전부 걷습니다.
// 정본(src/index.css 1행)과 같은 -jp 판입니다 — 토큰 FONT_FAMILY 가 'Pretendard JP' 라서, 일반판을 부르면 이름이 안 맞아 조용히 기본 글꼴이 됩니다.
const PRETENDARD = "@import url('https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard-jp.min.css');";
{
  const fam = readFileSync(join(root, 'src', 'data', 'tokens.js'), 'utf8').match(/FONT_FAMILY\s*=\s*"'([^']+)'/);
  if (!fam || / JP$/.test(fam[1]) !== /pretendard-jp\.min\.css/.test(PRETENDARD)) {
    console.error(`[gen-public-registry] ❌ 글꼴 URL 과 토큰 FONT_FAMILY(${fam?.[1]})가 다른 글꼴입니다 — 받는 쪽에서 기본 글꼴로 바뀝니다.`);
    process.exit(1);
  }
}
function publicCss(jsContents) {
  const usedCls = [...new Set(jsContents.join('\n').match(/pds-[a-z0-9-]*[a-z0-9]/g) || [])];
  // 공용 클래스 말고 다른 클래스(화면 전용 .gis-* 등)가 섞인 선택자는 받는 쪽에서 뜻이 없어 넣지 않습니다.
  const targets = (sel) => {
    const cls = sel.replace(/:not\((?:[^()]|\([^()]*\))*\)/g, '').match(/\.[A-Za-z_][\w-]*/g) || [];
    return cls.length > 0 && cls.every((c) => c.startsWith('.pds-'))
      && cls.some((c) => usedCls.some((u) => c.slice(1) === u || c.slice(1).startsWith(`${u}-`) || c.slice(1).startsWith(`${u}_`)));
  };
  const site = postcss.parse(readFileSync(join(root, 'src', 'index.css'), 'utf8'));
  const vars = postcss.parse(readFileSync(join(root, 'src', 'styles', 'tokens.generated.css'), 'utf8'));
  const out = postcss.root();
  const keyframes = new Map();
  site.walkAtRules('keyframes', (a) => { keyframes.set(a.params.trim(), a); });
  const pick = (container, into) => {
    container.each((n) => {
      if (n.type === 'rule') {
        const sels = n.selectors.filter(targets);
        if (sels.length) { const c = n.clone(); c.selectors = sels; into.append(c); }
      } else if (n.type === 'atrule' && /^(media|supports|container|layer)$/.test(n.name) && n.nodes) {
        const wrap = n.clone({ nodes: [] });
        pick(n, wrap);
        if (wrap.nodes.length) into.append(wrap);
      }
    });
  };
  pick(site, out);
  const body = out.toString() + '\n' + jsContents.join('\n');
  const used = [...keyframes.keys()].filter((k) => new RegExp(`(^|[\\s,:'"\`])${k.replace(/[-]/g, '\\-')}([\\s,;'"\`]|$)`, 'm').test(body)).sort();
  for (const k of used) out.append(keyframes.get(k).clone());
  for (const r of [vars, out]) r.walkComments((c) => c.remove());
  const fmt = (r) => r.toString().replace(/\n{3,}/g, '\n\n').trim();
  return `${PRETENDARD}\n\n${fmt(vars)}\n\n${fmt(out)}\n`;
}

const targetOf = (abs) => `${TARGET_ROOT}/${relative(join(root, 'src'), abs).replace(/\\/g, '/')}`;
const fileEntry = (abs, type) => ({ path: targetOf(abs), type, target: targetOf(abs), content: publicSource(abs) });

const leaks = [];
function scan(name, file) {
  file.content.split('\n').forEach((line, i) => {
    for (const [re, why, only] of FORBIDDEN) if ((!only || only.test(file.path)) && re.test(line)) leaks.push(`${name} · ${file.path}:${i + 1} · ${why} · ${line.trim().slice(0, 100)}`);
  });
}

const items = [];
const coreList = [...coreFiles].sort();
const coreNpm = [...new Set(coreList.flatMap(npmDepsOf))].filter((d) => d !== 'react');
const dsContents = [...itemOfDs.keys()].map((abs) => publicSource(abs));
const cssPath = `${TARGET_ROOT}/styles/pintel.css`;
items.push({
  name: 'core', type: 'registry:lib', title: '토큰 · 아이콘 · 공용 데이터 · 공용 CSS',
  description: '색 · 타이포 · 간격 · 굵기 · 모서리 토큰, 아이콘 세트, 공용의 hover · 포커스 · 움직임 CSS. 모든 공용이 이 항목을 씁니다. 앱 진입점에서 pintel/styles/pintel.css 를 한 번 import 하세요.',
  ...(coreNpm.length ? { dependencies: coreNpm } : {}),
  files: [
    ...coreList.map((abs) => fileEntry(abs, 'registry:lib')),
    { path: cssPath, type: 'registry:file', target: cssPath, content: publicCss(dsContents) },
  ],
});
for (const [abs, name] of itemOfDs) {
  const isHook = /^use[A-Z]/.test(basename(abs));
  const local = localDepsOf(abs);
  const reg = new Set();
  if (local.some((d) => !d.startsWith(dsDir))) reg.add(`${NS}/core`);
  for (const d of local) if (itemOfDs.has(d)) reg.add(`${NS}/${itemOfDs.get(d)}`);
  const npm = npmDepsOf(abs).filter((d) => d !== 'react' && d !== 'react-dom');
  items.push({
    name, type: isHook ? 'registry:hook' : 'registry:ui', title: basename(abs).replace(/\.(jsx?|mjs)$/, ''),
    ...(npm.length ? { dependencies: npm } : {}),
    ...(reg.size ? { registryDependencies: [...reg].sort() } : {}),
    files: [fileEntry(abs, isHook ? 'registry:hook' : 'registry:ui')],
  });
}
// ── 2-1. 화면(Library) ───────────────────────────────────────────────────
// 화면은 2만 줄짜리 Library.jsx 안의 함수라 그대로는 떼어 낼 수 없습니다. 화면 함수에서 출발해 **쓰는 이름을 따라가**
// 그 파일의 최상위 선언(함수 · 상수)만 골라 화면 하나당 파일 하나로 묶습니다. import 는 받는 쪽 위치(pintel/screens/)에 맞춰 다시 씁니다.
// 화면이 끌고 가는 src/ds 밖 파일은 CORE · SUPPORT 목록 안이어야 하고, 공용은 PUBLIC 이어야 합니다(아니면 실패).
const screenItems = [];
let supportFiles = new Set();
{
  const { TEMPLATE_CODE } = await import(pathToFileURL(join(root, 'src', 'data', 'templates-code.js')).href);
  const { TIERS } = await import(pathToFileURL(join(root, 'src', 'data', 'components.js')).href);
  const screenIds = [];
  const walkTree = (n, on) => {
    if (!n || typeof n !== 'object') return;
    if (Array.isArray(n)) { n.forEach((x) => walkTree(x, on)); return; }
    const hit = on || SCREEN_GROUPS.includes(n.id);
    if (hit && typeof n.id === 'string' && n.id.startsWith('library-') && !n.children && !n.categories) screenIds.push(n.id);
    for (const k of ['children', 'categories', 'sections', 'groups']) walkTree(n[k], hit);
  };
  walkTree(Object.values(TIERS), false);
  const unknownEx = Object.keys(SCREEN_EXCLUDE).filter((id) => !screenIds.includes(id));
  if (unknownEx.length) { console.error(`[gen-public-registry] ❌ SCREEN_EXCLUDE 에 묶음 밖 화면: ${unknownEx.join(' · ')}`); process.exit(1); }
  // 나가는 화면은 SCREENS 명시 목록뿐입니다. 묶음에 새 화면이 생기면 넣을지 뺄지 정하기 전까지 실패합니다.
  const undecidedScreens = screenIds.filter((id) => !SCREENS.includes(id) && !(id in SCREEN_EXCLUDE));
  const strayScreens = SCREENS.filter((id) => !screenIds.includes(id));
  if (undecidedScreens.length || strayScreens.length) {
    console.error(`[gen-public-registry] ❌ 화면 목록 결정 필요 — mcp/public-registry-policy.mjs 의 SCREENS 또는 SCREEN_EXCLUDE 에 이유와 함께 적으세요.${undecidedScreens.length ? `
  묶음에 새로 생긴 화면: ${undecidedScreens.join(' · ')}` : ''}${strayScreens.length ? `
  묶음 밖(또는 없는) 화면: ${strayScreens.join(' · ')}` : ''}`);
    process.exit(1);
  }

  const indexes = new Map();
  const indexOf = (abs) => {
    if (indexes.has(abs)) return indexes.get(abs);
    const text = readFileSync(abs, 'utf8');
    const sf = ts.createSourceFile(abs, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.JSX);
    const decl = new Map(); const imp = new Map(); let defaultName = null;
    const exported = (st) => st.modifiers?.some((m) => m.kind === ts.SyntaxKind.DefaultKeyword);
    for (const st of sf.statements) {
      if (ts.isImportDeclaration(st)) {
        const c = st.importClause; if (!c) continue;
        const from = resolveImport(abs, st.moduleSpecifier.text) ?? st.moduleSpecifier.text;
        if (c.name) imp.set(c.name.text, { from, name: 'default' });
        if (c.namedBindings && ts.isNamedImports(c.namedBindings)) for (const e of c.namedBindings.elements) imp.set(e.name.text, { from, name: (e.propertyName || e.name).text });
      } else if ((ts.isFunctionDeclaration(st) || ts.isClassDeclaration(st)) && st.name) {
        decl.set(st.name.text, st); if (exported(st)) defaultName = st.name.text;
      } else if (ts.isVariableStatement(st)) {
        for (const d of st.declarationList.declarations) if (ts.isIdentifier(d.name)) decl.set(d.name.text, st);
      }
    }
    const ix = { abs, sf, decl, imp, defaultName };
    indexes.set(abs, ix);
    return ix;
  };
  const namesIn = (node) => { const s = new Set(); const v = (n) => { if (ts.isIdentifier(n)) s.add(n.text); ts.forEachChild(n, v); }; v(node); return s; };
  const isScreenSource = (abs) => typeof abs === 'string' && abs.startsWith(join(root, 'src', 'components')) && /\.jsx$/.test(abs)
    && !SUPPORT.includes(relative(join(root, 'src'), abs).replace(/\\/g, '/')) && !abs.endsWith('icons.jsx');
  const supportAbs = new Set(SUPPORT.map((r) => join(root, 'src', r)));
  const coreAbs = new Set(CORE.map((r) => join(root, 'src', r)));
  const problems = [];

  for (const id of SCREENS) {
    const tc = TEMPLATE_CODE[id];
    if (!tc) { problems.push(`${id} · 화면 코드 없음(templates-code)`); continue; }
    const start = indexOf(join(root, tc.file));
    const stmts = new Map(); // ix.abs → Set(statement)
    const imports = new Map(); // from(abs | npm) → Map(local → imported)
    const seen = new Set();
    const want = [[start, tc.fn], ...(tc.includes || []).map((n) => [start, n])];
    while (want.length) {
      const [ix, name] = want.pop();
      const key = `${ix.abs}#${name}`;
      if (seen.has(key)) continue;
      seen.add(key);
      if (ix.decl.has(name)) {
        const st = ix.decl.get(name);
        (stmts.get(ix.abs) || stmts.set(ix.abs, new Set()).get(ix.abs)).add(st);
        for (const n of namesIn(st)) if (ix.decl.has(n) || ix.imp.has(n)) want.push([ix, n]);
      } else if (ix.imp.has(name)) {
        const { from, name: imported } = ix.imp.get(name);
        if (isScreenSource(from)) { // 다른 화면 파일(Library ↔ PermissionSettings)에서 오는 이름은 그 파일의 선언을 따라갑니다.
          const other = indexOf(from);
          const real = imported === 'default' ? other.defaultName : imported;
          if (real !== name) problems.push(`${id} · ${name} ← ${relative(root, from)} 의 ${real}(이름이 달라 묶을 수 없음)`);
          want.push([other, real]);
        } else {
          (imports.get(from) || imports.set(from, new Map()).get(from)).set(name, imported);
        }
      }
    }
    const slug = id.replace(/^library-/, '');
    const target = `${TARGET_ROOT}/screens/${slug}.jsx`;
    const reg = new Set([`${NS}/core`]);
    const lines = [];
    for (const [from, names] of [...imports].sort((a, b) => String(a[0]).localeCompare(String(b[0])))) {
      let spec = from;
      if (from.startsWith(root)) {
        const rel = relative(join(root, 'src'), from).replace(/\\/g, '/');
        if (from.startsWith(dsDir)) {
          if (!itemOfDs.has(from)) { problems.push(`${id} · 공개 안 하는 공용 ${basename(from)}`); continue; }
          reg.add(`${NS}/${itemOfDs.get(from)}`);
        } else if (supportAbs.has(from)) { supportFiles.add(from); reg.add(`${NS}/screen-support`); }
        else if (!coreAbs.has(from)) { problems.push(`${id} · 목록 밖 파일 ${rel}`); continue; }
        spec = relative(join(root, 'src', 'screens'), from).replace(/\\/g, '/');
        if (!spec.startsWith('.')) spec = `./${spec}`;
      }
      const def = [...names].find(([, imp]) => imp === 'default');
      const named = [...names].filter(([, imp]) => imp !== 'default').map(([local, imp]) => (local === imp ? local : `${imp} as ${local}`)).sort();
      lines.push(`import ${[def ? def[0] : null, named.length ? `{ ${named.join(', ')} }` : null].filter(Boolean).join(', ')} from '${spec}';`);
    }
    const body = [];
    for (const [abs, set] of stmts) {
      const ix = indexes.get(abs);
      for (const st of [...set].sort((a, b) => a.pos - b.pos)) body.push(st.getText(ix.sf).replace(/^export\s+(default\s+)?/, ''));
    }
    const text = `${lines.join('\n')}\n\n${body.join('\n\n')}\n\nexport default ${tc.fn};\n`;
    screenItems.push({
      name: `screen-${slug}`, type: 'registry:block', title: `화면 예시 · ${slug}`,
      registryDependencies: [...reg].sort(),
      files: [{ path: target, type: 'registry:file', target, content: publicSource(join(root, 'src', 'screens', `${slug}.jsx`), text) }],
    });
  }
  // 도움 파일이 끌고 가는 것도 목록 안이어야 합니다.
  for (const abs of [...supportFiles]) {
    for (const d of localDepsOf(abs)) {
      if (supportAbs.has(d)) supportFiles.add(d);
      else if (d.startsWith(dsDir)) { if (!itemOfDs.has(d)) problems.push(`도움 파일 ${basename(abs)} → 공개 안 하는 공용 ${basename(d)}`); }
      else if (!coreAbs.has(d)) problems.push(`도움 파일 ${basename(abs)} → 목록 밖 ${relative(join(root, 'src'), d)}`);
    }
  }
  if (problems.length) {
    console.error(`[gen-public-registry] ❌ 화면을 묶을 수 없습니다 — mcp/public-registry-policy.mjs 의 SUPPORT · PUBLIC · SCREEN_EXCLUDE 를 정하세요.\n  ${[...new Set(problems)].join('\n  ')}`);
    process.exit(1);
  }
}
if (supportFiles.size) {
  const sup = [...supportFiles].sort();
  const reg = new Set([`${NS}/core`]);
  for (const abs of sup) for (const d of localDepsOf(abs)) if (itemOfDs.has(d)) reg.add(`${NS}/${itemOfDs.get(d)}`);
  items.push({
    name: 'screen-support', type: 'registry:lib', title: '화면 도움 파일', description: '화면 예시가 쓰는 데이터 · 도움 컴포넌트(권한 표 · 전광판).',
    registryDependencies: [...reg].sort(),
    files: sup.map((abs) => fileEntry(abs, 'registry:lib')),
  });
}
items.push(...screenItems);
// 화면 · 도움 파일이 쓰는 pds- 클래스(전광판 움직임 등)도 공용 CSS 에 함께 넣습니다 — 공용만 보고 고르면 화면의 움직임이 조용히 멈춥니다.
items[0].files.find((f) => f.path === cssPath).content = publicCss([...dsContents, ...items.filter((it) => it.name.startsWith('screen-')).flatMap((it) => it.files.map((f) => f.content))]);

items.push({
  name: 'all', type: 'registry:ui', title: '공개 공용 전부',
  description: '공용 전부와 배럴(pintel/ds/index.js). import { Button } from "./pintel/ds" 로 씁니다.',
  registryDependencies: [...itemOfDs.values()].map((n) => `${NS}/${n}`).sort(),
  files: [fileEntry(join(dsDir, 'index.js'), 'registry:ui')],
});

for (const it of items) for (const f of it.files) scan(it.name, f);
// 파일 본문뿐 아니라 항목 이름 · 제목 · 설명도 밖으로 나갑니다(registry.json 목록).
for (const it of items) scan(it.name, { path: `(항목 정보 ${it.name})`, content: [it.name, it.title, it.description].filter(Boolean).join(' ') });
// 손으로 쓰는 안내문도 공개 저장소로 복사되므로 같은 금지어로 훑습니다.
scan('README', { path: 'registry/README.md', content: readFileSync(join(root, 'registry', 'README.md'), 'utf8') });
if (leaks.length) {
  console.error(`[gen-public-registry] ❌ 공개판에 사내 내용 ${leaks.length}건 — 정본에서 고치거나 FORBIDDEN 판단을 오너와 정하세요.\n  ${leaks.join('\n  ')}`);
  process.exit(1);
}

// ── 4. 쓰기(또는 최신성 검사) ─────────────────────────────────────────────
const SCHEMA_ITEM = 'https://ui.shadcn.com/schema/registry-item.json';
const outputs = new Map();
outputs.set('registry.json', JSON.stringify({
  $schema: 'https://ui.shadcn.com/schema/registry.json',
  name: 'pintel', homepage: '',
  items: items.map(({ files, ...rest }) => ({ ...rest, files: files.map(({ content, ...f }) => f) })),
}, null, 2) + '\n');
for (const it of items) outputs.set(`${it.name}.json`, JSON.stringify({ $schema: SCHEMA_ITEM, ...it }, null, 2) + '\n');

if (checkOnly) {
  const have = existsSync(OUT) ? readdirSync(OUT).filter((f) => f.endsWith('.json')).sort() : [];
  const want = [...outputs.keys()].sort();
  const stale = want.filter((f) => !have.includes(f) || readFileSync(join(OUT, f), 'utf8') !== outputs.get(f));
  const extra = have.filter((f) => !outputs.has(f));
  if (stale.length || extra.length) {
    console.error(`[gen-public-registry] ❌ registry/r 가 공용과 어긋납니다(${[...stale, ...extra].slice(0, 5).join(' · ')}${stale.length + extra.length > 5 ? ' …' : ''}). node mcp/gen-public-registry.mjs 로 재생성하세요.`);
    process.exit(1);
  }
  console.log(`[gen-public-registry] ✅ 최신 · 금지어 0 — 항목 ${items.length}(core 1 · 공용 ${itemOfDs.size} · 화면 ${screenItems.length}${supportFiles.size ? ' · 화면 도움 1' : ''} · all 1)`);
} else {
  if (existsSync(OUT)) rmSync(OUT, { recursive: true });
  mkdirSync(OUT, { recursive: true });
  for (const [f, s] of outputs) writeFileSync(join(OUT, f), s);
  const kb = [...outputs.values()].reduce((a, s) => a + Buffer.byteLength(s), 0) / 1024;
  console.log(`[gen-public-registry] ✅ registry/r — 항목 ${items.length}(core 1 · 공용 ${itemOfDs.size} · 화면 ${screenItems.length}${supportFiles.size ? ' · 화면 도움 1' : ''} · all 1) · ${kb.toFixed(0)}KB · core 파일 ${coreList.length} · 금지어 0`);
}
