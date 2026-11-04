/**
 * 토큰 → CSS 커스텀 프로퍼티 생성
 *   실행:  node mcp/gen-css-vars.mjs        →  src/styles/tokens.generated.css
 *          node mcp/gen-css-vars.mjs --check  (낡으면 종료코드 1)
 *
 * 왜 필요한가: 화면(JSX)은 JS 토큰(`MO.base`)을 쓰지만 `src/index.css` 는 JS 를 못 씁니다.
 *   그래서 전역 CSS 만 값이 손으로 박혀 있었고, 토큰을 고쳐도 따라오지 않았습니다.
 *   같은 출처(src/data/tokens.js)에서 CSS 변수를 내서 양쪽을 묶습니다.
 *
 * 지금은 모션만 냅니다 — 색·간격은 화면이 인라인 스타일(JS 토큰)로 쓰고 있어
 *   CSS 변수가 필요한 곳이 전역 CSS 의 전환뿐입니다. 필요해지면 여기에 추가하세요.
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { MOTION_DURATION, MOTION_EASING, STATE } from '../src/data/tokens.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = 'src/styles/tokens.generated.css';
const checkOnly = process.argv.includes('--check');

const L = [];
L.push('/* 자동 생성 파일 — 직접 수정 금지. `node mcp/gen-css-vars.mjs` 로 재생성됩니다. */');
L.push('/* 단일 출처: src/data/tokens.js — JSX 는 MO.*, 전역 CSS 는 아래 변수를 씁니다. */');
L.push(':root {');
L.push('  /* Motion — duration */');
for (const d of MOTION_DURATION) L.push(`  --pintel-duration-${d.key}: ${d.ms}ms;   /* ${d.role} */`);
L.push('');
L.push('  /* Motion — easing */');
for (const e of MOTION_EASING) L.push(`  --pintel-easing-${e.key}: ${e.value};   /* ${e.role} */`);
L.push('');
L.push('  /* State — 상호작용 상태. 전역 CSS 가 :hover / :active / :focus-visible / :disabled 에서 씁니다. */');
L.push(`  --pintel-focus-width: ${STATE.focusWidth};   /* 포커스 링 두께 — 6곳이 3px 로 일관됐던 값 */`);
L.push(`  --pintel-focus-color: ${STATE.focusColor};   /* variant 없는 컴포넌트의 기본 링 색 */`);
L.push(`  --pintel-hover-overlay: ${STATE.hoverOverlay};   /* 표면 위 흰색 오버레이 */`);
L.push(`  --pintel-pressed-overlay: ${STATE.pressedOverlay};   /* 눌림 오버레이 — 원형 컨트롤은 위치 밀기가 안 보인다 */`);
L.push(`  --pintel-pressed-shift: ${STATE.pressedShift};   /* 눌림 — 색이 아니라 위치만 밈 */`);
L.push(`  --pintel-selected-tint: ${STATE.selectedTint};   /* 행·항목 선택 틴트 */`);
L.push(`  --pintel-disabled-opacity: ${STATE.disabledOpacity};`);
L.push('}');
const css = `${L.join('\n')}\n`;

if (checkOnly) {
  const p = join(root, OUT);
  if (!existsSync(p) || readFileSync(p, 'utf8').replace(/\r\n/g, '\n') !== css) {
    console.error(`[gen-css-vars] ❌ ${OUT} 이 토큰과 어긋납니다. node mcp/gen-css-vars.mjs 로 재생성하세요.`);
    process.exit(1);
  }
  console.log(`[gen-css-vars] ✅ ${OUT} 최신`);
  process.exit(0);
}

mkdirSync(join(root, 'src/styles'), { recursive: true });
writeFileSync(join(root, OUT), css, 'utf8');
console.log(`[gen-css-vars] ✅ ${OUT} — duration ${MOTION_DURATION.length} · easing ${MOTION_EASING.length}`);
