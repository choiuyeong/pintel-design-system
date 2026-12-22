/**
 * 화면 실측 검증 — 스크린샷으로는 안 잡히는 결함을 DOM 측정으로 잡습니다.
 *
 *   node scripts/verify-screen.mjs --id library-foo [--id library-bar ...] [--shot <디렉터리>]
 *   node scripts/verify-screen.mjs --all                # 등록된 Library 화면 전부
 *   node scripts/verify-screen.mjs --id library-selective-active --click "침입" --after 7500
 *                                                       # 측정·기본 캡처 뒤, 텍스트가 "침입"으로 시작하는 가장 작은
 *                                                       # 요소를 실제 클릭하고 7.5초 뒤 <id>.clicked.png 를 한 장 더
 *                                                       # (선택·hover 같은 **상태**는 기본 캡처 한 장으로는 안 보입니다)
 *
 * 왜 필요한가: 실제로 스크린샷에 안 보인 결함이 4건 있었습니다 —
 *   프레임 밖으로 밀려난 컬럼 · 모달에 잘린 툴팁 · 아래 행 호버를 막는 오버레이 · 스펙 미달 컬럼 폭.
 *   전부 눈으로는 "그럴듯"했고 재 보니 틀렸습니다.
 *
 * 검사 항목:
 *   ① 잘려 나감      — overflow:hidden 경계를 넘어 실제로 안 보이는 요소(밀려난 컬럼·잘린 툴팁)
 *                     SVG/이미지 등 도형은 지도·마스크일 수 있어 별도 집계(참고)로 분리한다
 *                     스크롤 컨테이너 안의 넘침은 정상이라 제외한다
 *                     **장식**도 제외하고 따로 센다(참고) — 보조기술에서 숨겼고(aria-hidden="true" 조상) · 누를 수 없고(pointer-events:none)
 *                     · 글자가 없는 요소. 빛 사선 띠처럼 기울인 큰 그림을 상자로 잘라 보이는 게 정상인 것들이다
 *                     (2026-12-18 오너 「검증기도 장식은 빼도록 고쳐줘」 — GisRayGlowStripe 의 빛 막대 29개가 「잘려 나감」으로 잡혔음).
 *                     ⚠ 셋 다 맞아야 뺀다 — 글자가 있으면 보이는 정보가 잘린 것이라 장식이어도 잡고, 누를 수 있으면 장식이 아니다.
 *   ② 잘림          — scrollWidth > clientWidth 인 텍스트 컨테이너
 *   ③ 페이지 오버플로 — 문서 가로 스크롤 발생
 *   ④ 호버 함정      — pointer-events 를 막지 않은 채 다른 요소를 덮은 오버레이
 *   ⑤ 미정의 색      — computed color 가 투명(없는 토큰 참조의 증상)
 *   ⑥ 알약 여백      — 알약(모서리 ≥ 높이/2) 안 내용의 **보이는** 가장자리 여백이 어긋남(2026-11-23 오너 「상하 좌우 패딩을 균일하게 …
 *                     디자인 시스템에 필터걸리게 할 수 없어?」 · GIS 시안 범례: 접힘 왼쪽 4 · 오른쪽 12(단추 안 글자로는 12 · 20) · 같은 폭으로 늘인 표식 알약의 오른쪽 빈 207px).
 *                     기준값(면 ±2 · 글자 ≤ 높이/2 + 4 · 좌우 차 3)은 에이전트가 전수 82화면 첫 판 오탐을 피하도록 고른 값입니다(오너 확인 전).
 *                     ⚠ 상하(글자 잉크의 위 · 아래)는 재지 않습니다 — 줄 상자 기준이라 Pretendard JP 의 위 치우침을 못 봅니다(DESIGN.md Spacing).
 *                     규칙은 하나 — **가장자리 요소의 옆 여백 = 그 요소의 위 여백**(동심 · ±2). 좌 = 우 가 아닙니다:
 *                       타이틀바 경고 알약은 아이콘이 옆 8 · 위 8, 「관리」 단추가 옆 3 · 위 3 으로 균일한데 좌우를 견주면 걸립니다(첫 판 오탐).
 *                     ⓐ 면(배지 · 단추 — hover 에만 바탕이 생기는 ghost 단추도 상자로 잼) — 옆 = 위 ±2
 *                     ⓑ 글자 · 아이콘(글자 묶음의 일부) — 줄 상자의 위 여백은 글리프보다 작게 재지므로 옆 = 위 를 요구하지 않습니다(Seed 칩 32 · 옆 14 가 정상).
 *                        대신 **한쪽만** 옆 여백이 **높이/2 + 4** 를 넘으면(알약 곡선보다 깊이 비면) 걸립니다 — 같은 폭으로 늘인 알약의 오른쪽 빈 칸.
 *                        (양쪽이 같이 깊은 것 — 같은 폭 단추 묶음의 가운데 글자 — 은 대칭이라 통과)
 *                        양 끝이 모두 글자면 좌우 차이 3 이하.
 *                     ⚠ 패딩 값이 아니라 **보이는 것**을 잽니다 — 패딩 4 + 단추 안 패딩 8 처럼 겹친 여백은 코드로 읽으면 안 보입니다.
 *                     입력 칸 · 스위치 · 슬라이더 · 진행 막대(내용이 한쪽에 붙는 게 정상) · 넘치는 알약은 건너뜁니다.
 *
 * ⚠ 캡처는 `<id>.png` **고정 이름**이라 이전 실행분을 덮어씁니다. A/B 비교는 `--shot` 으로 실행마다
 *   다른 디렉터리를 주고 **같은 빌드에서 두 번** 찍으세요 — 값을 바꾸기 전 캡처와 바꾼 뒤 캡처를
 *   맞대면 그 사이의 **다른 변경분까지 섞입니다**(2026-09-29 에 실제로 「변화 없음」이 나왔습니다).
 *
 * 전제: 개발 서버가 떠 있어야 합니다(npm run dev). Playwright 없음 — 설치된 Chrome + CDP 직접 사용.
 */
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { LIBRARY_TEMPLATES } from '../src/data/templates.js';
import { LAYOUT } from '../src/data/tokens.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

