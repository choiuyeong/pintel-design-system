/**
 * 컴포넌트 매핑 검사 — "공용 컴포넌트를 쓴다고 선언해 놓고 실제로는 새로 그린 것"을 잡습니다.
 *   실행:  node scripts/check-component-use.mjs
 *          node scripts/check-component-use.mjs --update-baseline   (현재 상태를 기준선으로 기록)
 *
 * 왜 필요한가: 색 하드코딩은 check:tokens 가 잡지만, **공용 컴포넌트를 안 쓰고 인라인으로 다시 만든 것**은
 *   지금까지 아무도 잡지 않았습니다. 화면은 멀쩡해 보이고 문서의 uses 선언도 그럴듯해서 눈으로는 못 잡습니다.
 *   결과적으로 uses 가 사실과 달라지고, 그 선언에 기대는 plan_screen 추천도 같이 틀어집니다.
 *
 * 판정 방식(선언이 아니라 코드 기준):
 *   · 화면의 uses 라벨 → 그 이름을 가진 컴포넌트 문서 → 공용 모듈(DS_MODULES)이 있는가
 *   · 있으면, 그 모듈이 배럴(src/ds/index.js)로 내보내는 태그가 화면 소스에 실제로 등장하는가
 *   · 등장하지 않으면 "선언했으나 공용을 쓰지 않음"
 *
 * 기준선(ratchet): 지금 부채가 커서 즉시 실패시키면 아무 작업도 못 합니다.
 *   그래서 현재 상태를 기준선에 기록하고 **새로 생긴 불일치만 실패**로 봅니다.
 *   부채를 갚으면 기준선을 줄여 다시 기록하세요 — 한 방향으로만 움직입니다.
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { LIBRARY_TEMPLATES } from '../src/data/templates.js';
import { USAGE_BY_SCREEN } from '../src/data/usage-index.js';
import { COMPONENT_DOCS } from '../src/data/components.js';
import { DS_MODULES } from '../mcp/ds-modules.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const BASELINE = 'scripts/component-use.baseline.json';
const update = process.argv.includes('--update-baseline');

// 배럴에서 파일별 실제 export 태그를 읽는다(파일명 유추는 틀린다 — Loading.jsx 는 Spinner/LinearLoading 을 낸다)
const barrel = readFileSync(join(root, 'src/ds/index.js'), 'utf8');
const exportsOf = {};
for (const m of barrel.matchAll(/export\s*\{([^}]+)\}\s*from\s*'\.\/([A-Za-z]+)\.jsx'/g)) {
  exportsOf[`${m[2]}.jsx`] = m[1].split(',').map((s) => s.trim()).filter((n) => /^[A-Z][A-Za-z0-9]*$/.test(n));
}

// uses 라벨 → 컴포넌트 id. **이름만으로 맞추면 샌다** — 라벨은 사람이 쓴 문자열이라
//  'Date picker'(uses) 와 'Control.DatePicker'(문서 이름)처럼 어긋난다. 별칭까지 함께 본다.
const idByLabel = new Map();
for (const [id, d] of Object.entries(COMPONENT_DOCS)) {
  if (d.name) idByLabel.set(d.name.toLowerCase(), id);
  for (const a of d.aliases || []) {
    const k = String(a).toLowerCase();
    if (!idByLabel.has(k)) idByLabel.set(k, id);
  }
}
// 공용 모듈이 있는 id → 태그 목록
const canonById = new Map();
for (const [id, file] of Object.entries(DS_MODULES)) {
  canonById.set(id, { id, file, tags: exportsOf[file] || [] });
}
/** 라벨이 공용 모듈을 가리키면 그 정보를, 아니면 null */
const canonOf = (label) => canonById.get(idByLabel.get(String(label).toLowerCase())) || null;
const canonByLabel = { size: canonById.size };   // 보고용 개수만 사용

const declaredGaps = [];   // 선언했으나 공용 미사용
const undeclared = [];     // 공용을 쓰는데 선언에 없음
const unknownLabels = new Map();   // 문서·별칭 어디에도 없는 라벨
for (const [sid, meta] of Object.entries(LIBRARY_TEMPLATES)) {
  const used = new Set((USAGE_BY_SCREEN[sid] || {}).components || []);
  const labels = meta.uses || [];

  for (const label of labels) {
    if (!idByLabel.has(String(label).toLowerCase())) {
      if (!unknownLabels.has(label)) unknownLabels.set(label, []);
      unknownLabels.get(label).push(sid);
      continue;
    }
    const c = canonOf(label);
    if (!c) continue;                                    // 공용 모듈이 없는 컴포넌트는 대상 아님
    if (!c.tags.some((t) => used.has(t))) {
      declaredGaps.push({ screen: sid, label, id: c.id, expect: c.tags.join('|') });
    }
  }

  const declaredIds = new Set(labels.map((l) => idByLabel.get(String(l).toLowerCase())).filter(Boolean));
  for (const c of canonById.values()) {
    if (!c.tags.some((t) => used.has(t))) continue;
    if (!declaredIds.has(c.id)) {
      undeclared.push({ screen: sid, id: c.id, tag: c.tags.find((t) => used.has(t)) });
    }
  }
}

