#!/usr/bin/env node
// 사용(약관) 확인 전 그림이 배포물(dist)에 실리지 않게 막습니다(코치 K-25 · 2026-11-12 지도 이미지).
//   public/<폴더>/README.md 표의 「사용」 칸에 「확인 전」이 있는 파일명을 모으고, dist/<폴더>/<파일> 이 있으면 실패합니다.
//   「배포 전에 묻는다」를 문장으로만 두지 않으려고 postbuild 에 붙였습니다. 확인되면 README 사용 칸을 「확인됨(날짜 · 누가)」으로 바꿉니다.
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
const root = process.cwd();
const pub = join(root, 'public');
const dist = join(root, 'dist');
const bad = [];
for (const dir of readdirSync(pub)) {
  const d = join(pub, dir);
  if (!statSync(d).isDirectory()) continue;
  const readme = join(d, 'README.md');
  if (!existsSync(readme)) continue;
  for (const line of readFileSync(readme, 'utf8').split(/\r?\n/)) {
    if (!line.startsWith('|') || !line.includes('확인 전')) continue;
    const file = line.split('|')[1]?.trim();
    if (file && !file.startsWith('---') && file !== '파일' && existsSync(join(dist, dir, file))) bad.push(`${dir}/${file}`);
  }
}
if (bad.length) {
  console.error(`[check-asset-license] ❌ 사용 확인 전 파일이 배포물에 있습니다: ${bad.join(' · ')} — 오너에게 확인받고 README 사용 칸을 「확인됨(날짜 · 누가)」으로 바꾼 뒤 다시 빌드하세요.`);
  process.exit(1);
}
console.log('[check-asset-license] ✅ 사용 확인 전 파일 없음');