// ── 인자
const argv = process.argv.slice(2);
const ids = [];
let shotDir = join(tmpdir(), 'pintel-verify');
let base = 'http://localhost:5173';
let all = false;
// 화면들은 1920×1080 설계다. 좁은 뷰포트에서 재면 미리보기가 축소·클리핑되어
//  "설계 폭에서는 없는" 넘침이 잡힌다(실제로 라이브 툴바가 1140에서만 77px 잘렸다).
//  그래서 기본 계측 뷰포트를 설계 폭이 나오도록 넉넉히 둔다.
// 계측 뷰포트는 **셸 계산에서 나옵니다** — 상수로 박아 두면 셸 폭이나 최소 여백을 바꿀 때마다
//   조용히 어긋나 프레임이 1920 미만으로 재집니다(2400 고정일 때 1878 로 잡혀 잘림이 3건 났습니다).
//   셸이 상한(shellMax)까지 벌어지려면 그 양옆에 최소 여백(shellGutterMin)이 더 있어야 합니다.
let viewport = parseInt(LAYOUT.shellMax, 10) + 2 * parseInt(LAYOUT.shellGutterMin, 10);   // 2362 + 80 = 2442
// --click / --after: 측정과 기본 캡처가 **끝난 뒤**에만 도는 후처리입니다. 측정 시점(약 1.1초 ↔ ARRIVE_AT)은
//   건드리지 않습니다 — 그래서 이름도 `--wait`(측정 대기로 오해)가 아니라 `--after` 입니다.
let clickText = null;
let clickAfter = 7500;
// --open <CSS 선택자>: --click 과 반대로 **측정 전에** 그 요소를 한 번 누릅니다(처음 닫혀 시작하는 사이드바 · 접힌 패널).
//   닫힌 열은 visibility hidden 이라 MEASURE 가 통째로 건너뜁니다 — 2026-10-23 공군NPU 사이드바를 처음 닫힘으로 바꾸자
//   그날 가장 많이 고친 패널이 「통과」 안에서 한 번도 재이지 않았습니다(코치 지적).
//   누른 뒤 **누른 요소가 멈출 때까지** 기다립니다(최대 OPEN_SETTLE_MAX · 아래 측정부 주석) — 처음엔 400ms 고정이었는데,
//   무거운 화면에서 300ms 전환이 늦게 끝나 반쯤 열린 열이 「잘려 나감 +16 · 잘림 24」로 잡혔습니다(같은 날 · 다 열린 뒤 재면 0).
// --open-wait <CSS 선택자>: 「다 열렸나」를 누른 요소 대신 **이 요소**가 멈췄는지로 봅니다(열리는 패널 자체 — 예: '[data-screen-root] aside').
//   누른 손잡이가 패널보다 먼저 멈추는 화면(공군NPU 「미확인」 탭은 바 버튼으로 바뀌며 사라짐)에서 반쯤 들어온 사이드바를
//   「잘려 나감 right +360」으로 잰 일이 있었습니다(2026-10-27 · 4회 중 1회).
// --measure-at <ms>: 화면 앵커가 잡힌 뒤 **이 시각에** 잽니다(열고 기다린 뒤에도 그 시각 전이면 더 기다림). 열리는 움직임과 화면 도착 연출 사이 창이 좁아
//   반쯤 들어온 카드를 재는 화면용 — 도착이 끝나고 다음 도착 전 조용한 구간을 고릅니다(공군NPU: 첫 도착 2.2초 · 다음 10.0초 → 4000).
//   2026-10-27 사이드바가 다 열리는 데 0.71 → 0.81초로 늘자 --open-wait 로도 3회 연속 도착 카드(「침입 0분 경과」 right +23)를 쟀습니다.
let openSel = null;
let openWaitSel = null;
let measureAt = null;
const OPEN_SETTLE_MAX = 900;   // 700ms 대기 뒤 더 기다리는 상한 — 아래 ARRIVE_AT 짝 주석
// --thumbs <디렉터리>: 측정·기본 캡처 뒤에 **제품 창만** 잘라 JPEG 로 한 장 더(MCP 가 응답에 붙이는 그림).
//   해설(pds-screen-note)과 사이트 장치(pds-screen-chrome — 확대 버튼)는 잠깐 숨겨 찍고 되돌립니다.
//   목록 생성은 scripts/capture-screens.mjs 가 합니다.
let thumbDir = null;
let thumbWidth = 1280;
const THUMB_MAX_H = 2048;
for (let i = 0; i < argv.length; i += 1) {
  if (argv[i] === '--id') { ids.push(argv[i + 1]); i += 1; }
  else if (argv[i] === '--shot') { shotDir = argv[i + 1]; i += 1; }
  else if (argv[i] === '--url') { base = argv[i + 1]; i += 1; }
  else if (argv[i] === '--all') all = true;
  else if (argv[i] === '--viewport') { viewport = Number(argv[i + 1]); i += 1; }
  else if (argv[i] === '--click') { clickText = argv[i + 1]; i += 1; }
  else if (argv[i] === '--open') { openSel = argv[i + 1]; i += 1; }
  else if (argv[i] === '--open-wait') { openWaitSel = argv[i + 1]; i += 1; }
  else if (argv[i] === '--measure-at') { measureAt = Number(argv[i + 1]); i += 1; }
  else if (argv[i] === '--after') { clickAfter = Number(argv[i + 1]); i += 1; }
  else if (argv[i] === '--thumbs') { thumbDir = argv[i + 1]; i += 1; }
  else if (argv[i] === '--thumb-width') { thumbWidth = Number(argv[i + 1]); i += 1; }
}
const targets = all ? Object.keys(LIBRARY_TEMPLATES) : ids;
if (targets.length === 0) {
  console.error('[verify-screen] --id <화면id> 또는 --all 이 필요합니다.');
  process.exit(1);
}
const unknown = targets.filter((x) => !LIBRARY_TEMPLATES[x]);
if (unknown.length) {
  console.error(`[verify-screen] ❌ 등록되지 않은 화면 id: ${unknown.join(', ')}`);
  process.exit(1);
}

