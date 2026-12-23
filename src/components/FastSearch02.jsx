import { useEffect, useRef, useState } from 'react';
import { PrevaxTitleBar, gisRayBrand, GisRayKey, GisRayTile, GisRayTag, GisRayGlowStripe } from './Library';
import { FsFigure, FsGlyph } from './FastSearch01';
import { Fs04Photo } from './FastSearch04';
import { FsSwatch } from './FastSearchParts';
import { Icon } from './icons';
import { T, W, TYPE, SP, SEM, N, R, MO, CH, LAYOUT } from '../data/tokens';
import { Button } from '../ds/Button.jsx';
import { Slider } from '../ds/Slider.jsx';
import { Spinner } from '../ds/Loading.jsx';
import { FS01_DISTRICTS, FS01_TOTAL, FS01_COLORS, FS01_SLEEVES, FS01_KINDS, FS01_SHEETS } from '../data/fast-search-01.js';
import { FS_TODAY, FS_PAGE, FS_WHEN, FS_WHERE, FS_OUTFIT, FS_RELAX, FS_CAMS, fsDay, fsHm, fsMd, fsComma, fsFlip, fsPlace, fsName, fsClock, fsDateText, fsWhereText, fsOutfitText, fsDressed, fsWearMore, fsParse, fsFind, fsRows } from '../data/fast-search-find.js';

// 고속검색_02(library-fast-search-02) — 레이캐스트 결. 창 전체가 **명령 창 하나**입니다: 조건을 글로 이어 쓰면 꼬리표가 되고, 화살표로 사람을 넘기고, 나머지 동작은 Ctrl K 로 부릅니다.
//   처음(2026-12-18)에는 고속검색_01 에 색 · 부품만 입힌 판이었고, 오너 2026-12-23 「고속검색_03, 고속검색_02 도 획기적으로 내가 만들던 형식에 얽메이지 않고 개선해줘」로 짜임을 새로 했습니다.
//   (처음 판은 PrevaxFastSearch01Screen 의 autoRaycast 로 남아 있고 Library 옵션 「짜임: 처음 판」으로 봅니다.)
//   명세: docs/specs/library-fast-search-02.md · 색 · 모양 원자료: docs/brand-references/awesome-design-md/raycast.md(값은 gisRayBrand) · 목업 데이터 src/data/fast-search-01.js · 찾기 규칙 src/data/fast-search-find.js.
//   짜임은 md 의 command-palette-card(찾기 줄 + 줄 목록 + 아래 오른쪽 키캡) 하나로 — 단계 입력 · 조건 판 · 도구 줄 · 관심 후보 페이지가 없습니다.
//   ⚠ mcp/gen-template-code.mjs 가 0열 `function` 선언을 셉니다 — 0열 함수는 fs02Skin · 화면 본체뿐이어야 합니다.

// 값 묶음 — raycast.md 의 값은 gisRayBrand(Library.jsx) 한 곳에서 받습니다. ⚠ 색 토큰 밖 값(이 화면에만).
//   md 값: canvas · surface · surface-card · hairline · ink · body · accent 넷 · 모서리 16(명령 창) · 10 · 8 · 6 · 그림자 없음 · 흰 주 단추 · 키캡 · 빨간 사선 띠(한 번) · display-xl 64px / 굵기 600.
//   mute 는 md mute #9c9c9d(gisRayBrand 에 없어 여기 적음). 덧낸 값(에이전트 판단): pick(고른 줄 — 흰색 10% · md 의 surface-card 는 바탕과 거의 같아 고름이 안 보임).
function fs02Skin() {
  const C = gisRayBrand();
  const w = (pct) => `color-mix(in srgb, ${SEM.static.white} ${pct}%, transparent)`;
  return {
    base: C.base, window: C.face, card: C.card, fold: C.fold, line: C.line, line2: C.line2, lineStrong: w(16), soft: w(6), pick: w(10),
    ink: C.text, body: C.dim, mute: '#9c9c9d', yellow: C.yellow, red: C.red,
    huge: { fontSize: '64px', lineHeight: 1.1, fontWeight: W.semibold, color: C.text },   // 고정폭 숫자는 쓰지 않음 — 「1」 앞이 벌어져 왼쪽 선이 어긋납니다
    primary: { '--pds-btn-bg': SEM.static.white, '--pds-btn-fg': C.base, '--pds-btn-bd': SEM.static.white, '--pds-btn-bg-hover': N.neutral90, borderRadius: R[8], fontWeight: W.medium },
    quiet: { '--pds-btn-fg': C.dim, borderRadius: R[8], fontWeight: W.medium },
  };
}

