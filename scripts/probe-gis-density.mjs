/**
 * GIS 눕혀 보기 시안(library-auto-gis-tilt) — 밀도 기둥 실측.
 *
 * 왜: 밀도 기둥은 **3D 면 밖 2D 캔버스**라 검사(check:all)가 못 보는 실패가 넷 있습니다 — DESIGN.md 「3D 면 안에 DOM 면을 수백 장 세우지 않습니다」 묶음.
 *   ① 캔버스가 화면에 **합성되지 않음**으로 보였음(픽셀은 그려져 있는데 캡처에 없음 — 2026-12-08 · translateZ(0) 을 줌. 같은 날 뒤에 **캡처 방식 탓**으로 밝혀짐 — 뷰포트 밖까지 찍는 캡처가 캔버스를 빠뜨림 · translateZ(0) 이 필요한지는 미확정 · 아래 shot 주석)
 *   ② 카메라가 기둥 가운데 · 꼭대기에서 어긋남 ③ 밝은 기둥 윗면 위에서 카메라가 묻힘(WCAG 1.4.11 비텍스트 3:1) ④ 끄는 동안 기둥이 지도보다 한 프레임 밀림 · 프레임이 길어짐.
 *   2026-12-08 하루 동안 이 넷을 세션 임시 폴더의 스크립트 넷으로 쟀고 두 번 「아직 안 함」으로 미뤘습니다(코치 K-145 · K-146) — 그래서 레포로 올립니다.
 *
 * 쓰기(개발 서버 npm run dev 또는 빌드 미리보기 + 설치된 Chrome · Playwright 없음 — verify-screen.mjs 와 같은 방식):
 *   node scripts/probe-gis-density.mjs --seat     카메라 닻 ↔ pt(칸 가운데, 기둥 높이) 어긋남 px · 칸 가운데가 아닌 닻 · 한 칸에 둘
 *   node scripts/probe-gis-density.mjs --sweep    상태 아홉(처음 · 선택 해제 · 끄는 중 · 끈 뒤 · 확대 · 축소 셋 · 다시 · 3D 끔 · 다시 켬)에서
 *                                                캔버스의 밝은 면이 **캡처에도 있는지** · 3D 를 끈 뒤 올린 흔적(translate)이 남는지
 *   node scripts/probe-gis-density.mjs --cam      기둥 위 카메라 렌더 대비 — 렌즈 둘레 26px 상자의 밝기 상위 15% 평균 ↔ 상자 바깥 8px 고리 중앙값
 *   node scripts/probe-gis-density.mjs --drag     끄는 동안 rAF 간격(중앙 · p90) · 다시 그리기 한 번의 JS 시간 · (개발 서버만) 옛 행렬로 남은 프레임
 *   node scripts/probe-gis-density.mjs --gap      바닥 화소(--opt density:floor) 사이 화면 틈 px — 최솟값 · 3px 아래 점 수(개발 서버만 · 그리는 쪽이 data-pix-gap 에 적음). 반투명 칸 사이 1 ~ 2px 틈은 금으로 읽힙니다(DESIGN 「화소」 줄).
 *   node scripts/probe-gis-density.mjs --badge    건수 배지 렌더 대비 — 배지 면(위 · 아래 띠 중앙값) ↔ 바깥 5px 고리 중앙값 · 같은 카메라의 렌즈 대비(--cam 잣대).
 *                                                **빨간 배지가 뜰 때까지**(위험이 들어온 뒤 8초만 뜸) 여러 순간을 잽니다(--wait 60 초). 못 만나면 「평소 상태만 잼」이라고 냅니다.
 *   node scripts/probe-gis-density.mjs --gate     바닥(--opt density:floor)의 배율별 진하기 — 확대 끝까지 갔다 축소 끝까지 오며 단계마다 Zoom 표시 · 목표 진하기(data-fade) · 그린 진하기 · 그린 카메라 발밑 그림자 수
 *                                                (개발 서버만 · 그리는 쪽이 data-pix-draw 에 적음) + 최대 확대에서 카메라 렌즈가 「끔」 자리에서 얼마나 옮겨졌나(px · 칸 가운데 자리 seats 의 몫).
 *                                                바닥을 옅게 한 배율에서 그림자가 0 이면 실패(오너 12-08 「카메라 밑에 그림자가 없어서」 · 코치 K-151 — 캔버스 통째 opacity 로 숨기면 그림자도 사라짐).
 *   node scripts/probe-gis-density.mjs --wave     바닥 이벤트 퍼짐(시안 기본 등급 색 · 12-14 부터 · 끄려면 --opt floorPulse:off · 개발 서버만 — 그리는 쪽이 data-waves 에 「퍼짐 수|켠 점 수|진행@자리」를 적음) — --secs 초(기본 30) 동안
 *                                                data-waves 가 바뀐 순간을 모아 퍼짐마다 프레임 수 · 켠 점 최대 · 첫 · 끝 진행을 냅니다. 실패: 바닥 진하기 0 배율(최대 확대 · --zoom 3)에서 점을 켬 ·
 *                                                옵션 끔(--opt floorPulse:off)인데 퍼짐이 생김 · 켬(기본)인데 진하기 있는 배율에서 퍼짐 0. ⚠ 개발 서버는 이벤트가 들 때 메인 스레드가 0.6 ~ 0.9초 막혀 프레임이 2 ~ 4개뿐 — 매끄러움은 배포 빌드로 보세요(DESIGN 「이벤트 퍼짐」 줄).
 *   공통: --base http://localhost:5173  --opt density:trio(시안 옵션 · 쉼표로 여럿)  --zoom 2(확대 클릭 수 · 음수는 축소)  --out <폴더>(캡처 저장)  --rounds 3(--drag)
 *
 * 종료 코드: --seat · --sweep 은 결정적이라 어긋나면 1. --cam · --badge 는 3:1 아래가 있으면 1(처방은 오너가 고릅니다 — 숫자만 냅니다).
 *   --drag 는 **합격 · 불합격이 없습니다** — 헤드리스에서 회차 사이 흔들림이 옵션 차보다 큽니다(2026-12-08 끔 7 · 7 · 21 · 7ms ↔ 흰색 41.7 · 20.7 · 62.5 · 7ms). 값만 찍습니다.
 *   check:all 에는 넣지 않았습니다(개발 서버 · Chrome 필요 — probe-rendered-contrast.mjs 와 같은 이유).
 * 한계: 헤드리스 Chrome 입니다 — 창 있는 Chrome 의 끊김 · 밀림은 못 봅니다. --cam 의 「상위 15%」는 평균으로 잡았습니다(11-12 · 11-25 값을 낸 임시 스크립트는 남아 있지 않아
 *   그 값과 정확히 같은 정의인지는 모릅니다). 렌즈 표식(data-beam-lens)이 없는 화각 옵션(채움 · 테두리만)에서는 --cam 이 0대를 잽니다(실패로 알림).
 *   --badge 의 「빨간 배지」는 색 문턱(면 R − G > 90)으로 가립니다 — 렌더 빨강 122 · 지도 주황(#DD973C) 70 이라 지금은 갈리지만, 지도 주황이 정본(#FF9408 · 107)으로
 *   돌아가면 주황을 빨강으로 세어 「평소 상태만 잼」 경고가 조용히 안 뜰 수 있습니다(그때는 문턱을 다시 재거나 배지 fill 을 DOM 에서 읽기).
 *   --drag 는 캔버스를 읽지 않습니다(getImageData 가 가속을 꺼 뒤 측정을 흐림) — 그래서 --sweep 과 한 실행에 섞지 않고 방식마다 브라우저를 새로 띄웁니다.
 */
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, existsSync, mkdtempSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

