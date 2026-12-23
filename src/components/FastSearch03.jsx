import { useEffect, useRef, useState } from 'react';
import { PrevaxTitleBar, gisGxBrand, gisPalMono } from './Library';
import { Fs04Photo } from './FastSearch04';
import { FsSwatch, FsPick, FsKeyHint } from './FastSearchParts';
import { T, W, TYPE, SP, R, MO, LAYOUT } from '../data/tokens';
import { mixHex } from '../data/contrast.js';
import { Button } from '../ds/Button.jsx';
import { Select } from '../ds/Select.jsx';
import { Slider } from '../ds/Slider.jsx';
import { Spinner } from '../ds/Loading.jsx';
import { FS01_DISTRICTS, FS01_COLORS, FS01_SLEEVES, FS01_KINDS, FS01_SHEETS } from '../data/fast-search-01.js';
import { FS_TODAY, FS_WHEN, FS_WHERE, FS_OUTFIT, fsDay, fsHm, fsMd, fsComma, fsFlip, fsPlace, fsName, fsClock, fsDateText, fsWhereText, fsOutfitText, fsDressed, fsParse, fsFind } from '../data/fast-search-find.js';

// 고속검색_03(library-fast-search-03) — 팔란티어 결. **시간 × 장소 분석판**입니다: 찾은 사람을 찍힌 시각(가로)과 구·군(세로) 자리에 놓고, 왼쪽 막대를 눌러 좁히고, 고른 사람은 오른쪽 흰 기록지에서 확인합니다.
//   처음(2026-12-18)에는 고속검색_01 에 색 · 부품만 입힌 판이었고, 오너 2026-12-23 「고속검색_03, 고속검색_02 도 획기적으로 내가 만들던 형식에 얽메이지 않고 개선해줘」로 짜임을 새로 했습니다.
//   (처음 판은 PrevaxFastSearch01Screen 의 autoPalantir 로 남아 있고 Library 옵션 「짜임: 처음 판」으로 봅니다.)
//   명세: docs/specs/library-fast-search-03.md · 색 · 모양 원자료: docs/brand-references/awesome-design-md/palantir.md(값은 gisGxBrand) · 목업 데이터 src/data/fast-search-01.js · 찾기 규칙 src/data/fast-search-find.js.
//   「사람 찾기」 단추가 없습니다 — 조건이 곧 막대라 누르는 즉시 판이 바뀝니다. 좁힐수록 줄이 줄고 사진이 커집니다.
//   ⚠ mcp/gen-template-code.mjs 가 0열 `function` 선언을 셉니다 — 0열 함수는 fs03Skin · 화면 본체뿐이어야 합니다.

// 값 묶음 — palantir.md 의 값은 gisGxBrand(Library.jsx) 한 곳에서 받습니다. ⚠ 색 토큰 밖 값(이 화면에만).
//   md 값: surface-dark #1e2124 · canvas #ffffff · canvas-soft #f7f7f7 · silver #aaaaaa · graphite #767676 · accent #2b5945 · error · 소수 색인(/0.1) · 은색 큰 가는 글자 · 1px 실선 · 모서리 2 · 4 · 그림자 없음.
//   덧낸 값(에이전트 판단 · md 에 없음): mark(어두운 면 위 초록 — accent 에 흰색 45%) · bar(막대 — 은색 45%) · well(판 바탕 — surface-dark 에 검정 22%) · paperLine(흰 면 위 실선 — 잉크 16%).
//   큰 글자 굵기 300 은 처음 판과 같은 값(md 는 400 · 한글 글꼴이 더 굵게 보여 한 단 낮춤).
function fs03Skin() {
  const B = gisGxBrand();
  const air = (px, lh, tight) => ({ fontSize: `${px}px`, lineHeight: lh, fontWeight: W.light, letterSpacing: `${tight}px` });
  return {
    base: B.surfaceDark, well: mixHex(B.surfaceDark, '#000000', 0.22), face: B.raised, line: B.hair, scrim: B.scrim,
    ink: B.onDark, silver: B.silver, graphite: B.graphite, accent: B.accent, error: B.error, mark: mixHex(B.accent, B.onDark, 0.45), bar: mixHex(B.surfaceDark, B.silver, 0.45),
    paper: B.onDark, paperSoft: B.canvasSoft, paperInk: B.surfaceDark, paperLine: `color-mix(in srgb, ${B.surfaceDark} 16%, transparent)`,
    mono: { fontFamily: gisPalMono(), fontVariantNumeric: 'tabular-nums' }, xl: air(50, 1, -1), lg: air(32, 1.2, -0.6),
    // 붙은 단추 — 바깥 선은 묶음이 긋고, 단추 사이는 왼쪽 선 하나.
    segment: (on) => ({ flex: '1 0 auto', height: SP[24], padding: `0 ${SP[6]}`, borderLeft: `1px solid ${on ? B.onDark : B.hair}`, background: on ? B.onDark : 'transparent', color: on ? B.surfaceDark : B.onDark, fontWeight: on ? W.semibold : W.regular }),
    hint: { keyStyle: { fontFamily: gisPalMono(), fontWeight: W.regular, letterSpacing: '0.02em', color: B.onDark }, labelStyle: { color: B.silver } },
    primary: { '--pds-btn-ring': B.silver, '--pds-btn-bg': B.onDark, '--pds-btn-fg': B.surfaceDark, '--pds-btn-bd': B.onDark, '--pds-btn-bg-hover': mixHex(B.onDark, B.silver, 0.2), fontWeight: W.semibold, borderRadius: R[4] },
    outline: { '--pds-btn-ring': B.silver, '--pds-btn-bg': 'transparent', '--pds-btn-fg': B.onDark, '--pds-btn-bd': B.hair, '--pds-btn-bg-hover': B.scrim, borderRadius: R[4] },
    paperPrimary: { '--pds-btn-ring': B.silver, '--pds-btn-bg': B.surfaceDark, '--pds-btn-fg': B.onDark, '--pds-btn-bd': B.surfaceDark, '--pds-btn-bg-hover': mixHex(B.surfaceDark, B.silver, 0.2), fontWeight: W.semibold, borderRadius: R[4] },
    paperOutline: { '--pds-btn-ring': B.silver, '--pds-btn-bg': 'transparent', '--pds-btn-fg': B.surfaceDark, '--pds-btn-bd': B.silver, '--pds-btn-bg-hover': B.canvasSoft, borderRadius: R[4] },
  };
}

