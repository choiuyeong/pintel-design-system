/**
 * `/mcp` 실시간 트래픽 실측 — **누가 얼마나 때리고 있나.**
 *
 *   실행:  npm run tail:mcp             (60초)
 *          npm run tail:mcp -- 120      (초 지정)
 *          npm run tail:mcp -- 60 <deployment-id>
 *
 * ■ 왜 스크립트로 두나 — 2026-09-18 에 `/mcp` 가 하루 8만 건씩 재연결되고 있었는데,
 *   「배포됐나」를 추측하는 동안은 답이 안 나왔고 **로그를 실제로 뜨자 1분 만에** 나왔습니다.
 *   그때는 손으로 `wrangler tail` 을 쳤고, 그래서 그 뒤로 아무도 다시 재지 않았습니다.
 *
 * ■ 무엇을 보나 — 경로·Accept·User-Agent·IP·응답 상태의 분포와 **평균 간격**입니다.
 *   범인은 대개 분포에서 드러납니다(한 UA·한 IP·같은 Accept 가 전부를 차지).
 *
 * ⚠ **`--format json` 은 한 줄 JSON 이 아닙니다** — 여러 줄로 예쁘게 찍고, 게다가 stderr 로 나옵니다.
 *   줄 단위로 파싱하면 요청이 쏟아지는 중에도 "0건"이라는 **거짓 안심**이 나옵니다(실제로 그랬습니다).
 *   그래서 두 스트림을 한 덩이로 모아 중괄호 깊이로 객체를 잘라 냅니다.
 * ⚠ `wrangler pages deployment tail` 은 비대화형에서 **배포 ID 를 요구합니다.** 인자가 없으면
 *   목록에서 최신 것을 찾아 씁니다(ID 를 여기 적어 두면 배포할 때마다 낡습니다).
 */
import { spawn, execSync } from 'node:child_process';

const PROJECT = 'pintel-design-system';
const SECONDS = Number(process.argv[2] || 60);

function latestDeployment() {
  const out = execSync(`npx wrangler pages deployment list --project-name ${PROJECT}`, {
    encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'],
  });
  const m = out.match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/);
  if (!m) throw new Error('배포 목록에서 ID 를 찾지 못했습니다 — wrangler 로그인 상태를 확인하세요.');
  return m[0];
}

const deployment = process.argv[3] || latestDeployment();
console.log(`/mcp 트래픽 실측 — ${PROJECT} · ${deployment.slice(0, 8)} · ${SECONDS}초`);
console.log('─'.repeat(78));

const child = spawn(
  `npx wrangler pages deployment tail ${deployment} --project-name ${PROJECT} --format json`,
  { shell: true },
);
let buf = '';
const take = (b) => { buf += b.toString(); };
child.stdout.on('data', take);
child.stderr.on('data', take);

/** 중괄호 깊이로 최상위 JSON 객체를 잘라 냅니다(문자열 안의 괄호는 건너뜁니다). */
function extractObjects(text) {
  const out = [];
  let depth = 0; let start = -1; let inStr = false; let esc = false;
  for (let i = 0; i < text.length; i += 1) {
    const c = text[i];
    if (inStr) {
      if (esc) esc = false;
      else if (c === '\\') esc = true;
      else if (c === '"') inStr = false;
      continue;
    }
    if (c === '"') { inStr = true; continue; }
    if (c === '{') { if (depth === 0) start = i; depth += 1; } else if (c === '}') {
      depth -= 1;
      if (depth === 0 && start >= 0) {
        try { out.push(JSON.parse(text.slice(start, i + 1))); } catch { /* 잘린 마지막 객체 */ }
        start = -1;
      }
    }
  }
  return out;
}

setTimeout(() => {
  child.kill();
  const text = buf.replace(/\[[0-9;]*m/g, '');
  const events = extractObjects(text).filter((e) => e && e.event && e.event.request);
  console.log('');
  if (!events.length) {
    console.log(`✅ ${SECONDS}초 동안 요청 0건 — 지금은 아무도 /mcp 에 붙어 있지 않습니다.`);
    if (/ERROR|error/.test(text)) console.log('⚠ wrangler 출력에 오류가 있습니다:\n' + text.slice(0, 500));
    process.exit(0);
  }
  const rows = events.map((e) => {
    const r = e.event.request;
    const h = r.headers || {};
    return {
      t: e.eventTimestamp,
      path: (() => { try { return `${r.method} ${new URL(r.url).pathname}`; } catch { return r.url; } })(),
      accept: h.accept || '(없음)',
      ua: h['user-agent'] || '(없음)',
      ip: h['cf-connecting-ip'] || '(없음)',
      status: e.event.response ? String(e.event.response.status) : '(없음)',
    };
  });
  const tally = (key) => {
    const m = new Map();
    for (const r of rows) m.set(r[key], (m.get(r[key]) || 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  };
  const line = (label, key, cut = 70) =>
    console.log(`  ${label} ${tally(key).map(([k, v]) => `${k.slice(0, cut)} ×${v}`).join(' · ')}`);

  console.log(`${SECONDS}초 동안 요청 ${events.length}건`);
  line('경로      ', 'path');
  line('Accept    ', 'accept', 45);
  line('User-Agent', 'ua', 60);
  line('IP        ', 'ip');
  line('응답 상태  ', 'status');

  const stamps = rows.map((r) => r.t).filter(Boolean).sort((a, b) => a - b);
  const gaps = stamps.slice(1).map((t, i) => t - stamps[i]);
  if (gaps.length) {
    const avg = Math.round(gaps.reduce((a, b) => a + b, 0) / gaps.length);
    const perDay = Math.round(86400000 / avg);
    console.log(`  평균 간격   ${avg}ms → 하루 환산 ${perDay.toLocaleString('ko-KR')}건 (Pages 무료 한도 10만의 ${Math.round(perDay / 1000)}%)`);
    // SSE GET 이 200 이면 그 자체가 재연결의 원인입니다(무상태 서버는 405 를 줘야 합니다).
    const sse200 = rows.filter((r) => r.accept.includes('text/event-stream') && r.status === '200').length;
    if (sse200) {
      console.log(`  ⚠ SSE GET 에 200 을 준 것이 ${sse200}건 — 클라이언트는 이걸 「열렸다가 끝났다」로 읽고 즉시 다시 붙습니다.`);
      console.log('    고침은 functions/mcp.js · netlify/functions/mcp.mjs 의 405 분기이고, **배포돼야 효력이 생깁니다.**');
      console.log('    지금 당장 멈추려면 붙어 있는 클라이언트(위 User-Agent)의 원격 커넥터를 끊으세요.');
    }
  }
  process.exit(0);
}, SECONDS * 1000);
