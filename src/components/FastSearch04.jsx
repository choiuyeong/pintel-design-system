import { useEffect, useRef, useState } from 'react';
import { PrevaxTitleBar } from './Library';
import { FsFigure, FsGlyph } from './FastSearch01';
import { FsSwatch, FsPick, FsKeyHint } from './FastSearchParts';
import { Icon } from './icons';
import { T, W, TYPE, SP, SEM, R, MO, LAYOUT } from '../data/tokens';
import { mixHex } from '../data/contrast.js';
import { Button } from '../ds/Button.jsx';
import { Select } from '../ds/Select.jsx';
import { SearchField } from '../ds/SearchField.jsx';
import { Checkbox } from '../ds/Checkbox';
import { Slider } from '../ds/Slider.jsx';
import { Spinner } from '../ds/Loading.jsx';
import { usePhotoLoad } from './usePhotoLoad.js';
import { FS01_DISTRICTS, FS01_TOTAL, FS01_COLORS, FS01_SLEEVES, FS01_KINDS, FS01_SHEETS } from '../data/fast-search-01.js';
import { FS_TODAY, FS_PAGE, FS_WHEN, FS_WHERE, FS_OUTFIT, FS_RELAX, FS_CAMS, fsDay, fsHm, fsMd, fsComma, fsFlip, fsPlace, fsName, fsClock, fsDateText, fsWhereText, fsOutfitText, fsParse, fsFind } from '../data/fast-search-find.js';

// 고속검색_04(library-fast-search-04) — 스페이스X 결. 고속검색_01 의 짜임(세 단계 입력 · 카드 격자 · 옆 상세)을 따르지 않고 새로 짠 화면입니다
//   (오너 2026-12-23 「스페이스X 형식으로 고속검색_04 하나 만들어줘」 · 「획기적으로 내가 만들던 형식에 얽메이지 않고 만들어줘」).
//   명세: docs/specs/library-fast-search-04.md · 색 · 글자 원자료: docs/brand-references/awesome-design-md/spacex.md · 목업 데이터는 _01 과 같은 src/data/fast-search-01.js · 찾기 규칙은 _02 · _03 과 함께 쓰는 src/data/fast-search-find.js.
//   장면 넷 — 창 전체를 하나씩 차지합니다(md 「띠 하나 = 창 하나 · 큰 제목 하나 · 테 알약 하나」).
//     ask 조건(큰 글자 세 줄이 곧 조건) · wall 벽(사진 50장이 틈 없이 창을 채움) · one 한 사람(사진 한 장 + 가장 큰 시각) · line 줄 세우기(관심 후보를 나란히).
//   ⚠ mcp/gen-template-code.mjs 가 0열 `function` 선언을 셉니다 — 0열 함수는 fs04Skin · Fs04Photo · 화면 본체뿐이어야 합니다.

// 값 묶음 — spacex.md 의 값은 이 한 곳. ⚠ 색 토큰 밖 값(이 화면에만).
//   md 값: canvas-night #000000 · on-primary #ffffff(정적 검정 · 흰색 토큰과 같음) · on-primary-mute/canvas-cool #f0f0fa · hairline-on-dark #3a3a3f
//     · display 80 · 60 · 48px / 굵기 700 / 줄 높이 0.95 ~ 1.25 / 자간 +0.02em · 작은 머리 글자 자간 +0.08em · 알약 모서리 · 그림자 · 그러데이션 · 강조색 없음.
//   덧낸 값(에이전트 판단 · md 에 없음): mute(보조 글자 — md 의 #f0f0fa 는 흰색과 거의 같아 단계가 안 보임 → 검정에 68% 섞음) · huge 120 · giant 160px(결과 제목 · 한 사람 장면의 시각 = display-xxl 의 1.5배 · 두 배 — 자리가 남을 때만).
//   대문자는 한국어에 없어 굵기 · 자간으로만 옮겼고, 글꼴은 PINTEL 글꼴입니다(md 의 D-DIN 은 쓰지 않음).
function fs04Skin() {
  const night = SEM.static.black, white = SEM.static.white, cool = '#f0f0fa';
  const big = (px, lh) => ({ fontSize: `${px}px`, lineHeight: lh, fontWeight: W.bold, letterSpacing: '0.02em', color: white });   // 고정폭 숫자는 쓰지 않음 — 「1」 옆이 벌어져 왼쪽 선이 어긋납니다
  return {
    night, white, cool, line: '#3a3a3f', mute: mixHex(night, cool, 0.68),
    giant: big(160, 0.95), huge: big(120, 1), xxl: big(80, 1), xl: big(60, 1.2), lg: big(48, 1.25),
    cap: { ...TYPE.caption1, letterSpacing: '0.08em', color: mixHex(night, cool, 0.68), fontVariantNumeric: 'tabular-nums' },
    // 주 단추 — 채우지 않은 흰 테 알약(button-ghost-on-dark). 한 장면에 하나.
    ghost: { '--pds-btn-ring': cool, '--pds-btn-bg': night, '--pds-btn-fg': white, '--pds-btn-bd': white, '--pds-btn-bg-hover': mixHex(night, cool, 0.16), borderRadius: R.full, padding: `0 ${SP[24]}`, fontWeight: W.bold, letterSpacing: '0.09em' },
    // 글자 단추 — 테 없음(md 는 한 띠에 단추 둘을 나란히 두지 않음 → 나머지는 글자로).
    text: { '--pds-btn-ring': cool, '--pds-btn-fg': cool, borderRadius: R.full, letterSpacing: '0.06em' },
    // 고르기 알약 — 안 고름 = 가는 테 · 고름 = 옅은 흰 면 + 검은 글자(md button-filled-cool). 주 단추(흰 테 · 안 채움)와 섞이지 않게 반대로 둡니다.
    pill: (on) => ({ height: SP[32], gap: SP[8], padding: `0 ${SP[14]}`, borderRadius: R.full, background: on ? cool : 'transparent', border: `1px solid ${on ? cool : '#3a3a3f'}`, color: on ? night : cool, fontWeight: on ? W.bold : W.medium, fontVariantNumeric: 'tabular-nums' }),
    // 글자 고르기 — 고른 것은 굵은 흰 글자 + 흰 밑줄(md link-on-dark).
    word: (on) => ({ height: SP[32], borderBottom: `2px solid ${on ? white : 'transparent'}`, borderTop: '2px solid transparent', color: on ? white : mixHex(night, cool, 0.68), ...TYPE.label1, letterSpacing: '0.06em', fontWeight: on ? W.bold : W.medium, fontVariantNumeric: 'tabular-nums' }),
    hint: { keyStyle: { color: white }, labelStyle: { letterSpacing: '0.04em', color: mixHex(night, cool, 0.68) } },
  };
}