export default function PrevaxFastSearch03Screen({ state = 'ok', start = 'board', photos = null } = {}) {
  const X = fs03Skin();
  const photoOf = (p, alt = false) => photos?.[p.sheet]?.[alt ? 'alt' : 'main'] ?? null;
  const ratioOf = (p) => (photoOf(p) ? FS01_SHEETS[p.sheet].cellW / FS01_SHEETS[p.sheet].cellH : 0.5);
  const cut = { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' };

  // ── 상태 ───────────────────────────────────────────────
  const [when, setWhen] = useState(FS_WHEN);
  const [gus, setGus] = useState([]);              // 고른 구·군(비면 전부)
  const [outfit, setOutfit] = useState(FS_OUTFIT);
  const [picked, setPicked] = useState(null);      // 고른 기록 id · null = 맨 윗줄의 가장 나중 사람
  const [trace, setTrace] = useState(start === 'trace');   // 같은 옷차림 잇기
  const [saved, setSaved] = useState(null);        // 관심 후보(기록 통째) · null = 아직 손대지 않음
  const [table, setTable] = useState(start === 'table');   // 대조표
  const [sentence, setSentence] = useState('');
  const [said, setSaid] = useState(null);          // 문장 읽기 알림 { ok, text }
  const [recount, setRecount] = useState(false);   // 건수 확인 실패 → 「다시 확인」을 누름
  const noCount = state === 'countfail' && !recount;
  const unknown = noCount || state === 'loading' || state === 'down';   // 수를 모르는 동안 막대에 0 을 적지 않습니다(「0명」으로 읽힘)
  const rootRef = useRef(null);

  // ── 찾기 — 시간만으로 찾은 전부에서, 장소 · 옷차림은 막대로 거릅니다(막대의 수 = 다른 조건은 그대로 두고 그 막대를 눌렀을 때 남는 사람) ──
  const { records, spans, placeOf, whenError } = fsFind({ when, where: FS_WHERE, outfit: FS_OUTFIT, state, spread: true });
  const FACETS = [['gu', gus, (r) => r.cam.gu], ['up', outfit.up, (r) => r.person.up], ['sleeve', outfit.sleeve, (r) => r.person.sleeve], ['lo', outfit.lo, (r) => r.person.lo], ['kind', outfit.kind, (r) => r.person.kind]];
  const keep = (r, but) => FACETS.every(([k, on, get]) => k === but || !on.length || on.includes(get(r)));
  const shown = records.filter((r) => keep(r)).sort((a, b) => placeOf(a) - placeOf(b));
  const tally = Object.fromEntries(FACETS.map(([k, , get]) => { const n = {}; records.forEach((r) => { if (keep(r, k)) n[get(r)] = (n[get(r)] ?? 0) + 1; }); return [k, n]; }));
  const favs = saved ?? (start === 'table' || start === 'trace' ? [3, 19, 41, 66, 90].map((i) => records[i]).filter(Boolean) : []);
  const isFav = (r) => favs.some((f) => f.id === r.id);
  const topLane = FS01_DISTRICTS.map((d) => d.name).find((g) => shown.some((r) => r.cam.gu === g));
  const who = shown.find((r) => r.id === picked) ?? shown.filter((r) => r.cam.gu === topLane).at(-1) ?? null, order = who ? shown.indexOf(who) : -1;
  const alike = who ? shown.filter((r) => ['up', 'sleeve', 'lo', 'kind'].every((k) => r.person[k] === who.person[k])) : [];
  const toggleFav = (r) => setSaved(isFav(r) ? favs.filter((f) => f.id !== r.id) : [...favs, r]);
  const wear = (key, v) => setOutfit((o) => ({ ...o, [key]: fsFlip(o[key], v) }));
  const setTime = (from, to) => setWhen((w) => ({ ...w, from: Math.min(from, 1430), to: Math.max(to, 10), approx: false }));
  const timeOpts = (now, from) => [...new Set([...Array.from({ length: 144 }, (_, i) => (i + from) * 10), now])].sort((a, b) => a - b).map((m) => ({ value: String(m), label: fsHm(m) }));
  const narrowed = gus.length > 0 || fsDressed(outfit);
  const reset = () => { setWhen(FS_WHEN); setGus([]); setOutfit(FS_OUTFIT); setPicked(null); setTrace(false); setTable(false); setSentence(''); setSaid(null); };
  const readSentence = () => {
    const got = fsParse(sentence.trim(), when);
    if (!got.found.length) { setSaid({ ok: false, text: '날짜 · 장소 · 옷차림을 읽지 못했습니다' }); return; }
    setWhen(got.when); if (got.gus.length) setGus(got.gus); if (got.outfit) setOutfit(got.outfit);
    setPicked(null); setTable(false); setSaid({ ok: true, text: `${got.found.join(' · ')} 적용` });
  };

  // ── 판 — 줄 = 구·군 · 칸 = 시간. 줄 수에 맞춰 줄 높이를 정하고, 사진 폭에 맞춰 시간 칸 수를 정합니다 ─────────
  const BOARD = { w: 1054, label: 84, axis: 40, h: 764 };   // 판 폭 · 줄 이름 폭 · 시간 눈금 높이 · 줄이 놓이는 높이(1920×1080 창 기준)
  const lanes = FS01_DISTRICTS.map((d) => d.name).filter((g) => (gus.length ? gus.includes(g) : tally.gu[g]));
  const laneH = Math.max(96, Math.min(260, Math.floor(BOARD.h / Math.max(1, lanes.length))));
  const shotH = laneH - 18, slots = Math.max(6, Math.floor((BOARD.w - BOARD.label) / (shotH / 2 + 6)));
  const cells = {};
  shown.forEach((r) => { const k = `${r.cam.gu}|${Math.min(slots - 1, Math.floor(placeOf(r) * slots))}`; (cells[k] ??= []).push(r); });
  const spanMin = spans.reduce((n, s) => n + s[2] - s[1], 0), many = spans.length > 1;
  // 시간 눈금 — 하루면 창 폭을 여섯으로 나눈 자리의 시각, 여러 날이면 날이 바뀌는 자리마다 날짜 하나(시간대는 머리 문장이 말함).
  const ticks = many ? spans.map((s, i) => ({ x: spans.slice(0, i).reduce((n, p) => n + p[2] - p[1], 0) / (spanMin || 1), text: fsMd(s[0]) })) : [0, 1, 2, 3, 4, 5, 6].map((i) => { let left = (spanMin * i) / 6; for (const s of spans) { const len = s[2] - s[1]; if (left <= len || s === spans.at(-1)) return { x: i / 6, text: fsHm(Math.round(s[1] + Math.min(left, len))) }; left -= len; } return null; });

  // 판 밖에 남은 줄 — 굴림 막대가 없는 판이라, 아래에 몇 곳이 더 있고 어디가 많은지 한 줄로 말합니다.
  const [rolled, setRolled] = useState(0);
  const MORE = 32, tall = lanes.length * laneH > BOARD.h, hidden = tall ? lanes.slice(Math.round((rolled + BOARD.h - MORE) / laneH)) : [];

  // ── 키보드 · 초점 ───────────────────────────────────────
  const rollTo = useRef(false);
  useEffect(() => { rootRef.current?.querySelector('[data-fs03-on]')?.focus({ preventScroll: true }); }, []);   // 처음 열 때 고른 사람에 초점 — 아래 줄에 안내한 키가 바로 듣게
  const go = (r) => { if (!r) return; rollTo.current = true; setPicked(r.id); };
  useEffect(() => {   // 키로 옮긴 사람이 판 밖이면 판만 굴립니다
    if (!rollTo.current) return;
    rollTo.current = false;
    const el = rootRef.current?.querySelector('[data-fs03-on]'), box = rootRef.current?.querySelector('[data-fs03-roll]');
    el?.focus({ preventScroll: true });
    if (!el || !box) return;
    const a = el.getBoundingClientRect(), b = box.getBoundingClientRect();
    if (a.top < b.top + BOARD.axis) box.scrollTop += a.top - b.top - BOARD.axis - 8; else if (a.bottom > b.bottom) box.scrollTop += a.bottom - b.bottom + 24;
  }, [picked, BOARD.axis]);
  const lane = (way) => {   // 위아래 — 다음 줄에서 시각이 가장 가까운 사람
    for (let i = lanes.indexOf(who.cam.gu) + way; i >= 0 && i < lanes.length; i += way) {
      const near = shown.filter((r) => r.cam.gu === lanes[i]).sort((a, b) => Math.abs(placeOf(a) - placeOf(who)) - Math.abs(placeOf(b) - placeOf(who)))[0];
      if (near) return near;
    }
    return null;
  };
  const onKeys = (e) => {
    const done = () => { e.preventDefault(); e.stopPropagation(); };
    if (e.nativeEvent.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target.closest?.('input, [role="slider"]')) return;
    if (e.key === '/') { done(); rootRef.current?.querySelector('input[data-fs03-say]')?.focus(); return; }
    if (e.key === 'Escape') { if (table) { done(); setTable(false); } else if (trace) { done(); setTrace(false); } return; }
    if (!who || table) return;
    if (['b', 'B', 'ㅠ'].includes(e.key)) { done(); toggleFav(who); return; }
    if (['l', 'L', 'ㅣ'].includes(e.key)) { done(); setTrace(!trace); return; }
    const list = trace ? alike : shown, i = list.indexOf(who);
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { done(); go(list[i + (e.key === 'ArrowLeft' ? -1 : 1)]); } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { done(); go(lane(e.key === 'ArrowUp' ? -1 : 1)); }
  };

  // ── 부품 ───────────────────────────────────────────────
  const mono = (more) => ({ ...X.mono, ...TYPE.caption1, letterSpacing: '0.02em', ...more });
  const head = (no, title, more) => <div style={{ display: 'flex', alignItems: 'baseline', gap: SP[8], height: SP[28] }}><span style={mono({ color: X.silver })}>/0.{no}</span><span style={{ flex: 1, ...TYPE.label1, fontWeight: W.semibold, color: X.ink }}>{title}</span>{more}</div>;
  const clear = (label, onClick) => <button type="button" className="pds-focus" aria-label={label} onClick={onClick} style={{ height: SP[24], padding: 0, border: 'none', background: 'transparent', cursor: 'pointer', fontFamily: T.font, ...TYPE.label2, color: X.mark, textDecoration: 'underline', textUnderlineOffset: SP[4] }}>풀기</button>;
  // 옷 색 칩 — 선 규칙은 처음 판에서 오너가 정한 것: 네모 · 어두운 면의 검정만 칩 안쪽에 은색 선 · 흰 면의 흰색은 선 없음(2026-12-18).
  // 막대 한 줄 — 이름 · 막대 · 수. 줄 전체가 눌리고, 고르면 흰 막대 + 초록 점.
  const bar = (facet, name, on, any, max, onClick, label = name) => {
    const n = tally[facet][name] ?? 0, dim = any && !on;
    return (
      <button key={name} type="button" className="pds-focus" aria-pressed={on} aria-label={unknown ? label : `${label} ${n}명`} disabled={!n && !on} onClick={onClick} style={{ width: '100%', height: SP[24], display: 'flex', alignItems: 'center', gap: SP[8], padding: 0, border: 'none', background: 'transparent', cursor: n || on ? 'pointer' : 'default', fontFamily: T.font, textAlign: 'left', opacity: !n && !on ? 0.35 : 1 }}>
        <span style={{ flex: 'none', width: facet === 'gu' ? 72 : 52, display: 'flex', alignItems: 'center', gap: SP[6], ...TYPE.label2, fontWeight: on ? W.semibold : W.regular, color: dim ? X.silver : X.ink, whiteSpace: 'nowrap' }}>{facet === 'gu' ? <span aria-hidden="true" style={{ flex: 'none', width: SP[6], height: SP[6], borderRadius: R.full, background: on ? X.mark : 'transparent' }} /> : <FsSwatch name={name} size={10} square inside={name === '검정' ? X.silver : null} />}{name}</span>
        <span aria-hidden="true" style={{ flex: 1, height: SP[10], position: 'relative' }}><span style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${max && !unknown ? (n / max) * 100 : 0}%`, background: on ? X.ink : dim ? X.scrim : X.bar, transition: `width ${MO.normal} ${MO.standard}` }} /></span>
        <span style={mono({ flex: 'none', width: SP[24], textAlign: 'right', color: on ? X.ink : X.silver })}>{unknown ? '–' : n}</span>
      </button>
    );
  };
  const most = (facet) => Math.max(0, ...Object.values(tally[facet]));

  // ── 왼쪽 — 막대가 곧 조건 ─────────────────────────────────
  const facets = (
    <aside aria-label="조건" style={{ flex: 'none', width: 344, display: 'flex', flexDirection: 'column', gap: SP[20], padding: `${SP[18]} ${SP[20]}`, boxSizing: 'border-box', borderRight: `1px solid ${X.line}`, overflowY: 'auto', scrollbarWidth: 'none' }}>
      <section>
        {head(1, '언제', <span style={{ ...TYPE.label2, color: X.silver }}>{fsDateText(when)}</span>)}
        <div role="group" aria-label="날짜" style={{ display: 'flex', boxShadow: `inset 0 0 0 1px ${X.line}` }}>
          {[['그제', -2], ['어제', -1], ['오늘', 0]].map(([t, n]) => <FsPick key={t} on={when.mode === 'day' && when.date === fsDay(FS_TODAY, n)} onClick={() => setWhen((w) => ({ ...w, mode: 'day', date: fsDay(FS_TODAY, n) }))} look={X.segment}>{t}</FsPick>)}
          {[3, 7].map((n) => <FsPick key={n} on={when.mode === 'range' && when.start === fsDay(FS_TODAY, 1 - n)} onClick={() => setWhen((w) => ({ ...w, mode: 'range', kind: 'daily', end: FS_TODAY, start: fsDay(FS_TODAY, 1 - n) }))} look={X.segment}>{`최근 ${n}일`}</FsPick>)}
        </div>
        <div style={{ paddingTop: SP[14] }}>
          <Slider status="neutral" value={[when.from, when.to]} min={0} max={1440} step={10} onChange={([a, b]) => setTime(a, b)} ariaLabel="검색 시간대" />
          <div style={{ position: 'relative', height: SP[16] }}>{[0, 6, 12, 18, 24].map((h) => <span key={h} style={mono({ position: 'absolute', left: `${(h / 24) * 100}%`, transform: h === 0 ? 'none' : h === 24 ? 'translateX(-100%)' : 'translateX(-50%)', color: X.silver })}>{String(h).padStart(2, '0')}</span>)}</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: SP[8], marginTop: SP[8] }}>
          <Select width={136} ariaLabel="시작 시각" value={String(when.from)} options={timeOpts(when.from, 0)} onChange={(v) => setTime(Number(v), when.to)} /><span aria-hidden="true" style={mono({ flex: 1, textAlign: 'center', color: X.silver })}>–</span><Select width={136} ariaLabel="종료 시각" value={String(when.to)} options={timeOpts(when.to, 1)} onChange={(v) => setTime(when.from, Number(v))} />
        </div>
        {whenError ? <div role="alert" style={{ ...TYPE.label2, color: X.error, marginTop: SP[4] }}>{whenError}</div> : null}
      </section>
      <section>
        {head(2, '어디서', gus.length ? clear('장소 조건 풀기', () => setGus([])) : <span style={{ ...TYPE.label2, color: X.silver }}>구·군</span>)}
        {FS01_DISTRICTS.map((d) => bar('gu', d.name, gus.includes(d.name), gus.length > 0, most('gu'), () => setGus(fsFlip(gus, d.name))))}
      </section>
      <section>
        {head(3, '어떤 옷', fsDressed(outfit) ? clear('옷차림 조건 풀기', () => setOutfit(FS_OUTFIT)) : null)}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', columnGap: SP[20] }}>
          {[['up', '상의'], ['lo', '하의']].map(([k, title]) => (
            <div key={k} role="group" aria-label={title}>
              <div style={{ ...TYPE.label2, color: X.silver, height: SP[24], lineHeight: SP[24] }}>{title}</div>
              {FS01_COLORS.map((c) => bar(k, c.name, outfit[k].includes(c.name), outfit[k].length > 0, most(k), () => wear(k, c.name), `${title} ${c.name}`))}
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', gap: SP[12], marginTop: SP[10] }}>
          <div role="group" aria-label="소매" style={{ flex: 3, display: 'flex', boxShadow: `inset 0 0 0 1px ${X.line}` }}>{FS01_SLEEVES.map((v) => <FsPick key={v} on={outfit.sleeve.includes(v)} onClick={() => wear('sleeve', v)} look={X.segment}>{v}</FsPick>)}</div>
          <div role="group" aria-label="하의 종류" style={{ flex: 2, display: 'flex', boxShadow: `inset 0 0 0 1px ${X.line}` }}>{FS01_KINDS.map((v) => <FsPick key={v} on={outfit.kind.includes(v)} onClick={() => wear('kind', v)} look={X.segment}>{v}</FsPick>)}</div>
        </div>
      </section>
    </aside>
  );

  // ── 가운데 — 시간 × 장소 판 ────────────────────────────────
  const blank = { loading: ['찾는 중', '조건이 넓으면 시간이 더 걸릴 수 있습니다.'], down: ['검색 서버에 연결할 수 없습니다', '연결 상태를 확인한 뒤 다시 조회해 주세요.'] }[state] ?? (shown.length ? null : ['조건에 맞는 사람이 없습니다', '왼쪽 막대에서 조건을 풀거나 시간을 넓혀 보세요.']);
  const spot = (r) => ({ x: `${((Math.min(slots - 1, Math.floor(placeOf(r) * slots)) + 0.5) / slots) * 100}%`, y: (lanes.indexOf(r.cam.gu) + 0.5) * laneH });   // 사진과 같은 칸 가운데
  const board = blank ? (
    <div role="status" style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: SP[12], padding: `0 ${SP[64]}` }}>
      {state === 'loading' ? <Spinner size={32} thickness={3} /> : null}
      <div style={{ ...X.xl, color: X.silver }}>{blank[0]}</div><div style={{ ...TYPE.body1, color: X.ink }}>{blank[1]}</div>
      <div style={{ marginTop: SP[12] }}><Button size="lg" onClick={state === 'down' ? () => setPicked(null) : reset} style={X.primary}>{state === 'loading' ? '검색 취소' : state === 'down' ? '다시 조회' : '조건 모두 풀기'}</Button></div>
    </div>
  ) : (
    <>
    <div data-fs03-roll="" onScroll={(e) => setRolled(e.currentTarget.scrollTop)} style={{ flex: 1, minHeight: 0, overflowY: 'auto', overflowX: 'hidden', scrollbarWidth: 'none', position: 'relative' }}>
      <div style={{ position: 'sticky', top: 0, zIndex: 2, height: BOARD.axis, background: X.well, borderBottom: `1px solid ${X.line}` }}>
        <div style={{ position: 'absolute', left: BOARD.label, right: 0, top: 0, bottom: 0 }}>
          {ticks.map((t, i) => <span key={i} style={mono({ position: 'absolute', left: `${t.x * 100}%`, top: 0, height: '100%', display: 'flex', alignItems: 'center', gap: SP[6], transform: many || i === 0 ? 'none' : i === 6 ? 'translateX(-100%)' : 'translateX(-50%)', padding: many ? `0 0 0 ${i ? SP[8] : 0}` : i === 6 ? `0 ${SP[10]} 0 0` : 0, color: X.silver, whiteSpace: 'nowrap' })}>{t.text}</span>)}
        </div>
      </div>
      <div style={{ position: 'relative', height: lanes.length * laneH }}>
        <div aria-hidden="true" style={{ position: 'absolute', left: BOARD.label, right: 0, top: 0, bottom: 0 }}>{ticks.slice(1, many ? undefined : 6).map((t) => <span key={t.x} style={{ position: 'absolute', left: `${t.x * 100}%`, top: 0, bottom: 0, width: '1px', background: many ? X.bar : X.scrim }} />)}</div>
        {lanes.map((g, li) => (
          <div key={g} role="group" aria-label={`${g} ${shown.filter((r) => r.cam.gu === g).length}명`} style={{ position: 'absolute', left: 0, right: 0, top: li * laneH, height: laneH, boxSizing: 'border-box', borderBottom: `1px solid ${X.line}`, display: 'flex' }}>
            <div style={{ flex: 'none', width: BOARD.label, padding: `${SP[10]} 0 0 ${SP[16]}`, boxSizing: 'border-box' }}><div style={{ ...TYPE.label1, fontWeight: W.semibold, color: X.ink }}>{g}</div>{noCount ? null : <div style={mono({ color: X.silver })}>{String(shown.filter((r) => r.cam.gu === g).length).padStart(2, '0')}</div>}</div>
            <div style={{ flex: 1, position: 'relative' }}>
              {Array.from({ length: slots }, (_, k) => cells[`${g}|${k}`]).map((list, k) => {
                if (!list) return null;
                const at = Math.max(0, list.indexOf(who)), r = list[at], on = r === who, same = alike.includes(r), ratio = ratioOf(r.person), fav = isFav(r);
                return (
                  <button key={k} type="button" className="pds-focus" {...(on ? { 'data-fs03-on': '' } : null)} data-fs03-shot={r.id} tabIndex={on ? 0 : -1} aria-pressed={on} aria-label={`${fsName(r)}${list.length > 1 ? ` · 이 칸에 ${list.length}명` : ''}${fav ? ' · 관심 후보' : ''}`} title={`${r.time} ${r.cam.name}`}
                    onClick={() => { rollTo.current = false; setPicked((on ? list[(at + 1) % list.length] : r).id); }}
                    style={{ position: 'absolute', top: '9px', left: `${(k / slots) * 100}%`, width: `${100 / slots}%`, height: shotH, display: 'flex', justifyContent: 'center', padding: 0, border: 'none', background: 'transparent', cursor: 'pointer', zIndex: on ? 1 : 0 }}>
                    {/* 사진은 비율대로 좁아도 누르는 자리는 시간 칸 전체 폭(좁은 사진 19.5px 는 누르기 어려움) */}
                    <span style={{ flex: 'none', position: 'relative', height: '100%', aspectRatio: `${ratio}`, background: X.well }}>
                    <Fs04Photo person={r.person} src={photoOf(r.person)} label="" dim={trace && !same ? 0.28 : 1} />
                    {on || fav ? <span aria-hidden="true" style={{ position: 'absolute', inset: 0, ...(on ? { outline: `3px solid ${X.ink}` } : { border: `2px solid ${X.mark}` }) }} /> : null}
                    {list.length > 1 ? <span style={mono({ position: 'absolute', right: 0, bottom: 0, padding: `0 ${SP[4]}`, background: X.paperInk, color: X.ink })}>{on ? `${at + 1}/${list.length}` : `+${list.length - 1}`}</span> : null}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
        {trace && alike.length > 1 ? (
          <svg aria-hidden="true" width="100%" height={lanes.length * laneH} style={{ position: 'absolute', left: BOARD.label, top: 0, width: `calc(100% - ${BOARD.label}px)`, pointerEvents: 'none', zIndex: 1 }}>
            {alike.map(spot).map((p, i, all) => <g key={i}>{i ? <line x1={all[i - 1].x} y1={all[i - 1].y} x2={p.x} y2={p.y} stroke={X.mark} strokeWidth="1.5" /> : null}<circle cx={p.x} cy={p.y} r="4" fill={X.mark} /></g>)}
          </svg>
        ) : null}
      </div>
    </div>
    {tall ? (
      <button type="button" className="pds-focus" onClick={() => rootRef.current?.querySelector('[data-fs03-roll]')?.scrollTo({ top: hidden.length ? rolled + BOARD.h - MORE : 0, behavior: 'smooth' })} style={{ flex: 'none', height: MORE, display: 'flex', alignItems: 'center', gap: SP[10], padding: `0 ${SP[16]}`, border: 'none', borderTop: `1px solid ${X.line}`, background: X.face, cursor: 'pointer', fontFamily: T.font, ...TYPE.label2, color: X.silver, textAlign: 'left' }}>
        <span style={{ fontWeight: W.semibold, color: X.ink }}>{hidden.length ? `아래에 ${hidden.length}곳 더` : '맨 위로'}</span>
        {hidden.length && !noCount ? <span style={{ minWidth: 0, ...cut }}>{hidden.map((g) => [g, tally.gu[g] ?? 0]).sort((a, b) => b[1] - a[1]).map(([g, n]) => `${g} ${n}`).join(' · ')}</span> : null}
      </button>
    ) : null}
    </>
  );
  // 관심 후보 — 판 아래에 늘 붙어 있는 줄(따로 여는 페이지가 없음).
  const tray = (
    <section aria-label={`관심 후보 ${favs.length}명`} style={{ flex: 'none', height: 112, display: 'flex', alignItems: 'center', gap: SP[16], padding: `0 ${SP[16]}`, boxSizing: 'border-box', borderTop: `1px solid ${X.line}`, background: X.base }}>
      <div style={{ flex: 'none', width: 92 }}><div style={{ ...TYPE.label1, fontWeight: W.semibold, color: X.ink }}>관심 후보</div><div style={{ ...X.lg, ...X.mono, color: favs.length ? X.mark : X.silver }}>{String(favs.length).padStart(2, '0')}</div></div>
      <div style={{ flex: 1, minWidth: 0, display: 'flex', gap: SP[8], overflowX: 'auto', scrollbarWidth: 'thin', scrollbarColor: `${X.bar} transparent` }}>
        {favs.length ? favs.map((r) => <button key={r.id} type="button" className="pds-focus" aria-label={`${fsName(r)} 보기`} onClick={() => { setTable(false); go(r); }} style={{ flex: 'none', height: 88, display: 'flex', gap: SP[8], padding: 0, paddingRight: SP[10], border: 'none', background: X.face, cursor: 'pointer', fontFamily: T.font, textAlign: 'left' }}><span style={{ height: '100%', aspectRatio: `${ratioOf(r.person)}` }}><Fs04Photo person={r.person} src={photoOf(r.person)} label="" /></span><span style={{ paddingTop: SP[10] }}><span style={mono({ display: 'block', color: X.ink })}>{r.time}</span><span style={{ display: 'block', ...TYPE.caption1, color: X.silver }}>{r.cam.gu}</span></span></button>)
          : <span style={{ ...TYPE.label1, color: X.silver }}>기록지에서 「관심 추가」를 누르거나 B 키를 누르면 여기에 놓입니다. 조건을 바꿔도 남습니다.</span>}
      </div>
      {favs.length ? <Button size="default" onClick={() => setTable(!table)} ariaPressed={table} style={X.outline}>{table ? '판으로' : '대조표'}</Button> : null}
    </section>
  );
  // 대조표 — 관심 후보를 세로 칸으로 세우고 항목을 가로줄로 맞춥니다.
  const rowsOf = [['시각', (r) => <span style={{ ...(colW < 160 ? { ...TYPE.title3, fontWeight: W.light } : X.lg), color: X.ink }}>{r.time}</span>], ['날짜', (r) => <span style={mono({ ...TYPE.label1, color: X.ink })}>{r.date}</span>], ['장소', (r) => fsPlace(r)], ['상의', (r) => <><FsSwatch name={r.person.up} square inside={r.person.up === '검정' ? X.silver : null} />{r.person.up} {r.person.sleeve}</>], ['하의', (r) => <><FsSwatch name={r.person.lo} square inside={r.person.lo === '검정' ? X.silver : null} />{r.person.lo} {r.person.kind}</>], ['카메라', (r) => <span title={r.cam.name} style={cut}>{r.cam.name}</span>], ['관리번호', (r) => <span style={mono({ minWidth: 0, padding: `${SP[6]} 0`, overflowWrap: 'anywhere', color: X.silver })}>{r.cam.id}</span>]];
  //   사람이 늘면 칸을 좁혀 한 판에 담고, 그래도 넘치면 항목 이름 칸은 왼쪽에 붙어 있습니다.
  const colW = Math.max(136, Math.min(184, Math.floor((BOARD.w - 32 - 72) / Math.max(1, favs.length)))), standH = Math.min(344, (colW - 12) * 2), stick = { position: 'sticky', left: `calc(-1 * ${SP[16]})`, zIndex: 1, background: X.well };   // 안 여백만큼 더 붙여 왼쪽 틈으로 사진이 비치지 않게
  const compare = (
    <div style={{ flex: 1, minHeight: 0, overflow: 'auto', scrollbarWidth: 'thin', scrollbarColor: `${X.bar} transparent`, padding: `${SP[20]} ${SP[16]}` }}>
      <div style={{ position: 'sticky', left: 0, display: 'flex', alignItems: 'baseline', gap: SP[16], marginBottom: SP[20] }}><span style={{ ...X.lg, color: X.silver }}>관심 후보 대조표</span><span style={{ ...TYPE.label1, color: X.silver }}>같은 항목이 한 줄에 놓입니다</span><span style={{ marginLeft: 'auto' }}><FsKeyHint keys={`[Esc]`} label="판으로" {...X.hint} /></span></div>
      {favs.length === 0 ? <div style={{ ...TYPE.body1, color: X.silver }}>담아 둔 사람이 없습니다.</div> : (
        <div role="table" aria-label="관심 후보 대조표" style={{ width: 'max-content', minWidth: '100%' }}>
          <div role="row" style={{ display: 'flex' }}><span role="columnheader" style={{ flex: 'none', width: 72, ...stick }} />{favs.map((r, i) => <div key={r.id} role="columnheader" style={{ flex: 'none', width: colW, paddingRight: SP[12], boxSizing: 'border-box' }}><div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: SP[28] }}><span style={mono({ color: X.silver })}>/{String(i + 1).padStart(2, '0')}</span><button type="button" className="pds-focus" aria-label={`${r.time} 관심 해제`} onClick={() => toggleFav(r)} style={{ height: SP[24], padding: 0, border: 'none', background: 'transparent', cursor: 'pointer', fontFamily: T.font, ...TYPE.label2, color: X.silver }}>빼기</button></div><span style={{ display: 'block', height: standH, aspectRatio: `${ratioOf(r.person)}` }}><Fs04Photo person={r.person} src={photoOf(r.person)} label={`대표 사진 — ${fsName(r)}`} /></span></div>)}</div>
          {rowsOf.map(([label, get]) => <div key={label} role="row" style={{ display: 'flex', alignItems: 'stretch', minHeight: label === '시각' ? SP[56] : SP[36], borderTop: `1px solid ${X.line}` }}><span role="rowheader" style={{ flex: 'none', width: 72, display: 'flex', alignItems: 'center', ...stick, ...TYPE.label2, color: X.silver }}>{label}</span>{favs.map((r) => <span key={r.id} role="cell" style={{ flex: 'none', width: colW, paddingRight: SP[12], boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: SP[6], ...TYPE.label1, color: X.ink }}>{get(r)}</span>)}</div>)}
        </div>
      )}
    </div>
  );

  // ── 오른쪽 — 흰 기록지(md canvas · 잉크 글자 · index-divider-row) ────────────
  const two = who?.twoShots && photoOf(who.person, true);
  const line = (no, label, value) => <div key={label} style={{ display: 'flex', alignItems: 'center', gap: SP[12], height: SP[36], borderTop: `1px solid ${X.paperLine}`, ...TYPE.label1, color: X.paperInk }}><span style={{ flex: 'none', width: 56, color: X.graphite }}>{label}</span><span style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: SP[8], fontWeight: W.medium }}>{value}</span><span aria-hidden="true" style={mono({ flex: 'none', color: X.graphite })}>/{no}</span></div>;
  const others = who ? alike.filter((r) => r !== who) : [];
  // 같은 옷차림 — 자리에 들어가는 만큼만 놓고, 나머지는 몇 명인지 말합니다(잘린 채 두면 보이지 않는 단추가 남음).
  const nearH = two ? 52 : 72, nearW = two ? 472 : 520 - 40 - Math.ceil((who ? ratioOf(who.person) : 0.5) * 640), nearRows = two ? 1 : 5;
  const near = [];
  for (let row = 0, x = 0, i = 0; i < others.length; i += 1) {
    const w = ratioOf(others[i].person) * nearH + 4;
    if (x + w > nearW + 4) { row += 1; x = 0; }
    if (row >= nearRows) break;
    x += w; near.push(others[i]);
  }
  const rest = others.length - near.length;
  const related = !who ? null : (
    <div style={{ flex: 1, minWidth: 0, padding: two ? 0 : `${SP[16]} ${SP[20]}`, display: 'flex', flexDirection: 'column', gap: SP[8] }}>
      <div style={{ ...TYPE.label1, fontWeight: W.semibold, color: X.paperInk }}>같은 옷차림 {others.length}명{two ? <span style={{ marginLeft: SP[8], ...TYPE.label2, fontWeight: W.regular, color: X.graphite }}>같은 사람이라는 뜻은 아닙니다{rest ? ` · 외 ${rest}명은 잇기로` : ''}</span> : null}</div>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignContent: 'flex-start', gap: SP[4], maxHeight: two ? 52 : 452, overflow: 'hidden' }}>
        {near.map((r) => <button key={r.id} type="button" className="pds-focus" aria-label={`${fsName(r)} 보기`} title={r.time} onClick={() => go(r)} style={{ flex: 'none', height: two ? 52 : 72, aspectRatio: `${ratioOf(r.person)}`, padding: 0, border: 'none', background: X.paperSoft, cursor: 'pointer' }}><Fs04Photo person={r.person} src={photoOf(r.person)} label="" /></button>)}
      </div>
      {!two && rest ? <div style={{ ...TYPE.label2, color: X.graphite }}>외 {rest}명은 「같은 옷차림 잇기」로 봅니다.</div> : null}
      {!two ? <div style={{ marginTop: 'auto', ...TYPE.label2, color: X.graphite }}>옷 색 · 소매 · 하의가 같은 사람입니다. 같은 사람이라는 뜻은 아닙니다.</div> : null}
    </div>
  );
  const sheet = (
    <article aria-label="고른 사람 기록지" style={{ flex: 'none', width: 520, display: 'flex', flexDirection: 'column', background: X.paper, color: X.paperInk, '--pintel-focus-color': X.graphite }}>
      {!who ? <div style={{ flex: 1, display: 'flex', alignItems: 'center', padding: SP[40], ...X.lg, color: X.silver }}>고른 사람이 없습니다</div> : (
        <>
          <div style={{ ...(two ? { flex: 'none', height: 520 } : { flex: 1, minHeight: 0 }), display: 'flex', background: X.paperSoft }}>
            {[false, true].filter((alt) => !alt || two).map((alt) => <span key={String(alt)} style={{ flex: 'none', height: '100%', aspectRatio: `${ratioOf(who.person)}` }}><Fs04Photo person={who.person} src={photoOf(who.person, alt)} label={alt ? '다른 사진' : '대표 사진'} /></span>)}
            {two ? null : related}
          </div>
          <div style={{ ...(two ? { flex: 1, minHeight: 0 } : { flex: 'none' }), display: 'flex', flexDirection: 'column', padding: `${SP[18]} ${SP[24]} ${SP[20]}`, boxSizing: 'border-box' }}>
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: SP[16] }}><span style={{ ...X.xl, color: X.paperInk }}>{who.time}</span><span style={mono({ color: X.graphite })}>{who.date} · {String(order + 1).padStart(3, '0')}{noCount ? '' : `/${String(shown.length).padStart(3, '0')}`}</span></div>
            {line('01', '장소', fsPlace(who))}
            {line('02', '상의', <><FsSwatch name={who.person.up} square />{who.person.up} {who.person.sleeve}</>)}
            {line('03', '하의', <><FsSwatch name={who.person.lo} square />{who.person.lo} {who.person.kind}</>)}
            {line('04', '카메라', <span title={who.cam.name} style={cut}>{who.cam.name}</span>)}
            {line('05', '관리번호', <span style={X.mono}>{who.cam.id}</span>)}
            <div style={{ borderTop: `1px solid ${X.paperLine}`, paddingTop: SP[12], display: 'flex', flex: 1, minHeight: SP[4] }}>{two ? related : null}</div>
            <div style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: SP[8] }}>
              <Button size="lg" ariaPressed={isFav(who)} onClick={() => toggleFav(who)} style={X.paperPrimary}>{isFav(who) ? '관심 해제' : '관심 추가'}<span style={X.mono}>[B]</span></Button>
              <Button size="lg" ariaPressed={trace} disabled={others.length === 0} onClick={() => setTrace(!trace)} style={X.paperOutline}>{trace ? '잇기 끄기' : '같은 옷차림 잇기'}<span style={X.mono}>[L]</span></Button>
            </div>
          </div>
        </>
      )}
    </article>
  );

  // ── 머리 — 지금 조건을 한 문장으로 읽어 줍니다(md 의 은색 큰 선언문) ──────────────
  const white = (t) => <span style={{ color: X.ink }}>{t}</span>;
  return (
    <div ref={rootRef} onKeyDown={onKeys} style={{ ...LAYOUT.frame, '--pintel-focus-color': X.silver, display: 'flex', flexDirection: 'column', background: X.base, border: `1px solid ${X.line}`, borderRadius: R[10], overflow: 'hidden', fontFamily: T.font, color: X.ink }}>
      <PrevaxTitleBar datetime="2026.12.15 09:12:40" />
      <header style={{ flex: 'none', height: 84, display: 'flex', alignItems: 'center', gap: SP[24], padding: `0 ${SP[20]}`, boxSizing: 'border-box', borderBottom: `1px solid ${X.line}` }}>
        <h1 style={{ flex: 1, minWidth: 0, margin: 0, padding: `${SP[4]} 0`, ...X.lg, color: X.silver, ...cut }}>{white(`${fsDateText(when)} ${fsClock(when)}`)}, {white(fsWhereText({ districts: gus, cams: [] }))}에서 {white(fsOutfitText(outfit))} {noCount ? <span style={{ color: X.error }}>건수 확인 실패</span> : { loading: '찾는 중', down: <span style={{ color: X.error }}>확인할 수 없음</span> }[state] ?? <>{white(fsComma(shown.length))}명</>}</h1>
        {noCount ? <Button size="default" onClick={() => setRecount(true)} style={X.outline}>건수 다시 확인</Button> : null}
        <label style={{ flex: 'none', width: 400, height: SP[40], display: 'flex', alignItems: 'center', gap: SP[10], borderBottom: `1px solid ${X.silver}` }}>
          <span aria-hidden="true" style={mono({ color: X.silver })}>[/]</span>
          <input data-fs03-say="" className="pds-focus pds-ph" aria-label="문장으로 찾기" placeholder="어제 오후 3시경 해운대구 흰색 반팔" value={sentence} onChange={(e) => { setSentence(e.target.value); setSaid(null); }} onKeyDown={(e) => { if (e.nativeEvent.isComposing) return; if (e.key === 'Enter') { e.preventDefault(); readSentence(); } else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (sentence) { setSentence(''); setSaid(null); } else e.currentTarget.blur(); } }} autoComplete="off" spellCheck={false} style={{ flex: 1, minWidth: 0, height: SP[32], padding: `0 ${SP[8]}`, border: 'none', outline: 'none', background: 'transparent', color: X.ink, '--pds-ph': X.silver, fontFamily: T.font, ...TYPE.body2 }} />
          {said ? <span role="status" style={{ flex: 'none', ...TYPE.label2, color: said.ok ? X.mark : X.error }}>{said.text}</span> : null}
        </label>
        <Button size="default" onClick={reset} disabled={!narrowed && when === FS_WHEN} style={X.outline}>처음 조건으로</Button>
      </header>
      <div style={{ flex: 1, minHeight: 0, display: 'flex' }}>
        {facets}
        <main style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', background: X.well }}>
          {state === 'partial' ? <div role="status" style={{ flex: 'none', height: SP[36], display: 'flex', alignItems: 'center', gap: SP[10], padding: `0 ${SP[16]}`, background: X.silver, color: X.paperInk, ...TYPE.label1 }}><b style={{ fontWeight: W.semibold }}>이 시간대는 분석이 끝나지 않았습니다</b>지금까지 분석된 사람만 보입니다. 없는 사람을 「없다」고 볼 수 없습니다.</div> : null}
          {table ? compare : board}
          {tray}
          <div style={{ flex: 'none', height: SP[36], display: 'flex', alignItems: 'center', gap: SP[20], padding: `0 ${SP[16]}`, borderTop: `1px solid ${X.line}`, background: X.base }}><FsKeyHint keys={`[←→]`} label={trace ? '같은 옷차림 앞 · 뒤' : '시간 앞 · 뒤'} {...X.hint} /><FsKeyHint keys={`[↑↓]`} label="다른 장소" {...X.hint} /><FsKeyHint keys={`[B]`} label="관심" {...X.hint} /><FsKeyHint keys={`[L]`} label="같은 옷차림 잇기" {...X.hint} /><FsKeyHint keys={`[/]`} label="문장으로 찾기" {...X.hint} /></div>
        </main>
        {sheet}
      </div>
    </div>
  );
}
