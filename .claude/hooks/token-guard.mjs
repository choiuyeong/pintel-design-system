#!/usr/bin/env node
/**
 * PreToolUse 훅 (matcher: Edit|Write|MultiEdit) — 디자인 토큰 가드.
 *
 * 차단(exit 2): 폐기된 Primary 색상 #1751D9 / #3471FF / #004DFF.
 *   → 확정 Primary 토큰(#0066FF / #3385FF / #0052CC, T.primary 계열)으로 강제 교정 유도.
 *
 * 이 레포는 인라인 스타일 + raw hex가 관례라 '모든 hex 차단'은 노이즈가 크다.
 * 그래서 "명백히 틀린 폐기 Primary"만 하드 차단한다.
 * (소비 프로젝트에서 토큰 사용을 더 엄격히 강제하려면 아래 STRICT 블록을 켜면 된다.)
 */
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

// 차단 1건을 성과 로그에 누적(집계 실패가 가드 동작을 막지 않도록 완전 격리)
function recordBlock(filePath, matched) {
  try {
    const dir = '.claude/metrics';
    mkdirSync(dir, { recursive: true });
    const stamp = new Date().toISOString();
    appendFileSync(`${dir}/token-guard-blocks.jsonl`,
      JSON.stringify({ ts: stamp, file: filePath, matched }) + '\n');
    const countFile = `${dir}/token-guard-count.txt`;
    let n = 0;
    try { n = parseInt(readFileSync(countFile, 'utf8'), 10) || 0; } catch {}
    writeFileSync(countFile, String(n + 1) + '\n');
  } catch { /* 집계 실패는 무시 — 가드는 그대로 동작 */ }
}

const input = await new Promise((res) => {
  let d = '';
  process.stdin.on('data', (c) => (d += c));
  process.stdin.on('end', () => res(d));
});

let evt = {};
try { evt = JSON.parse(input || '{}'); } catch { process.exit(0); }

const ti = evt.tool_input || {};
const filePath = String(ti.file_path || '');

// UI 소스만 검사(.jsx/.tsx/.js/.css), 토큰 원본은 예외(원본은 raw 값 정의 허용)
if (!/\.(jsx?|tsx?|css)$/i.test(filePath)) process.exit(0);
if (/tokens\.(js|ts)$/i.test(filePath)) process.exit(0);

// 새로 들어올 내용 추출(Write=content, Edit=new_string, MultiEdit=edits[].new_string)
let content = '';
if (typeof ti.content === 'string') content += ti.content;
if (typeof ti.new_string === 'string') content += '\n' + ti.new_string;
if (Array.isArray(ti.edits)) content += '\n' + ti.edits.map((e) => e && e.new_string).filter(Boolean).join('\n');
if (!content.trim()) process.exit(0);

// ── 하드 차단: 폐기된 Primary (hex + 같은 색의 rgb/rgba 형태) ──
//  hex:  #1751D9 / #3471FF / #004DFF
//  rgb:  rgb(23,81,217) / rgba(52,113,255,…) / rgb(0,77,255) — 위 hex와 동일 색
const DEPRECATED_HEX = /#(1751D9|3471FF|004DFF)\b/i;
const DEPRECATED_RGB = /rgba?\(\s*(?:23\s*,\s*81\s*,\s*217|52\s*,\s*113\s*,\s*255|0\s*,\s*77\s*,\s*255)\b/i;
const hexHit = content.match(DEPRECATED_HEX);
const rgbHit = content.match(DEPRECATED_RGB);
if (hexHit || rgbHit) {
  recordBlock(filePath, (hexHit || rgbHit)[0]);
  console.error(
    'PINTEL 디자인 정책 위반: 폐기된 Primary 색상이 감지됐습니다.\n' +
    '  · hex  #1751D9 / #3471FF / #004DFF\n' +
    '  · rgb  rgb(23,81,217) / rgba(52,113,255,…) / rgb(0,77,255)  (위 hex와 동일 색)\n' +
    '확정 Primary 토큰을 사용하세요 → #0066FF (T.primary) / #3385FF (T.primaryStrong) / #0052CC (T.primaryHeavy).\n' +
    '  · 반투명이 필요하면 rgba(0,102,255,α) / rgba(51,133,255,α) 사용.'
  );
  process.exit(2); // 도구 실행 차단, 사유를 Claude에 전달
}

/* ── STRICT(선택): 토큰 미사용 raw hex 전반을 막고 싶을 때 주석 해제 ──
const RAW_HEX = /(?<![\w#])#[0-9a-fA-F]{3,8}\b/g;
const hits = content.match(RAW_HEX) || [];
if (hits.length) {
  console.error('raw 색상 ' + hits.slice(0,5).join(', ') + ' 감지 — 토큰(T/SEM)으로 대체하세요.');
  process.exit(2);
}
*/

process.exit(0);
