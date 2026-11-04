/**
 * xaml/components/*.xaml 검사 — WPF 산출물에도 웹과 같은 축을 겁니다.
 *
 * 왜 필요한가: 웹 쪽은 `check:refs`·`check:tokens` 가 없는 토큰 참조와 하드코딩을 잡는데
 *   **XAML 쪽에는 아무 검사도 없었습니다.** XAML 은 컴파일 시점에 키를 검증하지 않고
 *   `{StaticResource ...}` 가 없으면 **화면을 띄우는 순간** 예외로 죽습니다.
 *   우리는 제품에서 이 파일들을 아직 로드하지 않으므로(전달 경로 부재) 그 예외조차 아무도 못 봅니다 —
 *   즉 지금은 **정적으로 보지 않으면 영영 안 보입니다.**
 *
 * 보는 것
 *   ① 없는 StaticResource 키        — 치명. 즉시 실패합니다.
 *   ② 색 하드코딩(#RRGGBB[AA])       — 치명. 색은 전부 Pintel.* 를 거쳐야 합니다(웹의 --strict 와 같은 규칙).
 *                                     Transparent 같은 이름 색은 값이 아니라 키워드라 허용합니다.
 *   ③ 주석 규칙(`--` 금지·중첩 금지)  — 치명. 어기면 **파일 전체가 파싱 실패**라 딕셔너리를 통째로 못 읽습니다.
 *   ③-2 리소스 **타입 불일치**          — 치명. 키가 있어도 타입이 다르면 로드 시점에 죽습니다.
 *                                     실제로 5개 파일 6곳이 BorderThickness 자리에 sys:Double 키를 넣고 있었습니다
 *                                     (Pintel.State.FocusWidth). Thickness 자리에는 못 들어갑니다.
 *                                     ⚠ {StaticResource} 는 값을 **그대로** 넘깁니다 — TypeConverter 는
 *                                       문자열에만 돌기 때문에 Double→Thickness 변환이 일어나지 않습니다.
 *                                     "키가 있나" 만 보던 ①로는 절대 안 잡히던 종류입니다.
 *   ④ 병합 순서                      — 보고. 다른 컴포넌트 파일의 키를 쓰면 그 파일이 먼저 병합돼야 합니다.
 *   ⑤ 간격·모서리 raw px             — 보고. Padding/Margin/CornerRadius 에 숫자를 직접 적은 자리.
 *                                     크기(Width/Height)는 세지 않습니다 — 웹의 check:spacing 과 같은 기준입니다.
 *
 * ⚠ 주석은 전부 걷어내고 봅니다. 헤더 주석의 사용 예시에는 일부러 hex 가 들어 있습니다(tone 설명 등).
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const TOKENS = join(root, 'xaml/PintelTokens.generated.xaml');
const DIR = join(root, 'xaml/components');

const stripComments = (s) => s.replace(/<!--[\s\S]*?-->/g, '');

/**
 * 주석 규칙 — XML 주석 안에는 `--` 를 넣을 수 없습니다(XML 사양). 중첩도 안 됩니다.
 *   왜 따로 보는가: 이 규칙을 어기면 **파일 전체가 파싱 실패**라 WPF 가 딕셔너리를 통째로 못 읽습니다.
 *   그런데 우리 주석에는 근거를 적느라 CSS 변수(`--pintel-*`)·구분선·표가 자주 들어갑니다 —
 *   실제로 이 레포에서 markdown 표 구분선과 `var(--pds-crumb-hover)` 로 두 번 깨졌습니다.
 *   Node 에는 XML 파서가 없어 완전한 well-formed 검사는 못 하지만, **실제로 깨진 방식**은 이것뿐이었습니다.
 */
