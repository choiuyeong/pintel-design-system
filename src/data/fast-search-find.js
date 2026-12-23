/**
 * 고속검색 찾기 규칙(목업) — 고속검색_02 · _03 · _04 가 함께 씁니다(화면마다 짜임은 다르고 규칙은 같습니다).
 *   ⚠ 같은 조건이라도 건수는 화면마다 다릅니다 — _02 · _04 는 장소를 넣고 찾고(해운대구 147명), _03 은 시간만으로 찾은 전부를 막대로 거릅니다(해운대구 6명). 목업 계산의 차이이고 실제 건수가 아닙니다.
 *   규칙은 고속검색_01(FastSearch01.jsx · 오너 시안 「고속검색 22.html」)의 예시 규칙을 옮긴 것이고, 실제 검색 · 문장 해석은 개발에서 정합니다.
 *   카메라 · 옷 색 · 인물 목업은 src/data/fast-search-01.js 하나를 그대로 읽습니다(복제하지 않음). React 없음 — 순수 계산만.
 */
import { FS01_CITY, FS01_DISTRICTS, FS01_TOTAL, FS01_NEAR, FS01_PEOPLE } from './fast-search-01.js';

export const FS_TODAY = '2026-12-15';   // 목업의 「오늘」 — 타이틀바 시각과 같은 날
export const FS_PAGE = 50;

// ── 날짜 · 시각 · 글 ──────────────────────────────────────
export const fsDay = (ymd, n) => { const [y, m, d] = ymd.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10); };
const dayDiff = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);
export const fsHm = (min) => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;
export const fsHms = (sec) => `${fsHm(Math.floor(sec / 60))}:${String(sec % 60).padStart(2, '0')}`;
export const fsMd = (ymd) => ymd.slice(5).replace('-', '.');
export const fsComma = (n) => n.toLocaleString('ko-KR');
export const fsFlip = (list, v) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
const sum = (list) => list.reduce((a, b) => a + b, 0);
const dayWord = (ymd) => ['오늘', '어제', '그제'][-dayDiff(FS_TODAY, ymd)] ?? null;
const dongOf = (name) => (name.match(/([가-힣]{1,4}\d?동)(?![가-힣])/) || [])[1] || null;   // 시설명칭에서 「○○동」(예시 규칙)
export const fsPlace = (r) => [r.cam.gu, r.dong].filter(Boolean).join(' ');   // 동을 못 읽은 카메라는 구·군만
export const fsName = (r) => `${r.date} ${r.time} ${fsPlace(r)} — 상의 ${r.person.up} ${r.person.sleeve} · 하의 ${r.person.lo} ${r.person.kind}`;

// ── 처음 조건 ─────────────────────────────────────────────
export const FS_WHEN = { mode: 'day', date: fsDay(FS_TODAY, -1), from: 870, to: 930, start: fsDay(FS_TODAY, -2), end: FS_TODAY, kind: 'cont', approx: true };
export const FS_WHERE = { districts: [], cams: [] };   // 둘 다 비면 전체 카메라
export const FS_OUTFIT = { up: [], sleeve: [], lo: [], kind: [], off: [] };
export const FS_RELAX = { sleeve: false, kind: false, near: false, time: false };
export const FS_CAMS = FS01_DISTRICTS.flatMap((d) => d.cams.map((c) => ({ no: c[0], id: c[1], name: c[2], gu: d.name })));

// ── 조건을 말로 ───────────────────────────────────────────
export const fsClock = (w) => `${fsHm(w.from)} – ${fsHm(w.to)}`;
export const fsDateText = (w) => (w.mode === 'day' ? `${dayWord(w.date) ? `${dayWord(w.date)} ` : ''}${fsMd(w.date)}` : `${fsMd(w.start)} – ${fsMd(w.end)}`);
export const fsWhereText = (w) => (w.districts.length + w.cams.length === 0 ? `${FS01_CITY} 전체` : [w.districts.slice(0, 3).join(' · ') + (w.districts.length > 3 ? ` 외 ${w.districts.length - 3}곳` : ''), w.cams.length ? `카메라 ${w.cams.length}대` : ''].filter(Boolean).join(' · '));
// 이어 쓰기 — 새로 읽은 항목(상의 · 소매 · 하의 · 종류)만 덮고 나머지는 남깁니다.
export const fsWearMore = (old, got) => ({ ...Object.fromEntries(['up', 'sleeve', 'lo', 'kind'].map((k) => [k, got[k].length ? got[k] : old[k]])), off: [] });
export const fsDressed = (o) => o.up.length + o.sleeve.length + o.lo.length + o.kind.length > 0;
export function fsOutfitText(o) {
  if (!fsDressed(o)) return '모든 옷차림';
  const up = [o.up.join(' · '), o.sleeve.join(' · ')].filter(Boolean).join(' '), lo = [o.lo.join(' · '), o.kind.join(' · ')].filter(Boolean).join(' ');
  return [up ? `${up}${o.sleeve.length ? '' : ' 상의'}` : '', lo ? `${lo}${o.kind.length ? '' : ' 하의'}` : ''].filter(Boolean).join(', ');
}