const argv = process.argv.slice(2);
const arg = (k) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : null; };
const MODES = ['--seat', '--sweep', '--cam', '--badge', '--gap', '--drag', '--gate', '--wave'].filter((m) => argv.includes(m));
const base = (arg('--base') || 'http://localhost:5173').replace(/\/$/, '');
const opt = arg('--opt') || '';
const zoomClicks = Number(arg('--zoom') || 0);
const outDir = arg('--out');
const rounds = Number(arg('--rounds') || 3);
const FLAT = /(^|,)density:floor(,|$)/.test(opt);   // 바닥 보기 — 올림 0 · 표본은 주황 · 빨강 칸(--sweep)
if (!MODES.length) { console.error('쓰기: node scripts/probe-gis-density.mjs --seat | --sweep | --cam | --badge | --gap | --drag | --gate [--base URL] [--opt density:trio] [--zoom N] [--out 폴더]'); process.exit(2); }
if (outDir) mkdirSync(outDir, { recursive: true });

const CHROME = process.env.CHROME_PATH || [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].find((p) => existsSync(p));
if (!CHROME) { console.error('[probe-gis-density] ❌ Chrome 을 찾을 수 없습니다. CHROME_PATH 환경변수로 지정하세요.'); process.exit(2); }

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const URL_OF = (o = opt) => `${base}/${o ? `?opt=${o}` : ''}#library/library-auto-gis-tilt`;

