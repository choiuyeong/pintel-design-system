/**
 * 문서 절 색인 재료 — DESIGN.md · docs/*.md 를 **절 단위**로 잘라 MCP 가 싣고 다닐 수 있게 합니다.
 *   실행:  node mcp/gen-docs-chunks.mjs          →  src/data/docs-chunks.js
 *          node mcp/gen-docs-chunks.mjs --check  (낡으면 종료코드 1)
 *
 * 왜 필요한가: 이 시스템의 **규칙과 그 이유**(「28 은 왜 축에 없나」 「그림자는 언제 쓰나」)는 전부 문서에
 *   있는데, MCP 는 문서를 한 줄도 못 봤습니다. 원격 엔드포인트(Cloudflare·Netlify 함수)는 파일을 읽을 수
 *   없어서, 문서를 **번들에 싣는 생성물**로 내려야 search_docs 가 닿습니다(usage-index 와 같은 이유).
 *
 * 자르는 법: `## ` 절 하나가 한 조각입니다. 절이 MAX 를 넘으면 `### ` 로 한 번 더 자르고,
 *   그래도 넘으면 문단 경계에서 나눕니다(「(계속 2)」). 조각 하나가 곧 search_docs({ref}) 의 응답이라
 *   **한 번 받아도 컨텍스트가 크게 깎이지 않는 크기**가 기준입니다(≈1k토큰).
 *
 * ⚠ 하위 폴더(docs/metrics · docs/research · docs/decks)는 싣지 않습니다 — 기록·원자료이지 규칙이 아닙니다.
 */
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = 'src/data/docs-chunks.js';
const checkOnly = process.argv.includes('--check');
const MAX = 3600;

const files = ['DESIGN.md', ...readdirSync(join(root, 'docs')).filter((f) => f.endsWith('.md')).sort().map((f) => `docs/${f}`)];

/** heading 레벨(## 또는 ###)로 나눕니다. 머리 앞의 글(제목·서문)은 heading 없이 첫 조각이 됩니다. */
function splitBy(text, marker) {
  const out = [];
  let cur = { heading: null, lines: [] };
  for (const line of text.split('\n')) {
    if (line.startsWith(marker)) {
      if (cur.lines.join('\n').trim()) out.push(cur);
      cur = { heading: line.slice(marker.length).trim(), lines: [] };
    } else cur.lines.push(line);
  }
  if (cur.lines.join('\n').trim()) out.push(cur);
  return out.map((s) => ({ heading: s.heading, text: s.lines.join('\n').trim() }));
}

/** 문단 경계에서 MAX 이하로 나눕니다(코드 블록 중간은 자르지 않도록 빈 줄 기준). */
function splitParagraphs(text) {
  const parts = [];
  let buf = '';
  for (const p of text.split(/\n{2,}/)) {
    if (buf && (buf.length + p.length + 2) > MAX) { parts.push(buf); buf = p; } else buf = buf ? `${buf}\n\n${p}` : p;
  }
  if (buf) parts.push(buf);
  return parts;
}

const chunks = [];
for (const file of files) {
  const src = readFileSync(join(root, file), 'utf8').replace(/\r\n/g, '\n');
  const title = (src.match(/^# (.+)$/m) || [])[1] || file;
  for (const sec of splitBy(src.replace(/^# .+$/m, ''), '## ')) {
    const h2 = sec.heading || '머리말';
    const subs = sec.text.length > MAX ? splitBy(sec.text, '### ') : [{ heading: null, text: sec.text }];
    for (const sub of subs) {
      const heading = sub.heading ? `${h2} › ${sub.heading}` : h2;
      const pieces = sub.text.length > MAX ? splitParagraphs(sub.text) : [sub.text];
      pieces.forEach((text, i) => {
        const h = pieces.length > 1 && i > 0 ? `${heading} (계속 ${i + 1})` : heading;
        chunks.push({ ref: `${file}#${h}`, file, doc: title, heading: h, text });
      });
    }
  }
}

// ref 는 search_docs({ref}) 의 열쇠라 겹치면 안 됩니다(같은 제목의 절이 한 문서에 두 번 있을 수 있습니다).
const seen = new Map();
for (const c of chunks) {
  const n = (seen.get(c.ref) || 0) + 1;
  seen.set(c.ref, n);
  if (n > 1) { c.heading = `${c.heading} (${n})`; c.ref = `${c.file}#${c.heading}`; }
}

const out = `/* 자동 생성 파일 — 직접 수정 금지. 'node mcp/gen-docs-chunks.mjs' 로 재생성됩니다. */
/* DESIGN.md · docs/*.md 의 절 단위 조각. MCP search_docs 가 색인하고 search_docs({ref}) 가 전문을 돌려줍니다. */
export const DOCS_CHUNKS = ${JSON.stringify(chunks, null, 1)};
`;

if (checkOnly) {
  const p = join(root, OUT);
  if (!existsSync(p) || readFileSync(p, 'utf8').replace(/\r\n/g, '\n') !== out) {
    console.error(`[gen-docs-chunks] ❌ ${OUT} 이 문서와 어긋납니다. node mcp/gen-docs-chunks.mjs 로 재생성하세요.`);
    console.error('  (낡은 채로 두면 search_docs 가 **옛 규칙을 근거로** 답합니다.)');
    process.exit(1);
  }
  console.error(`[gen-docs-chunks] ✅ ${OUT} 최신 (문서 ${files.length} · 조각 ${chunks.length})`);
  process.exit(0);
}

writeFileSync(join(root, OUT), out, 'utf8');
const big = chunks.filter((c) => c.text.length > MAX);
console.error(`[gen-docs-chunks] ✅ ${OUT} — 문서 ${files.length} · 조각 ${chunks.length} · ${Math.round(out.length / 1024)}KB`
  + (big.length ? ` · ⚠ MAX 초과 ${big.length}(문단 없이 긴 표·코드)` : ''));
