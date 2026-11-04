/**
 * 렌더된 바탕 위 글자 대비 — 화면 하나의 글자마다 「글자색(computed) ↔ 실제로 그려진 바탕 픽셀」의 WCAG 대비를 잽니다.
 *
 * 왜: `check:contrast` 는 **토큰 쌍**만 봅니다. 바탕에 겹(유리 · 그라데이션 · 고른 행 흰 6% · 반투명 카드)이 쌓이면
 *   토큰 쌍으로는 통과인 글자가 화면에서는 미달입니다 — 2026-10-23 GIS 눕혀 보기 시안에서 하루 네 번 밟았습니다
 *   (유리 칸 4.06 · 패널 그라데이션 4.17 · 유리 칸 + 밝아지는 바탕 3.96 · 떠 있는 카드 위 고른 행 3.90 — DESIGN.md Colors 절).
 *   그때 쓴 측정기는 세션 임시 폴더에만 있어 세션이 끝나면 사라졌습니다 — 그래서 레포로 올립니다.
 *
 * 방법: **글자를 지운 화면을 한 장 더 찍어** 그 글자 상자 안 픽셀을 바탕으로 씁니다(바탕을 추측하지 않음).
 *   ① 움직임(transition · animation)을 멈추고 ② 글자색을 모두 투명으로 바꿔 캡처 — 레이아웃은 그대로라 상자 자리 = 글자 뒤 바탕 그대로입니다.
 *   ③ 글자는 **요소 단위**(한 요소의 직접 글자 노드들을 합친 상자) · 상자 안 격자 15점의 **밝기 중앙값**을 바탕으로 · 글자색은 computed.
 *   캡처는 페이지 안 canvas 로 다시 읽습니다(추가 의존성 없음 — Chrome 이 PNG 를 풉니다).
 *   기준: 보통 글자 4.5 · 큰 글자(24px 이상 또는 18.66px 이상 굵게) 3.0.
 *   이력(같은 날): 상자 모서리 · 바깥 8점으로 바탕을 「추측」했다가 — 쪼개진 글자 노드가 옆 글리프에 걸려 거짓 미달 30건(최솟값) ·
 *   배지가 글자보다 조금 큰 자리에서 실제 미달을 놓침(중앙값) · 카드 테두리 · 사진 · 빛에 걸려 거짓 미달(최솟값) — 그래서 지운 화면을 찍습니다.
 * 전제: 개발 서버(npm run dev). Playwright 없음 — 설치된 Chrome + CDP(verify-screen.mjs 와 같은 방식).
 * 쓰기: node scripts/probe-rendered-contrast.mjs --id <화면id> [--base http://localhost:5173] [--all] [--click <CSS 선택자>]
 *   --all 이면 통과한 글자 중 낮은 10개도 보임 · --click 은 재기 전에 그 요소를 한 번 누릅니다(닫혀 시작하는 사이드바 · 접힌 패널처럼
 *   **처음 화면에 글자가 없는 상태**는 그냥 재면 0건으로 통과합니다 — 2026-10-23 공군NPU 사이드바를 처음 닫힘으로 바꾸자 사이드바 글자가 측정에서 통째로 빠졌습니다).
 * 종료 코드: 미달이 있으면 1 · 없으면 0. **check:all 에는 넣지 않았습니다**(개발 서버 · Chrome 이 필요해 Stop 훅이 무거워짐 — check:screens 와 같은 이유).
 * 한계: 가운데가 다른 그림(사진 · 그라데이션 경계) 위인 글자는 모서리 넷으로 바탕을 다 못 봅니다 · 글자색 투명도 < 1 은 건너뜁니다 ·
 *   다른 요소에 가려진 글자(가운데 점이 자기 요소가 아님)는 건너뜁니다 · 시안 옵션은 기본값으로 잽니다.
 *   `--dblclick <선택자>` 는 긴 대기 전에 더블클릭을 보냅니다(줄 더블클릭으로 뜨는 창을 잴 때).
 *   **스크롤 · 잘림 밖 글자도 건너뜁니다**(따로 「잘림 밖 N」으로 셈) — 목록 아래쪽을 재려면 `--scroll-end <선택자>` 로 그 상자를 끝까지 내려 한 번 더 재세요.
 *   `--luma "이름=선택자@x,y;…"` 는 **영역 밝기(L*)** 를 냅니다 — 글자를 지운 같은 화면에서 그 점의 3×3 평균 · 앞 영역과의 차.
 *     점 = 요소 상자 기준 x,y(기본 6,4 · 앞에 r / b 를 붙이면 오른쪽 / 아래 끝 기준 — 예 「b+4」 = 아래 끝 4px 바깥). 이름= 은 생략 가능.
 *     DESIGN.md 「영역 톤 차는 렌더 밝기 L* 로 잽니다」의 잰 법을 레포로 올린 것입니다(2026-10-27 — 그 전에는 세션 임시 스크립트로만 쟀음 · 코치 지적).
 *     선택자에 맞는 요소가 없거나 선택자 문법이 틀리면 조용히 빼지 않고 실패(종료 2)합니다(--click · --dblclick · --scroll-end 도 같음).
 *   `--measure-at <ms>` 는 앵커가 잡힌 뒤 그 시각에 캡처합니다(기본은 고정 대기 합 약 10.2초 — AI 축 화면은 **두 번째 도착 10.0초와 겹쳐**
 *     막 들어오는 카드가 「0분 경과」 미달로 잡혔습니다 · 2026-10-27 코치). 공군NPU 는 9000(verify-screen 과 같은 값 · DESIGN 「열고 잽니다」).
 */