// 사람 사진 — 시트의 한 칸을 **자르지 않고** 자리에 꽉 채웁니다(자리 비율 = 칸 비율이라 띠도 잘림도 없음). dim 이면 어둡게(md 「사진 위에 막을 덮지 말고 사진 자체를 어둡게」).
//   ⚠ 사진은 「확인 전」 자산이라 경로를 여기 적지 않습니다 — Library 등록부가 개발 서버에서만 photos 로 넘기고, 없으면 같은 옷차림의 그림(1:2)이 섭니다.
export function Fs04Photo({ person, src, dim = 1, label }) {
  const got = usePhotoLoad(src ? `${import.meta.env.BASE_URL}${src}` : null);   // 불러오는 중 = 회색 자리 · 못 불러옴 = 옷차림 그림(고속검색_01 과 같음)
  const sheet = FS01_SHEETS[person.sheet];
  const box = { display: 'block', width: '100%', height: '100%', filter: dim < 1 ? `brightness(${dim})` : 'none', transition: `filter ${MO.normal} ${MO.standard}` };
  if (got === 'loading') return <span role="img" aria-label={label && `${label} — 불러오는 중`} className="pds-skeleton" style={box} />;
  if (!src || got === 'error') return <span role="img" aria-label={label} style={{ ...box, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><FsFigure up={person.up} sleeve={person.sleeve} lo={person.lo} kind={person.kind} height="92%" /></span>;
  return <span role="img" aria-label={label} style={{ ...box, backgroundImage: `url(${import.meta.env.BASE_URL}${src})`, backgroundRepeat: 'no-repeat', backgroundSize: `${sheet.cols * 100}% ${sheet.rows * 100}%`, backgroundPosition: `${(person.col / (sheet.cols - 1)) * 100}% ${(person.row / (sheet.rows - 1)) * 100}%` }} />;
}

export default function PrevaxFastSearch04Screen({ state = 'ok', start = 'wall', photos = null } = {}) {
  const X = fs04Skin();
  // ── 도우미 ─────────────────────────────────────────────
  const photoOf = (p, alt = false) => photos?.[p.sheet]?.[alt ? 'alt' : 'main'] ?? null;
  const ratioOf = (p) => (photoOf(p) ? FS01_SHEETS[p.sheet].cellW / FS01_SHEETS[p.sheet].cellH : 0.5);
  const sum = (list) => list.reduce((a, b) => a + b, 0);
  const cut = { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' };

  // ── 상태 ───────────────────────────────────────────────
  const [scene, setScene] = useState({ when: 'ask', where: 'ask', outfit: 'ask', one: 'one', line: 'line' }[start] ?? 'wall');
  const [line, setLine] = useState(Math.max(0, ['when', 'where', 'outfit'].indexOf(start)));   // 조건 장면에서 펼친 줄
  const [when, setWhen] = useState(FS_WHEN);
  const [where, setWhere] = useState(FS_WHERE);
  const [outfit, setOutfit] = useState(FS_OUTFIT);
  const [relax, setRelax] = useState(FS_RELAX);
  const [sort, setSort] = useState('new');
  const [page, setPage] = useState(0);
  const [at, setAt] = useState(0);                 // 벽 · 한 사람 장면에서 지금 사람(이 쪽 안의 번호)
  const [live, setLive] = useState(null);          // 벽에서 가리키거나 초점이 간 사람
  const [beam, setBeam] = useState(null);          // 비추기 — 이 색 상의만 밝게
  const [saved, setSaved] = useState(null);        // 관심 후보(기록 통째 · 재검색해도 유지) · null = 아직 손대지 않음
  const [counted, setCounted] = useState(false);
  const [sentence, setSentence] = useState('');
  const [said, setSaid] = useState(null);          // 문장 읽기 알림 { ok, text }
  const [camQ, setCamQ] = useState('');
  const rootRef = useRef(null);

  // ── 언제 · 어디서 · 어떤 옷 ───────────────────────────
  const { days, everywhere, camCount, dressed, looks, wanted, records, relaxes, total, placeOf, whenError, lookError } = fsFind({ when, where, outfit, relax, state });
  const setTime = (patch) => setWhen((w) => ({ ...w, ...patch, approx: false }));
  const timeOpts = (now, end) => [...new Set([...Array.from({ length: 144 }, (_, i) => (i + (end ? 1 : 0)) * 10), now])].sort((a, b) => a - b).map((m) => ({ value: String(m), label: fsHm(m) }));
  const toggleGu = (name) => setWhere((w) => ({ districts: fsFlip(w.districts, name), cams: w.cams.filter((n) => FS_CAMS.find((c) => c.no === n)?.gu !== name) }));
  const wear = (key, v) => setOutfit((o) => ({ ...o, [key]: fsFlip(o[key], v), off: [] }));
  const blockedAsk = Boolean(whenError || lookError);
  // 큰 글자 세 줄 — 조건 장면과 벽의 제목이 같은 말을 씁니다.
  const clock = fsClock(when), dateText = fsDateText(when), whereText = fsWhereText(where), outfitText = fsOutfitText(outfit);

  // ── 결과 ──────────────────────────────────────────────
  const ordered = sort === 'new' ? records : [...records].reverse();
  const pages = Math.max(1, Math.ceil(ordered.length / FS_PAGE)), pageNow = Math.min(page, pages - 1);
  const shown = ordered.slice(pageNow * FS_PAGE, (pageNow + 1) * FS_PAGE);
  const now = Math.min(at, Math.max(0, shown.length - 1));
  const favs = saved ?? (start === 'line' ? [0, 1, 3, 6, 9].map((i) => records[i]).filter(Boolean) : []);
  const isFav = (r) => favs.some((f) => f.id === r.id);
  const toggleFav = (r) => setSaved(isFav(r) ? favs.filter((f) => f.id !== r.id) : [...favs, r]);

  // ── 장면 옮기기 ────────────────────────────────────────
  const resetWall = () => { setPage(0); setAt(0); setLive(null); setBeam(null); };
  // 조건 장면에 들어올 때의 조건을 적어 두고(asked), 「결과」로 돌아갈 때 달라졌으면 새로 찾습니다 — 앞 검색의 쪽 · 넓히기가 남거나 틀린 시간이 「결과 없음」으로 보이지 않게.
  const asking = JSON.stringify([when, where, outfit]);
  const [asked, setAsked] = useState(start === 'wall' || start === 'one' || start === 'line' ? null : asking);
  const search = () => { setRelax(FS_RELAX); setCounted(false); resetWall(); setAsked(null); setScene('wall'); };
  const ask = (i) => { setLine(i); if (asked == null) setAsked(asking); setScene('ask'); };
  const toWall = () => { if (blockedAsk) ask(whenError ? 0 : 2); else if (asked != null && asked !== asking) search(); else { setAsked(null); setScene('wall'); } };
  const restart = () => { setWhen(FS_WHEN); setWhere(FS_WHERE); setOutfit(FS_OUTFIT); setCamQ(''); setSentence(''); setSaid(null); setLine(0); setAsked('new'); setScene('ask'); };
  const turn = (n) => { setPage(pageNow + n); setAt(0); setLive(null); setBeam(null); };
  const openOne = (i) => { setAt(i); setLive(null); setScene('one'); };
  const readSentence = () => {
    const text = sentence.trim();
    if (!text) { setSaid({ ok: false, text: '찾을 내용을 문장으로 입력해 주세요.' }); return; }
    const got = fsParse(text, when);
    if (!got.found.length) { setSaid({ ok: false, text: '적용 가능한 조건이 없습니다. 날짜, 장소 또는 옷차림을 입력해 주세요.' }); return; }
    setWhen(got.when);
    if (got.gus.length) setWhere({ districts: got.gus, cams: [] });
    if (got.outfit) setOutfit(got.outfit);
    setSaid({ ok: true, text: `${got.found.join(' · ')} 조건을 읽었습니다.` });
    search();
  };
  // 장면이 바뀌면 누른 것이 사라져 초점이 창 밖으로 빠집니다 — 새 장면의 첫 자리(data-fs04-first)로 옮깁니다. 처음 열 때도 같습니다(안내한 키가 바로 듣게).
  useEffect(() => {
    const el = rootRef.current?.querySelector('[data-fs04-first]');
    (el?.matches('button') ? el : el?.querySelector('button'))?.focus({ preventScroll: true });
  }, [scene, pageNow]);
  const focusTile = (i) => { setAt(i); rootRef.current?.querySelector(`[data-fs04-tile="${i}"]`)?.focus({ preventScroll: true }); };
  const onKeys = (e) => {
    const typing = Boolean(e.target.closest?.('input, [role="slider"], [role="listbox"], [role="combobox"], [aria-haspopup="listbox"]'));
    const done = () => { e.preventDefault(); e.stopPropagation(); };
    if (e.key === 'Enter' && e.ctrlKey && scene === 'ask') { done(); if (!blockedAsk) search(); return; }
    if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === '/') { done(); rootRef.current?.querySelector('input[data-fs04-say]')?.focus(); return; }
    if (scene !== 'ask' && ['1', '2', '3'].includes(e.key)) { done(); ask(Number(e.key) - 1); return; }
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (scene === 'one' && shown[now]) {
      if (step) {   // 쪽 끝에서는 다음 · 앞 쪽으로 이어집니다
        done();
        if (shown[now + step]) setAt(now + step); else if (step > 0 ? pageNow < pages - 1 : pageNow > 0) { setPage(pageNow + step); setAt(step > 0 ? 0 : FS_PAGE - 1); }
        return;
      }
      if (['b', 'B', 'ㅠ'].includes(e.key)) { done(); toggleFav(shown[now]); return; }
    }
    if (scene === 'wall' && shown.length) {   // 흰 테가 있는 사람(가리킨 사람 · 없으면 초점이 간 사람)을 기준으로 받습니다
      const cur = live != null && shown[live] ? live : now;
      if (step) { done(); if (shown[cur + step]) focusTile(cur + step); return; }
      if (['b', 'B', 'ㅠ'].includes(e.key)) { done(); toggleFav(shown[cur]); return; }
      if (e.key === 'Enter' && cur !== now && e.target.closest?.('[data-fs04-tile]')) { done(); openOne(cur); return; }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        // 위아래 — 다음 줄에서 가운데가 가장 가까운 사람(줄마다 사람 폭이 달라 칸 수로 셀 수 없음).
        const box = (el) => el.getBoundingClientRect();
        const me = box(rootRef.current.querySelector(`[data-fs04-tile="${cur}"]`)), cx = me.left + me.width / 2, down = e.key === 'ArrowDown';
        const others = [...rootRef.current.querySelectorAll('[data-fs04-tile]')].map((el) => ({ i: Number(el.dataset.fs04Tile), b: box(el) })).filter(({ b }) => (down ? b.top > me.top + 4 : b.top < me.top - 4));
        others.sort((a, b) => Math.abs(a.b.top - me.top) - Math.abs(b.b.top - me.top) || Math.abs(a.b.left + a.b.width / 2 - cx) - Math.abs(b.b.left + b.b.width / 2 - cx));
        const near = others.filter((o) => Math.abs(o.b.top - others[0].b.top) < 4)[0];
        if (near) { done(); focusTile(near.i); }
        return;
      }
    }
    if (e.key === 'Escape') {
      if (scene === 'wall' && beam) { done(); setBeam(null); } else if (scene === 'one' || scene === 'line') { done(); toWall(); }
    }
  };

  // ── 모양 부품 ──────────────────────────────────────────
  const wearing = (p, type) => [[p.up, p.sleeve], [p.lo, p.kind]].map(([c, k]) => <span key={k} style={{ display: 'inline-flex', alignItems: 'center', gap: SP[8], ...type, whiteSpace: 'nowrap' }}><FsSwatch name={c} line={SEM.line.normalStrong} />{c} {k}</span>);

  // ── 장면 1 · 조건 — 큰 글자 세 줄이 곧 조건입니다. 줄을 누르면 그 아래에 고르는 것이 펼쳐집니다. ──────
  const hours = <div style={{ position: 'relative', height: SP[16] }}>{[0, 3, 6, 9, 12, 15, 18, 21, 24].map((h) => <span key={h} style={{ position: 'absolute', left: `${(h / 24) * 100}%`, transform: h === 0 ? 'none' : h === 24 ? 'translateX(-100%)' : 'translateX(-50%)', ...X.cap }}>{String(h).padStart(2, '0')}</span>)}</div>;
  const rowOf = (label, children) => <div role="group" aria-label={label} style={{ display: 'flex', gap: SP[8] }}><span style={{ ...X.cap, flex: 'none', width: SP[64], lineHeight: SP[32] }}>{label}</span><div style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: SP[8], flexWrap: 'wrap' }}>{children}</div></div>;
  const camHits = camQ.trim() ? FS_CAMS.filter((c) => [c.name, c.gu, c.id].some((t) => t.includes(camQ.trim())) || String(c.no) === camQ.trim()) : FS_CAMS.filter((c) => where.cams.includes(c.no));
  const editors = scene !== 'ask' ? [] : [
    <>
      {rowOf('날짜', <>
        <FsPick on={when.mode === 'day' && when.date === FS_TODAY} onClick={() => setWhen((w) => ({ ...w, mode: 'day', date: FS_TODAY }))} look={X.pill}>오늘</FsPick>
        <FsPick on={when.mode === 'day' && when.date === fsDay(FS_TODAY, -1)} onClick={() => setWhen((w) => ({ ...w, mode: 'day', date: fsDay(FS_TODAY, -1) }))} look={X.pill}>어제</FsPick>
        {[3, 5, 7].map((n) => <FsPick key={`r${n}`} on={when.mode === 'range' && when.end === FS_TODAY && days.length === n} onClick={() => setWhen((w) => ({ ...w, mode: 'range', end: FS_TODAY, start: fsDay(FS_TODAY, 1 - n) }))} look={X.pill}>{`최근 ${n}일`}</FsPick>)}
        {when.mode === 'day' ? <>
          <Button variant="ghost" size="sm" style={X.text} onClick={() => setWhen((w) => ({ ...w, date: fsDay(w.date, -1) }))}>전날</Button>
          <Button variant="ghost" size="sm" style={X.text} disabled={when.date >= FS_TODAY} onClick={() => setWhen((w) => ({ ...w, date: fsDay(w.date, 1) }))}>다음 날</Button>
        </> : <span style={{ display: 'inline-flex', gap: SP[20], marginLeft: SP[16] }}>
          <FsPick on={when.kind === 'cont'} onClick={() => setWhen((w) => ({ ...w, kind: 'cont' }))} look={X.word}>처음부터 끝까지 이어서</FsPick>
          <FsPick on={when.kind === 'daily'} onClick={() => setWhen((w) => ({ ...w, kind: 'daily' }))} look={X.word}>날마다 같은 시간대</FsPick>
        </span>}
      </>)}
      {rowOf('시간', <>
        {[['하루 전체', 0, 1440], ['오전', 0, 720], ['오후', 720, 1080], ['밤', 1080, 1440]].map(([t, a, b]) => <FsPick key={t} on={when.from === a && when.to === b} onClick={() => setTime({ from: a, to: b })} look={X.pill}>{t}</FsPick>)}
        <Select width={104} ariaLabel="시작 시각" value={String(when.from)} options={timeOpts(when.from, false)} onChange={(v) => setTime({ from: Number(v) })} />
        <span style={{ ...TYPE.label2, color: X.mute }}>부터</span>
        <Select width={104} ariaLabel="종료 시각" value={String(when.to)} options={timeOpts(when.to, true)} onChange={(v) => setTime({ to: Number(v) })} />
        <span style={{ ...TYPE.label2, color: X.mute }}>까지{when.approx ? ' · 양 끝 포함' : ''}</span>
      </>)}
      <div style={{ paddingTop: SP[4] }}>
        <Slider status="neutral" value={[when.from, when.to]} min={0} max={1440} step={10} onChange={([a, b]) => setTime({ from: Math.min(a, 1430), to: Math.max(b, 10) })} ariaLabel="검색 시간대" />
        {hours}
      </div>
    </>,
    <>
      {rowOf('구·군', <>
        <FsPick on={everywhere} onClick={() => setWhere(FS_WHERE)} look={X.pill}>{`전체 ${fsComma(FS01_TOTAL)}`}</FsPick>
        {FS01_DISTRICTS.map((d) => <FsPick key={d.name} on={where.districts.includes(d.name)} onClick={() => toggleGu(d.name)} look={X.pill}>{d.name}<span style={{ fontWeight: W.regular }}>{fsComma(d.count)}</span></FsPick>)}
      </>)}
      {rowOf('카메라', <div style={{ width: 460 }}><SearchField size="sm" value={camQ} onChange={setCamQ} placeholder="카메라 한 대씩 고르기 — 시설명칭 · 관리번호 · 연번" ariaLabel="카메라 검색" /></div>)}
      {camHits.length ? (
        <div style={{ maxHeight: 168, overflowY: 'auto', display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', columnGap: SP[24], paddingLeft: 72 }}>
          {camHits.slice(0, 40).map((c) => (
            <div key={c.no} style={{ minWidth: 0, overflow: 'hidden', padding: `${SP[6]} ${SP[4]}` }}>
              <Checkbox checked={where.districts.includes(c.gu) || where.cams.includes(c.no)} disabled={where.districts.includes(c.gu)} size={16} onChange={() => setWhere((w) => ({ ...w, cams: fsFlip(w.cams, c.no) }))}>
                <span title={c.name} style={{ display: 'block', width: 440, ...TYPE.label2, color: X.cool, ...cut }}>{c.name} <span style={{ color: X.mute }}>{c.gu} · {fsComma(c.no)}</span></span>
              </Checkbox>
            </div>
          ))}
        </div>
      ) : camQ.trim() ? <div style={{ ...TYPE.label2, color: X.mute, paddingLeft: 72 }}>맞는 카메라가 없습니다(목록은 구·군마다 앞 12대 표본).</div> : null}
    </>,
    <>
      {rowOf('상의', FS01_COLORS.map((c) => <FsPick key={c.name} on={outfit.up.includes(c.name)} onClick={() => wear('up', c.name)} look={X.pill}><FsSwatch name={c.name} line={SEM.line.normalStrong} />{c.name}</FsPick>))}
      {rowOf('소매', FS01_SLEEVES.map((v) => <FsPick key={v} on={outfit.sleeve.includes(v)} onClick={() => wear('sleeve', v)} look={X.pill}>{v}</FsPick>))}
      {rowOf('하의', FS01_COLORS.map((c) => <FsPick key={c.name} on={outfit.lo.includes(c.name)} onClick={() => wear('lo', c.name)} look={X.pill}><FsSwatch name={c.name} line={SEM.line.normalStrong} />{c.name}</FsPick>))}
      {rowOf('종류', FS01_KINDS.map((v) => <FsPick key={v} on={outfit.kind.includes(v)} onClick={() => wear('kind', v)} look={X.pill}>{v}</FsPick>))}
    </>,
  ];
  const LINES = [['언제', `${dateText}  ${clock}`, whenError], ['어디서', whereText, null], ['어떤 옷', outfitText, lookError]];
  const figureH = looks.length <= 1 ? 640 : looks.length === 2 ? 480 : looks.length <= 4 ? 340 : 200;
  const askScene = scene !== 'ask' ? null : (
    <div style={{ flex: 1, minHeight: 0, display: 'flex', padding: `0 ${SP[48]}` }}>
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: SP[36] }}>
        {LINES.map(([name, text, error], i) => {
          const on = i === line;
          return (
            <div key={name}>
              <button type="button" className="pds-focus" aria-expanded={on} aria-label={`${i + 1}단계 ${name} — ${text}`} {...(on ? { 'data-fs04-first': '' } : null)} onClick={() => setLine(i)} style={{ display: 'block', maxWidth: '100%', padding: 0, border: 'none', background: 'transparent', cursor: 'pointer', fontFamily: T.font, textAlign: 'left' }}>
                <span style={{ display: 'block', ...X.cap, color: on ? X.white : X.mute, fontWeight: on ? W.bold : W.regular }}>{name}</span>
                <span style={{ display: 'block', ...X.xl, color: on ? X.white : X.mute, transition: `color ${MO.normal} ${MO.standard}`, ...cut }}>{text}</span>
              </button>
              {error ? <div role="alert" style={{ ...TYPE.label1, color: T.error, marginTop: SP[4] }}>{error}</div> : null}
              {on ? <div style={{ display: 'flex', flexDirection: 'column', gap: SP[14], marginTop: SP[20], maxWidth: 1160 }}>{editors[i]}</div> : null}
            </div>
          );
        })}
        <div style={{ display: 'flex', alignItems: 'center', gap: SP[20], marginTop: SP[12] }}>
          <Button size="lg" disabled={blockedAsk} onClick={search} style={X.ghost}>사람 찾기</Button>
          <FsKeyHint keys="Ctrl + ↵" label="찾기" {...X.hint} />
          <Button variant="ghost" size="lg" onClick={restart} style={X.text}>처음부터</Button>
        </div>
      </div>
      {/* 찾을 사람 — 고른 옷을 입혀 세웁니다. 여러 벌이면 모두 세우고, 누르면 그 옷차림을 뺍니다. */}
      <div style={{ flex: 'none', width: 560, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: SP[20] }}>
        <div role="group" aria-label="찾을 옷차림" style={{ maxHeight: 760, overflowY: 'auto', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: SP[20] }}>
          {(looks.length ? looks.slice(0, 12) : [{ key: 'any', up: null, sleeve: null, lo: null, kind: null }]).map((v) => {
            const off = outfit.off.includes(v.key);
            const figure = <FsFigure up={v.up} sleeve={v.sleeve} lo={v.lo} kind={v.kind} height={figureH} />;
            return looks.length < 2 ? <span key={v.key} style={{ opacity: dressed ? 1 : 0.45, transition: `opacity ${MO.normal} ${MO.standard}` }}>{figure}</span>
              : <button key={v.key} type="button" className="pds-focus" aria-pressed={!off} title={off ? '다시 찾기' : '이 옷차림 빼기'} onClick={() => setOutfit((o) => ({ ...o, off: fsFlip(o.off, v.key) }))} style={{ padding: 0, border: 'none', background: 'transparent', cursor: 'pointer', opacity: off ? 0.25 : 1, transition: `opacity ${MO.normal} ${MO.standard}` }}>{figure}</button>;
          })}
        </div>
        <span style={{ ...X.cap, textAlign: 'center' }}>{!dressed ? '옷차림을 고르지 않으면 모든 사람' : looks.length < 2 ? '이 옷차림을 찾습니다' : `${wanted.length} / ${looks.length}벌 — 누르면 뺍니다`}</span>
      </div>
    </div>
  );

  // ── 장면 2 · 벽 — 사람 사진을 자르지 않고 틈 없이 이어 붙여 창을 채웁니다 ──────────────
  //   줄 높이는 사진 비율의 합으로 정합니다(신문 짜임) — 첫 줄 앞자리는 제목이 쓰고, 나머지 줄은 창 폭에 꼭 맞습니다.
  const WALL = { w: LAYOUT.designWidth - 2, h: 908, cap: 22, title: 900, max: 640 };
  const ratios = shown.map((r) => ratioOf(r.person)), units = sum(ratios) || 1;
  const fit = [1, 2, 3, 4, 5, 6].map((n) => ({ n, h: Math.min((n * WALL.w - WALL.title) / units, WALL.h / n - WALL.cap, WALL.max) })).sort((a, b) => b.h - a.h)[0];
  const rows = [];
  for (let k = fit.n - 1, end = shown.length; k >= 0; k -= 1) {
    let from = end, u = 0;
    while (from > 0 && (k === 0 || u + ratios[from - 1] / 2 < WALL.w / fit.h)) { from -= 1; u += ratios[from]; }
    rows.unshift({ from, to: end, h: k === 0 ? Math.min(fit.h, (WALL.w - WALL.title) / (u || 1)) : Math.min(fit.h * 1.05, WALL.w / (u || 1)) });
    end = from;
  }
  // 제목 크기 — 첫 줄 앞자리가 남는 만큼 키웁니다(사람 폭이 줄면 자리가 넓어짐). 알림(결과 없음 …)은 창 전체라 가장 크게.
  const titleW = rows[0] ? WALL.w - sum(ratios.slice(rows[0].from, rows[0].to)) * rows[0].h : WALL.w, titleH = rows[0] ? rows[0].h + WALL.cap : WALL.h;
  const titleType = titleW >= 1240 && titleH >= 280 ? X.giant : titleW >= 960 && titleH >= 240 ? X.huge : X.xxl;
  const pct = (px) => `${(px / WALL.w) * 100}%`;
  const upsHere = FS01_COLORS.map((c) => [c.name, shown.filter((r) => r.person.up === c.name).length]).filter(([, n]) => n > 0);
  const pointed = live != null ? shown[live] : null;
  const tile = (i, h) => {
    const r = shown[i], hot = live === i, fav = isFav(r);
    return (
      <button key={r.id} type="button" data-fs04-tile={i} {...(i === now ? { 'data-fs04-first': '' } : null)} tabIndex={i === now ? 0 : -1} aria-label={`${pageNow * FS_PAGE + i + 1}번째 후보 — ${fsName(r)}${fav ? ' · 관심 후보' : ''}`}
        onClick={() => openOne(i)} onMouseEnter={() => setLive(i)} onFocus={() => { setAt(i); setLive(i); }} onBlur={() => setLive((l) => (l === i ? null : l))}
        style={{ flex: 'none', width: pct(ratios[i] * h), padding: 0, border: 'none', background: X.night, cursor: 'pointer', outline: 'none', fontFamily: T.font, textAlign: 'left' }}>
        <span style={{ position: 'relative', display: 'block', width: '100%', aspectRatio: `${ratios[i]}` }}>
          <Fs04Photo person={r.person} src={photoOf(r.person)} dim={beam && r.person.up !== beam ? 0.16 : 1} label="" />
          {hot ? <span aria-hidden="true" style={{ position: 'absolute', inset: 0, border: `3px solid ${X.white}`, pointerEvents: 'none' }} /> : null}
          {fav ? <span aria-hidden="true" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: SP[4], background: X.white, pointerEvents: 'none' }} /> : null}
        </span>
        <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: WALL.cap, padding: `0 ${SP[4]}`, boxSizing: 'border-box', ...TYPE.caption2, color: hot ? X.white : X.mute, fontWeight: hot ? W.bold : W.regular, fontVariantNumeric: 'tabular-nums' }}>{r.time}{fav ? <FsGlyph name="bookmark" size={12} color={X.white} filled /> : null}</span>
      </button>
    );
  };
  // 시간 자 — 찾는 시간 전체가 창 폭이고, 흰 부분이 이 쪽에 보이는 시간대입니다. 가리킨 사람의 시각이 눈금으로 섭니다.
  const ends = shown.length ? [placeOf(shown[0]) * 100, placeOf(shown[shown.length - 1]) * 100].sort((a, b) => a - b) : [0, 0];
  const notice = { loading: ['찾는 중', '조건이 넓으면 시간이 더 걸릴 수 있습니다.'], down: ['연결 안 됨', '검색 서버에 연결할 수 없습니다. 연결 상태를 확인한 뒤 다시 조회해 주세요.'] }[state] ?? (shown.length ? null : ['결과 없음', '조건에 맞는 사람이 없습니다. 시간, 장소 또는 옷차림을 다시 확인하세요.']);
  const widen = !relaxes.length ? null : (
    <div role="group" aria-label="조건 넓히기" style={{ display: 'flex', alignItems: 'center', gap: SP[20] }}>
      <span style={X.cap}>조건 넓히기</span>
      {relaxes.map(([k, label, more]) => <FsPick key={k} on={relax[k]} onClick={() => { setRelax((x) => ({ ...x, [k]: !x[k] })); setCounted(false); resetWall(); }} look={X.word}>{label}<span style={{ fontWeight: W.regular }}>{relax[k] ? '적용 중' : `+${more}`}</span></FsPick>)}
    </div>
  );
  const wallTitle = (
    <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: SP[10], padding: `0 ${SP[48]}` }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: SP[16] }}>
        <button type="button" className="pds-focus" aria-label={`언제 조건 고치기 — ${dateText} ${clock}`} onClick={() => ask(0)} style={{ padding: 0, border: 'none', background: 'transparent', cursor: 'pointer', fontFamily: T.font, ...X.cap, color: X.white, fontWeight: W.bold }}>{dateText}</button>
        {state === 'partial' ? <span style={{ ...TYPE.label2, color: T.cautionary }}>이 시간대는 분석이 끝나지 않았습니다 — 지금까지 분석된 사람만 보입니다.</span> : null}
      </div>
      <button type="button" className="pds-focus" aria-label={`언제 조건 고치기 — ${clock}`} onClick={() => ask(0)} style={{ alignSelf: 'flex-start', padding: 0, border: 'none', background: 'transparent', cursor: 'pointer', fontFamily: T.font, textAlign: 'left', whiteSpace: 'nowrap', ...titleType }}>{notice ? notice[0] : clock}</button>
      {notice ? <div role="status" style={{ ...TYPE.body1, color: X.cool }}>{notice[1]}</div> : null}
      <div style={{ display: 'flex', alignItems: 'baseline', gap: SP[24], minWidth: 0, ...TYPE.headline1, fontWeight: W.semibold, letterSpacing: '0.02em' }}>
        {[[1, '어디서', `${whereText} ${fsComma(camCount)}대`], [2, '어떤 옷', outfitText]].map(([i, name, text]) => <button key={name} type="button" className="pds-focus" aria-label={`${name} 조건 고치기 — ${text}`} onClick={() => ask(i)} style={{ minWidth: 0, padding: 0, border: 'none', background: 'transparent', cursor: 'pointer', color: X.cool, font: 'inherit', fontFamily: T.font, letterSpacing: 'inherit', fontVariantNumeric: 'tabular-nums', ...cut }}>{text}</button>)}
      </div>
      {notice ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: SP[16], marginTop: SP[20] }}>
          {state === 'loading' ? <Spinner size={24} thickness={3} /> : null}
          {state === 'down' ? <Button size="lg" onClick={resetWall} style={X.ghost}>다시 조회</Button> : null}
          <Button size="lg" variant={state === 'down' ? 'ghost' : 'default'} onClick={() => ask(0)} style={state === 'down' ? X.text : X.ghost}>{state === 'loading' ? '검색 취소' : '조건 고치기'}</Button>
          {dressed && !['loading', 'down'].includes(state) ? widen : null}
        </div>
      ) : dressed ? widen : (
        <div role="group" aria-label="상의 색 — 고른 색 상의를 입은 사람만 밝게" style={{ display: 'flex', alignItems: 'center', gap: SP[20] }}>
          <span style={X.cap}>상의 색</span>
          {upsHere.map(([name, n]) => <FsPick key={name} on={beam === name} onClick={() => setBeam(beam === name ? null : name)} look={X.word}><FsSwatch name={name} line={SEM.line.normalStrong} />{name}<span style={{ fontWeight: W.regular }}>{n}</span></FsPick>)}
        </div>
      )}
    </div>
  );
  const wallScene = scene !== 'wall' ? null : (
    <>
      <div onMouseLeave={() => setLive(null)} style={{ flex: 1, minHeight: 0, overflowX: 'hidden', overflowY: 'auto', display: 'flex', flexDirection: 'column', justifyContent: rows.length > 1 ? 'flex-start' : 'center' }}>
        {notice ? wallTitle : rows.map((row, k) => <div key={row.from} style={{ flex: 'none', display: 'flex' }}>{k === 0 ? wallTitle : null}{shown.slice(row.from, row.to).map((_, j) => tile(row.from + j, row.h))}</div>)}
      </div>
      <div style={{ flex: 'none', height: SP[64], position: 'relative', display: 'flex', alignItems: 'center', gap: SP[24], padding: `0 ${SP[48]}`, boxSizing: 'border-box' }}>
        <span aria-hidden="true" style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 2, background: X.line }}>
          <span style={{ position: 'absolute', left: `${ends[0]}%`, width: `${ends[1] - ends[0]}%`, top: 0, bottom: 0, background: X.white }} />
          {pointed ? <span style={{ position: 'absolute', left: `min(${placeOf(pointed) * 100}%, 100% - 3px)`, width: 3, top: 0, height: SP[12], background: X.white }} /> : null}
        </span>
        <span style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: SP[20], ...TYPE.label1, color: X.cool, fontVariantNumeric: 'tabular-nums' }}>
          {pointed ? <>
            <b style={{ flex: 'none', ...TYPE.heading1, letterSpacing: '0.02em', fontWeight: W.bold, color: X.white }}>{pointed.time}</b>
            <span style={{ flex: 'none' }}>{fsPlace(pointed)}</span>{wearing(pointed.person, TYPE.label1)}
            <span style={{ flex: 1, minWidth: 0, color: X.mute, ...cut }}>{pointed.cam.name}</span>
            <FsKeyHint keys="↵" label="크게" {...X.hint} /><FsKeyHint keys="B" label={isFav(pointed) ? '관심 해제' : '관심'} {...X.hint} />
          </> : <>
            {counted ? (state === 'countfail' ? <span style={{ color: T.error }}>전체 건수를 확인하지 못했습니다</span> : <span>전체 <b style={{ fontWeight: W.bold, color: X.white }}>{fsComma(total)}건</b></span>) : null}
            {!notice && (!counted || state === 'countfail') ? <FsPick on={false} onClick={() => setCounted(true)} look={X.word}>{counted ? '다시 확인' : '전체 건수 확인'}</FsPick> : null}
            {notice ? null : <><FsKeyHint keys="← ↑ ↓ →" label="사람 옮기기" {...X.hint} /><FsKeyHint keys="↵" label="크게" {...X.hint} /><FsKeyHint keys="B" label="관심" {...X.hint} /></>}<FsKeyHint keys="1 2 3" label="조건" {...X.hint} /><FsKeyHint keys="/" label="문장으로 찾기" {...X.hint} />
          </>}
        </span>
        {notice ? null : <>
          <FsPick on={sort === 'new'} onClick={() => { setSort('new'); resetWall(); }} look={X.word}>최신순</FsPick><FsPick on={sort === 'old'} onClick={() => { setSort('old'); resetWall(); }} look={X.word}>과거순</FsPick>
          <Button variant="ghost" size="default" disabled={pageNow === 0} onClick={() => turn(-1)} style={X.text}>앞 {FS_PAGE}명</Button>
          <Button size="default" disabled={pageNow >= pages - 1} onClick={() => turn(1)} style={X.ghost}>다음 {FS_PAGE}명</Button>
        </>}
      </div>
    </>
  );

  // ── 장면 3 · 한 사람 — 사진이 창 높이를 다 쓰고, 시각이 화면에서 가장 큰 글자입니다 ──────────
  const who = scene === 'one' ? shown[now] : null;
  const stripH = Math.min(120, WALL.w / units);
  const oneScene = scene !== 'one' ? null : !who ? <div style={{ flex: 1, display: 'flex', alignItems: 'center' }}>{wallTitle}</div> : (
    <>
      <div style={{ flex: 1, minHeight: 0, display: 'flex' }}>
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', padding: `0 ${SP[48]} ${SP[48]}` }}>
          <span style={{ ...X.cap }}>{pageNow * FS_PAGE + now + 1}번째 후보</span>
          <span style={{ ...X.giant, marginLeft: `-${SP[6]}`, marginTop: SP[12], whiteSpace: 'nowrap' }}>{who.time}</span>
          <span style={{ ...X.lg, marginTop: SP[16] }}>{fsPlace(who)} <span style={{ fontWeight: W.regular, color: X.mute }}>{who.date.replaceAll('-', '.')}</span></span>
          <span style={{ display: 'flex', gap: SP[32], marginTop: SP[32], color: X.white }}>{wearing(who.person, { ...TYPE.title3, letterSpacing: '0.02em', fontWeight: W.semibold })}</span>
          <span title={who.cam.name} style={{ ...TYPE.headline1, color: X.cool, marginTop: SP[20], ...cut }}>{who.cam.name}</span>
          <span style={{ ...TYPE.label1, color: X.mute, marginTop: SP[4], fontVariantNumeric: 'tabular-nums' }}>{who.cam.id} · 연번 {fsComma(who.cam.no)}</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: SP[20], marginTop: SP[40] }}>
            <span data-fs04-first=""><Button size="lg" ariaPressed={isFav(who)} onClick={() => toggleFav(who)} style={isFav(who) ? { ...X.ghost, '--pds-btn-bg': X.cool, '--pds-btn-fg': X.night, '--pds-btn-bg-hover': X.white } : X.ghost}><FsGlyph name="bookmark" size={16} filled={isFav(who)} />{isFav(who) ? '관심 해제' : '관심 추가'}</Button></span>
            <Button variant="ghost" size="lg" onClick={toWall} style={X.text}>결과로</Button>
            <FsKeyHint keys="B" label="관심" {...X.hint} /><FsKeyHint keys="← →" label="앞 · 뒤 사람" {...X.hint} /><FsKeyHint keys="Esc" label="결과로" {...X.hint} />
          </div>
        </div>
        {/* 같은 검출의 두 사진은 늘 나란히 — 고르는 탭이 없습니다. */}
        <div style={{ flex: 'none', height: '100%', display: 'flex' }}>
          {[false, true].filter((alt) => !alt || (who.twoShots && photoOf(who.person, true))).map((alt) => <span key={String(alt)} style={{ display: 'block', height: '100%', aspectRatio: `${ratioOf(who.person)}` }}><Fs04Photo person={who.person} src={photoOf(who.person, alt)} label={alt ? '다른 사진' : '대표 사진'} /></span>)}
        </div>
      </div>
      <div role="group" aria-label="이 쪽의 다른 사람" style={{ flex: 'none', display: 'flex', overflow: 'hidden' }}>
        {shown.map((r, i) => (
          <button key={r.id} type="button" tabIndex={-1} aria-label={`${pageNow * FS_PAGE + i + 1}번째 후보 — ${r.time}`} aria-current={i === now || undefined} onClick={() => setAt(i)} style={{ position: 'relative', flex: 'none', width: pct(ratios[i] * stripH), aspectRatio: `${ratios[i]}`, padding: 0, border: 'none', background: X.night, cursor: 'pointer' }}>
            <Fs04Photo person={r.person} src={photoOf(r.person)} dim={i === now ? 1 : 0.38} label="" />
            {isFav(r) ? <span aria-hidden="true" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: SP[4], background: X.white }} /> : null}
          </button>
        ))}
      </div>
    </>
  );

  // ── 장면 4 · 줄 세우기 — 관심 후보를 같은 키로 나란히 ───────────────────
  const colW = (r, h) => Math.max(200, ratioOf(r.person) * h);
  let standH = 680;
  while (standH > 360 && sum(favs.map((r) => colW(r, standH) + 24)) > WALL.w - 96) standH -= 10;
  const lineScene = scene !== 'line' ? null : (
    <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: `${SP[8]} 0 ${SP[24]}` }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: SP[20], padding: `0 ${SP[48]}` }}>
        <span style={X.xl}>관심 후보 {favs.length}</span>
        <span style={{ flex: 1, ...TYPE.label1, color: X.mute }}>다시 찾아도 남습니다. 창을 새로 열면 비워집니다.</span>
        {favs.length ? <Button variant="ghost" size="lg" onClick={() => setSaved([])} style={X.text}>모두 빼기</Button> : null}
        <span data-fs04-first=""><Button size="lg" onClick={toWall} style={X.ghost}>결과로</Button></span>
      </div>
      {favs.length === 0 ? <div style={{ flex: 1, display: 'flex', alignItems: 'center', padding: `0 ${SP[48]}`, ...TYPE.title3, color: X.mute }}>담아 둔 사람이 없습니다. 결과에서 B 키를 누르거나, 한 사람을 크게 보고 「관심 추가」를 누르세요.</div> : (
        <div style={{ display: 'flex', gap: SP[24], overflowX: 'auto', padding: `0 ${SP[48]}` }}>
          {favs.map((r) => (
            <div key={r.id} style={{ flex: 'none', width: colW(r, standH) }}>
              <span style={{ display: 'block', height: standH, aspectRatio: `${ratioOf(r.person)}` }}><Fs04Photo person={r.person} src={photoOf(r.person)} label={`대표 사진 — ${fsName(r)}`} /></span>
              <div style={{ ...TYPE.title2, fontWeight: W.bold, letterSpacing: '0.02em', color: X.white, marginTop: SP[12], fontVariantNumeric: 'tabular-nums' }}>{r.time}</div>
              <div style={{ ...TYPE.label1, color: X.cool, fontVariantNumeric: 'tabular-nums' }}>{fsMd(r.date)} · {fsPlace(r)}</div>
              <div title={r.cam.name} style={{ ...TYPE.label2, color: X.mute, marginTop: SP[4], ...cut }}>{r.cam.name}</div>
              <div style={{ marginTop: SP[6] }}><FsPick on={false} onClick={() => setSaved(favs.filter((f) => f.id !== r.id))} look={X.word} {...{ 'aria-label': `${r.time} 관심 해제`, 'aria-pressed': undefined }}>빼기</FsPick></div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  // ── 창 ─────────────────────────────────────────────────
  return (
    <div ref={rootRef} onKeyDown={onKeys} style={{ ...LAYOUT.frame, '--pintel-focus-color': X.cool, display: 'flex', flexDirection: 'column', background: X.night, border: `1px solid ${X.line}`, borderRadius: R[10], overflow: 'hidden', fontFamily: T.font, color: X.cool }}>
      <PrevaxTitleBar datetime="2026.12.15 09:12:40" />
      {/* 머리 — 검정 위 글자뿐(md nav-bar-overlay). 장면 셋을 오가고, 밑줄 하나짜리 칸에 문장을 써서 바로 찾습니다. */}
      <div style={{ flex: 'none', height: SP[64], display: 'flex', alignItems: 'center', gap: SP[32], padding: `0 ${SP[48]}`, boxSizing: 'border-box' }}>
        <span style={{ flex: 'none', ...TYPE.headline1, fontWeight: W.bold, letterSpacing: '0.12em', color: X.white }}>사람 찾기</span>
        <nav aria-label="장면" style={{ flex: 'none', display: 'flex', gap: SP[24] }}>
          <FsPick on={scene === 'ask'} onClick={() => ask(line)} look={X.word}>조건</FsPick>
          <FsPick on={scene === 'wall' || scene === 'one'} disabled={scene === 'ask' && blockedAsk} title={scene === 'ask' && blockedAsk ? whenError || lookError : undefined} onClick={toWall} look={X.word}>결과</FsPick>
          <FsPick on={scene === 'line'} onClick={() => setScene('line')} look={X.word}>관심 {favs.length}</FsPick>
        </nav>
        <label style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: SP[10], height: SP[36], borderBottom: `1px solid ${X.line}` }}>
          <Icon name="search" size={16} color={X.mute} />
          <input data-fs04-say="" className="pds-focus" aria-label="문장으로 찾기 — 찾을 내용" placeholder="어제 오후 3시경 해운대구 흰색 반팔 검정 바지" value={sentence} onChange={(e) => setSentence(e.target.value)} onKeyDown={(e) => { if (e.nativeEvent.isComposing) return; if (e.key === 'Enter' && !e.ctrlKey) { e.preventDefault(); readSentence(); } else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (sentence) setSentence(''); else e.currentTarget.blur(); } }} autoComplete="off" spellCheck={false} style={{ flex: 1, minWidth: 0, height: SP[32], padding: `0 ${SP[8]}`, border: 'none', outline: 'none', background: 'transparent', color: X.white, fontFamily: T.font, ...TYPE.body1, letterSpacing: '0.02em' }} />
          {said ? <span role="status" style={{ flex: 'none', ...TYPE.label2, color: said.ok ? X.cool : T.error }}>{said.text}</span> : null}
        </label>
        <Button variant="ghost" size="default" onClick={restart} style={X.text}>새 검색</Button>
      </div>
      {askScene}{wallScene}{oneScene}{lineScene}
    </div>
  );
}