// 문장 읽기 — 날짜(오늘 · 어제 · 그제) · 「N시」 · 「N시경」 · 구·군 · 옷 색 · 소매 · 하의(고속검색_01 과 같은 간단한 규칙 · 실제 해석은 개발).
const COLOR_WORDS = { 검정: ['검정', '검은', '까만'], 흰색: ['흰색', '하얀', '흰'], 회색: ['회색'], 빨강: ['빨강', '빨간'], 파랑: ['파랑', '파란'], 초록: ['초록', '녹색'], 노랑: ['노랑', '노란'], 갈색: ['갈색'] };
export function fsParse(text, when) {
  let s = text;
  const found = [], w = { ...when };
  const word = ['그제', '어제', '오늘'].find((d) => s.includes(d));
  if (word) { w.mode = 'day'; w.date = fsDay(FS_TODAY, { 그제: -2, 어제: -1, 오늘: 0 }[word]); found.push('날짜'); }
  const tm = s.match(/(오전|오후|밤|낮)?\s*(\d{1,2})시\s*(?:(\d{1,2})분|(반))?(?:\s*경)?/);
  if (tm) {
    let h = Number(tm[2]);
    if (tm[1] && tm[1] !== '오전' && h < 12 && !(tm[1] === '밤' && h < 5)) h += 12;
    if (tm[1] === '오전' && h === 12) h = 0;
    const mid = h * 60 + (tm[4] ? 30 : Number(tm[3] || 0)), half = tm[3] || tm[4] ? 15 : 30;
    w.from = Math.max(0, mid - half); w.to = Math.min(1440, mid + half); w.approx = true;
    if (w.mode === 'range') w.kind = 'daily';
    found.push('시간');
  }
  const gus = [...FS01_DISTRICTS].sort((a, b) => b.name.length - a.name.length).filter((d) => { const hit = s.includes(d.name); if (hit) s = s.replace(d.name, ' '); return hit; }).map((d) => d.name);
  if (gus.length) found.push('장소');
  const o = { up: [], sleeve: [], lo: [], kind: [], off: [] };
  for (const m of s.matchAll(new RegExp(`(${Object.values(COLOR_WORDS).flat().join('|')})색?\\s*(바지|하의|치마)?`, 'g'))) {
    const name = Object.keys(COLOR_WORDS).find((k) => COLOR_WORDS[k].includes(m[1])), side = m[2] ? 'lo' : 'up';
    if (!o[side].includes(name)) o[side].push(name);
  }
  for (const [re, key, v] of [[/긴팔|긴소매/, 'sleeve', '긴소매'], [/반팔|반소매/, 'sleeve', '반소매'], [/민소매/, 'sleeve', '민소매'], [/바지/, 'kind', '바지'], [/치마/, 'kind', '치마']]) if (re.test(s)) o[key].push(v);
  const outfit = fsDressed(o) ? o : null;
  if (outfit) found.push('옷차림');
  return { found, when: w, gus, outfit };
}