import { spawn } from 'node:child_process';
import { mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

const argv = process.argv.slice(2);
const arg = (k) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : null; };
const id = arg('--id');
const base = arg('--base') || 'http://localhost:5173';
const showAll = argv.includes('--all');
const clickSel = arg('--click');
// --scroll-end <CSS 선택자>: 재기 전에 그 스크롤 상자를 끝까지 내립니다(스크롤 밖 글자는 건너뛰므로 아래쪽은 따로 재야 합니다).
const scrollSel = arg('--scroll-end');
// --dblclick <CSS 선택자>: 긴 대기 전에(--click 바로 뒤) 그 요소에 더블클릭을 보냅니다(목록 줄 더블클릭으로 뜨는 창 — 2026-10-26 공군NPU 이벤트 영상 창).
const dblSel = arg('--dblclick');
// --luma "이름=선택자@x,y;…": 영역 밝기(L*) — 머리말 참고. 「이름=」 은 = 앞에 [ 가 없을 때만 이름으로 읽습니다(속성 선택자의 = 와 구분).
const lumaArg = arg('--luma');
// --measure-at <ms>: 캡처 시각(앵커가 잡힌 뒤) — 머리말 참고.
const measureAt = arg('--measure-at') ? Number(arg('--measure-at')) : null;
const LUMA = (lumaArg || '').split(';').map((x) => x.trim()).filter(Boolean).map((raw) => {
  let sel = raw; let name = null; let px = '6'; let py = '4';
  const at = sel.match(/@([rb]?[+-]?\d+),([rb]?[+-]?\d+)$/);
  if (at) { px = at[1]; py = at[2]; sel = sel.slice(0, at.index); }
  const eq = sel.indexOf('=');
  if (eq > 0 && !sel.slice(0, eq).includes('[')) { name = sel.slice(0, eq).trim(); sel = sel.slice(eq + 1).trim(); }
  return { name: name || sel, sel, px, py };
});
if (!id) { console.error('[probe-rendered-contrast] --id <화면id> 가 필요합니다.'); process.exit(2); }

const CHROME = process.env.CHROME_PATH || [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
].find((p) => existsSync(p));
if (!CHROME) { console.error('[probe-rendered-contrast] ❌ Chrome 을 찾을 수 없습니다. CHROME_PATH 환경변수로 지정하세요.'); process.exit(2); }

const PORT = 9100 + (process.pid % 400);
const profile = join(tmpdir(), `pintel-contrast-${process.pid}`);
mkdirSync(profile, { recursive: true });
const W = 2400, H = 1800;
const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, `--window-size=${W},${H}`, 'about:blank']);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const done = (code) => { try { chrome.kill(); } catch { /* 이미 끝남 */ } process.exit(code); };