const key = (g) => `${g.screen}::${g.label}`;
const current = declaredGaps.map(key).sort();

if (update) {
  // ⚠ reasons 는 사람이 적은 판단 기록이라 **반드시 이어받는다.**
  //   예전 구현은 통째로 새로 써서 --update-baseline 한 번에 이유가 전부 날아갔다(2026-08-10 실제 발생).
  //   숫자만 남고 "왜 부채인지"가 사라지면 기준선은 그냥 커지는 숫자가 된다.
  const prev = existsSync(join(root, BASELINE))
    ? JSON.parse(readFileSync(join(root, BASELINE), 'utf8'))
    : {};
  writeFileSync(join(root, BASELINE), `${JSON.stringify({
    note: prev.note || '공용 컴포넌트를 선언만 하고 쓰지 않은 곳. 줄어드는 방향으로만 갱신하세요. 대부분의 원인은 "공용이 실제 화면의 밀도·상태·API 를 감당하지 못함"입니다 — reasons 참고.',
    count: current.length,
    gaps: current,
    ...(prev.reasons ? { reasons: prev.reasons } : {}),
    ...(prev.resolved ? { resolved: prev.resolved } : {}),
  }, null, 2)}\n`, 'utf8');
  console.log(`[check-component-use] ✅ 기준선 기록 — 불일치 ${current.length}건 → ${BASELINE}`);
  process.exit(0);
}

const totalDeclared = declaredGaps.length + Object.entries(LIBRARY_TEMPLATES)
  .reduce((n, [sid, m]) => n + (m.uses || []).filter((l) => {
    const c = canonOf(l);
    return c && c.tags.some((t) => new Set((USAGE_BY_SCREEN[sid] || {}).components || []).has(t));
  }).length, 0);

console.log(`[check-component-use] 공용 모듈 ${canonByLabel.size}종 · 선언 ${totalDeclared}건 중 실제 사용 ${totalDeclared - declaredGaps.length}건`);

const byLabel = declaredGaps.reduce((m, g) => { m[g.label] = (m[g.label] || 0) + 1; return m; }, {});
if (declaredGaps.length) {
  console.log(`  ▸ 선언했으나 공용을 쓰지 않음 ${declaredGaps.length}건 — ${Object.entries(byLabel).map(([k, v]) => `${k} ${v}`).join(' · ')}`);
  console.log('    (화면이 같은 것을 인라인으로 다시 그렸다는 뜻입니다. 선언을 고치거나 공용으로 바꾸세요.)');
}
if (unknownLabels.size) {
  console.log(`  ▸ 공용에 없는 컴포넌트를 구성으로 선언 ${unknownLabels.size}종 — 문서·별칭 어디에도 없습니다`);
  for (const [label, screens] of unknownLabels) {
    console.log(`      "${label}" — ${screens.length}화면 (${screens.slice(0, 2).join(', ')}${screens.length > 2 ? ' …' : ''})`);
  }
  console.log('    (공용화가 안 된 것이면 그대로 두되, 오타·임의 명칭이면 고치세요.)');
}
if (undeclared.length) {
  console.log(`  ▸ 공용을 쓰는데 uses 에 없음 ${undeclared.length}건 — plan_screen 추천에서 빠집니다`);
  for (const u of undeclared.slice(0, 8)) console.log(`      ${u.screen} ← ${u.tag} (${u.id})`);
}

if (!existsSync(join(root, BASELINE))) {
  console.error(`\n[check-component-use] ❌ 기준선이 없습니다. --update-baseline 로 현재 상태를 먼저 기록하세요.`);
  process.exit(1);
}
const base = JSON.parse(readFileSync(join(root, BASELINE), 'utf8'));
const known = new Set(base.gaps || []);
const added = current.filter((k) => !known.has(k));
const fixed = [...known].filter((k) => !current.includes(k));

if (fixed.length) {
  console.log(`\n  ✅ 해소 ${fixed.length}건 — 기준선을 줄여 기록하세요: npm run check:cmpuse -- --update-baseline`);
  for (const f of fixed.slice(0, 8)) console.log(`      ${f}`);
}
if (added.length) {
  console.error(`\n[check-component-use] ❌ 새 불일치 ${added.length}건 (기준선 ${known.size}건 대비 악화)`);
  for (const a of added) {
    const g = declaredGaps.find((x) => key(x) === a);
    console.error(`      ${g.screen} : ${g.label} — 기대 태그 <${g.expect}>`);
  }
  console.error('    공용을 쓰거나(권장), 선언이 틀렸다면 templates.js 의 uses 를 고치세요.');
  process.exit(1);
}
console.log(`\n[check-component-use] ✅ 기준선 대비 악화 없음 (알려진 부채 ${known.size}건)`);