async function session(run) {
  const port = 9300 + Math.floor(Math.random() * 400);
  const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'gis-dens-'))}`, '--window-size=1920,1080', 'about:blank'], { stdio: 'ignore' });
  const killer = setTimeout(() => { console.error('[probe-gis-density] ❌ 시간 초과'); chrome.kill(); process.exit(2); }, 280000);
  try {
    let ws;
    for (let i = 0; i < 60 && !ws; i += 1) {
      try { const list = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); const pg = list.find((t) => t.type === 'page'); if (pg) ws = new WebSocket(pg.webSocketDebuggerUrl); } catch { /* 아직 안 뜸 */ }
      if (!ws) await sleep(250);
    }
    if (!ws) throw new Error('Chrome 디버그 포트에 못 붙음');
    await new Promise((r) => ws.addEventListener('open', r));
    let id = 0; const pend = new Map(); const errs = [];
    ws.addEventListener('message', (e) => {
      const m = JSON.parse(e.data);
      if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); }
      if (m.method === 'Runtime.exceptionThrown') errs.push((m.params?.exceptionDetails?.exception?.description || '').slice(0, 240));
    });
    const send = (method, params = {}, ms = 40000) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); setTimeout(() => r({}), ms); });
    const ev = async (expr) => { const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }); if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || '페이지 평가 실패'); return r.result?.result?.value; };
    await send('Runtime.enable'); await send('Page.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
    const open = async (o = opt, needCanvas = true) => {
      await send('Page.navigate', { url: 'about:blank' }); await sleep(300);
      await send('Page.navigate', { url: URL_OF(o) });
      let ok = false;
      for (let k = 0; k < 80 && !ok; k += 1) { ok = await ev(needCanvas ? `!!document.querySelector('canvas[data-density]')` : `!!document.querySelector('[data-gis-plane]')`); if (!ok) await sleep(300); }
      if (!ok) throw new Error(needCanvas ? '밀도 기둥 캔버스가 없습니다 — 서버가 떠 있는지 · 옵션 「밀도 기둥」이 끔이 아닌지 보세요' : '지도 면이 없습니다 — 서버가 떠 있나요');
      await ev(`(() => { const s = document.createElement('style'); s.textContent = '.custom-cursor{display:none!important}'; document.head.appendChild(s); document.querySelector('[data-gis-plane]').parentElement.scrollIntoView({ block: 'center' }); })()`);
      await sleep(6000);   // 기둥이 다 솟고(가운데 → 바깥 최대 0.6초 늦춤) 첫 목업 이벤트가 가라앉을 때까지
      const lab = zoomClicks > 0 ? '지도 확대' : '지도 축소';
      for (let z = 0; z < Math.abs(zoomClicks); z += 1) { await ev(`document.querySelector('[data-screen-root] button[aria-label="${lab}"]').click()`); await sleep(900); }
      if (zoomClicks) await sleep(2500);
    };
    const mapBox = () => ev(`(() => { const b = document.querySelector('[data-gis-plane]').parentElement.getBoundingClientRect(); return { x: b.left + scrollX, y: b.top + scrollY, w: b.width, h: b.height, vx: b.left, vy: b.top, vw: innerWidth, vh: innerHeight }; })()`);
    const shot = async (name) => {
      const box = await mapBox();
      // 보이는 화면 그대로 찍고 지도 칸만 오려 냅니다 — captureBeyondViewport(뷰포트 밖까지 찍기)는 **찍는 동안 레이아웃 크기를 바꿉니다**
      //   (2026-12-08 실측: 지도 칸 897×705 ↔ 918×717 · 캔버스 크기가 다시 잡히는 그 프레임이 찍히면 **캔버스만 빠진 그림**이 나옴 — 화면에서는 안 빠짐:
      //   화면 그대로 0.5초마다 30번 = 흰색 0번 · 바닥 0번). 그 전의 --sweep 「거짓 실패」 둘(확대 8% · 선택 해제 30%)도 이 캡처였습니다.
      if (box.vy < 0 || box.vy + box.h > box.vh || box.vx < 0 || box.vx + box.w > box.vw) throw new Error(`지도 칸이 보이는 화면 밖입니다(${name}) — 창 크기 1920×1080 · scrollIntoView 를 확인하세요`);
      const full = await send('Page.captureScreenshot', { format: 'png' });
      if (!full.result?.data) throw new Error(`캡처 실패(${name})`);
      const cut = await ev(`(async () => { const bmp = await createImageBitmap(await (await fetch('data:image/png;base64,${full.result.data}')).blob(), ${Math.round(box.vx)}, ${Math.round(box.vy)}, ${Math.round(box.w)}, ${Math.round(box.h)}); const c = new OffscreenCanvas(bmp.width, bmp.height); c.getContext('2d').drawImage(bmp, 0, 0); const buf = new Uint8Array(await (await c.convertToBlob({ type: 'image/png' })).arrayBuffer()); let bin = ''; for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000)); return btoa(bin); })()`);
      if (outDir) writeFileSync(join(outDir, `gis-density-${name}.png`), Buffer.from(cut, 'base64'));
      return cut;
    };
    // 캡처(PNG)를 페이지 안에서 풀어 fn(픽셀, 폭, 높이) 을 돌립니다 — 추가 의존성 없음(Chrome 이 PNG 를 풉니다).
    const withPixels = (b64, fnSrc) => ev(`(async () => { const bmp = await createImageBitmap(await (await fetch('data:image/png;base64,${b64}')).blob()); const c = new OffscreenCanvas(bmp.width, bmp.height); const g = c.getContext('2d'); g.drawImage(bmp, 0, 0); const d = g.getImageData(0, 0, bmp.width, bmp.height).data; return JSON.stringify((${fnSrc})(d, bmp.width, bmp.height)); })()`).then(JSON.parse);
    const out = await run({ send, ev, open, mapBox, shot, withPixels });
    if (errs.length) console.log('페이지 오류', JSON.stringify(errs.slice(0, 3)));
    ws.close();
    return out;
  } finally { clearTimeout(killer); chrome.kill(); }
}

// ── 페이지 안에서 도는 함수(문자열로 넘김) ──────────────────────────────────────────────
const seatPage = () => {
  const cv = document.querySelector('canvas[data-density]'), host = cv.parentElement, planes = [...host.querySelectorAll('[data-gis-plane]')];
  const hb = host.getBoundingClientRect(), W = host.clientWidth, H = host.clientHeight, ox = hb.left + host.clientLeft, oy = hb.top + host.clientTop;
  const m = new DOMMatrix(getComputedStyle(planes[0]).transform), persp = parseFloat(getComputedStyle(host).perspective) || 0;
  const pt = (x, y, z) => { const X = x - W / 2, Y = y - H / 2; const pz = m.m13 * X + m.m23 * Y + m.m33 * z + m.m43; const f = persp ? persp / (persp - pz) : 1; return [W / 2 + (m.m11 * X + m.m21 * Y + m.m31 * z + m.m41) * f, H / 2 + (m.m12 * X + m.m22 * Y + m.m32 * z + m.m42) * f]; };
  const rows = [...host.querySelectorAll('div[data-gis-seat]')].map((el) => {
    const zoom = parseFloat(el.style.zoom) || 1, h = (parseFloat((el.style.translate || '').split(' ')[2]) || 0) * zoom;   // zoom 2 닻은 translate 길이가 두 배로 읽힘
    const px = parseFloat(el.style.left), py = parseFloat(el.style.top);
    const r = el.getBoundingClientRect(), want = pt((px / 100) * W, (py / 100) * H, h);
    const fx = (px / 100) * 24;
    return { seat: el.dataset.gisSeat, h, d: Math.hypot(r.left + r.width / 2 - ox - want[0], r.top + r.height / 2 - oy - want[1]), off: Math.abs(fx - Math.floor(fx) - 0.5) > 0.01 };
  });
  const unseated = [...planes[planes.length - 1].querySelectorAll(':scope > div > div')].filter((d) => d.style.left.endsWith('%') && !d.dataset.gisSeat).length;
  return { 칸: Number(cv.dataset.density), 재질: cv.dataset.mats || '(빌드본은 안 냄)', 기둥에_선_닻: rows.length, 기둥_없는_칸의_닻: unseated, 닻_최대어긋남px: +Math.max(0, ...rows.map((r) => r.d)).toFixed(2), 칸_가운데_아님: rows.filter((r) => r.off).length, 한_칸에_둘: rows.length - new Set(rows.map((r) => r.seat)).size, 높이: rows.map((r) => Math.round(r.h)).sort((a, b) => a - b).join(' ') };
};
const statePage = (flat) => {
  const cv = document.querySelector('canvas[data-density]'); const seats = [...document.querySelectorAll('[data-gis-seat]')];
  const stuck = [...document.querySelectorAll('[data-gis-plane] *')].filter((e) => e.style && e.style.translate && !e.dataset.gisSeat).length;
  // 캔버스의 밝고 불투명한 면(밝기 > 140 · 알파 > 200)의 자리 — 캡처에서 같은 자리가 밝은지 볼 표본(격자 4px).
  //   바닥 보기(flat)는 올림도 불투명한 밝은 면도 없어 **주황 · 빨강 칸**(알파 > 90 · 빨강 − 파랑 > 60)을 표본으로 — 캡처에서 같은 자리가 따뜻한지 봅니다.
  const pts = [];
  if (cv) { const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; for (let y = 2; y < cv.height; y += 4) for (let x = 2; x < cv.width; x += 4) { const i = (y * cv.width + x) * 4; if (flat ? (d[i + 3] > 90 && d[i] - d[i + 2] > 60) : (d[i + 3] > 200 && (d[i] + d[i + 1] + d[i + 2]) / 3 > 140)) pts.push(x, y); } }
  return { 캔버스: !!cv, 자리표식: seats.length, 올린것: seats.filter((e) => e.style.translate).length, 표식_없이_남은_translate: stuck, pts };
};
const lensPage = () => {
  const host = document.querySelector('[data-gis-plane]').parentElement, hb = host.getBoundingClientRect();
  return [...host.querySelectorAll('div[data-gis-seat]')].flatMap((a) => [...a.querySelectorAll('[data-beam-lens]')].map((l) => { const r = l.getBoundingClientRect(); const zoom = parseFloat(a.style.zoom) || 1; return { seat: a.dataset.gisSeat, h: Math.round((parseFloat((a.style.translate || '').split(' ')[2]) || 0) * zoom), x: Math.round(r.left + r.width / 2 - hb.left), y: Math.round(r.top + r.height / 2 - hb.top) }; }));
};

// 건수 배지(카메라 위 숫자 알약 — SVG <text> 의 부모 <g> 가 알약 상자) + 같은 닻의 렌즈 자리. 좌표는 지도 칸 기준.
const badgePage = () => {
  const host = document.querySelector('[data-gis-plane]').parentElement, hb = host.getBoundingClientRect();
  return [...host.querySelectorAll('[data-gis-plane] text')].map((e) => {
    const n = e.textContent.trim(); if (!/^[0-9]+$/.test(n)) return null;
    const r = e.parentElement.getBoundingClientRect();
    if (r.width < 14 || r.width > 80 || r.height < 12 || r.height > 48 || r.left < hb.left || r.right > hb.right || r.top < hb.top || r.bottom > hb.bottom) return null;
    let p = e.parentElement, lens = null;   // 닻(자리가 % 인 div)까지 올라가 그 안의 렌즈 표식
    for (let k = 0; k < 10 && p && !p.hasAttribute('data-gis-plane'); k += 1) { if (p.style && String(p.style.left).endsWith('%')) { const l = p.querySelector('[data-beam-lens]'); if (l) { const lr = l.getBoundingClientRect(); lens = { x: Math.round(lr.left + lr.width / 2 - hb.left), y: Math.round(lr.top + lr.height / 2 - hb.top) }; } break; } p = p.parentElement; }
    return { n, x: Math.round(r.left - hb.left), y: Math.round(r.top - hb.top), w: Math.round(r.width), h: Math.round(r.height), lens };
  }).filter(Boolean);
};

let fail = 0, undecided = 0;
for (const mode of MODES) {
  if (mode === '--seat') {
    const r = await session(async ({ open, ev, shot }) => { await open(); const v = await ev(`JSON.stringify((${seatPage.toString()})())`).then(JSON.parse); if (outDir) await shot('seat'); return v; });
    const bad = r.닻_최대어긋남px > 1 || r.칸_가운데_아님 > 0 || r.한_칸에_둘 > 0 || r.기둥에_선_닻 === 0;
    console.log(`[seat] ${bad ? '❌' : '✅'} ${JSON.stringify(r)}`);
    if (bad) fail = 1;
  }
  if (mode === '--sweep') {
    await session(async ({ open, ev, send, mapBox, shot, withPixels }) => {
      await open();
      const check = async (name, wantCanvas = true) => {
        await sleep(1200);
        // 캔버스 표본과 캡처가 같은 순간이어야 합니다(--cam 과 같은 까닭 — 목업 이벤트가 지도를 옮기면 표본 자리가 캡처에서는 빈 지도).
        //   찍기 전 · 후 표본이 같을 때만 견줍니다(최대 8번). 끝내 안 가라앉으면 마지막 것으로 견주되 줄에 「(움직이는 중)」을 답니다 — 그때의 낮은 비율은 합성 누락의 증거가 아닙니다.
        const readState = () => ev(`JSON.stringify((${statePage.toString()})(${FLAT}))`).then(JSON.parse);
        let st = null, b64 = null, still = false;
        for (let tries = 0; tries < 8 && !still; tries += 1) {
          st = await readState();
          b64 = await shot(`sweep-${name}`);
          const after = await readState();
          still = after.pts.length === st.pts.length && after.pts.every((v, i) => v === st.pts[i]);
          if (!still) await sleep(1500);
        }
        let seen = null;
        if (st.pts.length) seen = await withPixels(b64, `(d, w, h) => { const p = ${JSON.stringify(st.pts)}; let n = 0, hit = 0; for (let i = 0; i < p.length; i += 2) { if (p[i] >= w || p[i + 1] >= h) continue; const k = (p[i + 1] * w + p[i]) * 4; n += 1; if (${FLAT} ? d[k] - d[k + 2] > 18 : (d[k] + d[k + 1] + d[k + 2]) / 3 > 110) hit += 1; } return { n, hit }; }`);
        const ratio = seen && seen.n ? seen.hit / seen.n : 0;
        // 카메라 · 이름표 · 빛이 일부를 덮으므로 전부 같을 수는 없음 — 합성이 안 되면 그 자리는 어두운 지도라 거의 0
        const bad = wantCanvas ? (!st.캔버스 || st.자리표식 === 0 || st.올린것 !== (FLAT ? 0 : st.자리표식) || !seen || seen.n < 50 || ratio < 0.6) : (st.캔버스 || st.자리표식 > 0 || st.표식_없이_남은_translate > 0);
        const unsure = wantCanvas && !still && ratio < 0.6;   // 안 가라앉은 채 낮게 나온 것은 합성 누락인지 시차인지 캡처 탓인지 못 가립니다 — 통과도 실패도 아님
        if (unsure) undecided += 1;
        console.log(`[sweep] ${unsure ? '⚠ 판정 못 함(지도가 계속 움직임)' : (bad ? '❌' : '✅')} ${name} —캔버스 ${st.캔버스} · 자리 표식 ${st.자리표식}(올림 ${st.올린것}) · 남은 translate ${st.표식_없이_남은_translate}${wantCanvas ? (FLAT ? ` · 캔버스의 주황 · 빨강 칸 ${seen ? seen.n : 0}점 중 캡처에서도 따뜻한 것 ${(ratio * 100).toFixed(0)}%` : ` · 캔버스의 밝은 면 ${seen ? seen.n : 0}점 중 캡처에서도 밝은 것 ${(ratio * 100).toFixed(0)}%`) : ''}`);
        if (bad && !unsure) fail = 1;
      };
      const press = (re) => ev(`(() => { const b = [...document.querySelectorAll('[data-screen-root] button, [data-screen-root] [role=button]')].find((x) => ${re}.test((x.getAttribute('aria-label') || '') + '|' + x.textContent.trim())); if (b) b.click(); return !!b; })()`);
      const zoomBtn = (lab) => ev(`document.querySelector('[data-screen-root] button[aria-label="${lab}"]').click()`);
      await check('1-처음');
      await press('/선택 해제/'); await check('2-선택해제');
      const b = await mapBox(); const x = b.vx + b.w * 0.6, y = b.vy + b.h * 0.5;
      await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', buttons: 1, clickCount: 1 });
      for (let i = 1; i <= 30; i += 1) { await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: x - i * 5, y: y + i * 2, button: 'left', buttons: 1 }); await sleep(16); }
      await check('3-끄는중');
      await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: x - 150, y: y + 60, button: 'left', buttons: 0, clickCount: 1 });
      await check('4-끈뒤');
      await zoomBtn('지도 확대'); await check('5-확대');
      for (let i = 0; i < 3; i += 1) { await zoomBtn('지도 축소'); await sleep(900); }
      await check('6-축소셋');
      await zoomBtn('지도 확대'); await sleep(900); await zoomBtn('지도 확대'); await check('7-다시');
      await press('/\\|3D 보기$/'); await check('8-3D끔', false);
      await press('/\\|3D 보기$/'); await sleep(2500); await check('9-3D다시');
    });
    if (undecided) { console.log(`[sweep] 판정 못 한 상태 ${undecided}개 — 통과로 치지 않습니다. 다시 돌리세요(목업 이벤트가 겹친 회차).`); fail = 1; }
  }
  if (mode === '--cam') {
    const r = await session(async ({ open, ev, shot, withPixels }) => {
      await open();
      // 렌즈 자리와 캡처가 같은 순간이어야 합니다 — 목업 이벤트가 들어오면 지도가 그 카메라로 옮겨 가고 패널이 열려, 자리를 읽은 뒤 찍으면 상자가 빈 지도에 떨어집니다
      //   (첫 판이 그랬음: 흰 카메라 L* 13 ↔ 둘레 11 = 1.05:1 이 여럿). 찍기 전 · 후 자리가 1px 안으로 같을 때만 씁니다(최대 8번).
      const readLens = () => ev(`JSON.stringify((${lensPage.toString()})())`).then(JSON.parse);
      let lens = [], b64 = null;
      for (let tries = 0; tries < 8; tries += 1) {
        const a = await readLens();
        if (!a.length) return { lens: [] };
        const png = await shot('cam');
        const b = await readLens();
        if (a.length === b.length && a.every((p, i) => Math.abs(p.x - b[i].x) <= 1 && Math.abs(p.y - b[i].y) <= 1)) { lens = a; b64 = png; break; }
        await sleep(1500);
      }
      if (!b64) throw new Error('화면이 가라앉지 않아(지도가 계속 움직임) 카메라 대비를 못 쟀습니다');
      const rows = await withPixels(b64, `(d, w, h) => {
        const lin = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
        const Y = (x, y) => { const i = (y * w + x) * 4; return 0.2126 * lin(d[i]) + 0.7152 * lin(d[i + 1]) + 0.0722 * lin(d[i + 2]); };
        return ${JSON.stringify(lens)}.map((p) => {
          const B = 13, R = 8, box = [], ring = [];
          for (let y = p.y - B - R; y <= p.y + B + R; y += 1) for (let x = p.x - B - R; x <= p.x + B + R; x += 1) {
            if (x < 0 || y < 0 || x >= w || y >= h) continue;
            (Math.abs(x - p.x) <= B && Math.abs(y - p.y) <= B ? box : ring).push(Y(x, y));
          }
          if (box.length < 100 || ring.length < 100) return null;
          box.sort((a, b) => b - a); ring.sort((a, b) => a - b);
          const top = box.slice(0, Math.max(1, Math.round(box.length * 0.15))), hi = top.reduce((a, v) => a + v, 0) / top.length, bg = ring[Math.floor(ring.length / 2)];
          const Ls = (v) => 116 * Math.cbrt(v) - 16;
          return { seat: p.seat, h: p.h, ratio: +((Math.max(hi, bg) + 0.05) / (Math.min(hi, bg) + 0.05)).toFixed(2), camL: +Ls(hi).toFixed(0), bgL: +Ls(bg).toFixed(0) };
        }).filter(Boolean);
      }`);
      return { lens, rows };
    });
    if (!r.lens.length || !r.rows?.length) { console.log('[cam] ❌ 잴 렌즈 표식(data-beam-lens)이 없습니다 — 화각 옵션이 「3D 불빛 · 빛줄기」인지 · 아이콘 보기(Zoom 16 · 17)가 아닌지 보세요'); fail = 1; }
    else {
      const rows = r.rows.sort((a, b) => a.ratio - b.ratio), med = (a) => a[Math.floor(a.length / 2)];
      const band = (name, list) => (list.length ? `${name} ${list.length}대 최저 ${list[0].ratio} · 중앙 ${med(list).ratio}` : `${name} 0대`);
      const low = rows.filter((x) => x.ratio < 3);
      // 받침 밝기로 묶음(고리 중앙값 L*) — 어두운 받침(유리 · 지도) / 중간 / 밝은 받침(금속 · 무지갯빛 · 흰 기둥 윗면)
      console.log(`[cam] ${low.length ? '❌' : '✅'} 렌즈 ${rows.length}개 · 최저 ${rows[0].ratio}:1 · 중앙 ${med(rows).ratio}:1 · 3:1 아래 ${low.length}`);
      console.log(`      받침 밝기별 — ${band('어두움(L* < 40)', rows.filter((x) => x.bgL < 40))} / ${band('중간(40 ~ 70)', rows.filter((x) => x.bgL >= 40 && x.bgL < 70))} / ${band('밝음(≥ 70)', rows.filter((x) => x.bgL >= 70))}`);
      rows.slice(0, 8).forEach((x) => console.log(`      ${x.ratio}:1  칸 ${x.seat} · 기둥 높이 ${x.h} · 카메라 L* ${x.camL} ↔ 둘레 L* ${x.bgL}`));
      if (low.length) fail = 1;
    }
  }
  if (mode === '--badge') {
    const wait = Number(arg('--wait') || 60);
    const r = await session(async ({ open, ev, shot, withPixels }) => {
      await open(opt, !/(^|,)density:off(,|$)/.test(opt));
      const readBadges = () => ev(`JSON.stringify((${badgePage.toString()})())`).then(JSON.parse);
      const rows = []; let moments = 0, red = 0; const t0 = Date.now();
      // 빨간 배지는 위험이 들어온 뒤 RED_HOLD_MS(8초)만 뜹니다 — 밑에 깐 면이 등급 색(바닥 보기)이면 **그 순간**이 가장 낮은 대비라, 뜰 때까지 여러 순간을 잽니다.
      while (Date.now() - t0 < wait * 1000 && !(red > 0 && moments >= 3)) {
        const a = await readBadges();
        if (a.length) {
          const png = await shot(`badge-${moments + 1}`);
          const b = await readBadges();
          if (a.length === b.length && a.every((p, i) => Math.abs(p.x - b[i].x) <= 1 && Math.abs(p.y - b[i].y) <= 1)) {
            const got = await withPixels(png, `(d, w, h) => {
              const lin = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
              const lum = (r, g, b) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
              const med = (a) => { a.sort((p, q) => p - q); return a[Math.floor(a.length / 2)]; };
              const cr = (a, b) => +((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)).toFixed(2);
              return ${JSON.stringify(a)}.map((o) => {
                const fi = [[], [], []], fo = [[], [], []];
                for (let x = o.x + 8; x < o.x + o.w - 8; x += 1) for (const y of [o.y + 3, o.y + 4, o.y + o.h - 4, o.y + o.h - 5]) { if (x < 0 || y < 0 || x >= w || y >= h) continue; const k = (y * w + x) * 4; fi[0].push(d[k]); fi[1].push(d[k + 1]); fi[2].push(d[k + 2]); }
                for (let x = o.x - 5; x < o.x + o.w + 5; x += 1) for (let y = o.y - 5; y < o.y + o.h + 5; y += 1) { if (x >= o.x - 1 && x < o.x + o.w + 1 && y >= o.y - 1 && y < o.y + o.h + 1) continue; if (x < 0 || y < 0 || x >= w || y >= h) continue; const k = (y * w + x) * 4; fo[0].push(d[k]); fo[1].push(d[k + 1]); fo[2].push(d[k + 2]); }
                if (fi[0].length < 8 || fo[0].length < 40) return null;
                const f = fi.map(med), g = fo.map(med);
                let cam = null, camBg = null;
                if (o.lens) {
                  const B = 13, R = 8, box = [], ring = [], rr = [[], [], []];
                  for (let y = o.lens.y - B - R; y <= o.lens.y + B + R; y += 1) for (let x = o.lens.x - B - R; x <= o.lens.x + B + R; x += 1) { if (x < 0 || y < 0 || x >= w || y >= h) continue; const k = (y * w + x) * 4, Y = lum(d[k], d[k + 1], d[k + 2]); if (Math.abs(x - o.lens.x) <= B && Math.abs(y - o.lens.y) <= B) box.push(Y); else { ring.push(Y); rr[0].push(d[k]); rr[1].push(d[k + 1]); rr[2].push(d[k + 2]); } }
                  if (box.length >= 100 && ring.length >= 100) { box.sort((p, q) => q - p); const top = box.slice(0, Math.max(1, Math.round(box.length * 0.15))); cam = cr(top.reduce((p, v) => p + v, 0) / top.length, med(ring)); camBg = rr.map(med).join(','); }
                }
                return { n: o.n, ratio: cr(lum(f[0], f[1], f[2]), lum(g[0], g[1], g[2])), fill: f.join(','), ring: g.join(','), red: f[0] - f[1] > 90, warm: g[0] - g[2] > 25, cam, camBg };
              }).filter(Boolean);
            }`);
            moments += 1;
            got.forEach((g) => { rows.push({ ...g, at: moments }); if (g.red) red += 1; });
          }
        }
        await sleep(1500);
      }
      return { rows, moments, red };
    });
    if (!r.rows.length) { console.log('[badge] ❌ 잴 건수 배지가 없습니다 — 아이콘 보기(Zoom 16 · 17)가 아닌지 · 서버가 떠 있는지 보세요'); fail = 1; }
    else {
      const rows = r.rows.sort((a, b) => a.ratio - b.ratio), med = (a) => (a.length ? a[Math.floor(a.length / 2)].ratio : '-');
      const low = rows.filter((x) => x.ratio < 3), warm = rows.filter((x) => x.warm), cool = rows.filter((x) => !x.warm), reds = rows.filter((x) => x.red);
      console.log(`[badge] ${low.length ? '❌' : '✅'} 순간 ${r.moments}번 · 배지 표본 ${rows.length}개 · 면 ↔ 바깥 5px 고리 최저 ${rows[0].ratio}:1 · 중앙 ${med(rows)}:1 · 3:1 아래 ${low.length}`);
      console.log(`        따뜻한 바탕 위(고리 빨강 − 파랑 > 25) ${warm.length}개 최저 ${warm[0]?.ratio ?? '-'} · 중앙 ${med(warm)} / 그 밖 ${cool.length}개 최저 ${cool[0]?.ratio ?? '-'} · 중앙 ${med(cool)}`);
      if (reds.length) reds.forEach((x) => console.log(`        빨간 배지 「${x.n}」(${x.at}번째 순간) ${x.ratio}:1 — 면 rgb(${x.fill}) ↔ 고리 rgb(${x.ring})${x.cam != null ? ` · 그 카메라 렌즈 ${x.cam}:1(둘레 rgb(${x.camBg}))` : ''}`));
      else console.log(`        ⚠ 빨간 배지가 ${wait}초 안에 안 떴습니다 — **평소 상태만 잰 값**입니다(위험이 들어온 순간은 미실측 · --wait 를 늘려 다시).`);
      rows.slice(0, 6).forEach((x) => console.log(`        ${x.ratio}:1  「${x.n}」 면 rgb(${x.fill}) ↔ 고리 rgb(${x.ring})${x.red ? ' · 빨강' : ''}`));
      if (low.length) fail = 1;
    }
  }
  if (mode === '--gap') {
    const r = await session(async ({ open, ev, shot }) => {
      await open();
      await sleep(800);
      const v = await ev(`(() => { const cv = document.querySelector('canvas[data-density]'); return cv ? (cv.dataset.pixGap ?? null) : null; })()`);
      if (outDir) await shot(`gap-z${zoomClicks}`);
      return v;
    });
    if (r == null) { console.log('[gap] ❌ 틈 표식(data-pix-gap)이 없습니다 — 개발 서버인지 · --opt density:floor 인지 보세요'); fail = 1; }
    else if (r === '') console.log('[gap] — 화소 칸이 없습니다(바닥 보기가 아님)');
    else { const [min, thin, n] = r.split('|').map(Number); console.log(`[gap] ${thin ? '❌' : '✅'} 배율 클릭 ${zoomClicks} · 화소 ${n}개 · 화면 틈 최솟값 ${min}px · 3px 아래 ${thin}개`); if (thin) fail = 1; }
  }
  if (mode === '--gate') {
    const r = await session(async ({ open, ev }) => {
      const btn = (lab) => `document.querySelector('[data-screen-root] button[aria-label="${lab}"]')`;
      const read = () => ev(`(() => { const cv = document.querySelector('canvas[data-density]'); const z = [...document.querySelectorAll('[data-screen-root] span')].map((x) => x.textContent).find((t) => /^Zoom: /.test(t)) || ''; return JSON.stringify({ z: z.split('|')[0].replace('Zoom:', '').trim(), fade: cv?.dataset.fade != null ? Number(cv.dataset.fade) : 1, draw: cv?.dataset.pixDraw ?? null, shadeOn: cv?.dataset.shade === 'on' }); })()`).then(JSON.parse);
      const toEnd = async (lab, rows) => { for (let i = 0; i < 8; i += 1) { if (await ev(`${btn(lab)}.disabled`)) break; await ev(`${btn(lab)}.click()`); await sleep(1600); rows.push({ dir: lab === '지도 확대' ? '확대' : '축소', ...(await read()) }); } };
      await open();
      const rows = [{ dir: '처음', ...(await read()) }];
      await toEnd('지도 확대', rows); await toEnd('지도 축소', rows);
      const lens = async (o) => { await open(o, o !== 'density:off'); await toEnd('지도 확대', []); await sleep(1500); return ev(`JSON.stringify(Object.fromEntries([...document.querySelectorAll('[data-beam-lens]')].map((l) => { const b = l.getBoundingClientRect(); return [l.dataset.beamLens, [b.left + b.width / 2, b.top + b.height / 2]]; })))`).then(JSON.parse); };
      const off = await lens('density:off'), on = await lens(opt);
      const d = Object.keys(on).filter((k) => off[k]).map((k) => Math.hypot(on[k][0] - off[k][0], on[k][1] - off[k][1])).sort((a, b) => a - b);
      return { rows, d };
    });
    let bad = 0;
    r.rows.forEach((x) => { const [fa, sh] = (x.draw || '0|0').split('|').map(Number); const lost = x.fade < 1 && x.shadeOn && sh === 0; if (lost || x.draw == null) bad += 1; console.log(`[gate] ${lost || x.draw == null ? '❌' : '  '} ${x.dir} Zoom ${x.z} · 바닥 목표 진하기 ${x.fade} · 그린 진하기 ${fa} · 그린 발밑 그림자 ${x.shadeOn ? sh : '— 아이콘 보기(그림자 없음)'}${x.draw == null ? ' · data-pix-draw 없음(개발 서버 · 바닥 보기인지)' : ''}`); });
    const q = (p) => (r.d.length ? r.d[Math.min(r.d.length - 1, Math.floor(r.d.length * p))].toFixed(1) : '-');
    console.log(`[gate] 최대 확대에서 렌즈 ${r.d.length}개가 「끔」 자리에서 옮겨진 거리 — 중앙 ${q(0.5)}px · p90 ${q(0.9)}px · 최대 ${q(1)}px (칸 가운데 자리 seats 의 몫 · 합격 기준 없음)`);
    if (bad) fail = 1;
  }
  if (mode === '--wave') {
    const secs = Number(arg('--secs') || 30);
    const want = !/(^|,)(floorPulse:off|density:(?!floor)\w+)(,|$)/.test(opt); // 12-14 부터 시안 기본이 등급 색 — 끔은 명시할 때만
    const r = await session(async ({ open, ev }) => {
      await open();
      await ev(`(() => { window.__wl = []; const c = document.querySelector('canvas[data-density]'); new MutationObserver(() => window.__wl.push(c.dataset.waves || '0')).observe(c, { attributes: true, attributeFilter: ['data-waves'] }); })()`);
      await sleep(secs * 1000);
      return JSON.parse(await ev(`JSON.stringify({ log: window.__wl, fade: document.querySelector('canvas[data-density]').dataset.fade || '1' })`));
    });
    const waves = []; let cur = null;
    r.log.forEach((v) => { if (v === '0') { cur = null; return; } const [, dots, all] = v.split('|'); const rest = (all || '').split(' ')[0]; const p = Number(rest.split('@')[0]); const at = rest.split('@')[1] || ''; /* 퍼짐이 겹치면 공백으로 이어짐 — 첫 퍼짐만 따라감 */ if (!cur || cur.at !== at || p < cur.last) { cur = { at, n: 0, max: 0, first: p, last: p }; waves.push(cur); } cur.n += 1; cur.max = Math.max(cur.max, Number(dots)); cur.last = p; });
    const lit = waves.reduce((a, w) => a + w.max, 0);
    const bad = (!want && waves.length > 0) || (Number(r.fade) <= 0.01 && lit > 0) || (want && Number(r.fade) > 0.01 && waves.length === 0); // 켬인데 퍼짐 0 도 실패 — 기본이 조용히 끔으로 돌아가는 것을 잡음(코치 K-163 · 이벤트는 실측 약 5초 간격이라 --secs 30 이면 충분)
    console.log(`[wave] ${bad ? '❌' : '✅'} ${secs}초 · 퍼짐 ${waves.length}번 · 바닥 진하기 ${r.fade} · 옵션 ${want ? '켬' : '끔'}`);
    waves.forEach((w, i) => console.log(`        ${i + 1}. 자리 ${w.at} · 그린 프레임 ${w.n} · 켠 점 최대 ${w.max} · 진행 ${w.first.toFixed(2)} → ${w.last.toFixed(2)}`));
    if (bad) fail = 1;
  }
  if (mode === '--drag') {
    await session(async ({ open, ev, send, mapBox }) => {
      for (let round = 1; round <= rounds; round += 1) {
        for (const [name, o] of [['끔', 'density:off'], ['지금 옵션', opt]]) {
          await open(o, name !== '끔');
          const dev = await ev(`(() => { const cv = document.querySelector('canvas[data-density]'); return !!(cv && cv.dataset.drawn != null); })()`);
          const b = await mapBox(); const x = b.vx + b.w * 0.6, y = b.vy + b.h * 0.45;
          await ev(`(() => { const cv = document.querySelector('canvas[data-density]'), plane = document.querySelector('[data-gis-plane]'); const c = window.__f = { t: [], on: true, moved: 0, stale: 0, prev: getComputedStyle(plane).transform }; let last = performance.now(); const loop = (t) => { if (!c.on) return; c.t.push(t - last); last = t; const now = getComputedStyle(plane).transform; if (now !== c.prev) { c.moved += 1; if (cv && cv.dataset.drawn != null && cv.dataset.drawn !== now) c.stale += 1; c.prev = now; } requestAnimationFrame(loop); }; requestAnimationFrame(loop); })()`);
          await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', buttons: 1, clickCount: 1 });
          for (let i = 1; i <= 60; i += 1) { await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: x - i * 4, y: y + i * 1.5, button: 'left', buttons: 1 }); await sleep(16); }
          const fr = await ev(`(() => { const c = window.__f; c.on = false; const t = c.t.slice(2).sort((a, b) => a - b); const q = (p) => t[Math.min(t.length - 1, Math.floor(t.length * p))]; return JSON.stringify({ 프레임: t.length, 중앙ms: +q(0.5).toFixed(1), p90ms: +q(0.9).toFixed(1), 면이_움직인_프레임: c.moved, 옛_행렬: c.stale }); })()`).then(JSON.parse);
          await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: x - 240, y: y + 90, button: 'left', buttons: 0, clickCount: 1 });
          await sleep(600);
          const js = name === '끔' ? null : await ev(`(() => { const cv = document.querySelector('canvas[data-density]'); const N = 200, t0 = performance.now(); for (let i = 0; i < N; i += 1) cv.gisRedraw(); return +((performance.now() - t0) / N).toFixed(2); })()`);
          console.log(`[drag] ${round}회 ${name}${name === '끔' ? '' : `(${o || '시안 기본'})`} — rAF 간격 중앙 ${fr.중앙ms}ms · p90 ${fr.p90ms}ms · 프레임 ${fr.프레임}${js != null ? ` · 다시 그리기 ${js}ms` : ''}${name !== '끔' && dev ? ` · 옛 행렬 ${fr.옛_행렬}/${fr.면이_움직인_프레임}` : ''}`);
        }
      }
      console.log('[drag] 합격 · 불합격 없음 — 회차 흔들림이 옵션 차보다 큰지 먼저 보세요(머리말).');
    });
  }
}
process.exit(fail);