let tabs;
for (let i = 0; i < 60 && !tabs; i++) { try { tabs = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json(); } catch { await sleep(250); } }
if (!tabs) { console.error('[probe-rendered-contrast] ❌ Chrome 디버깅 포트에 붙지 못했습니다.'); done(2); }
const ws = new WebSocket(tabs.find((t) => t.type === 'page').webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let seq = 0; const pend = {};
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend[d.id]) { pend[d.id](d); delete pend[d.id]; } };
const send = (method, params = {}) => new Promise((r) => { const i = ++seq; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (expression, awaitPromise = false) => {
  const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise });
  if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || r.result.exceptionDetails.text);
  return r.result?.result?.value;
};

await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
await send('Runtime.enable');
await send('Page.navigate', { url: `${base}/#library/${id}` });
for (let i = 0; i < 80; i++) { if (await ev(`!!document.querySelector('[data-screen-root]')`)) break; await sleep(250); }
const readyAt = Date.now();   // --measure-at 의 기준(앵커가 잡힌 시각)
// --click 은 **긴 대기 전에** 누릅니다 — 누른 뒤 따로 기다리면 재는 시각이 그만큼 밀려 화면의 연출(선별관제 AI 판정 도착 2.2 · 10.0 · 17.8초)에 걸립니다
//   (2026-10-23 첫 판은 대기 뒤에 누르고 1.5초를 더 기다려 11초에 쟀고, 10초에 들어온 카드가 반쯤 그려진 채 「미달 2건」으로 잡혔습니다).
if (clickSel) {
  const hit = await ev(`(() => { let el; try { el = document.querySelector(${JSON.stringify(clickSel)}); } catch (e) { return false; } if (!el) return false; el.click(); return true; })()`);
  if (!hit) { console.error(`[probe-rendered-contrast] ❌ --click 선택자에 맞는 요소가 없습니다: ${clickSel}`); done(2); }
}
// --dblclick 도 **긴 대기 전에**(--click 바로 뒤) — 뒤에서 따로 기다리면 재는 시각이 밀려 10.0초 도착에 걸렸습니다(2026-10-26 첫 판).
if (dblSel) {
  await sleep(300);
  const ok = await ev(`(() => { let el; try { el = document.querySelector(${JSON.stringify(dblSel)}); } catch (e) { return false; } if (!el) return false; el.dispatchEvent(new MouseEvent('dblclick', { bubbles: true })); return true; })()`);
  if (!ok) { console.error(`[probe-rendered-contrast] ❌ --dblclick 선택자에 맞는 요소가 없습니다: ${dblSel}`); done(2); }
}
// 등장 움직임 · 사진이 자리 잡을 때까지(verify-screen 과 같은 여유). --measure-at 이면 그 시각에 캡처되도록 뒤의 고정 대기(스크롤 200 · 마우스 600 · 멈춤 300 · 글자 지움 120)를 빼고 기다립니다.
if (measureAt) { const tail = (scrollSel ? 200 : 0) + 600 + 300 + 120; const wait = readyAt + measureAt - tail - Date.now(); if (wait > 0) await sleep(wait); }
else await sleep(9000);
// --scroll-end 는 **긴 대기 뒤에** 내립니다(열린 열이 자리를 잡은 뒤) — 따로 오래 기다리면 재는 시각이 밀려 화면 연출(10.0초 도착)에 걸립니다(2026-10-26 첫 판).
if (scrollSel) {
  const ok = await ev(`(() => { let el; try { el = document.querySelector(${JSON.stringify(scrollSel)}); } catch (e) { return false; } if (!el) return false; el.scrollTop = el.scrollHeight; return true; })()`);
  if (!ok) { console.error(`[probe-rendered-contrast] ❌ --scroll-end 선택자에 맞는 요소가 없습니다: ${scrollSel}`); done(2); }
  await sleep(200);
}
await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 2, y: 2 });   // hover 상태를 지움
await sleep(600);