// ── 개발 서버 확인
try {
  const r = await fetch(base, { method: 'GET' });
  if (!r.ok) throw new Error(String(r.status));
} catch {
  console.error(`[verify-screen] ❌ ${base} 에 접속할 수 없습니다. 먼저 npm run dev 를 실행하세요.`);
  process.exit(1);
}

// ── Chrome 기동
const CHROME = process.env.CHROME_PATH || [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
].find((p) => existsSync(p));
if (!CHROME) {
  console.error('[verify-screen] ❌ Chrome 을 찾을 수 없습니다. CHROME_PATH 환경변수로 지정하세요.');
  process.exit(1);
}
const PORT = 9500 + (process.pid % 400);
mkdirSync(shotDir, { recursive: true });
const profile = join(tmpdir(), `pintel-cdp-${process.pid}`);
const chrome = spawn(CHROME, [
  '--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`,
  `--window-size=${viewport},1400`, '--hide-scrollbars', '--no-first-run', '--no-default-browser-check',
  `${base}/#library/${targets[0]}`,
], { stdio: 'ignore' });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ws;
for (let i = 0; i < 40; i += 1) {
  try {
    const list = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json();
    const page = list.find((x) => x.type === 'page');
    if (page) { ws = new WebSocket(page.webSocketDebuggerUrl); break; }
  } catch { /* 기동 대기 */ }
  await sleep(400);
}
if (!ws) { chrome.kill(); console.error('[verify-screen] ❌ CDP 연결 실패'); process.exit(1); }
await new Promise((r) => ws.addEventListener('open', r));

let msgId = 0;
const pending = new Map();
ws.addEventListener('message', (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); }
});
const send = (method, params = {}) => new Promise((res) => {
  const i = ++msgId; pending.set(i, res);
  ws.send(JSON.stringify({ id: i, method, params }));
});
await send('Runtime.enable');
await send('Page.enable');
// 창 크기만으로는 헤드리스에서 어긋날 수 있어 뷰포트를 명시적으로 고정한다.
await send('Emulation.setDeviceMetricsOverride', {
  width: viewport, height: 1400, deviceScaleFactor: 1, mobile: false,
});
const ev = async (expr) => {
  const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: false });
  if (r?.exceptionDetails) return { _exc: (r.exceptionDetails.exception?.description || '').slice(0, 200) };
  return r?.result?.value;
};

