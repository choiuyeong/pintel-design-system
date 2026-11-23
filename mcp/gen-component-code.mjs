/**
 * Pintel DS 공용 컴포넌트(src/ds/*.jsx)의 소스를 추출해 src/data/components-code.js 로 생성합니다.
 *
 * src/ds/*.jsx 가 단일 출처이며, 이 파일이 생성한 code/importPath 를
 * components.js 가 COMPONENT_DOCS 에 병합합니다(문서 사이트·MCP 공통).
 *   직접 실행:  node mcp/gen-component-code.mjs
 *   빌드 시 자동 실행(package.json prebuild).
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { DS_MODULES as MODULES } from './ds-modules.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');

// 선두 JSDoc 헤더(단일 출처 안내) 1개를 제거해 표시용 코드를 정돈.
function stripHeader(src) {
  const m = src.match(/^\s*\/\*\*[\s\S]*?\*\/\s*\n/);
  return (m ? src.slice(m[0].length) : src).trim();
}

const out = {};
for (const [id, file] of Object.entries(MODULES)) {
  const rel = `src/ds/${file}`;
  const raw = readFileSync(join(root, rel), 'utf8');
  out[id] = { file: rel, code: stripHeader(raw) };
}

const banner = '// ⚠️ 자동 생성 파일 — 직접 수정하지 마세요. 원본: src/ds/*.jsx (생성: mcp/gen-component-code.mjs)\n';
const target = join(root, 'src/data/components-code.js');
const next = `${banner}export const COMPONENT_CODE = ${JSON.stringify(out, null, 2)};\n`;
// --check(check:props) — 공용 소스를 고치고 재생성을 잊으면 MCP get_component 가 옛 코드를 줍니다(2026-11-04 코치 지적).
if (process.argv.includes('--check')) {
  const cur = existsSync(target) ? readFileSync(target, 'utf8').replace(/\r\n/g, '\n') : '';
  if (cur !== next) { console.error('[gen-component-code] ❌ src/data/components-code.js 가 src/ds 와 어긋납니다 — npm run gen:component-code'); process.exit(1); }
  console.log('[gen-component-code] ✅ 공용 코드 최신');
  process.exit(0);
}
writeFileSync(target, next);
console.log(`[gen-component-code] ✅ ${Object.keys(out).length}개 공용 컴포넌트 코드 생성 → src/data/components-code.js`);