// ① 움직임을 멈춤(두 장 사이에 카드가 미끄러지거나 색이 넘어가는 중이면 바탕이 어긋남)
await ev(`(() => { const s = document.createElement('style'); s.id = 'probe-freeze'; s.textContent = '*,*::before,*::after{transition:none!important;animation-play-state:paused!important}'; document.head.appendChild(s); return 1; })()`);
await sleep(300);
// ② 글자를 모두 투명으로 → 바탕만 남은 화면
await ev(`(() => { const s = document.createElement('style'); s.id = 'probe-notext'; s.textContent = '*{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important} text,tspan{fill:transparent!important;stroke:transparent!important}'; document.head.appendChild(s); return 1; })()`);
await sleep(120);
const shot = await send('Page.captureScreenshot', { format: 'png' });
const b64 = shot.result.data;
await ev(`(() => { document.getElementById('probe-notext')?.remove(); return 1; })()`);
const out = await ev(`(async () => {
  const root = document.querySelector('[data-screen-root]');
  const lum = ([r, g, b]) => { const c = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * c(r) + 0.7152 * c(g) + 0.0722 * c(b); };
  const cr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const img = new Image(); img.src = 'data:image/png;base64,${b64}'; await img.decode();
  const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height;
  const cx = cv.getContext('2d', { willReadFrequently: true }); cx.drawImage(img, 0, 0);
  const px = (x, y) => { const d = cx.getImageData(Math.max(0, Math.min(img.width - 1, Math.round(x))), Math.max(0, Math.min(img.height - 1, Math.round(y))), 1, 1).data; return [d[0], d[1], d[2]]; };
  const rows = []; let skipped = 0; let clippedN = 0;
  // 영역 밝기(--luma) — 글자를 지운 이 화면에서 점 3×3 평균 → sRGB → CIE L*.
  const hexOf = (c) => '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');
  const Lstar = (c) => { const Y = lum(c); return Y > 0.008856 ? 116 * Math.cbrt(Y) - 16 : 903.3 * Y; };
  const at = (v, lo, hi) => (v[0] === 'r' || v[0] === 'b' ? hi + Number(v.slice(1)) : lo + Number(v));
  const luma = ${JSON.stringify(LUMA)}.map((q) => {
    let el = null; try { el = document.querySelector(q.sel); } catch (e) { el = null; } if (!el) return { name: q.name, miss: true };
    const r = el.getBoundingClientRect(); const x = at(q.px, r.left, r.right); const y = at(q.py, r.top, r.bottom);
    const pts = []; for (const ox of [-1, 0, 1]) for (const oy of [-1, 0, 1]) pts.push(px(x + ox, y + oy));
    const c = [0, 1, 2].map((i) => Math.round(pts.reduce((t, p) => t + p[i], 0) / pts.length));
    return { name: q.name, hex: hexOf(c), L: +Lstar(c).toFixed(1), x: Math.round(x), y: Math.round(y) };
  });
  // 요소마다 직접 글자 노드들의 상자를 합칩니다(쪼개진 글자 노드를 한 덩어리로).
  const groups = new Map();
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = walker.nextNode())) {
    if (!n.textContent.trim()) continue;
    const rg = document.createRange(); rg.selectNodeContents(n); const r = rg.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) continue;
    const g = groups.get(n.parentElement) || { text: '', l: Infinity, t: Infinity, r: -Infinity, b: -Infinity };
    g.text += n.textContent; g.l = Math.min(g.l, r.left); g.t = Math.min(g.t, r.top); g.r = Math.max(g.r, r.right); g.b = Math.max(g.b, r.bottom);
    groups.set(n.parentElement, g);
  }
  for (const [el, g] of groups) {
    const b = { left: g.l, top: g.t, right: g.r, bottom: g.b, width: g.r - g.l, height: g.b - g.t };
    const label = g.text.trim();
    if (b.width < 2 || b.height < 2 || b.right < 0 || b.bottom < 0 || b.left > innerWidth || b.top > innerHeight) continue;
    // 잘림 · 스크롤 밖 — 가운데 점이 overflow 를 자르는 조상 상자 밖이면 화면에 없는 글자입니다(건너뜀).
    //   ⚠ 아래 elementFromPoint 검사는 이것을 못 거릅니다: 그 점에서 잡힌 것이 페이지(body 등)면 「조상이 글자를 품음」으로 통과해,
    //     스크롤 목록 아래로 숨은 배지가 페이지 바탕 위 1.11 로 잡혔습니다(2026-10-26 공군NPU 카메라별 목록).
    const cx0 = b.left + b.width / 2, cy0 = b.top + b.height / 2;
    let clipped = false;
    for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
      const acs = getComputedStyle(a);
      if (acs.overflowX === 'visible' && acs.overflowY === 'visible') continue;
      const ar = a.getBoundingClientRect();
      if (cx0 < ar.left || cx0 > ar.right || cy0 < ar.top || cy0 > ar.bottom) { clipped = true; break; }
    }
    if (clipped) { clippedN++; continue; }
    const top = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
    if (!top || !(el.contains(top) || top.contains(el))) { skipped++; continue; }
    // 글자색 — SVG 글자는 fill 로 칠합니다(color 는 상속만 되고 안 쓰임). color-mix 등은 computed 가 color(srgb r g b) 꼴(0 ~ 1)로 옵니다.
    const cs = getComputedStyle(el);
    const raw = el.closest('svg') ? cs.fill : cs.color;
    const nums = (raw.match(/[\\d.]+/g) || []).map(Number);
    const fg = (raw.startsWith('color(srgb') ? nums.slice(0, 3).map((v) => Math.round(v * 255)) : nums.slice(0, 3));
    if (fg.length < 3 || (nums.length > 3 ? nums[3] : 1) < 1) { skipped++; continue; }
    // 글자를 지운 화면에서 상자 안 격자 15점 → 밝기 중앙값 = 글자 뒤 바탕
    const grid = [];
    for (const fx of [0.1, 0.3, 0.5, 0.7, 0.9]) for (const fy of [0.25, 0.5, 0.75]) grid.push(px(b.left + b.width * fx, b.top + b.height * fy));
    grid.sort((a, c) => lum(a) - lum(c));
    const bg = grid[7]; const ratio = cr(fg, bg);
    const size = parseFloat(cs.fontSize); const bold = parseInt(cs.fontWeight, 10) >= 700;
    const need = size >= 24 || (size >= 18.66 && bold) ? 3 : 4.5;
    const hex = (c) => '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');
    rows.push({ t: label.slice(0, 16), ratio: +ratio.toFixed(2), need, fg: hex(fg), bg: hex(bg), size: cs.fontSize, x: Math.round(b.left), y: Math.round(b.top) });
  }
  return { rows, skipped, clippedN, luma };
})()`, true);