export default function PrevaxFastSearch02Screen({ state = 'ok', start = 'result', photos = null } = {}) {
  const X = fs02Skin();
  const photoOf = (p, alt = false) => photos?.[p.sheet]?.[alt ? 'alt' : 'main'] ?? null;
  const ratioOf = (p) => (photoOf(p) ? FS01_SHEETS[p.sheet].cellW / FS01_SHEETS[p.sheet].cellH : 0.5);
  const cut = { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' };
  const num = { fontVariantNumeric: 'tabular-nums' };

  // ── 상태 ───────────────────────────────────────────────
  const [open, setOpen] = useState(start !== 'launch');   // 작은 창(찾기 전) → 큰 창(결과)
  const [when, setWhen] = useState(FS_WHEN);
  const [where, setWhere] = useState(FS_WHERE);
  const [outfit, setOutfit] = useState(FS_OUTFIT);
  const [relax, setRelax] = useState(FS_RELAX);
  const [sort, setSort] = useState('new');
  const [limit, setLimit] = useState(FS_PAGE);
  const [at, setAt] = useState(null);              // 고른 사람(화면에 놓인 순서) · null = 결과의 첫 사람(관심 후보 묶음은 건너뜀)
  const [saved, setSaved] = useState(null);        // 관심 후보(기록 통째) · null = 아직 손대지 않음
  const [favOnly, setFavOnly] = useState(start === 'fav');
  const [counted, setCounted] = useState(false);
  const [q, setQ] = useState('');
  const [scope, setScope] = useState(['when', 'where', 'outfit'].includes(start) ? start : null);   // 고르는 중인 조건
  const [hot, setHot] = useState(0);               // 밝은 줄
  const [menu, setMenu] = useState(start === 'menu' ? { q: '', hot: 0 } : null);   // 동작 창(Ctrl K)
  const [toast, setToast] = useState(null);        // 아래 줄 왼쪽의 한마디 { tone, text }
  const rootRef = useRef(null);

  // ── 찾기 ───────────────────────────────────────────────
  const { records, relaxes, total, camCount, looks, whenError } = fsFind({ when, where, outfit, relax, state });
  const ordered = sort === 'new' ? records : [...records].reverse();
  const favs = saved ?? (start === 'fav' || start === 'menu' ? [1, 4, 6].map((i) => records[i]).filter(Boolean) : []);
  const isFav = (r) => favs.some((f) => f.id === r.id);
  // 묶음 — 관심 후보가 맨 위(레이캐스트의 Favorites), 그 아래 10분씩.
  const groups = [];
  if (favs.length) groups.push({ key: 'fav', title: '관심 후보', list: favs });
  if (!favOnly) ordered.slice(0, limit).forEach((r) => {
    const ten = Math.floor(Math.max(0, r.sec - 1) / 600) * 10, key = `${r.date}-${ten}`;
    if (groups.at(-1)?.key !== key) groups.push({ key, title: `${fsHm(ten)} – ${fsHm(ten + 10)}`, day: when.mode === 'range' ? fsMd(r.date) : null, list: [] });
    groups.at(-1).list.push(r);
  });
  const tiles = groups.flatMap((g) => g.list.map((r) => ({ r, group: g.key })));
  const now = Math.min(at ?? (favOnly || !ordered.length ? 0 : favs.length), Math.max(0, tiles.length - 1)), who = tiles[now]?.r ?? null;

  const say = (text, tone = 'green', undo = null) => setToast({ text, tone, undo });
  const top = () => { setLimit(FS_PAGE); setAt(null); setCounted(false); };
  // 조건이 바뀌면 넓히기 · 쪽 · 관심만 보기를 풀고 첫 사람부터.
  const change = (patch) => {
    if (patch.when) setWhen(patch.when);
    if (patch.where) setWhere(patch.where);
    if (patch.outfit) setOutfit(patch.outfit);
    setRelax(FS_RELAX); setFavOnly(false); setToast(null); top();
  };
  const drop = (patch, back, what) => { change(patch); say(`${what} 조건을 풀었습니다`, 'gray', () => { change(back); inputRef()?.focus({ preventScroll: true }); }); };
  // 다른 사람으로 — 아직 펼치지 않은 쪽에 있으면 거기까지 펼칩니다.
  const goTo = (r) => { const i = ordered.findIndex((x) => x.id === r.id); setFavOnly(false); setLimit(Math.max(limit, Math.ceil((i + 1) / FS_PAGE) * FS_PAGE)); setAt(favs.length + i); inputRef()?.focus({ preventScroll: true }); };
  const toggleFav = (r) => {
    const had = isFav(r), inFav = tiles[now]?.group === 'fav';
    setSaved(had ? favs.filter((f) => f.id !== r.id) : [...favs, r]);
    if (!inFav) setAt(Math.max(0, now + (had ? -1 : 1)));   // 맨 위 묶음이 한 명 늘거나 줄어도 고른 사람은 그대로
    say(had ? `${r.time} 관심 후보에서 뺐습니다` : `${r.time} 관심 후보에 담았습니다`, had ? 'gray' : 'yellow');
  };

  // ── 고를 수 있는 것 — 조건 · 동작이 모두 한 줄씩입니다 ───────────────
  const day = (n) => ({ ...when, mode: 'day', date: fsDay(FS_TODAY, n) });
  const span = (n) => ({ ...when, mode: 'range', end: FS_TODAY, start: fsDay(FS_TODAY, 1 - n) });
  const clock = (from, to) => ({ ...when, from, to, approx: false });
  const wear = (key, v) => ({ ...outfit, [key]: fsFlip(outfit[key], v), off: [] });
  const WHEN_ROWS = [
    ...[['오늘', 0], ['어제', -1], ['그제', -2]].map(([t, n]) => ({ id: `d${n}`, label: t, sub: fsMd(fsDay(FS_TODAY, n)), on: when.mode === 'day' && when.date === fsDay(FS_TODAY, n), run: () => change({ when: day(n) }) })),
    ...[3, 5, 7].map((n) => ({ id: `r${n}`, label: `최근 ${n}일`, sub: `${fsMd(fsDay(FS_TODAY, 1 - n))} – ${fsMd(FS_TODAY)} · 이어서`, on: when.mode === 'range' && when.start === fsDay(FS_TODAY, 1 - n), run: () => change({ when: span(n) }) })),
    ...[['하루 전체', 0, 1440], ['오전', 0, 720], ['오후', 720, 1080], ['밤', 1080, 1440]].map(([t, a, b]) => ({ id: t, label: t, sub: `${fsHm(a)} – ${fsHm(b)}`, on: when.from === a && when.to === b, run: () => change({ when: clock(a, b) }) })),
  ].map((o) => ({ ...o, group: '언제', icon: 'schedule', tone: 'blue' }));
  const GU_ROWS = [
    { id: 'all', label: '부산광역시 전체', sub: '카메라 전부', count: FS01_TOTAL, on: where.districts.length + where.cams.length === 0, run: () => change({ where: FS_WHERE }) },
    ...FS01_DISTRICTS.map((d) => ({ id: d.name, label: d.name, count: d.count, on: where.districts.includes(d.name), gu: d.name, run: () => change({ where: { ...where, districts: fsFlip(where.districts, d.name) } }) })),
  ].map((o) => ({ ...o, group: '어디서', icon: 'place', tone: 'green' }));
  const camRow = (c) => ({ id: `cam${c.no}`, group: '카메라', icon: 'videocam', tone: 'gray', label: c.name, sub: `${c.gu} · 연번 ${fsComma(c.no)}`, on: where.cams.includes(c.no), run: () => change({ where: { ...where, cams: fsFlip(where.cams, c.no) } }) });
  const cloth = (key, tail) => (v) => ({ id: `${key}${v}`, group: tail === '상의' ? '상의' : tail === '하의' ? '하의' : tail, label: ['up', 'lo'].includes(key) ? `${v} ${tail}` : v, dot: ['up', 'lo'].includes(key) ? v : null, icon: 'label', tone: 'yellow', on: outfit[key].includes(v), look: { [key]: v }, run: () => change({ outfit: wear(key, v) }) });
  const OUTFIT_ROWS = [...FS01_COLORS.map((c) => c.name).map(cloth('up', '상의')), ...FS01_SLEEVES.map(cloth('sleeve', '소매')), ...FS01_COLORS.map((c) => c.name).map(cloth('lo', '하의')), ...FS01_KINDS.map(cloth('kind', '하의 종류'))];
  const enter = (s) => { setScope(s); setQ(''); setHot(Math.max(0, { when: WHEN_ROWS, where: GU_ROWS, outfit: OUTFIT_ROWS }[s].findIndex((o) => o.on))); setMenu(null); };   // 지금 고른 줄부터
  const COND_ROWS = [['when', '언제 바꾸기', `${fsDateText(when)} ${fsClock(when)}`, 'schedule', 'blue'], ['where', '어디서 바꾸기', `${fsWhereText(where)} · ${fsComma(camCount)}대`, 'place', 'green'], ['outfit', '어떤 옷 바꾸기', fsOutfitText(outfit), 'label', 'yellow']]
    .map(([s, label, sub, icon, tone]) => ({ id: `go-${s}`, group: '조건', label, sub, icon, tone, keep: true, run: () => enter(s) }));
  const around = who ? { ...FS_WHEN, date: who.date, from: Math.max(0, Math.floor(who.sec / 60) - 10), to: Math.min(1440, Math.floor(who.sec / 60) + 10), approx: false } : null;
  const relaunch = () => { setWhen(FS_WHEN); setWhere(FS_WHERE); setOutfit(FS_OUTFIT); setRelax(FS_RELAX); setFavOnly(false); setToast(null); top(); setScope(null); setMenu(null); setQ(''); setHot(0); setOpen(false); };
  const ACTION_ROWS = [
    ...(who ? [
      { id: 'a-fav', group: '이 사람', label: isFav(who) ? '관심 후보에서 빼기' : '관심 후보에 담기', glyph: true, icon: 'keep', tone: 'yellow', keys: ['↵'], run: () => toggleFav(who) },
      { id: 'a-look', group: '이 사람', label: '같은 옷차림만 찾기', sub: `${who.person.up} ${who.person.sleeve} · ${who.person.lo} ${who.person.kind}`, icon: 'label', tone: 'yellow', run: () => change({ outfit: { up: [who.person.up], sleeve: [who.person.sleeve], lo: [who.person.lo], kind: [who.person.kind], off: [] } }) },
      { id: 'a-cam', group: '이 사람', label: '이 카메라에서만 찾기', sub: who.cam.name, icon: 'videocam', tone: 'green', run: () => change({ where: { districts: [], cams: [who.cam.no] } }) },
      { id: 'a-near', group: '이 사람', label: '앞뒤 10분만 찾기', sub: fsClock(around), icon: 'schedule', tone: 'blue', run: () => change({ when: around }) },
    ] : []),
    ...relaxes.map(([k, label, more]) => ({ id: `x-${k}`, group: '결과', label: `넓히기 — ${label}`, sub: relax[k] ? '적용 중 · 누르면 되돌림' : `${more}명 늘어남`, on: relax[k], icon: 'add', tone: 'gray', run: () => { setRelax({ ...relax, [k]: !relax[k] }); top(); } })),
    { id: 'b-sort', group: '결과', label: sort === 'new' ? '과거순으로 보기' : '최신순으로 보기', icon: 'sort_updown', tone: 'gray', run: () => { setSort(sort === 'new' ? 'old' : 'new'); setAt(null); } },
    { id: 'b-count', group: '결과', label: '전체 건수 확인', icon: 'check', tone: 'gray', run: () => { if (state === 'countfail') say('전체 건수를 확인하지 못했습니다', 'red'); else setCounted(true); } },
    { id: 'b-fav', group: '결과', label: favOnly ? '모든 결과 보기' : '관심 후보만 보기', sub: `${favs.length}명`, icon: 'keep', tone: 'yellow', run: () => { setFavOnly(!favOnly); setAt(null); } },
    ...(favs.length ? [{ id: 'b-clear', group: '결과', label: '관심 후보 모두 빼기', icon: 'remove', tone: 'red', run: () => { setSaved([]); setFavOnly(false); setAt(null); say('관심 후보를 모두 뺐습니다', 'gray'); } }] : []),
    ...COND_ROWS,
    { id: 'b-new', group: '조건', label: '새 검색', sub: '조건을 비우고 작은 창으로', icon: 'cycle', tone: 'gray', keep: true, run: relaunch },
  ];
  // 쓴 글로 줄 고르기 — 문장 전체는 「이 조건으로 찾기」 한 줄이 되고, 마지막 낱말은 조건 · 동작 줄을 거릅니다.
  const text = q.trim(), last = text.split(/\s+/).at(-1) ?? '';
  const has = (o, w) => `${o.label} ${o.sub ?? ''} ${o.group}`.includes(w);
  const read = text ? fsParse(text, when) : null;
  const readWear = read?.outfit ? fsWearMore(outfit, read.outfit) : null, readWhere = read?.gus.length ? { ...where, districts: [...new Set([...where.districts, ...read.gus])] } : null;   // 이어 쓰기 — 앞에 쓴 조건에 더합니다
  const readRow = read?.found.length ? [{
    id: 'read', group: '이 문장으로', icon: 'search', tone: 'red', label: '이 조건으로 찾기',
    sub: [read.found.some((f) => ['날짜', '시간'].includes(f)) ? `${fsDateText(read.when)} ${fsClock(read.when)}` : null, readWhere ? fsWhereText(readWhere) : null, readWear ? fsOutfitText(readWear) : null].filter(Boolean).join(' · '),
    outfit: readWear, run: () => change({ when: read.when, ...(readWhere ? { where: readWhere } : null), ...(readWear ? { outfit: readWear } : null) }),
  }] : [];
  const camsFor = (w) => FS_CAMS.filter((c) => c.name.includes(w) || c.id.includes(w) || String(c.no) === w).slice(0, 12).map(camRow);
  const EXAMPLES = ['어제 오후 3시경 해운대구 흰색 반팔 검정 바지', '오늘 오전 9시경 빨간 상의', '그제 밤 8시경 부산진구 검은 치마'].map((t, i) => ({ id: `ex${i}`, group: '이렇게 써 보세요', icon: 'edit', tone: 'gray', label: t, keep: true, run: () => { setQ(t); setHot(0); inputRef()?.focus({ preventScroll: true }); } }));
  const rowsFor = () => {
    if (scope === 'when') return WHEN_ROWS.filter((o) => has(o, last));
    if (scope === 'where') return [...GU_ROWS.filter((o) => has(o, last)), ...(text ? camsFor(text) : FS_CAMS.filter((c) => where.cams.includes(c.no)).map(camRow))];
    if (scope === 'outfit') return OUTFIT_ROWS.filter((o) => has(o, last));
    if (text) return [...readRow, ...[...WHEN_ROWS, ...GU_ROWS, ...OUTFIT_ROWS].filter((o) => has(o, last)), ...(last.length > 1 ? camsFor(last).slice(0, 5) : []), ...(open ? ACTION_ROWS.filter((o) => has(o, last)) : [])];
    return [{ id: 'go', group: '바로 찾기', icon: 'search', tone: 'red', label: '지금 조건으로 찾기', sub: `${fsDateText(when)} ${fsClock(when)} · ${fsWhereText(where)} · ${fsOutfitText(outfit)}`, run: () => {} }, ...COND_ROWS, ...EXAMPLES];
  };
  const picking = !open || Boolean(scope) || Boolean(text);   // 줄을 고르는 중(아니면 사람을 봄)
  const rows = picking ? rowsFor() : [], hotNow = Math.min(hot, Math.max(0, rows.length - 1));
  const menuRows = menu ? ACTION_ROWS.filter((o) => !menu.q.trim() || has(o, menu.q.trim())) : [], menuNow = menu ? Math.min(menu.hot, Math.max(0, menuRows.length - 1)) : 0;
  const inputRef = () => rootRef.current?.querySelector('input[data-fs02-q]');
  const run = (o) => {
    if (!o) return;
    o.run();
    if (o.keep) return;
    setQ('');
    if (!scope) { setHot(0); setOpen(true); }
  };
  const runMenu = (o) => { if (!o) return; setMenu(null); o.run(); };

  // ── 보이게 굴리기 · 초점 ────────────────────────────────
  const reveal = (sel) => {   // 창 안의 굴림 칸만 굴립니다(페이지는 그대로)
    const el = rootRef.current?.querySelector(sel), box = el?.closest('[data-fs02-roll]');
    if (!el || !box) return;
    const a = el.getBoundingClientRect(), b = box.getBoundingClientRect();
    if (a.top < b.top + 36) box.scrollTop += a.top - b.top - 36; else if (a.bottom > b.bottom - 8) box.scrollTop += a.bottom - b.bottom + 8;
  };
  useEffect(() => { reveal(`[data-fs02-tile="${now}"]`); }, [now]);
  useEffect(() => { reveal(`[data-fs02-row="${hotNow}"]`); }, [hotNow, scope]);
  const menuOpen = Boolean(menu);
  useEffect(() => {   // 처음 열 때 · 동작 창을 여닫을 때 · 창이 바뀔 때 쓰는 칸으로 초점을 옮깁니다(안내한 키가 바로 듣게 · 페이지는 굴리지 않음)
    rootRef.current?.querySelector(menuOpen ? 'input[data-fs02-menu]' : 'input[data-fs02-q]')?.focus({ preventScroll: true });
  }, [menuOpen, open, scope]);

  const step = (key) => {
    if (key === 'ArrowLeft' || key === 'ArrowRight') { setAt(Math.min(tiles.length - 1, Math.max(0, now + (key === 'ArrowLeft' ? -1 : 1)))); return; }
    // 위아래 — 옆 줄에서 가운데가 가장 가까운 사람(줄마다 사람 폭이 다름).
    const all = [...rootRef.current.querySelectorAll('[data-fs02-tile]')].map((el) => ({ i: Number(el.dataset.fs02Tile), b: el.getBoundingClientRect() })), me = all[now]?.b, down = key === 'ArrowDown';
    if (!me) return;
    const others = all.filter(({ b }) => (down ? b.top > me.top + 4 : b.top < me.top - 4));
    const line = others.length ? (down ? Math.min : Math.max)(...others.map((o) => o.b.top)) : null;
    const cx = me.left + me.width / 2;
    const near = others.filter((o) => Math.abs(o.b.top - line) < 4).sort((a, b) => Math.abs(a.b.left + a.b.width / 2 - cx) - Math.abs(b.b.left + b.b.width / 2 - cx))[0];
    if (near) setAt(near.i);
  };
  const onKeys = (e) => {
    if (e.nativeEvent.isComposing) return;   // 한글을 쓰는 중의 Enter 는 글자 확정
    const done = () => { e.preventDefault(); e.stopPropagation(); };
    if ((e.key === 'k' || e.key === 'K' || e.key === 'ㅏ') && (e.ctrlKey || e.metaKey) && open) { done(); setMenu(menu ? null : { q: '', hot: 0 }); return; }
    const arrow = { ArrowUp: -1, ArrowDown: 1 }[e.key];
    if (menu) {
      if (e.key === 'Escape') { done(); setMenu(null); } else if (arrow) { done(); setMenu({ ...menu, hot: Math.min(menuRows.length - 1, Math.max(0, menuNow + arrow)) }); } else if (e.key === 'Enter' && e.target.matches('input')) { done(); runMenu(menuRows[menuNow]); }
      return;
    }
    if (e.key === 'Escape') {
      if (text) { done(); setQ(''); setHot(0); } else if (scope) { done(); setScope(null); setHot(0); } else if (favOnly) { done(); setFavOnly(false); setAt(null); }
      return;
    }
    if (e.key === 'Backspace' && e.repeat && !q) { done(); return; }   // 글을 지우느라 길게 누른 것이 조건까지 풀지 않게
    if (!e.target.matches('input[data-fs02-q]')) {   // 단추 · 시간 막대에 초점이 있으면 그 부품의 키 — 사람을 보는 중의 화살표만 받아 초점을 찾기 줄로 돌립니다
      if (picking || !e.key.startsWith('Arrow') || !tiles.length || e.target.closest?.('input, [role="slider"]')) return;
      inputRef()?.focus({ preventScroll: true });
    }
    if (picking) {
      if (arrow) { done(); setHot(Math.min(rows.length - 1, Math.max(0, hotNow + arrow))); } else if (e.key === 'Enter') { done(); run(rows[hotNow]); }
      if (e.key === 'Backspace' && !q && scope) { done(); setScope(null); setHot(0); }
      return;
    }
    if (e.key.startsWith('Arrow') && tiles.length) { done(); step(e.key); } else if (e.key === 'Enter' && who) { done(); toggleFav(who); } else if (e.key === 'Backspace') {
      if (fsDressed(outfit)) { done(); drop({ outfit: FS_OUTFIT }, { outfit }, fsOutfitText(outfit)); } else if (where.districts.length + where.cams.length) { done(); drop({ where: FS_WHERE }, { where }, fsWhereText(where)); }
    }
  };

  // ── 부품 ───────────────────────────────────────────────
  const row = (o, i, on, onHover, onRun, data) => (
    <button key={o.id} type="button" role="option" aria-selected={on} tabIndex={-1} {...data} onMouseMove={() => { if (!on) onHover(i); }} onMouseDown={(e) => e.preventDefault()} onClick={() => onRun(o)}
      style={{ flex: 'none', width: '100%', height: CH.lg, display: 'flex', alignItems: 'center', gap: SP[12], padding: `0 ${SP[12]}`, boxSizing: 'border-box', border: 'none', borderRadius: R[8], background: on ? X.pick : 'transparent', cursor: 'pointer', fontFamily: T.font, textAlign: 'left' }}>
      {o.dot ? <span style={{ flex: 'none', width: 22, display: 'flex', justifyContent: 'center' }}><FsSwatch name={o.dot} size={16} line={SEM.line.normalStrong} /></span> : o.glyph ? <span style={{ flex: 'none', width: 22, display: 'flex', justifyContent: 'center' }}><FsGlyph name="bookmark" size={16} color={X.yellow} filled={o.label.includes('빼기')} /></span> : <GisRayTile icon={o.icon} tone={o.tone} size={22} />}
      <span style={{ flex: '0 1 auto', minWidth: 0, ...TYPE.body2, fontWeight: W.medium, color: X.ink, ...cut }}>{o.label}</span>
      <span style={{ flex: 1, minWidth: 0, ...TYPE.label2, color: X.mute, ...num, ...cut }}>{o.sub}</span>
      {o.count != null ? <span style={{ flex: 'none', ...TYPE.label2, color: X.mute, ...num }}>{fsComma(o.count)}대</span> : null}
      {o.on ? <Icon name="check" size={16} color={X.ink} /> : null}
      {o.keys ? o.keys.map((k) => <GisRayKey key={k}>{k}</GisRayKey>) : on ? <GisRayKey>↵</GisRayKey> : null}
    </button>
  );
  const heading = (title, more) => <div style={{ display: 'flex', alignItems: 'center', gap: SP[8], height: SP[32], padding: `0 ${SP[12]}`, ...TYPE.label2, fontWeight: W.medium, color: X.mute, ...num }}>{title}{more}</div>;
  const listOf = (list, hotAt, onHover, onRun, name) => list.map((o, i) => <div key={o.id}>{i === 0 || list[i - 1].group !== o.group ? heading(o.group) : null}{row(o, i, i === hotAt, onHover, onRun, { [name]: i, id: `${name}-${i}` })}</div>);
  const hint = (label, keys) => <span style={{ flex: 'none', display: 'inline-flex', alignItems: 'center', gap: SP[6], ...TYPE.label2, color: X.mute, whiteSpace: 'nowrap' }}>{label}{keys.map((k) => <GisRayKey key={k}>{k}</GisRayKey>)}</span>;
  // 조건 꼬리표 — 셋이 늘 보이고, 누르면 그 조건만 고릅니다. 고르지 않은 것(전체)은 흐리게, 비울 수 있는 것에만 ×.
  const token = (s, icon, tone, label, clear, set = true) => (
    <span key={s} style={{ flex: '0 1 auto', minWidth: 0, display: 'inline-flex', alignItems: 'center', height: SP[32], borderRadius: R[8], background: scope === s ? X.pick : set ? X.soft : 'transparent', boxShadow: `inset 0 0 0 1px ${scope === s ? X.lineStrong : X.line}` }}>
      <button type="button" className="pds-focus" aria-pressed={scope === s} title={`${label} — 눌러서 바꾸기`} onClick={() => (scope === s ? setScope(null) : enter(s))} style={{ minWidth: 0, height: SP[32], display: 'inline-flex', alignItems: 'center', gap: SP[8], padding: `0 ${clear ? SP[4] : SP[12]} 0 ${SP[6]}`, border: 'none', borderRadius: R[8], background: 'transparent', cursor: 'pointer', fontFamily: T.font, ...TYPE.label1, fontWeight: W.medium, color: set ? X.ink : X.mute, ...num }}>
        <GisRayTile icon={icon} tone={set ? tone : 'gray'} size={20} /><span style={{ minWidth: 0, maxWidth: 340, ...cut }}>{label}</span>
      </button>
      {clear ? <button type="button" className="pds-focus" aria-label={`${label} 조건 지우기`} onClick={clear} style={{ flex: 'none', width: SP[24], height: SP[24], marginRight: SP[4], display: 'inline-flex', alignItems: 'center', justifyContent: 'center', border: 'none', borderRadius: R[6], background: 'transparent', cursor: 'pointer' }}><Icon name="cancel" size={14} color={X.mute} /></button> : null}
    </span>
  );
  const placed = where.districts.length + where.cams.length > 0;
  const tokens = [
    token('when', 'schedule', 'blue', `${fsDateText(when)} ${fsClock(when)}`),
    token('where', 'place', 'green', fsWhereText(where), placed ? () => change({ where: FS_WHERE }) : null, placed),
    token('outfit', 'label', 'yellow', fsOutfitText(outfit), fsDressed(outfit) ? () => change({ outfit: FS_OUTFIT }) : null, fsDressed(outfit)),
  ];

  // ── 왼쪽 — 줄 목록 또는 사람 사진 ─────────────────────────
  const LEFT = 812, GRID = LEFT - 32;   // 왼쪽 칸 폭 · 사진이 놓이는 폭(명령 창 1822 기준)
  let seen = 0;
  const people = groups.map((g) => {
    const base = seen; seen += g.list.length;
    const ratios = g.list.map((r) => ratioOf(r.person)), H = favOnly ? 260 : 150;
    return (
      <section key={g.key} aria-label={`${g.title} ${g.list.length}명`}>
        <div style={{ position: 'sticky', top: 0, zIndex: 1, background: X.window }}>{heading(<><span style={{ color: X.ink }}>{g.day ? `${g.day} ` : ''}{g.title}</span></>, <span>{g.list.length}명</span>)}</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: SP[8], padding: `0 ${SP[12]} ${SP[12]}` }}>
          {fsRows(ratios, GRID, H, 6).map((line) => {
            const used = ratios.slice(line.from, line.to).reduce((a, b) => a + b, 0), room = (GRID - 6 * (line.to - line.from)) / line.h - used;
            return (
              <div key={line.from} style={{ display: 'flex', gap: SP[6] }}>
                {g.list.slice(line.from, line.to).map((r, j) => {
                  const i = base + line.from + j, on = i === now, ratio = ratios[line.from + j];
                  return (
                    <button key={r.id} type="button" role="option" id={`fs02-${i}`} data-fs02-tile={i} aria-selected={on} aria-label={`${fsName(r)}${isFav(r) ? ' · 관심 후보' : ''}`} tabIndex={-1} onMouseDown={(e) => e.preventDefault()} onClick={() => { setAt(i); inputRef()?.focus({ preventScroll: true }); }} onDoubleClick={() => toggleFav(r)}
                      style={{ flex: `${ratio} 1 0`, minWidth: 0, padding: 0, border: 'none', background: 'transparent', cursor: 'pointer', fontFamily: T.font, textAlign: 'left' }}>
                      <span style={{ position: 'relative', display: 'block', width: '100%', aspectRatio: `${ratio}`, borderRadius: R[8], overflow: 'hidden', background: X.card }}>
                        <Fs04Photo person={r.person} src={photoOf(r.person)} label="" />
                        <span aria-hidden="true" style={{ position: 'absolute', inset: 0, borderRadius: R[8], boxShadow: `inset 0 0 0 ${on ? 3 : 1}px ${on ? X.ink : X.line}` }} />
                        {isFav(r) ? <span aria-hidden="true" style={{ position: 'absolute', top: SP[4], right: SP[4], width: SP[16], height: SP[16], display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: R[4], background: X.base }}><FsGlyph name="bookmark" size={12} color={X.yellow} filled /></span> : null}
                      </span>
                      <span style={{ display: 'block', height: SP[18], ...TYPE.caption2, lineHeight: SP[18], textAlign: 'center', color: on ? X.ink : X.mute, fontWeight: on ? W.semibold : W.regular, ...num }}>{g.key === 'fav' ? r.time.slice(0, 5) : r.time.slice(3)}</span>
                    </button>
                  );
                })}
                {room > 0.05 ? <span aria-hidden="true" style={{ flex: `${room} 1 0` }} /> : null}
              </div>
            );
          })}
        </div>
      </section>
    );
  });
  const more = !favOnly && ordered.length > limit;

  // ── 오른쪽 — 고른 사람 또는 고를 조건의 미리보기 ──────────────────
  const meta = (label, value, title) => <div key={label} style={{ display: 'flex', alignItems: 'center', gap: SP[16], minHeight: SP[40], borderTop: `1px solid ${X.line}` }}><span style={{ flex: 'none', width: 64, ...TYPE.label1, color: X.mute }}>{label}</span><span title={title} style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: SP[8], ...TYPE.body2, fontWeight: W.medium, color: X.ink, ...num }}>{value}</span></div>;
  const same = who ? records.filter((r) => r.id !== who.id && ['up', 'sleeve', 'lo', 'kind'].every((k) => r.person[k] === who.person[k])) : [];
  const person = !who ? null : (
    <>
      <div style={{ flex: '1 1 0', minHeight: 0, display: 'flex', gap: SP[24] }}>
        <div style={{ flex: 'none', height: '100%', display: 'flex', gap: SP[8] }}>
          {[false, true].filter((alt) => !alt || (who.twoShots && photoOf(who.person, true))).map((alt) => <span key={String(alt)} style={{ display: 'block', height: '100%', aspectRatio: `${ratioOf(who.person)}`, borderRadius: R[10], overflow: 'hidden', background: X.card }}><Fs04Photo person={who.person} src={photoOf(who.person, alt)} label={alt ? '다른 사진' : '대표 사진'} /></span>)}
        </div>
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
          <span style={{ ...X.huge }}>{who.time}</span>
          <span style={{ ...TYPE.heading2, fontWeight: W.medium, color: X.body, margin: `${SP[4]} 0 ${SP[24]}`, ...num, ...cut }}>{fsPlace(who)} · {who.date.replaceAll('-', '.')}</span>
          {meta('상의', <><FsSwatch name={who.person.up} line={SEM.line.normalStrong} />{who.person.up} {who.person.sleeve}</>)}
          {meta('하의', <><FsSwatch name={who.person.lo} line={SEM.line.normalStrong} />{who.person.lo} {who.person.kind}</>)}
          {meta('카메라', <span style={{ minWidth: 0, padding: `${SP[8]} 0`, overflowWrap: 'anywhere' }}>{who.cam.name}</span>)}
          {meta('관리번호', who.cam.id)}
          {meta('연번', fsComma(who.cam.no))}
        </div>
      </div>
      <div style={{ flex: 'none', marginTop: SP[16] }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: SP[8], height: SP[32], ...TYPE.label2, fontWeight: W.medium, color: X.mute }}><span style={{ color: X.ink }}>같은 옷차림</span>{same.length ? `${same.length}명 · 옷 색 · 소매 · 하의가 같은 사람 — 같은 사람이라는 뜻은 아닙니다` : '이 결과에는 더 없습니다'}</div>
        <div style={{ height: 96, display: 'flex', gap: SP[6], overflow: 'hidden' }}>
          {/* 17 = 한 줄에 다 들어가는 수(칸 폭 최대 48 · 배포본은 모두 48) — 넘치면 보이지 않는 단추가 생깁니다. */}
          {same.slice(0, 17).map((r) => {
            return <button key={r.id} type="button" className="pds-focus" aria-label={`${fsName(r)} 보기`} title={r.time} onClick={() => goTo(r)} style={{ flex: 'none', height: 96, aspectRatio: `${ratioOf(r.person)}`, padding: 0, border: 'none', borderRadius: R[6], overflow: 'hidden', background: X.card, cursor: 'pointer' }}><Fs04Photo person={r.person} src={photoOf(r.person)} label="" /></button>;
          })}
        </div>
      </div>
    </>
  );
  const hotRow = rows[hotNow];
  const figures = (list) => <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: SP[24] }}>{list.slice(0, 8).map((v, i) => <FsFigure key={i} up={v.up} sleeve={v.sleeve} lo={v.lo} kind={v.kind} height={list.length > 4 ? 220 : list.length > 1 ? 340 : 520} />)}</div>;
  const oneOf = (o) => ({ up: o.up[0] ?? null, sleeve: o.sleeve[0] ?? null, lo: o.lo[0] ?? null, kind: o.kind[0] ?? null });
  const setTime = (from, to) => change({ when: { ...when, from: Math.min(from, 1430), to: Math.max(to, 10), approx: false } });
  const preview = (
    <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: SP[24], padding: `0 ${SP[32]}` }}>
      {scope === 'when' || (!scope && hotRow?.group === '언제') ? (
        <>
          <div style={{ textAlign: 'center' }}><div style={{ ...TYPE.title3, fontWeight: W.medium, color: X.body, ...num }}>{fsDateText(when)}</div><div style={{ ...X.huge, marginTop: SP[8] }}>{fsClock(when)}</div></div>
          <div>
            <Slider status="neutral" value={[when.from, when.to]} min={0} max={1440} step={10} onChange={([a, b]) => setTime(a, b)} ariaLabel="검색 시간대" />
            <div style={{ position: 'relative', height: SP[20], marginTop: SP[4] }}>{[0, 6, 12, 18, 24].map((h) => <span key={h} style={{ position: 'absolute', left: `${(h / 24) * 100}%`, transform: h === 0 ? 'none' : h === 24 ? 'translateX(-100%)' : 'translateX(-50%)', ...TYPE.label2, color: X.mute, ...num }}>{String(h).padStart(2, '0')}시</span>)}</div>
          </div>
          {whenError ? <div role="alert" style={{ ...TYPE.label1, color: X.red, textAlign: 'center' }}>{whenError}</div> : null}
        </>
      ) : scope === 'outfit' || hotRow?.look || hotRow?.outfit ? (
        <>
          {figures(scope === 'outfit' && looks.length ? looks.filter((v) => !outfit.off.includes(v.key)) : [hotRow?.outfit ? oneOf(hotRow.outfit) : { up: null, sleeve: null, lo: null, kind: null, ...hotRow?.look }])}
          <div style={{ textAlign: 'center', ...TYPE.heading1, fontWeight: W.medium, color: X.ink }}>{scope === 'outfit' && looks.length ? fsOutfitText(outfit) : hotRow?.outfit ? fsOutfitText(hotRow.outfit) : hotRow?.label ?? fsOutfitText(outfit)}</div>
        </>
      ) : scope === 'where' || hotRow?.group === '어디서' ? (
        <>
          <div style={{ textAlign: 'center' }}><div style={{ ...TYPE.title3, fontWeight: W.medium, color: X.body }}>{hotRow ? hotRow.gu ?? hotRow.label : '맞는 곳이 없습니다'}</div>{hotRow ? <div style={{ ...X.huge, marginTop: SP[8] }}>{hotRow.count != null ? `${fsComma(hotRow.count)}대` : '1대'}</div> : null}</div>
          {hotRow?.gu ? <div style={{ alignSelf: 'center', width: 560, borderTop: `1px solid ${X.line}` }}>{FS_CAMS.filter((c) => c.gu === hotRow.gu).slice(0, 6).map((c) => <div key={c.no} style={{ display: 'flex', alignItems: 'center', gap: SP[12], height: SP[40], borderBottom: `1px solid ${X.line}`, ...TYPE.label1, color: X.body }}><span style={{ flex: 1, minWidth: 0, ...cut }}>{c.name}</span><span style={{ color: X.mute, ...num }}>{fsComma(c.no)}</span></div>)}</div> : null}
        </>
      ) : hotRow ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: SP[16], textAlign: 'center' }}><GisRayTile icon={hotRow.icon} tone={hotRow.tone} size={64} /><div style={{ ...TYPE.title3, fontWeight: W.medium, color: X.ink }}>{hotRow.label}</div><div style={{ ...TYPE.body1, color: X.mute, ...num }}>{hotRow.sub}</div></div>
      ) : null}
    </div>
  );

  // 사람이 없을 때 — 가운데 한마디.
  const blank = state === 'loading' ? ['cycle', 'blue', '찾는 중', '조건이 넓으면 시간이 더 걸릴 수 있습니다.'] : state === 'down' ? ['warning', 'red', '검색 서버에 연결할 수 없습니다', '연결 상태를 확인한 뒤 다시 조회해 주세요.'] : !tiles.length || (!favOnly && !ordered.length) ? (favOnly ? ['keep', 'yellow', '담아 둔 사람이 없습니다', '사람을 고르고 Enter 를 누르면 담깁니다.'] : ['search', 'gray', '조건에 맞는 사람이 없습니다', '시간, 장소 또는 옷차림을 바꿔 보세요.']) : null;
  const blankBody = !blank ? null : (
    <>
      {state === 'loading' ? <Spinner size={40} thickness={3} /> : <GisRayTile icon={blank[0]} tone={blank[1]} size={64} />}
      <div style={{ ...TYPE.title3, fontWeight: W.medium, color: X.ink, marginTop: SP[8] }}>{blank[2]}</div><div style={{ ...TYPE.body1, color: X.mute }}>{blank[3]}</div>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: SP[8], marginTop: SP[12] }}>{state === 'down' ? <Button size="default" onClick={top} style={X.primary}>다시 조회</Button> : favOnly ? <Button size="default" onClick={() => setFavOnly(false)} style={X.primary}>모든 결과 보기</Button> : <Button size="default" onClick={() => enter('when')} style={X.primary}>{state === 'loading' ? '검색 취소' : '조건 바꾸기'}</Button>}{!favOnly && !['loading', 'down'].includes(state) ? ACTION_ROWS.filter((o) => o.id.startsWith('x-')).map((o) => <Button key={o.id} variant="ghost" size="default" ariaPressed={o.on} onClick={o.run} style={X.quiet}>{o.label}<span style={{ color: X.mute }}>{o.sub}</span></Button>) : null}</div>
    </>
  );
  const favBeside = !['loading', 'down'].includes(state) && tiles.length > 0;   // 결과는 없어도 담아 둔 사람이 있으면 왼쪽에 남기고, 그 아래에 「결과 없음」을 냅니다
  const main = !open ? (
    <div data-fs02-roll="" id="fs02-list" role="listbox" aria-label="고를 수 있는 것" style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: SP[8] }}>{listOf(rows, hotNow, setHot, run, 'data-fs02-row')}</div>
  ) : blank && !favBeside && !picking ? (
    <div role="status" style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: SP[12] }}>{blankBody}</div>
  ) : (
    <div style={{ flex: 1, minHeight: 0, display: 'flex' }}>
      <div data-fs02-roll="" id="fs02-list" role="listbox" aria-label={picking ? '고를 수 있는 것' : '찾은 사람'} style={{ flex: 'none', width: `${(LEFT / 1822) * 100}%`, overflowY: 'auto', scrollbarWidth: 'none', padding: picking ? SP[8] : `${SP[4]} ${SP[4]} 0`, boxSizing: 'border-box', borderRight: `1px solid ${X.line}` }}>
        {picking ? (rows.length ? listOf(rows, hotNow, setHot, run, 'data-fs02-row') : <div style={{ padding: SP[40], textAlign: 'center', ...TYPE.body2, color: X.mute }}>맞는 조건이나 동작이 없습니다.</div>) : people}
        {!picking && blank ? <div role="status" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: SP[12], padding: `${SP[64]} ${SP[24]}` }}>{blankBody}</div> : null}
        {!picking && more ? <div style={{ display: 'flex', justifyContent: 'center', padding: SP[12] }}><Button variant="ghost" size="default" onClick={() => { setLimit(limit + FS_PAGE); inputRef()?.focus({ preventScroll: true }); }} style={X.quiet}>다음 {FS_PAGE}명 더 보기</Button></div> : null}
      </div>
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', padding: `${SP[20]} ${SP[24]}`, boxSizing: 'border-box' }}>{picking ? preview : person}</div>
    </div>
  );

  const primary = picking ? (hotRow ? (scope ? (hotRow.on && scope !== 'when' && hotRow.id !== 'all' ? '빼기' : '고르기') : hotRow.id === 'read' || hotRow.id === 'go' ? '찾기' : '고르기') : null) : who ? (isFav(who) ? '관심 후보에서 빼기' : '관심 후보에 담기') : null;
  const active = picking ? (rows.length ? `data-fs02-row-${hotNow}` : undefined) : who ? `fs02-${now}` : undefined;
  return (
    <div ref={rootRef} onKeyDown={onKeys} style={{ ...LAYOUT.frame, '--pintel-focus-color': X.body, position: 'relative', display: 'flex', flexDirection: 'column', background: X.base, border: `1px solid ${X.line}`, borderRadius: R[10], overflow: 'hidden', fontFamily: T.font, color: X.body }}>
      <PrevaxTitleBar datetime="2026.12.15 09:12:40" />
      <div style={{ flex: 1, minHeight: 0, position: 'relative' }}>
        {/* 빛 사선 띠 — 창 뒤로 한 번(md hero-stripe). 창이 불투명이라 글자 뒤로는 지나지 않습니다. */}
        <GisRayGlowStripe />
        <div data-fs02-window="" style={{ position: 'absolute', ...(open ? { left: SP[48], right: SP[48], top: SP[56], bottom: SP[36] } : { left: 'calc(50% - 500px)', right: 'calc(50% - 500px)', top: '16%', bottom: '24%' }), transition: `left ${MO.layout} ${MO.standard}, right ${MO.layout} ${MO.standard}, top ${MO.layout} ${MO.standard}, bottom ${MO.layout} ${MO.standard}`, display: 'flex', flexDirection: 'column', background: X.window, border: `1px solid ${X.line2}`, borderRadius: R[16], overflow: 'hidden', boxSizing: 'border-box' }}>
          {/* 찾기 줄 — 꼬리표(지금 조건) + 이어 쓰는 칸 */}
          <div style={{ flex: 'none', height: SP[64], display: 'flex', alignItems: 'center', gap: SP[8], padding: `0 ${SP[20]} 0 ${SP[16]}`, boxSizing: 'border-box', borderBottom: `1px solid ${X.line}` }}>
            {open ? tokens : <Icon name="search" size={20} color={X.mute} />}
            <input data-fs02-q="" role="combobox" aria-expanded aria-controls="fs02-list" aria-activedescendant={active} aria-label="찾을 내용 이어 쓰기" value={q} onChange={(e) => { setQ(e.target.value); setHot(0); }} autoComplete="off" spellCheck={false}
              placeholder={scope ? { when: '날짜 · 시간대 고르기', where: '구·군 이름 · 카메라 이름 · 연번', outfit: '색 · 소매 · 하의' }[scope] : open ? '이어서 쓰기 — 해운대구, 흰색 반팔, 검정 바지 …' : '언제, 어디서, 어떤 옷을 입은 사람을 찾나요?'}
              style={{ flex: 1, minWidth: 200, height: SP[40], padding: `0 ${SP[8]}`, border: 'none', outline: 'none', background: 'transparent', color: X.ink, fontFamily: T.font, ...TYPE.headline1 }} />
            {open && state === 'partial' ? <GisRayTag tone="yellow">분석 미완료 — 지금까지 분석된 사람만</GisRayTag> : null}
            {text ? hint('지우기', ['Esc']) : scope ? hint(open ? '사람 보기' : '뒤로', ['Esc']) : favOnly ? hint('모든 결과', ['Esc']) : null}
          </div>
          {main}
          {/* 동작 줄 — 왼쪽 한마디 · 오른쪽 주 동작과 동작 창(md 「아래 오른쪽 키캡」) */}
          <div style={{ flex: 'none', height: SP[52], display: 'flex', alignItems: 'center', gap: SP[12], padding: `0 ${SP[8]} 0 ${SP[16]}`, boxSizing: 'border-box', borderTop: `1px solid ${X.line}`, background: X.card }}>
            <span role="status" style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: SP[8], ...TYPE.label1, color: X.body, ...num }}>
              {toast ? <><span aria-hidden="true" style={{ flex: 'none', width: SP[8], height: SP[8], borderRadius: R.full, background: { green: gisRayBrand().green, yellow: X.yellow, red: X.red, gray: X.mute }[toast.tone] }} />{toast.text}{toast.undo ? <Button variant="ghost" size="xs" onClick={toast.undo} style={X.quiet}>되돌리기</Button> : null}</>
                : open && blank && favBeside && !favOnly ? `결과 0명 · 관심 후보 ${favs.length}명` : open && !blank ? <span>{favOnly ? `관심 후보 ${favs.length}명` : `${fsComma(Math.min(limit, ordered.length))}명 표시${counted ? ` · 전체 ${fsComma(total)}건` : ''} · ${sort === 'new' ? '최신순' : '과거순'}`}</span> : '사람 찾기'}
            </span>
            {!picking && who ? hint('사람 옮기기', ['←', '↑', '↓', '→']) : picking ? hint('줄 옮기기', ['↑', '↓']) : null}
            {primary ? <Button size="default" onClick={() => { if (picking) run(hotRow); else toggleFav(who); inputRef()?.focus({ preventScroll: true }); }} style={X.primary}>{!picking ? <FsGlyph name="bookmark" size={14} filled={isFav(who)} /> : null}{primary}<GisRayKey light>↵</GisRayKey></Button> : null}
            {open ? <Button variant="ghost" size="default" ariaExpanded={menuOpen} onClick={() => setMenu(menu ? null : { q: '', hot: 0 })} style={X.quiet}>동작<GisRayKey>Ctrl</GisRayKey><GisRayKey>K</GisRayKey></Button> : null}
          </div>
          {/* 동작 창(Ctrl K) — 이 사람 · 결과 · 조건에 할 수 있는 일 전부 */}
          {menu ? <div aria-hidden="true" data-fs02-shade="" onClick={() => setMenu(null)} style={{ position: 'absolute', inset: 0 }} /> : null}
          {menu ? (
            <div role="dialog" aria-label="동작" style={{ position: 'absolute', right: SP[8], bottom: SP[56], width: 480, maxHeight: 620, display: 'flex', flexDirection: 'column', background: X.fold, border: `1px solid ${X.lineStrong}`, borderRadius: R[12], overflow: 'hidden' }}>
              <div data-fs02-roll="" id="fs02-menu" role="listbox" aria-label="동작" style={{ flex: 1, minHeight: 0, overflowY: 'auto', scrollbarWidth: 'none', padding: SP[8] }}>{menuRows.length ? listOf(menuRows, menuNow, (i) => setMenu({ ...menu, hot: i }), runMenu, 'data-fs02-act') : <div style={{ padding: SP[24], ...TYPE.label1, color: X.mute }}>맞는 동작이 없습니다.</div>}</div>
              <input data-fs02-menu="" aria-label="동작 찾기" aria-controls="fs02-menu" placeholder="동작 찾기" value={menu.q} onChange={(e) => setMenu({ q: e.target.value, hot: 0 })} autoComplete="off" spellCheck={false} style={{ flex: 'none', height: SP[48], padding: `0 ${SP[20]}`, border: 'none', borderTop: `1px solid ${X.line2}`, outline: 'none', background: 'transparent', color: X.ink, fontFamily: T.font, ...TYPE.body1 }} />
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