// ── 찾기 ──────────────────────────────────────────────────
//   state 'empty' · 'loading' · 'down' 이면 0건. spread 는 기록을 찾는 시간 전체에 고르게 뿌림(고속검색_03 의 시간 × 장소 판 — 기본은 _01 처럼 끝 시각부터 17초 간격).
export function fsFind({ when, where, outfit, relax = FS_RELAX, state = 'ok', spread = false }) {
  const days = when.mode === 'day' ? [when.date] : Array.from({ length: Math.max(1, dayDiff(when.start, when.end) + 1) }, (_, i) => fsDay(when.start, i));
  const cont = when.mode === 'range' && when.kind === 'cont';
  const spansOf = (wide) => days.map((d, i) => {
    const a = cont && i > 0 ? 0 : when.from, b = cont && i < days.length - 1 ? 1440 : when.to;
    return [d, wide && !(cont && i > 0) ? Math.max(0, a - 60) : a, wide && !(cont && i < days.length - 1) ? Math.min(1440, b + 60) : b];
  });
  const minutes = (list) => sum(list.map((s) => Math.max(0, s[2] - s[1])));
  const everywhere = where.districts.length + where.cams.length === 0;
  const camCount = everywhere ? FS01_TOTAL : sum(FS01_DISTRICTS.filter((d) => where.districts.includes(d.name)).map((d) => d.count)) + where.cams.length;
  const pool = everywhere ? FS_CAMS : FS_CAMS.filter((c) => where.districts.includes(c.gu) || where.cams.includes(c.no));
  // 옷차림 한 벌씩 — 고른 색 · 소매 · 하의를 곱한 것에서 뺀 것(off)을 제외.
  const dressed = fsDressed(outfit), any = (list) => (list.length ? list : [null]);
  const looks = !dressed ? [] : any(outfit.kind).flatMap((k) => any(outfit.sleeve).flatMap((s) => any(outfit.up).flatMap((u) => any(outfit.lo).map((l) => ({ key: [u, s, l, k].join('|'), up: u, sleeve: s, lo: l, kind: k })))));
  const wanted = looks.filter((v) => !outfit.off.includes(v.key));
  const peopleFor = (rx) => (!dressed ? FS01_PEOPLE : FS01_PEOPLE.filter((p) => wanted.some((v) => {
    const near = (c) => (c == null ? null : rx.near ? [c, ...FS01_NEAR[c]] : [c]);
    const up = near(v.up), lo = near(v.lo);
    return (!up || up.includes(p.up)) && (!lo || lo.includes(p.lo)) && (rx.sleeve || !v.sleeve || v.sleeve === p.sleeve) && (rx.kind || !v.kind || v.kind === p.kind);
  })));
  const countFor = (rx) => { const n = peopleFor(rx).length, mins = minutes(spansOf(rx.time)); return n ? Math.min(Math.round((n * 6 * Math.min(mins, 180)) / 60) + 3, Math.floor((mins * 60) / 17)) : 0; };
  const people = peopleFor(relax), spans = spansOf(relax.time), seconds = minutes(spans) * 60;
  const total = ['empty', 'loading', 'down'].includes(state) ? 0 : countFor(relax);
  const stampAt = (sec) => {
    let left = sec;
    for (let i = spans.length - 1; i > 0; i -= 1) {
      const len = (spans[i][2] - spans[i][1]) * 60;
      if (left < len) return { date: spans[i][0], sec: Math.min(86399, spans[i][2] * 60 - left) };
      left -= len;
    }
    return { date: spans[0][0], sec: Math.max(spans[0][1] * 60, Math.min(86399, spans[0][2] * 60 - (when.approx ? 0 : 1) - left)) };
  };
  const records = Array.from({ length: total }, (_, i) => {
    const person = people[(i * 7 + Math.floor(i / people.length)) % people.length];
    const cam = pool[(spread ? i * 67 + ((i * i) % 53) * 5 : i * 11 + 5) % pool.length];
    const t = stampAt(spread ? Math.floor(((i + 0.5) * seconds) / total) + ((i * 37) % 11) - 5 : i * 17);
    return { id: `${t.date}-${t.sec}-${cam.no}-${person.id}`, person, cam, date: t.date, sec: t.sec, time: fsHms(t.sec), dong: dongOf(cam.name), twoShots: person.sheet === 'a' && i % 3 !== 1 };
  });
  // 찾는 시간 전체에서 이 기록의 자리(0 ~ 1 · 0 = 시작).
  const placeOf = (r) => { let gone = 0; for (const s of spans) { if (s[0] === r.date) return Math.min(1, Math.max(0, (gone + r.sec - s[1] * 60) / (seconds || 1))); gone += (s[2] - s[1]) * 60; } return 0; };
  // 넓히기 — 지금 조건에서 뜻이 있는 것만([키, 이름, 늘어날 건수]).
  const relaxes = [['sleeve', '소매 해제', outfit.sleeve.length > 0], ['kind', '하의 종류 해제', outfit.kind.length > 0], ['near', '비슷한 색', [...outfit.up, ...outfit.lo].some((c) => FS01_NEAR[c].length > 0)], ['time', '시간 ±60분', minutes(spansOf(true)) > minutes(spansOf(false))]]
    .filter(([, , can]) => can).map(([key, label]) => [key, label, Math.max(0, countFor({ ...relax, [key]: true }) - countFor(relax))])
    .filter(([key, , more]) => more > 0 || relax[key]);   // 풀어도 한 명도 안 늘면 내지 않음(켠 것은 되돌릴 수 있게 남김)
  return {
    days, cont, spans, everywhere, camCount, dressed, looks, wanted, total, records, placeOf, relaxes,
    whenError: !cont && when.to <= when.from ? '종료 시각을 시작 시각보다 뒤로 선택하세요.' : null,
    lookError: dressed && wanted.length === 0 ? '찾을 옷차림을 하나 이상 남겨 두세요.' : null,
  };
}

// 사진 줄 나누기(신문 짜임) — 비율이 다른 사진을 자르지 않고 줄마다 폭에 꼭 맞춥니다. 마지막 줄은 늘리지 않음. 돌려주는 h = 그 줄의 사진 높이(px).
export function fsRows(ratios, width, height, gap = 0) {
  const rows = [];
  let from = 0, u = 0;
  ratios.forEach((r, i) => {
    u += r;
    const n = i + 1 - from, h = (width - gap * (n - 1)) / u;
    if (h <= height) { rows.push({ from, to: i + 1, h }); from = i + 1; u = 0; }
  });
  if (from < ratios.length) rows.push({ from, to: ratios.length, h: height });
  return rows;
}
