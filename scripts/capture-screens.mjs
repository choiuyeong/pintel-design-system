/**
 * Library 화면 캡처 — MCP 가 get_component({id, screenshot:true}) 응답에 붙이는 그림을 만듭니다.
 *   node scripts/capture-screens.mjs                  # 전 화면(개발 서버 필요 · npm run dev)
 *   node scripts/capture-screens.mjs --id library-login [--id …]   # 일부만 다시 찍고 목록에 합칩니다
 *   node scripts/capture-screens.mjs --check          # 낡은 그림 · 없는 그림 보고(실패시키지 않음 · 파일 유실만 실패)
 *   node scripts/capture-screens.mjs --check --strict # 배포 전 — 낡음·누락도 실패
 *
 * 왜 필요한가 — 멀티모달 RAG 트랙 ③(docs/multimodal-rag-plan.md). 부르는 모델은 그림을 볼 수 있는데
 *   이 서버는 코드와 글만 줬습니다. 배치·밀도·위계는 코드보다 그림이 빨리 전합니다. **정본은 여전히 코드**이고
 *   그림은 보조입니다.
 *
 * 찍는 법: scripts/verify-screen.mjs --thumbs 를 그대로 씁니다 — 캡처 시점(렌더 후 700ms)이 화면 연출 시각과
 *   짝으로 맞춰져 있어(ARRIVE_AT 등) 따로 찍으면 **밀려나는 도중**이 찍힙니다. 제품 창만 잘라 1280 폭 JPEG 로 둡니다.
 *
 * 낡음 판정: 목록에 **찍을 때의 화면 소스 해시**(templates-code 의 그 화면 code)를 적어 두고, MCP 가 응답할 때
 *   지금 해시와 견줍니다(stale). ⚠ 공용 컴포넌트·토큰만 바뀐 경우는 이 해시가 못 잡습니다.
 * ⚠ --check 가 실패시키지 않는 이유: 화면을 고칠 때마다 Chrome 을 돌리게 하면 Stop 훅(check:all)이 무거워집니다.
 *   대신 **응답이 stale 을 말합니다** — 낡은 그림을 조용히 주는 일은 없습니다.
 */
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { LIBRARY_TEMPLATES } from '../src/data/templates.js';
import { SCREEN_SHOTS } from '../src/data/screen-shots.js';
import { screenSrcHash } from '../mcp/tools.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = 'src/data/screen-shots.js';
const DIR = 'public/screens';
const argv = process.argv.slice(2);
const ids = [];
for (let i = 0; i < argv.length; i += 1) if (argv[i] === '--id') { ids.push(argv[i + 1]); i += 1; }
const all = Object.keys(LIBRARY_TEMPLATES);

if (argv.includes('--check')) {
  const missing = all.filter((id) => !SCREEN_SHOTS[id]);
  const stale = all.filter((id) => SCREEN_SHOTS[id] && SCREEN_SHOTS[id].srcHash !== screenSrcHash(id));
  const lost = Object.values(SCREEN_SHOTS).filter((s) => !existsSync(join(root, 'public', s.path)));
  const line = `화면 ${all.length} · 캡처 ${all.length - missing.length} · 낡음 ${stale.length} · 없음 ${missing.length}${lost.length ? ` · ⚠ 목록엔 있는데 파일 없음 ${lost.length}` : ''}`;
  console.error(`[capture-screens] ${stale.length || missing.length || lost.length ? 'ℹ️' : '✅'} ${line}`);
  if (stale.length) console.error(`  낡음(응답이 stale 로 알립니다): ${stale.slice(0, 8).join(', ')}${stale.length > 8 ? ` 외 ${stale.length - 8}` : ''}`);
  if (stale.length || missing.length) console.error('  다시 찍기: npm run dev 후 npm run capture:screens (일부만: -- --id <화면id>)');
  // 목록엔 있는데 파일이 없는 것은 **언제나** 실패입니다 — 응답이 available:true 인데 그림이 없게 됩니다.
  //   --strict(배포 전용)는 낡음·누락도 실패로 봅니다. 평소 check:all 에서는 보고만 합니다(머리말).
  const strict = argv.includes('--strict');
  process.exit(lost.length || (strict && (stale.length || missing.length)) ? 1 : 0);
}