// 브라우저 안에서 도는 측정 함수 — 문자열로 주입한다.
const MEASURE = `(function(){
  var root = document.querySelector('[data-screen-root]');
  if (!root) return { error: 'screen-root 없음' };
  // display:contents 라 자체 rect 가 없으므로 첫 자식 요소를 기준 프레임으로 삼는다
  var frame = root.getBoundingClientRect().width ? root : (root.firstElementChild || root);
  var fr = frame.getBoundingClientRect();
  var nodes = frame.querySelectorAll('*');
  // ⑥ 알약 여백 — 알약 안에서 **보이는 것**의 상자를 모읍니다: 글자(텍스트 노드 범위) · 도형(svg · img) · 면(단추 · 바탕/테가 있는 둥근 상자).
  //   면은 안으로 내려가지 않습니다(면 안쪽은 그 면이 알약이면 따로 잽니다). 절대 위치(테 빛 LiquidRim 같은 장식)는 뺍니다.
  var paintBg = function(c){ return c && c !== 'transparent' && c !== 'rgba(0, 0, 0, 0)'; };
  var pillInset = function(pill, pr){
    var recs = [];
    var walk = function(node){
      for (var c = node.firstChild; c; c = c.nextSibling) {
        if (c.nodeType === 3) {
          if (!c.textContent.trim()) continue;
          var rg = document.createRange(); rg.selectNodeContents(c); var tr = rg.getBoundingClientRect();
          if (tr.width > 0) recs.push({ l: tr.left, r: tr.right, t: tr.top, b: tr.bottom, text: true });
          continue;
        }
        if (c.nodeType !== 1) continue;
        var ccs = getComputedStyle(c);
        if (ccs.display === 'none' || ccs.visibility === 'hidden' || ccs.opacity === '0') continue;
        if (ccs.position === 'absolute' || ccs.position === 'fixed') continue;
        var cr = c.getBoundingClientRect();
        if (cr.width === 0 || cr.height === 0) continue;
        var tag = c.tagName.toLowerCase();
        var isBtn = tag === 'button' || c.getAttribute('role') === 'button';
        var hasFace = paintBg(ccs.backgroundColor) || ccs.backgroundImage !== 'none' || parseFloat(ccs.borderTopWidth) > 0;
        if (isBtn || (hasFace && (parseFloat(ccs.borderTopLeftRadius) || 0) > 0)) { recs.push({ l: cr.left, r: cr.right, t: cr.top, b: cr.bottom, text: false, btn: isBtn }); continue; }
        // 아이콘 · 그림은 글자 묶음의 일부로 봅니다(「⚠ 합계」 · 「✓ 정상」) — 모양 규칙으로 재면 아이콘 단추 · 배지가 1~4px 로 전부 걸립니다(첫 전수 오탐 14건).
        if (tag === 'svg' || tag === 'img' || tag === 'canvas') { recs.push({ l: cr.left, r: cr.right, t: cr.top, b: cr.bottom, text: true }); continue; }
        walk(c);
      }
    };
    walk(pill);
    // 글자 · 아이콘 · 단추가 하나도 없는 알약(스위치 손잡이 · 막대 표시)은 건너뜁니다 — 손잡이가 한쪽에 붙는 게 정상입니다.
    //   단추 하나만 든 알약(접힌 범례 「범례 ›」)은 잽니다 — 그게 바로 왼쪽 4 · 오른쪽 12 로 어긋났던 자리입니다.
    if (!recs.some(function(x){ return x.text || x.btn; })) return null;
    var first = recs[0], last = recs[0];
    recs.forEach(function(x){ if (x.l < first.l) first = x; if (x.r > last.r) last = x; });
    var li = Math.round(first.l - pr.left), ri = Math.round(pr.right - last.r);
    if (li < 0 || ri < 0) return null;
    var deep = pr.height / 2 + 4;
    var bad = [];
    // 깊이 빔은 **한쪽만** 깊을 때 — 같은 폭 단추 묶음(「스냅샷 · 발생영상 · 실시간」 75 폭 · 글자 가운데 · 양옆 22)은 대칭이라 정상입니다(글자만 든 알약을 재기 시작한 뒤 첫 오탐 3건).
    var side = function(x, inset, name, other){
      var top = Math.round(x.t - pr.top);
      if (!x.text && Math.abs(inset - top) > 2) bad.push(name + ' 모양 옆 ' + inset + ' ≠ 위 ' + top);
      if (x.text && inset > deep && other <= deep) bad.push(name + ' 글자 옆 ' + inset + ' > ' + Math.round(deep) + '(높이/2+4)');
    };
    side(first, li, '왼쪽', ri); side(last, ri, '오른쪽', li);
    if (first.text && last.text && Math.abs(li - ri) > 3) bad.push('글자 좌 ' + li + ' ≠ 우 ' + ri);
    return bad.length ? { el: label(pill), size: Math.round(pr.width) + '×' + Math.round(pr.height), bad: bad.join(' · ') } : null;
  };
  var out = { outOfFrame: [], clippedShapes: [], decorClipped: 0, truncated: [], truncatedWithAlt: [], hoverTraps: [], undefColor: 0, pillInset: [],
              frame: { w: Math.round(fr.width), h: Math.round(fr.height) },
              pageOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
              text: document.body.innerText.length };
  // 지도·이미지·마스크는 뷰포트보다 큰 그림을 overflow:hidden 으로 "창 내어" 보여주는 게 정상이다.
  //  그런 도형 클리핑을 레이아웃 오류와 같은 칸에 넣으면(초판) GIS 지도가 매번 결함으로 잡힌다.
  var SHAPE = { svg:1, path:1, g:1, circle:1, ellipse:1, rect:1, line:1, polyline:1, polygon:1,
                image:1, img:1, canvas:1, video:1, use:1, defs:1, mask:1, clippath:1 };
  var label = function(el){
    var t = (el.textContent || '').trim().replace(/\\s+/g, ' ').slice(0, 24);
    return el.tagName.toLowerCase() + (t ? ' "' + t + '"' : '');
  };
  for (var i = 0; i < nodes.length; i++) {
    var el = nodes[i];
    var r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    var cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || cs.opacity === '0') continue;

    // ① 잘려 나감 — "프레임을 넘었는가"가 아니라 "자기 클리핑 조상을 넘었는가"로 판정한다.
    //    스크롤 컨테이너(overflow auto/scroll) 안의 넘침은 정상이다 — 사용자가 스크롤해서 본다.
    //    overflow:hidden 조상을 넘어간 것만 실제 손실이다(모달에 잘린 툴팁 · 프레임 밖으로 밀린 컬럼).
    //    프레임 기준으로 재던 초판은 스크롤 표를 전부 결함으로 잡아 23/37 화면을 오탐했다.
    var clip = null, mode = null;
    for (var a = el.parentElement; a; a = a.parentElement) {
      var acs = getComputedStyle(a);
      var ox = acs.overflowX, oy = acs.overflowY;
      if (ox !== 'visible' || oy !== 'visible') { clip = a; mode = { x: ox, y: oy }; break; }
      if (a === frame) break;
    }
    var box = clip ? clip.getBoundingClientRect() : fr;
    var scrollX = clip && (mode.x === 'auto' || mode.x === 'scroll');
    var scrollY = clip && (mode.y === 'auto' || mode.y === 'scroll');
    var over = {
      right:  scrollX ? 0 : Math.round(r.right - box.right),
      left:   scrollX ? 0 : Math.round(box.left - r.left),
      bottom: scrollY ? 0 : Math.round(r.bottom - box.bottom),
      top:    scrollY ? 0 : Math.round(box.top - r.top),
    };
    // 장식(머리 주석 ① 참고) — aria-hidden 조상 · 누를 수 없음 · 글자 없음. 셋 다 맞을 때만 실패에서 빼고 수만 셉니다.
    var decor = cs.pointerEvents === 'none' && !(el.textContent || '').trim() && !!el.closest('[aria-hidden="true"]');
    var isOver = over.right > 2 || over.left > 2 || over.bottom > 2 || over.top > 2;
    if (isOver && decor) {
      out.decorClipped++;
    } else if (isOver) {
      var rec = {
        el: label(el), over: over,
        clip: clip ? (clip.tagName.toLowerCase() + ' overflow:' + mode.x + '/' + mode.y) : 'screen frame',
      };
      var bucket = SHAPE[el.tagName.toLowerCase()] ? out.clippedShapes : out.outOfFrame;
      if (bucket.length < 12) bucket.push(rec);
    }
    // ② 잘림 — 말줄임이 켜져 있어도 내용이 넘치면 정보 손실
    //   ★ 단, 전문이 **다른 경로로 전달되면** 손실이 아니라 「보완된 잘림」이다.
    //     이 검사가 잡으려던 것은 잘림 자체가 아니라 **조용한** 손실이다 —
    //     title(툴팁)·aria-label 이 잘린 텍스트를 통째로 담고 있으면 사용자는 전문에 닿을 수 있다.
    //     ⚠ 느슨하게 하지 않으려고 **포함 관계를 실제로 확인**한다(툴팁에 다른 문구를 넣어 두고
    //       면제받는 것을 막는다). 보완분은 실패로 세지 않고 따로 보고한다.
    if (el.scrollWidth > el.clientWidth + 1 && el.clientWidth > 0 && (el.textContent || '').trim().length > 1
        && cs.overflowX !== 'auto' && cs.overflowX !== 'scroll') {
      var txt = (el.textContent || '').trim();
      var alt = (el.getAttribute('title') || el.getAttribute('aria-label') || '').trim();
      var rec2 = { el: label(el), over: el.scrollWidth - el.clientWidth };
      if (alt && alt.indexOf(txt.replace(/…$/, '')) === 0 && alt.length >= txt.length) {
        if (out.truncatedWithAlt.length < 12) out.truncatedWithAlt.push(rec2);
      } else if (out.truncated.length < 12) out.truncated.push(rec2);
    }
    // ④ 호버 함정 — 크게 떠 있는 오버레이가 클릭·호버를 삼키는지
    if ((cs.position === 'absolute' || cs.position === 'fixed') && cs.pointerEvents !== 'none') {
      var area = r.width * r.height, fa = fr.width * fr.height;
      if (fa > 0 && area / fa > 0.25 && Number(cs.zIndex || 0) >= 1000) {
        if (out.hoverTraps.length < 6) out.hoverTraps.push({ el: label(el), zIndex: cs.zIndex, coverage: Math.round(area / fa * 100) + '%' });
      }
    }
    // ⑤ 미정의 색
    if (cs.color === 'rgba(0, 0, 0, 0)') out.undefColor++;
    // ⑥ 알약 여백 — 머리 주석 참고
    var rad = parseFloat(cs.borderTopLeftRadius) || 0;
    if (r.height >= 20 && r.height <= 64 && r.width >= r.height * 1.5 && rad >= r.height / 2 - 1 && (el.children.length || (el.textContent || '').trim())
        && el.scrollWidth <= el.clientWidth + 1 && !el.querySelector('input,textarea,select,[role=switch],[role=slider],[role=progressbar]')
        && ['switch', 'slider', 'progressbar'].indexOf(el.getAttribute('role') || '') < 0) {
      var pills = pillInset(el, r);
      if (pills && out.pillInset.length < 12) out.pillInset.push(pills);
    }
  }
  return out;
})()`;