function commentProblems(src) {
  const out = [];
  const re = /<!--([\s\S]*?)-->/g;
  let m;
  while ((m = re.exec(src))) {
    const body = m[1];
    const line = src.slice(0, m.index).split(String.fromCharCode(10)).length;
    if (body.includes('--')) out.push(`${line}행: 주석 안에 "--" 가 있습니다 — XML 주석은 이걸 못 담습니다`);
    if (body.includes('<!--')) out.push(`${line}행: 주석이 중첩됐습니다`);
  }
  // 닫히지 않은 주석
  const opens = (src.match(/<!--/g) || []).length;
  const closes = (src.match(/-->/g) || []).length;
  if (opens !== closes) out.push(`주석 여닫이 불일치 — <!-- ${opens}개 / --> ${closes}개`);
  return out;
}
const keysIn = (s) => new Set([...s.matchAll(/x:Key="([^"]+)"/g)].map((m) => m[1]));

/** 리소스 키 → 선언된 요소 이름(sys:Double · Thickness · SolidColorBrush …). */
const typesIn = (s) => new Map([...s.matchAll(/<(\w+(?::\w+)?)\s+x:Key="([^"]+)"/g)].map((m) => [m[2], m[1]]));

/**
 * 속성 → 받을 수 있는 리소스 타입. **우리가 실제로 쓰는 것만** 적습니다 —
 * 모르는 속성은 건너뜁니다(오탐을 내면 아무도 안 봅니다).
 */
const PROP_TYPE = {
  BorderThickness: ['Thickness'], Margin: ['Thickness'], Padding: ['Thickness'],
  CornerRadius: ['CornerRadius'],
  Width: ['sys:Double'], Height: ['sys:Double'], MinWidth: ['sys:Double'], MinHeight: ['sys:Double'],
  FontSize: ['sys:Double'], Opacity: ['sys:Double'], StrokeThickness: ['sys:Double'],
  Background: ['SolidColorBrush'], BorderBrush: ['SolidColorBrush'],
  Foreground: ['SolidColorBrush'], Stroke: ['SolidColorBrush'],
  Fill: ['SolidColorBrush'], Data: ['PathGeometry'],
  FontWeight: ['FontWeight'], FontFamily: ['FontFamily'],
};

if (!existsSync(TOKENS)) {
  console.error('[check-xaml-components] ❌ 생성물이 없습니다 — node mcp/gen-xaml-tokens.mjs');
  process.exit(1);
}
const tokensSrc = readFileSync(TOKENS, 'utf8');
const tokenKeys = keysIn(tokensSrc);
const tokenTypes = typesIn(tokensSrc);

const files = existsSync(DIR) ? readdirSync(DIR).filter((f) => f.endsWith('.xaml')).sort() : [];
if (!files.length) {
  console.log('[check-xaml-components] 컴포넌트 XAML 이 없습니다 — 통과');
  process.exit(0);
}

// 파일별 정의 키를 먼저 모읍니다(서로를 BasedOn 으로 참조하므로 전체를 알아야 합니다).
const defs = new Map();          // key → 파일명
const bodies = new Map();
for (const f of files) {
  const body = stripComments(readFileSync(join(DIR, f), 'utf8'));
  bodies.set(f, body);
  for (const k of keysIn(body)) {
    if (defs.has(k)) console.log(`  ⚠ 키 중복: ${k} — ${defs.get(k)} 와 ${f}`);
    defs.set(k, f);
  }
}

let fatal = 0;
const order = [];
const rawPx = [];

console.log('XAML 컴포넌트 검사');
console.log('─'.repeat(78));

for (const f of files) {
  const body = bodies.get(f);
  const own = keysIn(body);
  const used = [...new Set([...body.matchAll(/\{StaticResource\s+([A-Za-z0-9_.]+)\s*\}/g)].map((m) => m[1]))];

  const missing = used.filter((k) => !tokenKeys.has(k) && !defs.has(k));
  const fromOther = used.filter((k) => !own.has(k) && defs.has(k) && defs.get(k) !== f);

  // ② 색 하드코딩 — 속성값 자리의 #hex 만 봅니다(PathGeometry 의 좌표에는 # 이 없습니다).
  const hardColors = [...body.matchAll(/="(#[0-9a-fA-F]{3,8})"/g)].map((m) => m[1]);

  // ⑤ 간격·모서리 raw px — 속성 구문(Margin="8,0")과 Setter 구문(Property="Margin" Value="8,0") **둘 다** 봅니다.
  //   Setter 쪽을 빼먹었더니 Breadcrumb 의 raw Margin 을 그대로 통과시켰습니다(실제로 놓쳤습니다).
  const SPACE_PROPS = /^(Padding|Margin|CornerRadius)$/;
  for (const m of body.matchAll(/\b(Padding|Margin|CornerRadius)="([^"{]*)"/g)) {
    const nums = m[2].split(',').map((x) => x.trim()).filter((x) => x !== '' && x !== '0');
    if (nums.length) rawPx.push(`${f} · ${m[1]}="${m[2]}"`);
  }
  for (const m of body.matchAll(/Property="([A-Za-z.]+)"\s+Value="([^"{]*)"/g)) {
    if (!SPACE_PROPS.test(m[1].split('.').pop())) continue;
    const nums = m[2].split(',').map((x) => x.trim()).filter((x) => x !== '' && x !== '0');
    if (nums.length) rawPx.push(`${f} · Setter ${m[1]}="${m[2]}"`);
  }

  // ③-2 타입 불일치 — **속성 구문만** 봅니다.
  //   Setter 구문(Property=".." Value="{StaticResource ..}")은 두 값이 줄을 넘나들어 짝을 잘못 묶기 쉽습니다 —
  //   시험 삼아 다음 줄까지 보게 했더니 Chip 에서 곧바로 오탐이 났습니다. 못 보는 자리로 남깁니다.
  const typeBad = [];
  for (const m of body.matchAll(/([A-Za-z]+)="\{StaticResource\s+([A-Za-z0-9_.]+)\s*\}"/g)) {
    const want = PROP_TYPE[m[1]];
    const got = tokenTypes.get(m[2]);
    if (want && got && !want.includes(got)) typeBad.push(`${m[1]} <- ${m[2]} 는 ${got} 입니다(기대 ${want.join('|')})`);
  }

  const cmt = commentProblems(readFileSync(join(DIR, f), 'utf8'));

  const bad = missing.length + hardColors.length + cmt.length + typeBad.length;
  fatal += bad;
  console.log(`  ${bad ? '❌' : '✅'} ${f.padEnd(26)} 참조 ${String(used.length).padStart(2)} · 정의 ${String(own.size).padStart(2)}`);
  for (const k of missing) console.log(`       없는 키: ${k}`);
  for (const c of hardColors) console.log(`       색 하드코딩: ${c} — Pintel.* 를 쓰세요`);
  for (const c of cmt) console.log(`       주석: ${c}`);
  for (const t of typeBad) console.log(`       타입 불일치: ${t}`);
  if (fromOther.length) order.push({ f, needs: [...new Set(fromOther.map((k) => defs.get(k)))], keys: fromOther });
}

if (order.length) {
  console.log('\n▸ 병합 순서 — 아래 파일은 의존 파일 **뒤에** 병합해야 합니다(앞서면 로드 시점에 터집니다)');
  for (const o of order) console.log(`  ${o.needs.join(' · ')}  →  ${o.f}     (${o.keys.join(', ')})`);
}

if (rawPx.length) {
  console.log(`\n▸ 간격·모서리 raw px ${rawPx.length}건 (보고 전용 — Thickness 는 속성 구문으로 참조를 못 넣어 요소 구문을 쓰세요)`);
  for (const r of rawPx) console.log(`  ${r}`);
}

console.log('─'.repeat(78));
if (fatal) {
  console.error(`[check-xaml-components] ❌ 치명 ${fatal}건 — 없는 키·타입 불일치·색 하드코딩·주석 오류는 통과시킬 수 없습니다`);
  process.exit(1);
}
console.log(`[check-xaml-components] ✅ 컴포넌트 ${files.length}종 · 없는 키 0 · 타입 불일치 0 · 색 하드코딩 0 · 주석 정상`);