// 페이지 안 계산이 값을 못 돌려주면(예외 · 캡처 해독 실패) 조용히 0건으로 보이지 않게 멈춥니다.
if (!out || !Array.isArray(out.rows)) { console.error('[probe-rendered-contrast] ❌ 페이지 안 측정이 값을 돌려주지 않았습니다 — 다시 돌리세요(캡처 해독 · 페이지 오류).'); done(2); }
const bad = out.rows.filter((r) => r.ratio < r.need).sort((a, b) => a.ratio - b.ratio);
console.log(`[probe-rendered-contrast] ${id} — 글자 ${out.rows.length}개 · 건너뜀 ${out.skipped}개(가려짐 · 반투명 글자색 · 바탕 못 봄) · 잘림 · 스크롤 밖 ${out.clippedN}개(안 잼 — --scroll-end 로 따로) · AA 미달 ${bad.length}개`);
for (const r of bad) console.log(`  ❌ ${r.ratio} < ${r.need}  「${r.t}」 ${r.fg} on ${r.bg} · ${r.size} · (${r.x}, ${r.y})`);
let lumaMiss = false;
if (out.luma?.length) {
  console.log('  영역 밝기(L* · 글자 지운 화면 · 점 3×3 평균):');
  let prev = null;
  for (const q of out.luma) {
    if (q.miss) { lumaMiss = true; console.log(`     ❌ ${q.name} — 선택자에 맞는 요소가 없습니다`); continue; }
    const d = prev == null ? '' : `  (앞과 ${q.L - prev >= 0 ? '+' : ''}${(q.L - prev).toFixed(1)})`;
    console.log(`     ${q.name}: ${q.hex} L*=${q.L}${d} · (${q.x}, ${q.y})`);
    prev = q.L;
  }
}
if (showAll) {
  console.log('  통과한 글자 중 낮은 10개:');
  for (const r of out.rows.filter((x) => x.ratio >= x.need).sort((a, b) => a.ratio - b.ratio).slice(0, 10)) console.log(`     ${r.ratio}  「${r.t}」 ${r.fg} on ${r.bg} · ${r.size}`);
}
ws.close();
done(lumaMiss ? 2 : bad.length ? 1 : 0);