const results = [];
let openMissed = 0;   // --open 대상을 못 찾은 화면 수 — 닫힌 채 잰 것을 통과로 치지 않습니다(probe 의 종료 2 와 같게 · 코치 2026-10-27)
for (const id of targets) {
  await ev(`location.hash='#library/${id}'`);
  // 렌더 대기 — 앵커가 붙고 내용이 채워질 때까지
  let ok = false;
  for (let i = 0; i < 20 && !ok; i += 1) {
     
    ok = await ev(`(function(){var r=document.querySelector('[data-screen-root]'); return !!(r && r.getAttribute('data-screen-root')==='${id}' && document.body.innerText.length>80);})()`) === true;
    if (!ok) await sleep(400);
  }
  const readyAt = Date.now();   // --measure-at 의 기준(앵커가 잡힌 시각 — 화면 마운트 뒤 0 ~ 400ms)
  // --open 은 **아래 700ms 대기 전에** 누릅니다 — 누른 뒤 따로 기다리면 재는 시각이 그만큼 밀려 첫 도착(2.2초)에 걸립니다
  //   (2026-10-23 손잡이 박자를 MO.settle 600 으로 늘리자 대기 뒤에 누르던 첫 판이 2회 중 1회 밴드 새 카드를 반쯤 그려진 채 쟀습니다).
  //   열리는 움직임이 700ms 안에 끝나면 재는 시각은 --open 이 없을 때와 같습니다 · 안 끝났으면 끝날 때까지 더 기다립니다(최대 OPEN_SETTLE_MAX).
  let opened = false;
  if (openSel) {
    opened = await ev(`(function(){ var el=document.querySelector(${JSON.stringify(openSel)}); if(!el) return false; el.click(); return true; })()`);
    // opened 가 true 가 아니면(못 찾음 · 선택자 문법 오류 — ev 는 예외를 {_exc} 로 돌려줘 참 값이 됩니다) 닫힌 채 잰다고 알립니다.
    //   전에는 「if (!opened)」라 틀린 선택자가 경고 없이 닫힌 채 재고 통과했습니다(코치 2026-10-27).
    if (opened !== true) { console.error(`⚠ ${id} — --open "${openSel}" 대상을 못 찾았거나 선택자가 틀렸습니다(닫힌 채로 잽니다)`); opened = false; openMissed += 1; }
  }
  await sleep(700);
  // ⚠ **이 대기 시간은 화면 쪽과 짝입니다.** 선별관제(library-selective-*)의 이벤트 도착 연출은
  //   여기서 찍는 시점(약 1.1초)보다 늦게 시작하도록 `ARRIVE_AT`(Library.jsx · 운영 중 2.2·6.4·10.6초)에
  //   맞춰 뒀습니다. 이 대기를 늘리면 **밀려나는 도중**이 찍혀 스크린샷과 폭 검사가 매번 달라집니다.
  //   ⚠ **AI 판정 화면은 시각이 다릅니다** — 첫 도착은 두 축 모두 2.2초이고, 그 뒤는 「캡션이 다 써진 뒤 2초」 간격(2.2 · 10.0 · 17.8초)
  //     · 마지막 캡션 뒤 5초 만에 다음 바퀴 첫 카드라 한 바퀴가 26.4초입니다(2026-10-01). 조용한 구간이 더 길어 캡처에는 오히려 여유가 생깁니다.
  //   ⚠ 그 연출은 이제 **끝없이 이어집니다**(2026-10-01 되감기 없앰 — 운영 중 기준 묶음 주기 15.2초 = 마지막 분석 끝 12400 + 쉼 5000 − 첫 도착 2200).
  //     조용한 구간은 **화면을 연 뒤 첫 2.2초**와 묶음 사이의 5초 쉼뿐이라, 대기를 늘리면 어느 묶음의 어디에 떨어지느냐에 따라 결과가 갈립니다.
  //   늘려야 한다면 그 상수도 같이 미세요 — 한쪽만 바꾸면 원인이 여기라는 것을 아무도 못 찾습니다.
  //   ⚠ 예외 `--measure-at`(2026-10-27): 이 700ms 를 늘리는 것이 아니라 **그 화면 ARRIVE_AT 의 조용한 구간을 골라** 재는 선택 인자입니다.
  //     위 「첫 2.2초 · 5초 쉼뿐」은 운영 중 축이고, AI 축은 **캡션이 다 써진 뒤**(FIRST_ARRIVE + ANALYZE_MS + AI_SPIN.spinMs = 8.0초)부터 다음 도착(10.0초) 전까지도
  //     레이아웃이 조용합니다 — 분석 끝 4.0초는 캡션 줄이 열리는 경계, 4.0 ~ 8.0초는 캡션이 써지며 줄이 넘어갑니다. 값은 구간 가운데로(공군NPU 9000). ARRIVE_AT · ANALYZE_MS · AI_SPIN.spinMs 를 바꾸면 DESIGN.md 「열고 잽니다」의 값도 다시.
  //   ⚠ --open 은 위 700ms 대기 전에 누르고, 그 뒤에도 움직임이 남았으면 끝날 때까지(최대 OPEN_SETTLE_MAX) 더 기다립니다. 열리는 움직임이 700ms 보다 긴 화면이면 이 값과 함께 보세요.
  if (opened) {
    // 「다 열렸나」= **누른 요소가 더 움직이지 않나**(50ms 간격 두 번 같은 자리). 화면 전체의 CSSTransition 을 보면
    //   상관없는 움직임(공군NPU 재생 줄 슬라이더는 0.2초마다 나아감)이 늘 돌아 상한까지 기다렸고, 그 사이 첫 도착(2.2초)에 걸렸습니다(2026-10-23 3회 연속).
    //   ⚠ 한계: 손잡이가 열리는 가장자리를 타고 움직이는 화면에서만 맞습니다. 제자리 손잡이(위에 고정된 접기 머리)나 사라지는 손잡이면 곧바로 「멈춤」이 되어
    //     위 700ms 대기만 남습니다 — 그런 화면은 `--open-wait <열리는 패널>` 로 기다릴 대상을 따로 줍니다(2026-10-27 신설).
    const waitSel = openWaitSel || openSel;
    const at = `(function(){ var el=document.querySelector(${JSON.stringify(waitSel)}); if(!el) return ''; var r=el.getBoundingClientRect(); return Math.round(r.left)+','+Math.round(r.top)+','+Math.round(r.width)+','+Math.round(r.height); })()`;
    let prev = await ev(at);
    for (let w = 0; w < OPEN_SETTLE_MAX; w += 50) {
      await sleep(50);
      const now = await ev(at);
      if (now === prev) break;
      prev = now;
    }
  }
  if (measureAt) { const wait = readyAt + measureAt - Date.now(); if (wait > 0) await sleep(wait); }
  // 문서 사이트 커스텀 커서(App.jsx `.custom-cursor` — 마우스를 따라다니는 파란 고리)는 숨기고 찍습니다.
  //   --click 등으로 누른 자리에 고리가 남아 캡처에 찍혔고, 그것을 화면의 지도 클릭 물결로 오독했습니다(2026-10-23 · capture-screens 도 이 경로를 씁니다).
  await ev(`(function(){ if(!document.getElementById('pds-cursor-hide')){ var s=document.createElement('style'); s.id='pds-cursor-hide'; s.textContent='.custom-cursor{display:none!important}'; document.head.appendChild(s); } return 1; })()`);
  const m = await ev(MEASURE);
  const png = await send('Page.captureScreenshot', { format: 'png' });
  writeFileSync(join(shotDir, `${id}.png`), Buffer.from(png.data, 'base64'));
  results.push([id, m]);

  if (thumbDir) {
    // 제품 창 = screen-root 의 자식 중 **가장 넓은 것**(해설을 숨긴 뒤). 좌표는 문서 기준이라 스크롤을 더합니다.
    const box = await ev(`(function(){
      var st=document.createElement('style'); st.id='pds-thumb-hide'; st.textContent='.pds-screen-note,.pds-screen-chrome{display:none!important}';
      document.head.appendChild(st);
      var root=document.querySelector('[data-screen-root]'); if(!root) return null;
      var kids=root.getBoundingClientRect().width?[root]:Array.prototype.slice.call(root.children);
      var best=null; kids.forEach(function(k){var b=k.getBoundingClientRect(); if(!best||b.width*b.height>best.w*best.h) best={x:b.left+scrollX,y:b.top+scrollY,w:b.width,h:b.height};});
      return best;
    })()`);
    if (box && box.w > 0 && box.h > 0) {
      await sleep(120);
      const scale = Math.min(1, thumbWidth / box.w);
      // 세로는 2048px(출력 기준)에서 자릅니다 — 문서형 화면(변경 기록 980×9811 · 1MB)은 통째로 주면 응답이 1.4MB 가
      //   되고, 받는 모델이 긴 변을 줄여 보므로 글자가 뭉개져 쓸모가 없습니다. 잘린 사실은 목록(cropped)이 말합니다.
      const srcH = Math.min(box.h, THUMB_MAX_H / scale);
      // ⚠ captureBeyondViewport 는 **뷰포트 밖까지 필요할 때만** 씁니다 — 계속 도는 연출이 있는 화면
      //   (선별관제 AI 판정)에서 이 옵션이 응답을 영영 안 돌려줘 전체 캡처가 221초째 멈췄습니다(2026-09-30).
      //   그리고 한 화면이 전체를 붙잡지 않도록 20초에서 끊고 그 화면만 건너뜁니다.
      const beyond = box.y + srcH > 1400;
      const jpg = await Promise.race([
        send('Page.captureScreenshot', {
          format: 'jpeg', quality: 72, captureBeyondViewport: beyond,
          clip: { x: box.x, y: box.y, width: box.w, height: srcH, scale },
        }),
        sleep(20000).then(() => null),
      ]);
      if (jpg?.data) {
        mkdirSync(thumbDir, { recursive: true });
        writeFileSync(join(thumbDir, `${id}.jpg`), Buffer.from(jpg.data, 'base64'));
        writeFileSync(join(thumbDir, `${id}.json`), JSON.stringify({
          w: Math.round(box.w * scale), h: Math.round(srcH * scale),
          ...(srcH < box.h ? { cropped: true, fullH: Math.round(box.h * scale) } : {}),
        }));
      } else {
        console.error(`[verify-screen] ⚠ ${id} 썸네일 캡처가 20초 안에 끝나지 않아 건너뜁니다(captureBeyondViewport=${beyond}).`);
      }
    }
    await ev(`(function(){var s=document.getElementById('pds-thumb-hide'); if(s) s.remove(); return 1;})()`);
  }

  // --click: 상태(선택·hover)를 만든 뒤 한 장 더. 측정·기본 캡처 뒤에만 실행 — 측정 시점은 그대로입니다.
  //   선별관제(운영 중)에서 「선택 + 주목 링」이 같이 보이는 순간은 한 바퀴(15.2초)에 한 번뿐입니다:
  //   두 번째 도착(6400) + 분석(ANALYZE_MS = 밀어내기 300 + 1500)이 끝난 **약 8.2초**부터 셋째 도착(10.6초)까지 — 7500(≈8.7초)은 앞 여유 0.5초입니다. SLIDE_MS 를 늘리면 다시 재세요. 기본값 --after 7500 은 클릭 직후(≈1.2초)부터
  //   재서 그 구간에 떨어지도록 잡은 값입니다(실측 2026-09-29).
  //   ⚠ **실측(2026-10-01) — 클릭은 화면이 뜬 뒤 ≈2초입니다**(기본 캡처 한 장이 2442×1400 에서 ≈1.1초 걸립니다). 그래서 7500 은
  //     ≈9.7초에 찍힙니다. 운영 중은 둘째 건의 보이는 링(≈8.4~10.6초) 안이지만, **AI 판정 표출은 첫째 건의 링이 꺼진 구간**
  //     (8.0~10.0초 — 링은 9초 중 4초만 보입니다)이라 클래스는 붙어 있어도 그림에 링이 없었습니다. 그래서 고정 대기 뒤에
  //     **보이는 링을 기다립니다**(아래 RING_STATE). 고정 대기만 맞추면 도착 시각을 옮길 때마다 축(`ai`)마다 다시 어긋납니다.
  //   ⚠ **보는 동안은 밀지 않습니다**(2026-10-01) — 클릭으로 상세·주변 카메라 창이 열리면 그동안 새 건은 모아 두기만 하다가, 입력 없이
  //     6초(Library.jsx WATCH_IDLE_MS)가 지나면 들어옵니다. 그래서 클릭(≈2초) 뒤 7500 이면 모아 둔 첫 건이 ≈8초에 들어와 링이 붙어 있습니다.
  //     모아 둔 채(「새 이벤트 N건」)면 링도 훑는 선도 없어 아래 대기를 안 탔으므로, 그 표시가 있는 동안도 같은 9초 안에서 기다립니다 —
  //     WATCH_IDLE_MS 를 바꿔도 이 대기를 같이 밀 필요가 없습니다(클릭 뒤 ≈16초까지 · 넘으면 「아직 모아 둔 채」라고 적습니다).
  if (clickText) {
    const target = await ev(`(function(){
      var root = document.querySelector('[data-screen-root]'); if (!root) return null;
      var want = ${JSON.stringify(clickText)};
      var best = null;
      root.querySelectorAll('*').forEach(function(el){
        var t = (el.innerText || '').trim(); if (t.indexOf(want) !== 0) return;
        var r = el.getBoundingClientRect(); if (r.width < 8 || r.height < 8) return;
        var a = r.width * r.height;
        if (!best || a < best.a) best = { a: a, x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2), t: t.slice(0, 60) };
      });
      return best;
    })()`);
    if (!target || target._exc) {
      console.error(`⚠ ${id} — --click "${clickText}" 대상을 못 찾았습니다${target?._exc ? ': ' + target._exc : ''}`);
    } else {
      await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: target.x, y: target.y, button: 'left', clickCount: 1 });
      await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: target.x, y: target.y, button: 'left', clickCount: 1 });
      await sleep(clickAfter);
      // 주목 링 — 「선택 + 주목 링」이 같이 보이는 순간에 찍혔는지는 그동안 **주석만** 지켰습니다.
      //   ⚠ **개수가 아니라 보이는 링을 셉니다**(::after 불투명도 ≥ 0.5). 링은 클래스가 붙어 있어도 9초 중 5초는 꺼져 있어
      //     (index.css pds-ai-window), 클래스만 세던 동안 AI 화면 캡처는 「링 1」인데 그림에는 링이 없었습니다(2026-10-01 실측).
      //   ⚠ 링이나 훑는 선이 있는 화면인데 지금 보이는 링이 없으면 **한 주기(9초)까지** 더 기다립니다. 둘 다 없는 화면은
      //     기다리지 않고 이 줄도 적지 않습니다.
      const RING_STATE = `(function(){var root=document.querySelector('[data-screen-root]'); var r=root ? root.querySelectorAll('.pds-ai-spin') : []; var v=0;
        [].forEach.call(r, function(el){ if (parseFloat(getComputedStyle(el, '::after').opacity) >= 0.5) v += 1; });
        var held = root ? [].some.call(root.querySelectorAll('button'), function(b){ return (b.textContent || '').trim().indexOf('새 이벤트') === 0; }) : false;
        return { has: r.length, vis: v, scan: !!(root && root.querySelector('.pds-evt-scan')), held: held };})()`;
      // 링 · 훑는 선 · 모아 둔 표시 중 하나라도 있으면 「링이 생길 화면」입니다.
      const ringy = (st) => !!st && (st.has > 0 || st.scan || st.held);
      let ring = await ev(RING_STATE);
      let waited = 0;
      while (ringy(ring) && ring.vis === 0 && waited < 9000) { await sleep(200); waited += 200; ring = await ev(RING_STATE); }
      const png2 = await send('Page.captureScreenshot', { format: 'png' });
      writeFileSync(join(shotDir, `${id}.clicked.png`), Buffer.from(png2.data, 'base64'));
      const ringNote = ringy(ring)
        ? ` (주목 링 보임 ${ring.vis}${waited ? ` · 보일 때까지 +${(waited / 1000).toFixed(1)}초 더 기다림` : ''}${ring.held ? ' · ⚠ 아직 모아 둔 채(보는 중)' : ''})`
        : '';
      console.log(`   ↳ 클릭 "${target.t.replace(/\n/g, ' | ')}" → ${clickAfter}ms 뒤 ${id}.clicked.png${ringNote}`);
    }
  }
}

