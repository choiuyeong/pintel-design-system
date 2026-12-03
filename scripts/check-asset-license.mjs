#!/usr/bin/env node
// 사용(약관) 확인 전 그림이 배포물(dist)에 실리지 않게 막습니다(코치 K-25 · 2026-11-12 지도 이미지).
//   public/<폴더>/README.md 표의 「사용」 칸에 「확인 전」이 있는 파일명을 모으고, dist/<폴더>/<파일> 이 있으면 실패합니다.
//   「배포 전에 묻는다」를 문장으로만 두지 않으려고 postbuild 에 붙였습니다. 확인되면 README 사용 칸을 「확인됨(날짜 · 누가)」으로 바꿉니다.
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
// --tracked — 배포물이 아니라 **git 에 올라간(추적 중인) 파일**을 봅니다(2026-11-25 코치 K-76: 확인 전 그림의 나가는 길이 배포 하나만 막혀 있었음 — 묶음 커밋에 함께 들어가면 되돌리기 어려움).
//   check:all 에서 돕니다(npm run check:assets). 스테이징만 한 것(git add)도 ls-files 에 나와 잡힙니다.
// 검사 후보(오너 판단 · 미구현): dist 에 파일이 없어도 번들 js 에 그 경로 문자열(/maps/<파일>)이 있으면 보고 — 파일만 빼고 옵션은 남는 실수를 잡음(2026-11-25 · 코치 K-84 · 지금은 옵션을 import.meta.env.DEV 로 막음).
const TRACKED = process.argv.includes('--tracked');
const tracked = (rel) => { try { return execFileSync('git', ['ls-files', '--', rel], { cwd: process.cwd(), encoding: 'utf8' }).trim() !== ''; } catch { return false; } };
const root = process.cwd();
const pub = join(root, 'public');
const dist = join(root, 'dist');
const bad = [];
let distCache = null;
const distJs = () => {
  if (distCache) return distCache;
  distCache = [];
  const walk = (d) => { if (!existsSync(d)) return; for (const n of readdirSync(d)) { const p = join(d, n); if (statSync(p).isDirectory()) walk(p); else if (/\.(m?js|html)$/.test(n)) distCache.push(readFileSync(p, 'utf8')); } };
  walk(dist);
  return distCache;
};
for (const dir of readdirSync(pub)) {
  const d = join(pub, dir);
  if (!statSync(d).isDirectory()) continue;
  const readme = join(d, 'README.md');
  if (!existsSync(readme)) continue;
  for (const line of readFileSync(readme, 'utf8').split(/\r?\n/)) {
    if (!line.startsWith('|') || !line.includes('확인 전')) continue;
    const file = line.split('|')[1]?.trim();
    if (!file || file.startsWith('---') || file === '파일') continue;
    // 외부 서버 행(「외부 <호스트>」 · 2026-11-25 코치 K-78) — 파일이 아니라 배포 번들 안의 호스트 글자를 봅니다(--tracked 에서는 보지 않음 · 소스의 DEV 분기 안 주소는 정상).
    if (file.startsWith('외부 ')) { const host = file.slice(3).trim(); if (!TRACKED && distJs().some((t) => t.includes(host))) bad.push(`외부 ${host}(dist js)`); continue; }
    if (TRACKED ? tracked(`public/${dir}/${file}`) : existsSync(join(dist, dir, file))) bad.push(`${dir}/${file}`);
  }
}
// 인증키 값이 번들에 실렸나(.env · .env.* 의 VITE_*KEY* — 빌드하면 import.meta.env 값이 그대로 박힘)
if (!TRACKED) {
  for (const f of readdirSync(root).filter((n) => n === '.env' || n.startsWith('.env.'))) {
    for (const line of readFileSync(join(root, f), 'utf8').split(/\r?\n/)) {
      const m = line.match(/^\s*(VITE_[A-Z0-9_]*KEY[A-Z0-9_]*)\s*=\s*['"]?([^'"\s#]+)/);
      if (m && m[2].length >= 8 && distJs().some((t) => t.includes(m[2]))) bad.push(`${f} 의 ${m[1]} 값(dist js)`);
    }
  }
}
// 복사본 색 낡음(보고만 · 2026-12-02 코치 K-112) — public/asset3d/*.html 은 빌드 때 이 레포 토큰을 구워 넣은 **복사본**입니다.
//   :root 의 hex 가 tokens.js · event-severity.js 의 어떤 값과도 같지 않으면 이 레포 토큰이 바뀐 뒤 다시 복사하지 않은 것입니다.
//   실패로 치지 않는 이유: 고치는 손이 레포 밖(원본 재빌드)입니다 — check:screens 와 같은 처리. 원본 재빌드로 낡는 길은 이 검사가 못 봅니다(README).
{
  const known = new Set(['src/data/tokens.js', 'src/data/event-severity.js'].flatMap((f) => (existsSync(join(root, f)) ? [...readFileSync(join(root, f), 'utf8').matchAll(/#[0-9a-fA-F]{6}\b/g)].map((m) => m[0].toUpperCase()) : [])));
  const a3 = join(pub, 'asset3d');
  if (existsSync(a3)) {
    for (const n of readdirSync(a3).filter((x) => x.endsWith('.html'))) {
      const rootBlock = (readFileSync(join(a3, n), 'utf8').match(/:root\s*\{([^}]*)\}/) || [])[1] || '';
      const stale = [...rootBlock.matchAll(/(--[\w-]+)\s*:\s*(#[0-9a-fA-F]{6})\b/g)].filter((m) => !known.has(m[2].toUpperCase())).map((m) => `${m[1]} ${m[2]}`);
      if (stale.length) console.log(`[check-asset-license] ⚠ asset3d/${n} — 토큰에 없는 색 ${stale.length}개(${stale.join(' · ')}) · 이 레포 토큰이 바뀐 뒤 다시 복사하지 않았을 수 있음(보고만 — 원본 재빌드 후 복사)`);
    }
  }
}
if (bad.length) {
  console.error(`[check-asset-license] ❌ 사용 확인 전 파일이 ${TRACKED ? "git 에 올라가" : "배포물에"} 있습니다: ${bad.join(' · ')} — 오너에게 확인받고 README 사용 칸을 「확인됨(날짜 · 누가)」으로 바꾼 뒤 다시 빌드하세요.`);
  process.exit(1);
}
console.log(`[check-asset-license] ✅ 사용 확인 전 파일 없음(${TRACKED ? 'git 추적' : '배포물'})`);
