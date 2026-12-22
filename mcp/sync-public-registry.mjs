/**
 * 공개판 저장소로 옮기기 — registry/r · registry/README.md 를 공개 저장소 폴더에 그대로 복사합니다.
 *   실행:  npm run sync:public-registry                  (기본 ../pintel-ds-registry)
 *          node mcp/sync-public-registry.mjs <폴더>
 *
 * 공개 저장소에는 **생성물만** 있습니다. 거기서 손으로 고치지 마세요 — 다음 복사 때 덮입니다.
 * 복사 전에 세 가지를 보고, 하나라도 걸리면 복사하지 않습니다(종료코드 1).
 *   ① 생성물이 최신이고 금지어가 없나(gen-public-registry --check)
 *   ② 대상이 정본 레포 자신이 아닌가(정본의 README 를 덮어쓰지 않게)
 *   ③ 대상 저장소의 **이력**에 제외 항목(EXCLUDE) · 금지어가 없나 — 저장소를 올리면 이력도 같이 올라갑니다.
 *      지우는 커밋을 더해도 앞 커밋에 남은 것은 그대로 보입니다. 걸리면 이력을 새로 시작한 커밋 하나로 올리세요(코치 K-158).
 * 커밋 · 올리기(push)는 하지 않습니다 — 그 폴더에서 사람이 합니다.
 */
import { cpSync, rmSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';
import { EXCLUDE, FORBIDDEN, kebab } from './public-registry-policy.mjs';

const root = resolve(join(dirname(fileURLToPath(import.meta.url)), '..'));
const dest = resolve(process.argv[2] || join(root, '..', 'pintel-ds-registry'));
const fail = (msg) => { console.error(`[sync-public-registry] ❌ ${msg}`); process.exit(1); };

if (dest.toLowerCase() === root.toLowerCase()) fail(`${dest} 는 정본 레포입니다 — 공개 저장소 폴더를 주세요.`);
if (!existsSync(join(dest, '.git'))) fail(`${dest} 가 git 저장소가 아닙니다.`);

execFileSync(process.execPath, [join(root, 'mcp', 'gen-public-registry.mjs'), '--check'], { stdio: 'inherit' });

let hist = '';
try {
  hist = execFileSync('git', ['-C', dest, 'log', '--all', '-p', '--format=commit %h'], { encoding: 'utf8', maxBuffer: 1 << 28 });
} catch { hist = ''; } // 커밋이 아직 없으면 볼 이력도 없습니다.
const hits = [];
let commit = '';
for (const line of hist.split('\n')) {
  if (line.startsWith('commit ')) { commit = line.slice(7); continue; }
  for (const n of Object.keys(EXCLUDE)) if (line.includes(`${kebab(n)}.json`)) hits.push(`${commit} · 제외 항목 ${kebab(n)}.json`);
  if (!line.startsWith('+')) continue;
  for (const [re, why] of FORBIDDEN) if (re.test(line)) hits.push(`${commit} · ${why}`);
}
if (hits.length) {
  fail(`대상 저장소 이력에 제외 항목 · 금지어가 남아 있습니다 — 올리면 이력째 보입니다. 이력을 새로 시작한 커밋 하나로 만드세요.\n  ${[...new Set(hits)].slice(0, 8).join('\n  ')}`);
}

rmSync(join(dest, 'r'), { recursive: true, force: true });
cpSync(join(root, 'registry', 'r'), join(dest, 'r'), { recursive: true });
cpSync(join(root, 'registry', 'README.md'), join(dest, 'README.md'));
console.log(`[sync-public-registry] ✅ ${dest} 로 복사했습니다 — 그 폴더에서 git diff 로 확인 후 커밋하세요.`);