ws.close();
chrome.kill();

// ── 보고
let failed = 0;
for (const [id, m] of results) {
  const title = LIBRARY_TEMPLATES[id].title;
  if (!m || m._exc || m.error) {
    console.error(`❌ ${id} — 측정 실패: ${m?._exc || m?.error || '알 수 없음'}`);
    failed += 1;
    continue;
  }
  const issues = [];
  if (m.outOfFrame.length) issues.push(`① 잘려 나감 ${m.outOfFrame.length}건`);
  if (m.truncated.length) issues.push(`② 잘림 ${m.truncated.length}건`);
  if (m.pageOverflow) issues.push('③ 페이지 가로 오버플로');
  if (m.hoverTraps.length) issues.push(`④ 호버 함정 ${m.hoverTraps.length}건`);
  if (m.undefColor) issues.push(`⑤ 미정의 색 ${m.undefColor}건`);
  if (m.pillInset.length) issues.push(`⑥ 알약 여백 ${m.pillInset.length}건`);

  const shapeNote = (m.clippedShapes.length ? `  (도형 클리핑 ${m.clippedShapes.length}건 — 지도·이미지일 수 있어 참고)` : '')
    + (m.decorClipped ? `  (장식 클리핑 ${m.decorClipped}건 — aria-hidden · 누름 없음 · 글자 없음이라 제외)` : '');
  // 툴팁으로 전문이 남아 있는 잘림 — 실패가 아니라 "의도한 말줄임인지" 사람이 한 번 보는 자리다.
  const altNote = m.truncatedWithAlt.length ? `  (말줄임 ${m.truncatedWithAlt.length}건 — 전문이 툴팁에 있어 참고)` : '';
  if (issues.length === 0) {
    console.log(`✅ ${id.padEnd(32)} ${m.frame.w}×${m.frame.h}  ${title}${shapeNote}${altNote}`);
  } else {
    failed += 1;
    console.error(`❌ ${id.padEnd(32)} ${m.frame.w}×${m.frame.h}  ${title}${shapeNote}${altNote}`);
    console.error(`     ${issues.join(' · ')}`);
    for (const x of m.outOfFrame.slice(0, 5)) {
      const dir = Object.entries(x.over).filter(([, v]) => v > 2).map(([k, v]) => `${k} +${v}px`).join(', ');
      console.error(`     ① ${x.el} — ${dir}  [잘림 경계: ${x.clip}]`);
    }
    for (const x of m.truncated.slice(0, 5)) console.error(`     ② ${x.el} — ${x.over}px 넘침`);
    for (const x of m.pillInset.slice(0, 6)) console.error(`     ⑥ ${x.el} ${x.size} — ${x.bad}`);
    for (const x of m.hoverTraps) console.error(`     ④ ${x.el} — z-index ${x.zIndex}, 화면의 ${x.coverage} 덮음 (pointerEvents:'none' 필요 여부 확인)`);
  }
}
console.log(`\n스크린샷: ${shotDir}`);
if (openMissed) { console.error(`[verify-screen] ❌ --open 대상을 못 찾은 화면 ${openMissed}개 — 닫힌 채 쟀으므로 통과로 치지 않습니다(종료 2)`); process.exit(2); }
if (failed) {
  console.error(`[verify-screen] ❌ ${failed}/${results.length} 화면에 지적 사항`);
  process.exit(1);
}
console.log(`[verify-screen] ✅ ${results.length}/${results.length} 화면 통과`);
