/**
 * 타이포그래피 규칙 린터 — TYPOGRAPHY 스케일이 **당근 Seed 의 줄높이 축**을 지키는지 검사합니다.
 *   실행:  node scripts/check-typography.mjs            (위반 있으면 종료코드 1)
 *
 * 왜 필요한가: 줄높이 값은 한 번 정하면 눈으로는 검증이 안 됩니다. 새 스타일을 추가하거나
 *   기존 값을 손대면 축에서 조용히 이탈하고, 그 뒤로는 "원래 그런 값"이 되어버립니다.
 *   이 스크립트는 tokens.js 의 규칙 주석과 실제 값이 어긋나는 순간 빌드를 세웁니다.
 *
 * ── 2026-09-02: 축을 우리 산출식에서 Seed 로 바꿨습니다 ────────────────────────
 *   전 규칙: ① 11~17px → 2×size−8  ② 18~24px → size+8  ③ 28px+ → 배율 1.25~1.38
 *            · 모든 줄높이 2px 격자(홀수 금지)   · Reading = Normal + 2px
 *   지금:    Seed `$font-size` ↔ `$line-height` 의 **같은 번호 짝**을 그대로 씁니다.
 *
 *   ⚠ **홀수 금지 규칙을 삭제했습니다.** Seed 축에 15·19·27·35 가 있어 홀수가 정상입니다.
 *     전 규칙의 근거였던 "반쪽 픽셀 정렬로 글자가 흐려진다"는 줄 상자를 위아래로 반씩
 *     배분할 때의 이야기이고, 줄 상자 자체는 정수 픽셀에 놓입니다.
 *
 *   ⚠ Seed 에 없는 크기 4종(15·17·36·56)은 Seed 가 답을 주지 않아 **보간값**을 씁니다.
 *     아래 OFF_SCALE 이 그 목록이고, 근거는 tokens.js TYPOGRAPHY 주석에 있습니다.
 *     **이 표를 늘리는 것으로 검사를 통과시키지 마세요** — 새 크기를 넣기 전에 Seed 스케일에
 *     대응하는 칸이 정말 없는지부터 확인하세요(있으면 그 칸을 쓰는 것이 맞습니다).
 */
import { TYPOGRAPHY } from '../src/data/tokens.js';

const px = (v) => Number(String(v).replace('px', ''));

/** Seed `$font-size` t1~t14 ↔ `$line-height` t1~t14 — 같은 번호끼리 짝입니다. */
const SEED_PAIR = {
  11: 15, 12: 16, 13: 18, 14: 19, 16: 22, 18: 24, 20: 27,
  22: 30, 24: 32, 26: 35, 28: 38, 32: 42, 40: 52, 48: 60,
};
/** Seed `$line-height` 14단 — Reading 변형이 "다음 칸"을 찾을 때 쓰는 사다리입니다. */
const SEED_LINE = Object.values(SEED_PAIR).sort((a, b) => a - b);

/**
 * Seed 스케일에 **크기 자체가 없는** 우리 스타일 — 이웃 두 칸을 선형 보간하고
 * Seed 배율 밴드(1.25~1.38) 안으로 떨어지는 쪽으로 반올림한 값입니다.
 * ★ Seed 준수가 아니라 **Seed 곡선 추정**입니다(근거는 tokens.js 주석).
 */
const OFF_SCALE = { 15: 20, 17: 23, 36: 47, 56: 70 };
const BAND = [1.25, 1.38];

const problems = [];
const normalBySize = new Map();   // Reading 검사용: 크기 → Normal 줄높이

// Reading 이 아닌 항목을 먼저 모은다(Reading 은 그 기준값의 "다음 칸"이어야 하므로)
for (const t of TYPOGRAPHY) {
  if (!t.key.endsWith('Reading')) normalBySize.set(px(t.fontSize), px(t.lineHeight));
}

for (const t of TYPOGRAPHY) {
  const size = px(t.fontSize);
  const line = px(t.lineHeight);
  const at = `${t.key} (${size}px/${line}px)`;

  // ── Reading 변형 — Seed 가 articleBody 를 `size t5 + line t6` 로 엇갈려 조합하는 것과 같은 방식.
  //    기준 줄높이보다 큰 **첫 Seed 칸**이어야 합니다.
  if (t.key.endsWith('Reading')) {
    const base = normalBySize.get(size);
    if (base == null) { problems.push(`${at} — 대응하는 Normal 스타일(${size}px)이 없음`); continue; }
    const want = SEED_LINE.find((v) => v > base);
    if (want == null) problems.push(`${at} — 기준 ${base}px 위에 Seed 줄높이 칸이 없음(축 최대 ${SEED_LINE.at(-1)})`);
    else if (line !== want) problems.push(`${at} — Reading 은 Seed 축의 다음 칸이어야 함(기대 ${want}px · 기준 ${base}px)`);
    continue;
  }

  // ── Seed 스케일에 크기가 있으면 짝이 정해져 있습니다.
  if (SEED_PAIR[size] != null) {
    if (line !== SEED_PAIR[size]) problems.push(`${at} — Seed 짝 이탈(기대 ${SEED_PAIR[size]}px)`);
    continue;
  }

  // ── Seed 에 없는 크기 — 보간표에 있어야 하고, 값도 그 표와 같아야 합니다.
  if (OFF_SCALE[size] != null) {
    if (line !== OFF_SCALE[size]) problems.push(`${at} — Seed 곡선 보간값 이탈(기대 ${OFF_SCALE[size]}px)`);
    else {
      const r = line / size;
      // 56px 은 Seed 최대(48)를 넘어 밴드 하한을 그대로 쓴 자리라 하한 미만만 잡습니다.
      if (r < BAND[0] - 1e-9) problems.push(`${at} — 배율 ${r.toFixed(3)} 가 Seed 밴드 하한(${BAND[0]}) 미만`);
    }
    continue;
  }

  problems.push(
    `${at} — Seed \`$font-size\` 스케일(${Object.keys(SEED_PAIR).join('·')})에 없고 보간표에도 없는 크기입니다. ` +
    `Seed 에 대응 칸이 정말 없는지 확인하고, 없다면 tokens.js 주석에 근거를 적은 뒤 OFF_SCALE 에 추가하세요.`
  );
}

if (problems.length === 0) {
  const offCount = TYPOGRAPHY.filter((t) => !t.key.endsWith('Reading') && SEED_PAIR[px(t.fontSize)] == null).length;
  console.log(`[check-typography] ✅ ${TYPOGRAPHY.length}개 스타일 전부 Seed 줄높이 축 준수 (Seed 짝 ${TYPOGRAPHY.length - offCount}종 · 곡선 보간 ${offCount}종)`);
  process.exit(0);
}
console.error(`[check-typography] ❌ 위반 ${problems.length}건`);
for (const p of problems) console.error(`  · ${p}`);
process.exit(1);
