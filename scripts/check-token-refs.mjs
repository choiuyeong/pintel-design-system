/**
 * 토큰 참조 검사 — 화면이 참조하는 토큰이 실제로 정의돼 있는지, 레이어 순서가 규칙을 지키는지 검사합니다.
 *   실행:  node scripts/check-token-refs.mjs        (위반 있으면 종료코드 1)
 *
 * 왜 필요한가: `TYPE.caption3` 처럼 없는 토큰을 참조하면 예외가 나지 않습니다 — `undefined` 가 스프레드되어
 *   그 스타일만 조용히 사라집니다. 화면은 "조금 이상해" 보이고, 어디가 문제인지는 눈으로 못 찾습니다.
 *   근거 데이터는 usage-index(실제 화면 소스에서 추출한 참조)이므로 새 화면도 자동으로 검사 대상이 됩니다.
 *
 * 규칙:
 *   ① 화면이 참조하는 SP[n]·TYPE.*·T.*·W.*·Z.*·SEM.*·R[n]·R.full·SPACE.*·CH.* 은 모두 tokens.js 에 정의돼 있어야 한다.
 *      R(모서리)은 스케일이 0·2·4·6·8·10·12·16·full 뿐이라, R[7] 처럼 스케일 밖을 쓰면 실패합니다.
 *   ② Z(레이어)는 아래 순서대로 값이 엄격히 증가해야 한다 — 층이 뒤집히면 오버레이가 서로를 덮는다.
 *   ③ Z 값에 중복이 없어야 한다(같은 값이면 렌더 순서에 따라 결과가 달라져 재현이 안 된다).
 */
// SEM 은 SEMANTIC(슬롯별 배열)을 key→value 로 평탄화한 것이다. 화면 코드가 쓰는 쪽은 SEM 이므로
//  참조 검사도 SEM 을 기준으로 한다(SEMANTIC 에 대조하면 전부 미정의로 잡힌다).
import { T, TYPE, W, SP, Z, SEM, R, SPACE, CH, LAYOUT, STATE } from '../src/data/tokens.js';
import { USAGE_BY_TOKEN } from '../src/data/usage-index.js';

// 레이어 순서 공용 — 아래에서 위로. 새 층을 넣으면 여기에도 넣어야 검사가 유효하다.
const Z_ORDER = ['base', 'raised', 'sticky', 'dropdown', 'overlayBackdrop', 'modal', 'popover', 'toast', 'tooltip'];

const problems = [];

// ── ① 정의되지 않은 토큰 참조
const resolve = (key) => {
  if (key.startsWith('SP[')) return SP[Number(key.slice(3, -1))];
  if (key.startsWith('TYPE.')) return TYPE[key.slice(5)];
  if (key.startsWith('W.')) return W[key.slice(2)];
  if (key.startsWith('Z.')) return Z?.[key.slice(2)];
  // 모서리 — R[8] 같은 숫자 단계와 R.full(pill).
  //   스케일이 0·2·4·6·8·10·12·16·full 뿐이므로 R[7] 처럼 스케일 밖을 쓰면 여기서 실패합니다.
  if (key.startsWith('R[')) return R?.[Number(key.slice(2, -1))];
  if (key === 'R.full') return R?.full;
  // 간격 의미 층 — SPACE.item 처럼 **관계 이름**입니다. 오타(SPACE.items)는 예외가 아니라
  //   undefined 스프레드로 조용히 여백만 사라지므로 여기서 잡습니다(R[7] 과 같은 이유).
  if (key.startsWith('SPACE.')) return SPACE?.[key.slice(6)];
  // 클릭 높이 축 — CH.sm 처럼 공용 Button 의 size 이름과 같은 키만 있습니다.
  if (key.startsWith('CH.')) return CH?.[key.slice(3)];
  // 화면 골격 — LAYOUT.frame · LAYOUT.shell.titleBar 처럼 중첩 키입니다.
  if (key.startsWith('STATE.')) return STATE?.[key.slice(6)];
  if (key.startsWith('LAYOUT.')) {
    let cur = LAYOUT;
    for (const part of key.slice(7).split('.')) cur = cur?.[part];
    return cur;
  }
  if (key.startsWith('SEM.')) {
    let cur = SEM;
    for (const part of key.slice(4).split('.')) cur = cur?.[part];
    return cur;
  }
  if (key.startsWith('T.')) return T[key.slice(2)];
  return undefined;
};

for (const [key, screens] of Object.entries(USAGE_BY_TOKEN)) {
  if (resolve(key) === undefined) {
    problems.push(`${key} — 정의 없는 토큰 참조 (${screens.length}화면: ${screens.slice(0, 3).join(', ')}${screens.length > 3 ? ' …' : ''})`);
  }
}

// ── ② Z 레이어 순서 · ③ 중복
if (!Z) {
  problems.push('Z(z-index) 토큰이 없습니다 — tokens.js 확인');
} else {
  const missing = Z_ORDER.filter((k) => Z[k] === undefined);
  const extra = Object.keys(Z).filter((k) => !Z_ORDER.includes(k));
  if (missing.length) problems.push(`Z 순서 공용에 있으나 토큰에 없음: ${missing.join(', ')}`);
  if (extra.length) problems.push(`Z 토큰에 있으나 순서 공용에 없음: ${extra.join(', ')} — Z_ORDER 에 위치를 명시하세요`);

  for (let i = 1; i < Z_ORDER.length; i += 1) {
    const [prev, cur] = [Z_ORDER[i - 1], Z_ORDER[i]];
    if (Z[prev] === undefined || Z[cur] === undefined) continue;
    if (!(Z[cur] > Z[prev])) problems.push(`Z 층 역전: ${prev}(${Z[prev]}) → ${cur}(${Z[cur]}) — 위 층이 더 커야 합니다`);
  }
  const seen = new Map();
  for (const [k, v] of Object.entries(Z)) {
    if (seen.has(v)) problems.push(`Z 값 중복: ${seen.get(v)} 와 ${k} 가 모두 ${v} — 렌더 순서에 따라 결과가 달라집니다`);
    else seen.set(v, k);
  }
}

const summary = `참조 토큰 ${Object.keys(USAGE_BY_TOKEN).length}종 · Z 층 ${Z ? Object.keys(Z).length : 0}개`;
if (problems.length === 0) {
  console.log(`[check-token-refs] ✅ 토큰 참조·레이어 순서 정상 — ${summary}`);
  process.exit(0);
}
console.error(`[check-token-refs] ❌ 위반 ${problems.length}건 — ${summary}`);
for (const p of problems) console.error(`  · ${p}`);
process.exit(1);