// 확인 전 자산이 **개발 서버 기본**인 화면은 찍지 않습니다 — opt 없이 그린 기본값이 그 자산이라 public/screens(추적 · 배포 · MCP screenshot)로 나갑니다
//   (public/<폴더>/README.md 그 파일 행에 「확인 전」이 남아 있는 동안만 · 확인되면 저절로 풀림 · 2026-12-07 거리 지도 · 코치 K-137).
const DEV_DEFAULT_UNCONFIRMED = { 'library-auto-gis-tilt': 'maps/gis-tilt-street.jpg', 'library-fast-search-01': 'fastsearch/people-8.jpg', 'library-fast-search-02': 'fastsearch/people-8.jpg', 'library-fast-search-03': 'fastsearch/people-8.jpg', 'library-fast-search-04': 'fastsearch/people-8.jpg' };
const unconfirmed = (rel) => { const [dir, file] = rel.split('/'); const p = join(root, 'public', dir, 'README.md'); if (!existsSync(p)) return false; return readFileSync(p, 'utf8').split('\n').some((l) => l.startsWith(`| ${file} |`) && l.includes('확인 전')); };
const skipped = Object.entries(DEV_DEFAULT_UNCONFIRMED).filter(([, rel]) => unconfirmed(rel)).map(([id]) => id);
if (skipped.length) console.error(`[capture-screens] ⚠ 건너뜀(개발 서버 기본이 확인 전 자산 · public/<폴더>/README.md): ${skipped.join(', ')}`);
const targets = (ids.length ? ids : all).filter((id) => !skipped.includes(id));
const tmp = join(tmpdir(), `pintel-thumbs-${process.pid}`);
const shots = join(tmpdir(), `pintel-verify-${process.pid}`);
const args = ['scripts/verify-screen.mjs', '--thumbs', tmp, '--shot', shots, ...targets.flatMap((id) => ['--id', id])];
console.error(`[capture-screens] ${targets.length}개 화면 캡처 중 — verify-screen --thumbs`);
const r = spawnSync(process.execPath, args, { cwd: root, stdio: ['ignore', 'ignore', 'inherit'] });
// ⚠ verify-screen 은 측정 결함이 있으면 1 로 끝납니다 — 캡처는 그와 별개로 쓸 수 있어 막지 않습니다.
if (r.status !== 0) console.error('[capture-screens] ℹ️ verify-screen 이 측정 결함을 보고했습니다(위 출력). 캡처는 계속 씁니다.');

mkdirSync(join(root, DIR), { recursive: true });
const next = { ...SCREEN_SHOTS };
const today = new Date().toISOString().slice(0, 10);
let n = 0;
for (const id of targets) {
  const jpg = join(tmp, `${id}.jpg`);
  if (!existsSync(jpg)) { console.error(`  ✗ ${id} — 캡처 없음(렌더 실패?)`); continue; }
  const dims = JSON.parse(readFileSync(join(tmp, `${id}.json`), 'utf8'));
  const path = `screens/${id}.jpg`;
  copyFileSync(jpg, join(root, 'public', path));
  next[id] = {
    path, w: dims.w, h: dims.h, ...(dims.cropped ? { cropped: true, fullH: dims.fullH } : {}),
    bytes: statSync(jpg).size, srcHash: screenSrcHash(id), capturedAt: today,
  };
  n += 1;
}
// 등록이 사라진 화면의 항목은 뺍니다(그림 파일은 남겨 둡니다 — 지우는 건 사람이 봅니다).
for (const id of Object.keys(next)) if (!LIBRARY_TEMPLATES[id]) delete next[id];

const sorted = Object.fromEntries(Object.keys(next).sort().map((k) => [k, next[k]]));
writeFileSync(join(root, OUT), `/* 자동 생성 파일 — 직접 수정 금지. 'node scripts/capture-screens.mjs' 로 재생성됩니다. */
/* Library 화면 캡처 목록. MCP get_component({id, screenshot:true}) 가 이 그림을 응답에 붙입니다. */
/* srcHash = 찍을 때의 화면 소스 해시(mcp/tools.mjs screenSrcHash). 지금 해시와 다르면 응답이 stale 로 알립니다. */
export const SCREEN_SHOTS = ${JSON.stringify(sorted, null, 2)};
`, 'utf8');
const kb = Math.round(Object.values(sorted).reduce((a, s) => a + s.bytes, 0) / 1024);
console.error(`[capture-screens] ✅ ${n}/${targets.length} 캡처 · 목록 ${Object.keys(sorted).length}개 · 합계 ${kb}KB → ${DIR}/ · ${OUT}`);
