import { useState, Fragment } from 'react';
import { PrevaxTitleBar, PrevaxTabBar, gisBackdrop, gisRayBrand, GisRayKey, GisRayHint, GisRayTile, GisRayTag, GisRayGlowStripe, gisGxBrand, gisPalMono } from './Library';
import { Icon } from './icons';
import { T, W, TYPE, SP, SEM, N, ACCENT, R, MO, STATE, LAYOUT } from '../data/tokens';
import { mixHex } from '../data/contrast.js';
import { Button } from '../ds/Button.jsx';
import { Segmented } from '../ds/Segmented.jsx';
import { Select } from '../ds/Select.jsx';
import { SearchField } from '../ds/SearchField.jsx';
import { DateField } from '../ds/DateField.jsx';
import { Radio } from '../ds/Radio.jsx';
import { Checkbox } from '../ds/Checkbox';
import { Switch } from '../ds/Switch.jsx';
import { Slider } from '../ds/Slider.jsx';
import { Badge } from '../ds/Badge.jsx';
import { Notice } from '../ds/Notice.jsx';
import { Message } from '../ds/Message.jsx';
import { Spinner } from '../ds/Loading.jsx';
import { usePhotoLoad } from './usePhotoLoad.js';
import { FS01_CITY, FS01_DISTRICTS, FS01_TOTAL, FS01_COLORS, FS01_NEAR, FS01_SLEEVES, FS01_KINDS, FS01_SHEETS, FS01_PEOPLE } from '../data/fast-search-01.js';

// 고속검색_01(library-fast-search-01) · _02 처음 판(레이캐스트 결 · autoRaycast) · _03 처음 판(팔란티어 결 · autoPalantir) — 오너 시안 「고속검색 22.html」(사람 찾기 · FHD UI v0.47)에 디자인 시스템을 입힌 화면입니다.
//   명세: docs/specs/library-fast-search-01.md · 목업 데이터: src/data/fast-search-01.js · 사진: public/fastsearch(「확인 전」 · README).
//   이 파일을 따로 둔 까닭 — Library.jsx 가 2만 7천 줄을 넘어 화면 본체를 나눕니다(권한 설정 PermissionSettings.jsx 와 같은 방식).
//   ⚠ mcp/gen-template-code.mjs 가 0열 `function` 선언을 셉니다 — 0열 함수는 FsGlyph · FsFigure · FsPhoto · fsRaySkin · fsPalSkin · 화면 본체뿐이어야 하고,
//     그 밖의 도우미는 화면 함수 안에 들여 써서 둡니다.

// 공용 아이콘 세트에 없는 글리프 — 책갈피(관심 후보) 하나뿐입니다. 세트에 생기면 이 함수를 지우고 공용 Icon 으로 바꾸세요(spec §6).
export function FsGlyph({ name, size = 16, color = 'currentColor', filled = false }) {
  const d = {
    bookmark: 'M6.5 3.5h11a.75.75 0 0 1 .75.75v16.1L12 16.1l-6.25 4.25V4.25a.75.75 0 0 1 .75-.75z',
  }[name];
  if (!d) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? color : 'none'} stroke={color} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: 'none', display: 'block' }}>
      <path d={d} />
    </svg>
  );
}

// 옷차림 그림 — 뒤에서 본 사람을 **토큰 색**으로 그립니다(상의 색 · 소매 · 하의 색 · 하의 종류).
//   조건이 비어 있으면(null) 그 부분은 점선 테의 빈 면으로 그려 「상관없음」을 말합니다 — 색으로만 말하지 않게 글자 라벨은 호출부가 함께 둡니다.
//   운영 빌드에서는 사진(FsPhoto) 자리에도 이 그림이 섭니다(사진 자산이 「확인 전」이라 DEV 에서만 보임).
//   height — 숫자(px)면 그 크기로, 글자('86%')면 부모 높이를 따라갑니다(폭은 늘 높이의 절반).
export function FsFigure({ up = null, sleeve = null, lo = null, kind = null, height = 120 }) {
  const hex = (name) => FS01_COLORS.find((c) => c.name === name)?.hex ?? null;
  const skin = mixHex(ACCENT.accentOrange, N.neutral95, 0.62);
  const edge = SEM.line.normalStrong;
  const upHex = hex(up), loHex = hex(lo);
  const cloth = (c) => (c ? { fill: c, stroke: edge, strokeWidth: 0.8 } : { fill: SEM.fill.normal, stroke: SEM.label.assistive, strokeWidth: 0.8, strokeDasharray: '2 2' });
  const bare = { fill: skin, stroke: edge, strokeWidth: 0.6 };
  const long = sleeve === '긴소매', none = sleeve === '민소매';
  return (
    <svg {...(typeof height === 'number' ? { width: height / 2, height } : {})} viewBox="0 0 60 120" role="img" aria-label={`옷차림 그림 — 상의 ${up || '상관없음'} ${sleeve || ''} · 하의 ${lo || '상관없음'} ${kind || ''}`} style={{ flex: 'none', display: 'block', ...(typeof height === 'number' ? null : { height, aspectRatio: '1 / 2' }) }}>
      {/* 다리 · 신발 */}
      {kind === '치마' ? (
        <>
          <rect x="21.5" y="84" width="7" height="25" rx="2.5" {...bare} />
          <rect x="31.5" y="84" width="7" height="25" rx="2.5" {...bare} />
          <path d="M18.5 60h23l5.5 28h-34z" {...cloth(loHex)} />
        </>
      ) : (
        <path d="M18 60h24v48h-10.5l-1.5-34-1.5 34H18z" {...cloth(loHex)} />
      )}
      <rect x="18" y="108" width="11" height="5" rx="2" fill={N.neutral30} />
      <rect x="31" y="108" width="11" height="5" rx="2" fill={N.neutral30} />
      {/* 팔 — 긴소매는 손목까지 옷 색 · 반소매는 위팔만 · 민소매는 맨팔 */}
      <rect x="9.5" y="28" width="7" height="36" rx="3.2" {...(long ? cloth(upHex) : bare)} />
      <rect x="43.5" y="28" width="7" height="36" rx="3.2" {...(long ? cloth(upHex) : bare)} />
      {!long && !none ? (
        <>
          <rect x="9.5" y="27" width="7.5" height="15" rx="3.2" {...cloth(upHex)} />
          <rect x="43" y="27" width="7.5" height="15" rx="3.2" {...cloth(upHex)} />
        </>
      ) : null}
      {/* 몸통 */}
      <path d={none ? 'M20 26h20l3 6v30H17V32z' : 'M17.5 26h25l2.5 4v32h-30V30z'} {...cloth(upHex)} />
      {/* 목 · 머리(뒷모습이라 머리카락 색) */}
      <rect x="27" y="20" width="6" height="7" rx="2" {...bare} />
      <circle cx="30" cy="13" r="8.5" fill={N.neutral20} stroke={edge} strokeWidth="0.8" />
    </svg>
  );
}

// 인물 사진 — 사진 시트(public/fastsearch)에서 한 칸을 잘라 보입니다. 칸 전체가 보이게 맞춥니다(contain · 머리 · 발이 잘리지 않게).
//   ⚠ 사진 자산은 「확인 전」(출처 · 초상권 오너 확인 대기 — 자산 대장 README)이라 **경로를 이 파일에 적지 않습니다** —
//     Library 등록부(RENDERERS)가 개발 서버에서만 photos prop 으로 넘기고, 화면이 src 로 내려 줍니다(DESIGN.md 「확인 전 파일은 RENDERERS prop 으로만」).
//     src 가 없으면(배포본 · 사진 없는 인물) 같은 옷차림의 그림(FsFigure)으로 대신합니다 — 자리 크기는 같습니다.
function FsPhoto({ person, src = null, w = null, h = null, label, bg = SEM.background.elevatedAlternative, mark = null, load = null }) {
  const sheet = person ? FS01_SHEETS[person.sheet] : null;
  // 불러오는 중 = 사진 모양의 회색 자리(.pds-skeleton) · 못 불러옴 = 옷차림 그림. load 를 주면 그 상태로 고정합니다(Library 옵션 「사진」).
  const real = usePhotoLoad(src && sheet ? `${import.meta.env.BASE_URL}${src}` : null);
  const got = load ?? real;
  // w · h 를 안 주면 부모 높이를 다 쓰고 폭은 그 절반(사람 한 칸 = 1:2) — 결과 카드처럼 줄 높이가 창을 따라 바뀌는 자리에서 씁니다.
  // bg — 사진이 칸보다 좁을 때 양옆에 보이는 띠 색. 카드 면과 같게 주면 띠가 따로 보이지 않습니다(고속검색_02 카드 · 2026-12-22).
  // mark — 조준 꺾쇠(index.css .fs-lock)를 사진 위에 얹음. { on: 늘 보임 · bottom: 아래 단추를 피할 만큼 올림 }. 없으면 그리지 않습니다.
  const lock = mark ? <span aria-hidden="true" className="fs-lock" data-on={mark.on ? '' : undefined} style={{ inset: SP[8], bottom: mark.bottom ?? SP[8], color: SEM.static.white }} /> : null;
  const box = { position: 'relative', flex: 'none', width: w ?? 'auto', height: h ?? '100%', ...(w == null ? { aspectRatio: '1 / 2' } : null), overflow: 'hidden', borderRadius: R[6], background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center' };
  if (got === 'loading') {
    return (
      <div style={box} role="img" aria-label="사진 불러오는 중" data-fs-photo="loading">
        <div className="pds-skeleton" style={{ height: '100%', aspectRatio: sheet ? `${sheet.cellW} / ${sheet.cellH}` : '1 / 2', borderRadius: R[6] }} />
      </div>
    );
  }
  if (!src || !sheet || got === 'error') {
    return (
      <div style={box} data-fs-photo="figure">
        <FsFigure up={person?.up} sleeve={person?.sleeve} lo={person?.lo} kind={person?.kind} height="86%" />
        {lock}
      </div>
    );
  }
  // 시트의 한 칸만 보이게 — 칸 높이를 자리 높이에 맞추고(비율 유지), 시트 전체를 칸 수만큼 키워 그 칸 위치로 옮깁니다(전부 % 라 자리 크기를 몰라도 됨).
  return (
    <div style={box} role="img" aria-label={label} data-fs-photo="sheet">
      <div style={{ position: 'relative', flex: 'none', height: '100%', aspectRatio: `${sheet.cellW} / ${sheet.cellH}`, ...(bg === 'transparent' ? { borderRadius: R[6] } : null), backgroundImage: `url(${import.meta.env.BASE_URL}${src})`, backgroundRepeat: 'no-repeat', backgroundSize: `${sheet.cols * 100}% ${sheet.rows * 100}%`, backgroundPosition: `${sheet.cols > 1 ? (person.col / (sheet.cols - 1)) * 100 : 0}% ${sheet.rows > 1 ? (person.row / (sheet.rows - 1)) * 100 : 0}%` }}>{lock}</div>
    </div>
  );
}

// 레이캐스트 결(고속검색_02 처음 판 · autoRaycast) — 값은 이 한 곳. 색은 GIS 눕혀 보기 시안과 같은 gisRayBrand(Library.jsx — docs/brand-references/awesome-design-md/raycast.md 의 값)에서 받습니다.
//   ① 면 — 거의 검정 바탕(canvas) 위에 한 단씩 밝아지는 면(surface · surface-elevated) + 1px 가는 선(hairline). 유리 · 그림자 없음.
//   ② 고름 — 한 단 밝은 면 + 밝은 테. ⚠ DESIGN 「파랑 = 고름」과 다름 — 이 화면에만.
//   ③ 주 단추 — 흰색 하나(공용 Button 의 색 변수만 덮음 · GIS 시안 ray.primary 와 같은 값). ⚠ 「파랑 = 확정」과 다름.
//   ④ 키캡 · 색 타일 · 옅은 색 꼬리표 — GIS 레이캐스트 시안의 부품 그대로(GisRayKey · GisRayHint · GisRayTile · GisRayTag).
//   ⑤ 빛 사선 띠 — GIS 레이캐스트 시안과 같은 GisRayGlowStripe(흐린 빛 막대 · 흘러내리는 빛줄기 · 움직임 줄이기면 멈춤). 오너 2026-12-18 「고속검색_02에도 GIS처럼 빛 사선 띠 넣어줘」.
//   ⚠ 색 토큰 밖 값 — 이 화면에만. 공용 Radio · Checkbox · Segmented · Switch · Select · 글자 색(label 토큰)은 공용 그대로입니다. 짜임 · 키 조합은 에이전트 해석(오너 확인 전).
function fsRaySkin() {
  const C = gisRayBrand();
  const w = (pct) => `color-mix(in srgb, ${SEM.static.white} ${pct}%, transparent)`;
  return {
    base: C.base, face: C.face, bar: C.face, fill: C.chart, pick: C.cardOn, rowPick: w(10),
    line: C.line, lineStrong: w(16), ink: C.text,
    card: C.card, chip: C.chipBg, body: C.dim, yellow: C.yellow,   // surface-card #121212 · 고른 알약 면(gisRayBrand.chipBg — md 의 surface-elevated #101111 은 바탕과 거의 같아 한 단 더 밝게 · 에이전트 판단) · 본문 글자 body #cdcdcd
    // 빛 띠 아래쪽을 GIS 보다 빨리 흐리게 — 머리 줄 · 조건 줄(불투명 판)까지는 그대로, 결과 도구 줄(약 110 ~ 150px · 옅은 꼬리표가 있음)부터 옅어져 220px 에서 사라짐.
    //   GIS 는 띠 아래가 지도라 길게 늘어져도 되지만, 이 창은 그 자리에 회색 안내 글자가 있어 대비가 떨어집니다(캡처로 확인 · 에이전트 판단).
    glowFade: `linear-gradient(to bottom, ${SEM.static.black} 0, ${SEM.static.black} 90px, color-mix(in srgb, ${SEM.static.black} 25%, transparent) 140px, transparent 220px)`,
    // 찾기 줄 바탕 — 빛 띠가 바로 뒤를 지나므로 검은 바탕을 82% 깔아 글자를 읽히게 함(빛은 옅게 비침).
    field: `color-mix(in srgb, ${C.base} 82%, transparent)`,
    primary: { '--pds-btn-bg': SEM.static.white, '--pds-btn-fg': C.base, '--pds-btn-bd': SEM.static.white, '--pds-btn-bg-hover': N.neutral90, fontWeight: W.medium },
  };
}

// 팔란티어 결(고속검색_03 처음 판 · autoPalantir) — docs/brand-references/awesome-design-md/palantir.md 의 값으로 면 · 선 · 글자를 바꿉니다.
//   값은 GIS 팔란티어 시안의 gisGxBrand(md 색 그대로 · 이름도 md 이름)와 gisPalMono(숫자 · 색인 글꼴)를 그대로 씁니다.
//   ① 두 면 — 머리 띠는 md 홈페이지 결(흰 canvas · 잉크 글자), 본문은 md Gotham 제품 결(surface-dark #1e2124).
//      GIS 에서 오너가 「팔란티어 이게 컬러가 적용안된거 같은데」(어두운 판만으로는 PINTEL 어두운 바탕과 대비 1.02)라 하셨던 것을 받아,
//      흰 띠 · 흰 주 단추 · 고른 카드 면 뒤집기(흰 면)로 결을 드러냅니다.
//   ② 표지 — 소수 색인(/0.1 · /0.2 · /0.3) · 은색 큰 가는 글자(자간 좁힘) · 고정폭 숫자 · 1px 은색 실선 구획(index-divider-row) · 초록 점(category-marker).
//   ③ 모서리 2 · 4(md rounded.xxs · sm) · 그림자 · 그러데이션 없음(md elevation 「flat」).
//   md 값: surface-dark #1e2124 · on-dark #ffffff · silver #aaaaaa · graphite #767676 · accent #2b5945 · canvas-soft #f7f7f7 · scrim(은색 20%).
//   덧낸 값(에이전트 판단 · md 에 없음): face(surface-dark + 은색 8% · gisGxBrand.raised) · bar(4%) · pick(16%) · line(은색 30% · gisGxBrand.hair)
//     · mark(어두운 면 위 초록 점 — md accent 는 #1e2124 위 대비 1.9라 흰색 45% 섞음) · paperLine(흰 면 위 실선 — 잉크 14%).
//   ⚠ 색 토큰 밖 값 — 이 화면에만. 글꼴은 한국어 때문에 PINTEL 글꼴(md 의 Alliance 는 쓰지 않음) · 숫자 · 색인만 고정폭. 공용 Radio · Checkbox · Segmented · Switch · Select 는 공용 그대로.
function fsPalSkin() {
  const B = gisGxBrand();
  const s = (pct) => `color-mix(in srgb, ${B.silver} ${pct}%, transparent)`;
  return {
    base: B.surfaceDark, face: B.raised, bar: mixHex(B.surfaceDark, B.silver, 0.04), fill: mixHex(B.surfaceDark, B.silver, 0.05),
    pick: mixHex(B.surfaceDark, B.silver, 0.16), rowPick: B.scrim, line: B.hair, lineStrong: s(55),
    ink: B.onDark, silver: B.silver, graphite: B.graphite, accent: B.accent, error: B.error,
    canvas: B.onDark, canvasSoft: B.canvasSoft, paper: B.surfaceDark,
    paperLine: `color-mix(in srgb, ${B.surfaceDark} 14%, transparent)`,
    mark: mixHex(B.accent, B.onDark, 0.45),
    mono: gisPalMono(),
    // 주 단추 — md button-primary(잉크 면 · 흰 글자)를 어두운 면에서 뒤집은 흰 면 · 잉크 글자(GIS gisGothamSkin.primary 와 같은 값) · 모서리 4(md rounded.sm).
    primary: { '--pds-btn-bg': B.onDark, '--pds-btn-fg': B.surfaceDark, '--pds-btn-bd': B.onDark, '--pds-btn-bg-hover': mixHex(B.onDark, B.silver, 0.2), fontWeight: W.semibold, borderRadius: R[4] },
  };
}

export default function PrevaxFastSearch01Screen({ state = 'ok', start = 'result', look = 'future', photo = null, photos = null, autoRaycast = false, autoPalantir = false } = {}) {
  // ── 결(look) ───────────────────────────────────────────
  // 기본(고속검색_01)은 PINTEL 토큰 그대로. autoRaycast(고속검색_02 처음 판)면 레이캐스트 결의 값으로 바꿉니다 — 흐름 · 문구 · 동작은 같습니다.
  //   autoPalantir(고속검색_03 처음 판)면 팔란티어 결(fsPalSkin). 둘은 함께 켜지 않습니다 — 켜면 레이캐스트가 앞섭니다.
  const ray = autoRaycast && fsRaySkin();
  const pal = !ray && autoPalantir && fsPalSkin();
  const LINE = ray ? ray.line : pal ? pal.line : SEM.line.divider;                    // 구획 선
  const BAR = ray ? ray.bar : pal ? pal.bar : SEM.background.panel;                   // 아래 줄 · 옆 패널 면
  const EDGE = ray ? ray.line : pal ? pal.line : SEM.line.border;                     // 판 · 카드 테
  const FACE = ray ? ray.face : pal ? pal.face : SEM.background.elevatedNormal;       // 판 · 카드 면
  const PICK = ray ? ray.pick : pal ? pal.pick : SEM.background.selectedSurface;      // 고른 카드 면
  const PICK_EDGE = ray ? ray.ink : pal ? pal.ink : T.primary;                        // 고른 카드 테
  const ROW_PICK = ray ? ray.rowPick : pal ? pal.rowPick : STATE.selectedTintSurface; // 고른 줄 · 머리 타일
  const FILL = ray ? ray.fill : pal ? pal.fill : SEM.fill.alternative;                // 칸 면
  const FILL_EDGE = ray ? ray.line : pal ? pal.line : SEM.line.solidAlternative;      // 칸 테
  const EMPH = ray ? ray.ink : pal ? pal.ink : T.primaryStrong;                       // 강조 글자
  const MARK = ray ? ray.ink : pal ? pal.ink : T.primary;                             // 채운 표시(단계 원 · 시간 막대)
  const MARK_FG = ray ? ray.base : pal ? pal.base : N.neutral99;                      // 그 위 글자
  // 느낌(look) — 'future'(기본) / 'prev'(직전 모습). 오너 2026-12-23 「좀 더 약간 UI적으로 미래적인 느낌이 들게 만들어줘」 — 값은 에이전트 해석(오너 확인 전).
  //   DESIGN.md 「넓은 면 세 겹」만 씁니다: ① 위 밝고 아래 가라앉는 세로 결(gisBackdrop) ② 제목 뒤 한 곳에서 번지는 파랑 빛 ③ 머리 줄 아래 빛 선.
  //   거기에 사진 조준 꺾쇠(GIS 검지 조준과 같은 말). 글자 색 · 고름 색 · 자리 · 동작은 그대로 — 유리 · 그림자 번짐은 쓰지 않습니다.
  //   (이 파일 밖에 있는 것) gisBackdrop = Library.jsx — 위 흰 top → 35% 에서 0 · 45% 부터 어두워져 맨 아래 검정 bottom 인 세로 그라데이션 · .fs-lock(꺾쇠) = index.css.
  const neo = !ray && !pal && look !== 'prev';
  const tone = (c, pct) => `color-mix(in srgb, ${c} ${pct}%, transparent)`;
  const BACKDROP = neo ? `radial-gradient(1100px 420px at 12% 0%, ${tone(T.primary, 11)} 0%, ${tone(T.primary, 3.5)} 45%, transparent 100%), ${gisBackdrop({ top: 0.05, bottom: 0.45 })}` : undefined;
  const STRIP = neo ? 'transparent' : BAR;                                            // 머리 줄 · 아래 줄 — 바탕 빛이 이어지게 비움
  const LIT = neo ? `linear-gradient(180deg, ${tone(SEM.static.white, 5)} 0%, transparent 45%)` : undefined;   // 판 · 카드 위쪽 빛(바탕과 같은 방향)
  const cta = ray ? ray.primary : pal ? pal.primary : null;                           // 주 단추(레이캐스트 · 팔란티어는 흰색 하나)
  const CORNER = pal ? R[2] : R[10];                                                  // 판 · 카드 모서리(팔란티어 md rounded.xxs)
  const TILE = pal ? R[2] : R[8];                                                     // 칸 · 작은 면 모서리
  // 인물 사진 경로 — 등록부가 준 photos 에서만 찾습니다(없으면 그림).
  const photoOf = (person, alt = false) => photos?.[person.sheet]?.[alt ? 'alt' : 'main'] ?? null;
  // photo — 사진 상태를 고정해 봅니다('loading' 불러오는 중 · 'error' 못 불러옴 · 없으면 실제 상태).
  const load = photo === 'loading' || photo === 'error' ? photo : null;
  // ── 도우미 ─────────────────────────────────────────────
  const TODAY = '2026-12-15';   // 목업의 「오늘」 — 타이틀바 시각과 같은 날
  const dayShift = (ymd, n) => { const [y, m, d] = ymd.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10); };
  const dayDiff = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);
  const hm = (min) => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;
  const hms = (sec) => `${hm(Math.floor(sec / 60))}:${String(sec % 60).padStart(2, '0')}`;
  const durText = (min) => [Math.floor(min / 60) ? `${Math.floor(min / 60)}시간` : '', min % 60 ? `${min % 60}분` : ''].filter(Boolean).join(' ') || '0분';
  const num = (n) => n.toLocaleString('ko-KR');
  const dayName = (ymd) => (ymd === TODAY ? '오늘' : ymd === dayShift(TODAY, -1) ? '어제' : null);
  const colorHex = (name) => FS01_COLORS.find((c) => c.name === name)?.hex ?? SEM.fill.strong;
  // 동 이름 — 시설명칭에서 「○○동」을 찾습니다(없으면 동 미지정 · 시안과 같은 예시 규칙).
  const dongOf = (name) => (name.match(/([가-힣]{1,4}\d?동)(?![가-힣])/) || [])[1] || null;
  // 곳 — 구·군은 늘 알고 동은 시설명칭에 있을 때만 압니다. 아는 데까지만 적습니다(「중구 보수동」 · 「서구」 — 「동 미지정」 대신 · 2026-12-23).
  const placeOf = (r) => (r.dong ? `${r.cam.gu} ${r.dong}` : r.cam.gu);

  // ── 상태 ───────────────────────────────────────────────
  const INIT_WHEN = { mode: 'day', date: dayShift(TODAY, -1), from: 870, to: 930, start: dayShift(TODAY, -2), end: TODAY, kind: 'cont', approx: true };
  const INIT_WHERE = { mode: 'all', districts: [], cams: [], except: [] };
  const NO_OUTFIT = { up: [], sleeve: [], lo: [], kind: [], off: [] };   // 처음에는 옷차림 조건 없이 모든 사람(시안 첫 화면)
  const NO_RELAX = { sleeve: false, kind: false, near: false, time: false };
  const STEPS = ['언제', '어디서', '어떤 옷', '결과'];
  const [view, setView] = useState(start === 'result' ? 'result' : 'wizard');   // wizard(조건 입력) · result(결과) · fav(관심 후보)
  const [step, setStep] = useState(Math.max(0, ['when', 'where', 'outfit'].indexOf(start)));
  const [when, setWhen] = useState(INIT_WHEN);
  const [where, setWhere] = useState(INIT_WHERE);
  const [outfit, setOutfit] = useState(NO_OUTFIT);
  const [relax, setRelax] = useState(NO_RELAX);
  const [cols, setCols] = useState('5');
  const [sort, setSort] = useState('new');
  const [page, setPage] = useState(0);
  const [openId, setOpenId] = useState(null);          // 후보 상세를 연 카드
  const [photoMode, setPhotoMode] = useState('main');   // main(대표) · alt(다른 사진) · both(나란히)
  const [favs, setFavs] = useState([]);                 // 관심 후보 — 기록을 통째로 둡니다(재검색해도 유지)
  const [counted, setCounted] = useState(false);        // 「전체 건수 확인」을 눌렀는가
  const [sentence, setSentence] = useState('');
  const [sentenceMsg, setSentenceMsg] = useState(null); // { ok, text }
  const [gu, setGu] = useState(null);                   // 장소 지정 — 오른쪽 목록에 펼친 구·군(null = 전체)
  const [placeTab, setPlaceTab] = useState('구·군');
  const [camQuery, setCamQuery] = useState('');
  const [onlyOn, setOnlyOn] = useState(false);
  // 취소하면 되돌릴 조건 — 결과에서 조건 입력으로 들어가는 순간 담아 둡니다(「취소하고 결과로」 · 오너 2026-12-23 「어떤 옷 들어가면 취소할 UX가 없어」).
  const [undo, setUndo] = useState({ when: INIT_WHEN, where: INIT_WHERE, outfit: NO_OUTFIT, relax: NO_RELAX, page: 0, counted: false });
  const [back, setBack] = useState('result');           // 관심 후보에서 돌아갈 화면

  // ── 언제 ───────────────────────────────────────────────
  const days = when.mode === 'day' ? [when.date] : Array.from({ length: Math.max(1, dayDiff(when.start, when.end) + 1) }, (_, i) => dayShift(when.start, i));
  const cont = when.mode === 'range' && when.kind === 'cont' && days.length > 1;
  // 검색 구간 — [날짜, 시작 분, 끝 분]. 연속 기간은 첫날 시작 ~ 끝날 종료, 나머지는 날마다 같은 시간대.
  const spansOf = (wide) => days.map((d, i) => {
    const a = cont && i > 0 ? 0 : when.from, b = cont && i < days.length - 1 ? 1440 : when.to;
    return [d, wide && !(cont && i > 0) ? Math.max(0, a - 60) : a, wide && !(cont && i < days.length - 1) ? Math.min(1440, b + 60) : b];
  });
  const spans = spansOf(false);
  const minsOf = (list) => list.reduce((n, s) => n + Math.max(0, s[2] - s[1]), 0);
  const totalMin = minsOf(spans);
  const whenError = days.length > 7 ? '검색 날짜는 최대 7일 선택할 수 있어요.'
    : !cont && when.to === when.from ? '시작 시각과 종료 시각을 다르게 선택하세요.'
    : !cont && when.to < when.from ? '종료 시각을 시작 시각보다 뒤로 선택하세요.' : null;
  const whenLines = when.mode === 'day'
    ? [`${when.date}${dayName(when.date) ? ` (${dayName(when.date)})` : ''}`, `${hm(when.from)} – ${hm(when.to)} · ${durText(totalMin)}`]
    : cont ? [`${when.start} ${hm(when.from)} – ${when.end} ${hm(when.to)}`, `연속 기간 · ${durText(totalMin)}`]
    : [`${when.start} – ${when.end}`, `매일 ${hm(when.from)} – ${hm(when.to)} · 총 ${durText(totalMin)}`];
  const timeOpts = (now, end) => {
    const list = [];
    for (let m = end ? 10 : 0; m <= (end ? 1440 : 1430); m += 10) list.push(m);
    if (!list.includes(now)) list.push(now);
    return list.sort((a, b) => a - b).map((m) => ({ value: String(m), label: hm(m) }));
  };
  const PRESETS = [{ label: '하루 전체', from: 0, to: 1440 }, { label: '오전', from: 0, to: 720 }, { label: '오후', from: 720, to: 1080 }, { label: '밤', from: 1080, to: 1440 }];
  const presetNow = PRESETS.find((p) => p.from === when.from && p.to === when.to)?.label ?? null;
  const setTime = (patch) => setWhen((w) => ({ ...w, ...patch, approx: false }));   // 시간을 직접 바꾸면 「경」(양 끝 포함)이 풀립니다

  // ── 어디서 ─────────────────────────────────────────────
  const allCams = FS01_DISTRICTS.flatMap((d) => d.cams.map((c) => ({ no: c[0], id: c[1], name: c[2], gu: d.name })));
  const guCount = (name) => FS01_DISTRICTS.find((d) => d.name === name)?.count ?? 0;
  const camOn = (c) => (where.districts.includes(c.gu) ? !where.except.includes(c.no) : where.cams.includes(c.no));
  const pickedCount = where.mode === 'all' ? FS01_TOTAL : where.districts.reduce((n, g) => n + guCount(g), 0) - where.except.length + where.cams.length;
  const whereError = where.mode === 'pick' && pickedCount === 0 ? '검색할 구·군이나 카메라를 하나 이상 선택하세요.' : null;
  const whereLines = where.mode === 'all' ? [`${FS01_CITY} 전체`]
    : [[where.districts.slice(0, 3).join(' · ') + (where.districts.length > 3 ? ` 외 ${where.districts.length - 3}곳` : ''), where.cams.length ? `카메라 ${num(where.cams.length)}대 따로 선택` : ''].filter(Boolean).join(' · ') || '선택한 장소 없음'];
  const toggleGu = (name) => setWhere((w) => {
    const mine = allCams.filter((c) => c.gu === name).map((c) => c.no);
    const on = w.districts.includes(name);
    return { ...w, districts: on ? w.districts.filter((g) => g !== name) : [...w.districts, name], cams: w.cams.filter((n) => !mine.includes(n)), except: w.except.filter((n) => !mine.includes(n)) };
  });
  const toggleCam = (c) => setWhere((w) => {
    const flip = (list) => (list.includes(c.no) ? list.filter((n) => n !== c.no) : [...list, c.no]);
    return w.districts.includes(c.gu) ? { ...w, except: flip(w.except) } : { ...w, cams: flip(w.cams) };
  });
  const q = camQuery.trim();
  const shownCams = allCams.filter((c) => (!gu || c.gu === gu) && (!onlyOn || camOn(c)) && (!q || c.name.includes(q) || c.gu.includes(q) || c.id.includes(q) || String(c.no) === q));
  const selectShown = () => setWhere((w) => {
    const add = shownCams.filter((c) => !w.districts.includes(c.gu) && !w.cams.includes(c.no)).map((c) => c.no);
    const nos = shownCams.map((c) => c.no);
    return { ...w, cams: [...w.cams, ...add], except: w.except.filter((n) => !nos.includes(n)) };
  });
  const poolCams = where.mode === 'all' ? allCams : allCams.filter(camOn);

  // ── 어떤 옷 ────────────────────────────────────────────
  const hasOutfit = outfit.up.length + outfit.sleeve.length + outfit.lo.length + outfit.kind.length > 0;
  const orAny = (list) => (list.length ? list : [null]);
  // 찾을 옷차림 — 고른 값들의 모든 조합(시안 outfitVariants). 조합에서 체크를 빼면 그 옷차림은 찾지 않습니다(off).
  const variants = !hasOutfit ? [] : orAny(outfit.kind).flatMap((k) => orAny(outfit.sleeve).flatMap((s) => orAny(outfit.up).flatMap((u) => orAny(outfit.lo).map((l) => ({ key: [u, s, l, k].join('|'), up: u, sleeve: s, lo: l, kind: k })))));
  const liveVariants = variants.filter((v) => !outfit.off.includes(v.key));
  const outfitError = hasOutfit && liveVariants.length === 0 ? '찾을 옷차림을 하나 이상 선택하세요.' : null;
  const flipIn = (key, value) => setOutfit((o) => ({ ...o, [key]: o[key].includes(value) ? o[key].filter((x) => x !== value) : [...o[key], value], off: [] }));
  const upText = [outfit.up.join(' · '), outfit.sleeve.join(' · ')].filter(Boolean).join(' · ');
  const loText = [outfit.lo.join(' · '), outfit.kind.join(' · ')].filter(Boolean).join(' · ');
  const outfitLines = hasOutfit ? [`상의 ${upText || '상관없음'}`, `하의 ${loText || '상관없음'}`] : ['옷차림 조건 없음 — 모든 사람'];

  // ── 결과(목업) ─────────────────────────────────────────
  // 조건에 맞는 합성 인물을 고르고, 검출 기록을 끝 시각에서 17초씩 거슬러 만듭니다(시안과 같은 예시 규칙 · 실제 검색 아님).
  const poolFor = (rx) => (!hasOutfit ? FS01_PEOPLE : FS01_PEOPLE.filter((p) => liveVariants.some((v) => {
    const near = (c) => (c == null ? null : rx.near ? [c, ...FS01_NEAR[c]] : [c]);
    const up = near(v.up), lo = near(v.lo);
    return (!up || up.includes(p.up)) && (!lo || lo.includes(p.lo)) && (rx.sleeve || !v.sleeve || v.sleeve === p.sleeve) && (rx.kind || !v.kind || v.kind === p.kind);
  })));
  const countFor = (rx) => {
    const n = poolFor(rx).length, mins = minsOf(spansOf(rx.time));
    return n && poolCams.length ? Math.min(Math.round((n * 6 * Math.min(mins, 180)) / 60) + 3, Math.floor((mins * 60) / 17)) : 0;
  };
  const total = state === 'empty' ? 0 : countFor(relax);
  const blocked = state === 'loading' || state === 'down';
  const pool = poolFor(relax);
  const liveSpans = spansOf(relax.time);
  const stampAt = (sec) => {
    let left = sec;
    for (let i = liveSpans.length - 1; i >= 0; i -= 1) {
      const len = (liveSpans[i][2] - liveSpans[i][1]) * 60;
      if (left < len || i === 0) return { date: liveSpans[i][0], sec: Math.max(liveSpans[i][1] * 60, Math.min(86399, liveSpans[i][2] * 60 - (when.approx ? 0 : 1) - left)) };
      left -= len;
    }
    return { date: liveSpans[0][0], sec: liveSpans[0][1] * 60 };
  };
  const records = blocked ? [] : Array.from({ length: total }, (_, i) => {
    const person = pool[(i * 7 + Math.floor(i / pool.length)) % pool.length];
    const cam = poolCams[(i * 11 + 5) % poolCams.length];
    const at = stampAt(i * 17);
    return { id: `${at.date}-${at.sec}-${cam.no}-${person.id}`, person, cam, date: at.date, time: hms(at.sec), dong: dongOf(cam.name), hasAlt: Boolean(photoOf(person, true)) && i % 3 !== 1 };
  });
  const ordered = sort === 'new' ? records : [...records].reverse();
  const PAGE = 50;
  const pages = Math.max(1, Math.ceil(ordered.length / PAGE));
  const pageNow = Math.min(page, pages - 1);
  const shown = ordered.slice(pageNow * PAGE, pageNow * PAGE + PAGE);
  const openIdx = shown.findIndex((r) => r.id === openId);
  const open = openIdx >= 0 ? shown[openIdx] : null;
  const isFav = (r) => favs.some((f) => f.id === r.id);
  const toggleFav = (r) => setFavs((list) => (list.some((f) => f.id === r.id) ? list.filter((f) => f.id !== r.id) : [...list, r]));
  const openCard = (r, mode = 'main') => { setOpenId(r ? r.id : null); setPhotoMode(mode); };
  const colN = Number(cols);
  const gridCols = open ? colN - 1 : colN;
  // 조건 넓히기 — 지금 결과에 더해질 건수를 같은 규칙으로 셉니다. 넓힐 것이 없는 조건(상관없음)은 누를 수 없습니다.
  const RELAX = [
    { key: 'sleeve', label: '소매 해제', can: outfit.sleeve.length > 0 },
    { key: 'kind', label: '하의 종류 해제', can: outfit.kind.length > 0 },
    { key: 'near', label: '비슷한 색', can: [...outfit.up, ...outfit.lo].some((c) => FS01_NEAR[c].length > 0) },
    { key: 'time', label: '시간 ±60분', can: minsOf(spansOf(true)) > totalMin },
  ];
  const relaxOn = Object.values(relax).some(Boolean);
  const resetResult = () => { setPage(0); setOpenId(null); setCounted(false); };

  // ── 움직임 ─────────────────────────────────────────────
  const stepError = [whenError, whereError, outfitError][step] ?? null;
  const keepFocus = (targets) => {
    // 화면이 바뀌며 누른 단추나 카드가 사라지면 초점이 창 밖(body)으로 빠져 단축키(← → · Esc · 처음 판의 / · Ctrl+Enter · 1 · 2 · 3)가
    //   듣지 않았습니다(점검 2026-12-22). 바뀐 화면의 자리로 초점을 옮깁니다 — 조건 입력은 지금 단계 단추, 결과는 첫 카드(없으면 조건 칸).
    //   찾는 범위 — 지금 초점의 조상 줄을 미리 적어 두고, 다시 그린 뒤 아직 붙어 있는 조상 중 대상을 품은 가장 가까운 것(누른 것이 사라져도 창은 남음).
    const chain = [];
    for (let el = document.activeElement; el && el !== document.body; el = el.parentElement) chain.push(el);
    requestAnimationFrame(() => {
      for (const t of targets) {
        const el = chain.find((a) => a.isConnected && a.querySelector(t))?.querySelector(t);
        if (el) { el.focus({ preventScroll: true }); return; }
      }
    });
  };
  // 결과(또는 결과에서 연 관심 후보)를 떠날 때만 담습니다 — 조건 입력 안에서 단계를 옮기거나 초기화해도 처음 들어올 때의 조건으로 돌아갑니다.
  const keepUndo = () => { if (view === 'result' || (view === 'fav' && back === 'result')) setUndo({ when, where, outfit, relax, page, counted }); };
  const cancelWizard = () => {
    keepFocus([`[aria-label="${['언제', '어디서', '어떤 옷'][step]} 조건 고치기"]`]);
    setWhen(undo.when); setWhere(undo.where); setOutfit(undo.outfit); setRelax(undo.relax); setPage(undo.page); setCounted(undo.counted);
    setOpenId(null); setView('result');
  };
  const goStep = (i) => { keepUndo(); setView('wizard'); setStep(i); setOpenId(null); };
  const goStepKeep = (i) => { keepFocus([`[aria-label^="${i + 1}단계 "]`]); goStep(i); };
  const runSearch = () => { setRelax(NO_RELAX); resetResult(); setView('result'); };
  const resetAll = () => { setWhen(INIT_WHEN); setWhere(INIT_WHERE); setOutfit(NO_OUTFIT); setRelax(NO_RELAX); setGu(null); setCamQuery(''); setOnlyOn(false); resetResult(); };
  const newSearch = () => { keepUndo(); resetAll(); setSentence(''); setSentenceMsg(null); setView('wizard'); setStep(0); };
  // 문장으로 찾기 — 날짜(오늘 · 어제 · 그제) · 「N시경」 · 구·군 이름 · 옷 색 · 소매 · 하의 종류를 문장에서 찾아 조건에 옮깁니다(시안과 같은 간단한 규칙).
  const applySentence = () => {
    let s = sentence.trim();
    if (!s) { setSentenceMsg({ ok: false, text: '찾을 내용을 문장으로 입력해 주세요.' }); return; }
    const found = [];
    const w = { ...when };
    const dayWord = ['그제', '어제', '오늘'].find((d) => s.includes(d));
    if (dayWord) { w.mode = 'day'; w.date = dayShift(TODAY, { 그제: -2, 어제: -1, 오늘: 0 }[dayWord]); found.push('날짜'); }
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
    const WORDS = { 검정: ['검정', '검은', '까만'], 흰색: ['흰색', '하얀', '흰'], 회색: ['회색'], 빨강: ['빨강', '빨간'], 파랑: ['파랑', '파란'], 초록: ['초록', '녹색'], 노랑: ['노랑', '노란'], 갈색: ['갈색'] };
    const o = { up: [], sleeve: [], lo: [], kind: [], off: [] };
    const colorRe = new RegExp(`(${Object.values(WORDS).flat().join('|')})색?\\s*(바지|하의|치마)?`, 'g');
    for (const m of s.matchAll(colorRe)) {
      const name = Object.keys(WORDS).find((k) => WORDS[k].includes(m[1]));
      const side = m[2] ? 'lo' : 'up';
      if (!o[side].includes(name)) o[side].push(name);
    }
    if (/긴팔|긴소매/.test(s)) o.sleeve.push('긴소매');
    if (/반팔|반소매/.test(s)) o.sleeve.push('반소매');
    if (/민소매/.test(s)) o.sleeve.push('민소매');
    if (/바지/.test(s)) o.kind.push('바지');
    if (/치마/.test(s)) o.kind.push('치마');
    const outfitHit = o.up.length + o.sleeve.length + o.lo.length + o.kind.length > 0;
    if (outfitHit) found.push('옷차림');
    if (!found.length) { setSentenceMsg({ ok: false, text: '적용 가능한 조건이 없습니다. 날짜, 장소 또는 옷차림을 입력해 주세요.' }); return; }
    setWhen(w);
    if (gus.length) setWhere({ mode: 'pick', districts: gus, cams: [], except: [] });
    if (outfitHit) setOutfit(o);
    setSentenceMsg({ ok: true, text: `문장에서 ${found.join(' · ')} 조건을 적용했습니다.` });
    runSearch();
  };
  // 후보 상세 — ← → 로 앞뒤 카드, Esc 로 닫기(창 안에 초점이 있을 때만).
  const nextOff = Boolean(stepError) || (step === 2 && Boolean(whenError || whereError));
  const goNext = () => (step === 2 ? runSearch() : setStep(step + 1));
  const goNextKeep = () => { if (step === 2) keepFocus(['[aria-label*="번째 후보 — "]', '[aria-label*=" 조건 고치기"]']); goNext(); };
  const goBackKeep = () => { keepFocus(['[aria-label*="번째 후보 — "]', '[aria-label*=" 조건 고치기"]', '[aria-label^="1단계 "]']); setView(back); };
  // 상세를 닫으면 보던 카드로 초점을 돌립니다(닫힌 패널 안에 있던 초점이 창 밖으로 빠지지 않게).
  const closeCard = () => { keepFocus([`[aria-label^="${pageNow * PAGE + openIdx + 1}번째 후보 — "]`]); openCard(null); };
  const onKeys = (e) => {
    const typing = e.target.closest?.('input, [role="radio"], [role="tab"], [role="listbox"]');
    // 레이캐스트 · 팔란티어 결의 단축키 — 키캡 · 색인에 적은 키는 실제로 듣습니다(창 안에 초점이 있을 때 · 조합은 에이전트 선택).
    if ((ray || pal) && e.key === '/' && !typing) { e.preventDefault(); e.currentTarget.querySelector('input[data-fs-sentence]')?.focus(); return; }
    if ((ray || pal) && view === 'wizard' && e.key === 'Enter' && e.ctrlKey) { e.preventDefault(); if (!nextOff) goNextKeep(); return; }
    if ((ray || pal) && view === 'result' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey && ['1', '2', '3'].includes(e.key)) { e.preventDefault(); goStepKeep(Number(e.key) - 1); return; }
    if ((ray || pal) && view === 'fav' && e.key === 'Escape') { e.preventDefault(); keepFocus(['button[aria-pressed]']); setView(back); return; }
    if (!open || view !== 'result') return;
    if (e.key === 'Escape') { closeCard(); return; }
    if (typing) return;
    if ((ray || pal) && (e.key === 'b' || e.key === 'B' || e.key === 'ㅠ')) { e.preventDefault(); toggleFav(open); return; }
    if (e.key === 'ArrowLeft' && openIdx > 0) { e.preventDefault(); openCard(shown[openIdx - 1]); }
    if (e.key === 'ArrowRight' && openIdx < shown.length - 1) { e.preventDefault(); openCard(shown[openIdx + 1]); }
  };

  // ── 모양(공통) ─────────────────────────────────────────
  const lit = (face) => (LIT ? `${LIT}, ${face}` : face);
  const panel = { background: lit(FACE), border: `1px solid ${EDGE}`, borderRadius: CORNER };
  const clip = { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' };
  const tnum = { fontVariantNumeric: 'tabular-nums' };
  const fieldLabel = (text) => <div style={{ ...TYPE.label2, fontWeight: W.semibold, color: SEM.label.neutral, marginBottom: SP[8] }}>{text}</div>;
  // 팔란티어 결 — 소수 색인(/0.1) + 은색 큰 가는 글자(자간 좁힘 · md 의 silver atmospheric hero 를 화면 머리 크기로).
  const pageHead = (title, sub) => (
    <div style={{ marginBottom: SP[20] }}>
      {pal ? <div style={{ fontFamily: pal.mono, ...TYPE.label2, color: pal.silver, letterSpacing: '0.04em', marginBottom: SP[2] }}>/0.{step + 1}</div> : null}
      <div style={pal ? { ...TYPE.title1, fontWeight: W.light, letterSpacing: '-0.035em', color: pal.silver } : { ...TYPE.title3, fontWeight: W.bold, color: SEM.label.strong }}>{title}</div>
      <div style={{ ...TYPE.body2, color: SEM.label.alternative, marginTop: SP[6] }}>{sub}</div>
    </div>
  );
  // 둘 중 하나 고르기 카드 — 공용 Radio 가 조작을 맡고, 카드 면도 같은 동작을 받습니다(같은 값을 다시 고르는 것이라 두 번 불려도 같음).
  const choice = (on, title, desc, pick, name) => (
    <div onClick={pick} style={{ flex: 1, display: 'flex', alignItems: 'center', padding: `${SP[14]} ${SP[16]}`, borderRadius: CORNER, cursor: 'pointer', background: on ? PICK : FACE, border: `1px solid ${on ? PICK_EDGE : EDGE}`, transition: `background ${MO.fast} ${MO.standard}, border-color ${MO.fast} ${MO.standard}` }}>
      <Radio checked={on} name={name} size="default" onChange={pick}>
        <span style={{ display: 'flex', flexDirection: 'column', gap: SP[2], marginLeft: SP[4] }}>
          <span style={{ ...TYPE.headline2, fontWeight: W.semibold, color: SEM.label.strong }}>{title}</span>
          <span style={{ ...TYPE.label2, fontWeight: W.regular, color: SEM.label.alternative }}>{desc}</span>
        </span>
      </Radio>
    </div>
  );
  // 옷 색 점 — 색 이름 글자와 늘 함께 씁니다(색만으로 말하지 않음).
  //   팔란티어 결은 네모 색칩(모서리 2) — md 의 원은 초록 category-marker 하나뿐이라 여러 색 원은 결 밖(오너 2026-12-18 「응 네모 색칩으로 바꿔줘」).
  //   팔란티어 결은 테도 없앱니다(md 에 색칩 테 없음) — 어두운 면의 검정만 md 은색 hairline(오너 2026-12-18 「응 그렇게 바꿔줘」) · 흰 면(고른 카드)의 흰색은 선 없음(오너 「흰 카드 칩은 선 빼줘」 — 칩이 흰 면에 묻히고 색 이름 글자가 말함).
  //     선은 가장자리가 아니라 안쪽에(안쪽 그림자 두 겹 — 바깥 2px 는 칩 색 · 그 안 1px 은색 · 떠 보이는 그림자 아님 · outline-offset 은 화면 확대에서 1px 로 줄어 안 씀) — 가장자리 테는 빈 체크박스처럼 보여서(오너 「안쪽 테두리로 바꿔줘」).
  const dot = (name, size = 10, onLight = false) => <span aria-hidden="true" style={{ flex: 'none', width: size, height: size, borderRadius: pal ? R[2] : R.full, background: colorHex(name), border: pal ? 'none' : `1px solid ${SEM.line.normalStrong}`, ...(pal && !onLight && name === '검정' ? { boxShadow: `inset 0 0 0 ${Math.max(2, Math.round(size / 5))}px ${colorHex(name)}, inset 0 0 0 ${Math.max(2, Math.round(size / 5)) + 1}px ${pal.silver}` } : null), boxSizing: 'border-box' }} />;
  // 옷차림 네 줄(상의 색상 · 소매 · 하의 색상 · 하의 종류) — 결과 카드 · 후보 상세 · 관심 후보가 같이 씁니다.
  const attrRows = (p) => [['상의 색상', p.up, true], ['소매', p.sleeve, false], ['하의 색상', p.lo, true], ['하의 종류', p.kind, false]];
  // 여러 개 고르기 칸 — 공용 Checkbox 를 테 있는 칸에 담습니다(색 8종 · 소매 · 하의 종류가 같은 모양).
  const pickCell = (key, value, withDot) => {
    const on = outfit[key].includes(value);
    return (
      // 칸 어디를 눌러도 고릅니다 — 체크 상자 안을 누른 것은 Checkbox 가 이미 처리하므로 거릅니다(두 번 뒤집히지 않게).
      <div key={value} onClick={(e) => { if (!e.target.closest('[role="checkbox"]')) flipIn(key, value); }} style={{ display: 'flex', alignItems: 'center', padding: `${SP[8]} ${SP[12]}`, borderRadius: TILE, cursor: 'pointer', background: on ? PICK : FILL, border: `1px solid ${on ? PICK_EDGE : FILL_EDGE}`, transition: `background ${MO.fast} ${MO.standard}, border-color ${MO.fast} ${MO.standard}` }}>
        <Checkbox checked={on} size={16} onChange={() => flipIn(key, value)}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: SP[6], ...TYPE.label2, color: on ? SEM.label.strong : SEM.label.neutral, fontWeight: on ? W.semibold : W.regular }}>
            {withDot ? dot(value, 14) : null}{value}
          </span>
        </Checkbox>
      </div>
    );
  };

  // ── 조건 입력 1 · 언제 ─────────────────────────────────
  const whenPage = view !== 'wizard' || step !== 0 ? null : (
    <>
      {pageHead('언제 찾을까요?', '사람을 찾을 날짜와 시간대를 선택하세요.')}
      <div role="radiogroup" aria-label="검색 기간 방식" style={{ display: 'flex', gap: SP[12], marginBottom: SP[16] }}>
        {choice(when.mode === 'day', '하루 검색', '하루 동안의 기록에서 사람을 찾아요.', () => setWhen((w) => ({ ...w, mode: 'day' })), 'fs01-when')}
        {choice(when.mode === 'range', '기간 검색', '최대 7일 동안의 기록에서 사람을 찾아요.', () => setWhen((w) => ({ ...w, mode: 'range' })), 'fs01-when')}
      </div>
      <div style={{ ...panel, padding: SP[20], display: 'flex', flexDirection: 'column', gap: SP[20] }}>
        {when.mode === 'day' ? (
          <div>
            {fieldLabel('검색 날짜')}
            <div style={{ display: 'flex', alignItems: 'center', gap: SP[12] }}>
              <Segmented ariaLabel="날짜 빠른 선택" items={['오늘', '어제']} value={dayName(when.date)} onChange={(v) => setWhen((w) => ({ ...w, date: dayShift(TODAY, v === '오늘' ? 0 : -1) }))} />
              <DateField size="sm" width={148} value={when.date} ariaLabel="검색 날짜" />
              <Button variant="outline" size="sm" onClick={() => setWhen((w) => ({ ...w, date: dayShift(w.date, -1) }))}>전날</Button>
              <Button variant="outline" size="sm" disabled={when.date >= TODAY} onClick={() => setWhen((w) => ({ ...w, date: dayShift(w.date, 1) }))}>다음 날</Button>
            </div>
          </div>
        ) : (
          <div>
            {fieldLabel('검색 기간')}
            <div style={{ display: 'flex', alignItems: 'center', gap: SP[12] }}>
              <Segmented ariaLabel="기간 빠른 선택" items={['최근 3일', '최근 5일', '최근 7일']} value={when.end === TODAY && [3, 5, 7].includes(days.length) ? `최근 ${days.length}일` : null} onChange={(v) => setWhen((w) => ({ ...w, end: TODAY, start: dayShift(TODAY, 1 - Number(v.replace(/\D/g, ''))) }))} />
              <DateField size="sm" width={148} value={when.start} ariaLabel="시작 날짜" />
              <span style={{ ...TYPE.label1, color: SEM.label.assistive }}>–</span>
              <DateField size="sm" width={148} value={when.end} ariaLabel="종료 날짜" />
              <Button variant="outline" size="sm" onClick={() => setWhen((w) => ({ ...w, start: dayShift(w.start, -1) }))}>하루 더 앞부터</Button>
              <Button variant="outline" size="sm" disabled={days.length <= 1} onClick={() => setWhen((w) => ({ ...w, start: dayShift(w.start, 1) }))}>하루 줄이기</Button>
              <span style={{ ...TYPE.label2, color: SEM.label.alternative, ...tnum }}>{days.length}일</span>
            </div>
            <div role="radiogroup" aria-label="기간 안의 시간대" style={{ display: 'flex', gap: SP[12], marginTop: SP[16] }}>
              {choice(when.kind === 'cont', '연속 기간 검색', '시작 일시부터 종료 일시까지', () => setWhen((w) => ({ ...w, kind: 'cont' })), 'fs01-kind')}
              {choice(when.kind === 'daily', '매일 같은 시간대 검색', '선택한 날짜마다 지정 시간대만', () => setWhen((w) => ({ ...w, kind: 'daily' })), 'fs01-kind')}
            </div>
          </div>
        )}
        <div>
          {fieldLabel(when.mode === 'range' && when.kind === 'cont' ? '시작 · 종료 시각' : '시간대')}
          <div style={{ display: 'flex', alignItems: 'center', gap: SP[12] }}>
            <Segmented ariaLabel="시간대 빠른 선택" items={PRESETS.map((p) => p.label)} value={presetNow} onChange={(v) => { const p = PRESETS.find((x) => x.label === v); setTime({ from: p.from, to: p.to }); }} />
            <Select width={104} ariaLabel="시작 시각" value={String(when.from)} options={timeOpts(when.from, false)} onChange={(v) => setTime({ from: Number(v) })} />
            <span style={{ ...TYPE.label2, color: SEM.label.alternative }}>부터</span>
            <Select width={104} ariaLabel="종료 시각" value={String(when.to)} options={timeOpts(when.to, true)} onChange={(v) => setTime({ to: Number(v) })} />
            <span style={{ ...TYPE.label2, color: SEM.label.alternative }}>까지</span>
            <Badge variant="secondary">{when.mode === 'day' ? durText(totalMin) : `총 검색 시간 · ${durText(totalMin)}`}</Badge>
            {when.approx ? <Badge tone={EMPH}>&apos;경&apos; 양 끝 포함</Badge> : null}
          </div>
          {when.mode === 'day' ? (
            <div style={{ marginTop: SP[16] }}>
              {/* 시간 눈금 — 공용 Slider 의 Range(손잡이 둘 · 10분 단위 · 끌기 · 키보드). 시작은 23:50, 끝은 00:10 을 넘지 않게 붙잡습니다. */}
              <Slider value={[when.from, when.to]} min={0} max={1440} step={10} onChange={([a, b]) => setTime({ from: Math.min(a, 1430), to: Math.max(b, 10) })} ariaLabel="검색 시간대" />
              <div style={{ position: 'relative', height: 16 }}>
                {[0, 3, 6, 9, 12, 15, 18, 21, 24].map((h) => <span key={h} style={{ position: 'absolute', left: `${(h / 24) * 100}%`, transform: h === 0 ? 'none' : h === 24 ? 'translateX(-100%)' : 'translateX(-50%)', ...TYPE.caption2, color: SEM.label.assistive, ...tnum }}>{String(h).padStart(2, '0')}:00</span>)}
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: SP[6], marginTop: SP[16] }}>
              {spans.map((s) => (
                <div key={s[0]} style={{ display: 'flex', alignItems: 'center', gap: SP[12] }}>
                  <span style={{ ...TYPE.caption1, width: 84, color: SEM.label.alternative, ...tnum }}>{s[0]}</span>
                  <div style={{ position: 'relative', flex: 1, height: 8, borderRadius: R.full, background: SEM.fill.strong }}>
                    <div style={{ position: 'absolute', left: `${s[1] / 14.4}%`, width: `${Math.max(0, s[2] - s[1]) / 14.4}%`, top: 0, bottom: 0, borderRadius: R.full, background: MARK }} />
                  </div>
                  <span style={{ ...TYPE.caption1, width: 96, textAlign: 'right', color: SEM.label.neutral, ...tnum }}>{hm(s[1])} – {hm(s[2])}</span>
                </div>
              ))}
            </div>
          )}
        </div>
        <Message tone="info">&apos;경&apos;으로 찾을 때는 시작과 끝을 모두 포함합니다. 시간을 직접 바꾸면 끝 시각은 제외합니다.</Message>
      </div>
    </>
  );

  // ── 조건 입력 2 · 어디서 ───────────────────────────────
  const wherePage = view !== 'wizard' || step !== 1 ? null : (
    <>
      {pageHead('어디서 찾을까요?', '모든 카메라에서 찾거나, 찾고 싶은 지역 · 카메라만 고를 수 있어요.')}
      <div role="radiogroup" aria-label="검색 장소 방식" style={{ display: 'flex', gap: SP[12], marginBottom: SP[16] }}>
        {choice(where.mode === 'all', '전체 검색', `카메라 ${num(FS01_TOTAL)}대를 모두 검색해요.`, () => setWhere((w) => ({ ...w, mode: 'all' })), 'fs01-where')}
        {choice(where.mode === 'pick', '장소 지정', '찾고 싶은 지역이나 카메라만 검색해요.', () => setWhere((w) => ({ ...w, mode: 'pick' })), 'fs01-where')}
      </div>
      {where.mode === 'all' ? (
        <div style={{ ...panel, flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: SP[8] }}>
          <Icon name="place" size={32} color={EMPH} />
          <div style={{ ...TYPE.heading1, fontWeight: W.bold, color: SEM.label.strong, marginTop: SP[8] }}>{FS01_CITY} 전체 카메라 <span style={tnum}>{num(FS01_TOTAL)}</span>대</div>
          <div style={{ ...TYPE.body2, color: SEM.label.alternative }}>장소를 따로 선택하지 않아도 모든 카메라에서 사람을 찾아요.</div>
          <Button variant="link" size="sm" onClick={() => setWhere((w) => ({ ...w, mode: 'pick' }))} style={{ marginTop: SP[8] }}>검색할 장소 선택하기 <Icon name="arrow_forward" size={14} /></Button>
        </div>
      ) : (
        <>
          <div style={{ display: 'flex', alignItems: 'center', gap: SP[12], marginBottom: SP[12] }}>
            <div style={{ width: 460 }}>
              <SearchField size="sm" value={camQuery} onChange={setCamQuery} placeholder="구·군, 배정된 동, 시설명칭, 관리번호 또는 연번 검색" ariaLabel="카메라 검색" />
            </div>
            <Select width={200} ariaLabel="최근에 검색한 장소" placeholder="최근에 검색한 장소" value={null} options={[{ value: '해운대구', label: '해운대구 전체' }, { value: '부산진구,동래구', label: '부산진구 · 동래구' }]} onChange={(v) => setWhere({ mode: 'pick', districts: v.split(','), cams: [], except: [] })} />
            <Select width={160} ariaLabel="저장한 장소" placeholder="저장한 장소" value={null} options={[]} disabled />
            <Button variant="outline" size="sm" disabled title="저장한 장소는 아직 연결되지 않았습니다">장소 저장</Button>
          </div>
          <div style={{ flex: 1, minHeight: 0, display: 'flex', gap: SP[16] }}>
            {/* 왼쪽 — 관할 지역. 체크는 그 구·군 카메라 전부, 줄을 누르면 오른쪽 목록이 그 구·군으로 바뀝니다. */}
            <div style={{ ...panel, width: 380, flex: 'none', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
              <div style={{ padding: `${SP[14]} ${SP[16]} ${SP[12]}`, borderBottom: `1px solid ${LINE}` }}>
                <div style={{ ...TYPE.caption1, color: SEM.label.alternative }}>관할 지역</div>
                <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginTop: SP[2] }}>
                  <span style={{ ...TYPE.headline2, fontWeight: W.bold, color: SEM.label.strong }}>{FS01_CITY}</span>
                  <span style={{ ...TYPE.caption1, color: SEM.label.alternative, ...tnum }}>{FS01_DISTRICTS.length}개 구·군 · {num(FS01_TOTAL)}대</span>
                </div>
                <div style={{ marginTop: SP[12] }}>
                  <Segmented block size="sm" ariaLabel="지역 나누는 기준" items={['구·군', '행정동', '법정동']} value={placeTab} onChange={setPlaceTab} />
                </div>
              </div>
              {placeTab !== '구·군' ? (
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: SP[24], textAlign: 'center', ...TYPE.label2, color: SEM.label.alternative }}>{placeTab} 자료는 아직 연결되지 않았습니다(동 미지정). 구·군에서 골라 주세요.</div>
              ) : (
                <div className="prevax-scroll" style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: SP[6] }}>
                  <div role="button" tabIndex={0} aria-pressed={gu === null} className="pds-focus pds-tree-row" onClick={() => setGu(null)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setGu(null); } }} style={{ display: 'flex', alignItems: 'center', gap: SP[8], padding: `${SP[8]} ${SP[10]}`, borderRadius: R[6], cursor: 'pointer', background: gu === null ? ROW_PICK : 'transparent' }}>
                    <span aria-hidden="true" style={{ flex: 'none', width: 16 }} />
                    <span style={{ flex: 1, ...TYPE.label1, fontWeight: W.semibold, color: SEM.label.strong, marginLeft: SP[6] }}>전체 카메라</span>
                    <span style={{ ...TYPE.caption1, color: SEM.label.alternative, ...tnum }}>{num(FS01_TOTAL)}대</span>
                    <span aria-hidden="true" style={{ flex: 'none', width: 14 }} />
                  </div>
                  {FS01_DISTRICTS.map((d) => {
                    const on = where.districts.includes(d.name);
                    const some = !on && where.cams.some((n) => d.cams.some((c) => c[0] === n));
                    return (
                      <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: SP[8], paddingLeft: SP[10] }}>
                        <Checkbox checked={on} indeterminate={some || (on && where.except.some((n) => d.cams.some((c) => c[0] === n)))} size={16} ariaLabel={`${d.name} 카메라 전체 선택`} onChange={() => toggleGu(d.name)} />
                        <div role="button" tabIndex={0} aria-pressed={gu === d.name} className="pds-focus pds-tree-row" onClick={() => setGu(d.name)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setGu(d.name); } }} style={{ flex: 1, display: 'flex', alignItems: 'center', gap: SP[8], padding: `${SP[8]} ${SP[10]} ${SP[8]} ${SP[6]}`, borderRadius: R[6], cursor: 'pointer', background: gu === d.name ? ROW_PICK : 'transparent' }}>
                          <span style={{ flex: 1, ...TYPE.label1, color: on || gu === d.name ? SEM.label.strong : SEM.label.normal, fontWeight: on ? W.semibold : W.regular }}>{d.name}</span>
                          <span style={{ ...TYPE.caption1, color: SEM.label.alternative, ...tnum }}>{num(d.count)}대</span>
                          <Icon name="arrow_forward" size={14} color={gu === d.name ? EMPH : SEM.label.assistive} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
            {/* 오른쪽 — 카메라 목록(구·군마다 표본 12대). */}
            <div style={{ ...panel, flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: SP[16], padding: `${SP[12]} ${SP[16]}`, borderBottom: `1px solid ${LINE}` }}>
                <span style={{ ...TYPE.headline2, fontWeight: W.bold, color: SEM.label.strong }}>{gu || '전체 카메라'}</span>
                <span style={{ ...TYPE.label2, color: SEM.label.alternative, ...tnum }}>{num(gu ? guCount(gu) : FS01_TOTAL)}대 중 <span style={{ color: pickedCount ? EMPH : SEM.label.alternative, fontWeight: W.semibold }}>{num(gu ? (where.districts.includes(gu) ? guCount(gu) - where.except.filter((n) => allCams.some((c) => c.no === n && c.gu === gu)).length : where.cams.filter((n) => allCams.some((c) => c.no === n && c.gu === gu)).length) : pickedCount)}대</span> 선택</span>
                <span style={{ flex: 1 }} />
                <Switch look="glass" size="sm" checked={onlyOn} onChange={setOnlyOn}>선택한 카메라만 보기</Switch>
                <Button variant="outline" size="xs" disabled={shownCams.length === 0} onClick={selectShown}>목록의 카메라 모두 선택</Button>
              </div>
              <div className="prevax-scroll" style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: SP[8] }}>
                {shownCams.length === 0 ? (
                  <div style={{ padding: SP[24], textAlign: 'center', ...TYPE.label2, color: SEM.label.alternative }}>{onlyOn && !q ? '선택한 카메라가 없습니다.' : '조건에 맞는 카메라가 없습니다. 검색어를 다시 확인하세요.'}</div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', columnGap: SP[8] }}>
                    {shownCams.map((c) => (
                      <div key={c.no} style={{ padding: `${SP[6]} ${SP[8]}`, overflow: 'hidden', borderBottom: `1px solid ${LINE}` }}>
                        <Checkbox checked={camOn(c)} size={16} onChange={() => toggleCam(c)}>
                          <span style={{ display: 'block', width: 450 }}>
                            <span style={{ display: 'block', ...TYPE.label2, color: camOn(c) ? SEM.label.strong : SEM.label.normal, ...clip }}>{c.name}</span>
                            <span style={{ display: 'block', ...TYPE.caption2, color: SEM.label.alternative, ...clip, ...tnum }}>{c.gu} · {c.id} · 연번 {num(c.no)}</span>
                          </span>
                        </Checkbox>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div style={{ padding: `${SP[8]} ${SP[16]}`, borderTop: `1px solid ${LINE}`, ...TYPE.caption1, color: SEM.label.assistive }}>목록은 구·군마다 앞 12대만 싣습니다(표본). 구·군 체크는 그 구·군의 전체 대수를 고릅니다.</div>
            </div>
          </div>
        </>
      )}
    </>
  );

  // ── 조건 입력 3 · 어떤 옷 ──────────────────────────────
  const SHOW_VARIANTS = 12;
  const outfitPage = view !== 'wizard' || step !== 2 ? null : (
    <>
      {pageHead('어떤 옷을 입었나요?', '기억나는 옷차림만 선택하세요. 여러 조건을 선택해도 돼요.')}
      <div style={{ flex: 1, minHeight: 0, display: 'flex', gap: SP[16] }}>
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: SP[12] }}>
          <Message tone="info">각 항목에서 여러 개를 고를 수 있습니다. 긴바지와 반바지는 모두 바지로 검색합니다.</Message>
          {[['상의', 'up', '소매 길이', 'sleeve', FS01_SLEEVES], ['하의', 'lo', '하의 종류', 'kind', FS01_KINDS]].map(([title, colorKey, subTitle, subKey, subList]) => (
            <div key={title} style={{ ...panel, padding: `${SP[14]} ${SP[16]} ${SP[16]}` }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: SP[12] }}>
                <span style={{ ...TYPE.headline2, fontWeight: W.bold, color: SEM.label.strong }}>{title}</span>
                <Button variant="ghost" size="xs" disabled={outfit[colorKey].length + outfit[subKey].length === 0} onClick={() => setOutfit((o) => ({ ...o, [colorKey]: [], [subKey]: [], off: [] }))}>선택 해제</Button>
              </div>
              {fieldLabel('색상')}
              <div role="group" aria-label={`${title} 색상`} style={{ display: 'grid', gridTemplateColumns: 'repeat(8, minmax(0, 1fr))', gap: SP[8], marginBottom: SP[16] }}>
                {FS01_COLORS.map((c) => pickCell(colorKey, c.name, true))}
              </div>
              {fieldLabel(subTitle)}
              <div role="group" aria-label={`${title} ${subTitle}`} style={{ display: 'flex', alignItems: 'center', gap: SP[8] }}>
                {subList.map((v) => pickCell(subKey, v, false))}
                <span style={{ ...TYPE.caption1, color: SEM.label.assistive, marginLeft: SP[4] }}>고르지 않으면 상관없음으로 찾습니다.</span>
              </div>
            </div>
          ))}
        </div>
        <div style={{ ...panel, width: 520, flex: 'none', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: SP[12], padding: `${SP[12]} ${SP[16]}`, borderBottom: `1px solid ${LINE}` }}>
            <span style={{ ...TYPE.headline2, fontWeight: W.bold, color: SEM.label.strong }}>찾을 옷차림</span>
            <span style={{ ...TYPE.label2, color: SEM.label.alternative, ...tnum }}>{liveVariants.length} / {variants.length}개 선택</span>
            <span style={{ flex: 1 }} />
            <Button variant="outline" size="xs" disabled={outfit.off.length === 0} onClick={() => setOutfit((o) => ({ ...o, off: [] }))}>전체 선택</Button>
          </div>
          <div className="prevax-scroll" style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: SP[12] }}>
            {!hasOutfit ? (
              <div style={{ padding: SP[24], textAlign: 'center', ...TYPE.label2, color: SEM.label.alternative }}>옷차림을 고르지 않았습니다. 시간과 장소만으로 모든 사람을 찾습니다.</div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: SP[8] }}>
                {variants.slice(0, SHOW_VARIANTS).map((v) => {
                  const on = !outfit.off.includes(v.key);
                  return (
                    <div key={v.key} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: SP[6], padding: `${SP[10]} ${SP[6]}`, borderRadius: TILE, background: on ? FILL : 'transparent', border: `1px solid ${on ? SEM.line.solidNormal : FILL_EDGE}`, opacity: on ? 1 : STATE.disabledOpacity }}>
                      <FsFigure up={v.up} sleeve={v.sleeve} lo={v.lo} kind={v.kind} height={88} />
                      <span style={{ ...TYPE.caption1, color: SEM.label.normal, textAlign: 'center' }}>{[v.up, v.sleeve].filter(Boolean).join(' ') || '상의 상관없음'}</span>
                      <span style={{ ...TYPE.caption1, color: SEM.label.alternative, textAlign: 'center' }}>{[v.lo, v.kind].filter(Boolean).join(' ') || '하의 상관없음'}</span>
                      <Checkbox checked={on} size={16} labelSize="sm" onChange={() => setOutfit((o) => ({ ...o, off: on ? [...o.off, v.key] : o.off.filter((k) => k !== v.key) }))}>찾기</Checkbox>
                    </div>
                  );
                })}
              </div>
            )}
            {variants.length > SHOW_VARIANTS ? <div style={{ ...TYPE.caption1, color: SEM.label.assistive, textAlign: 'center', marginTop: SP[10] }}>외 {variants.length - SHOW_VARIANTS}개 조합도 함께 찾습니다.</div> : null}
          </div>
          <div style={{ padding: `${SP[12]} ${SP[16]}`, borderTop: `1px solid ${LINE}` }}>
            <div style={{ ...TYPE.label2, fontWeight: W.semibold, color: SEM.label.neutral, marginBottom: SP[6] }}>옷차림 조건</div>
            {[['상의 색상', outfit.up], ['소매 길이', outfit.sleeve], ['하의 색상', outfit.lo], ['하의 종류', outfit.kind]].map(([k, list]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', gap: SP[12], padding: `${SP[4]} 0`, ...TYPE.label2 }}>
                <span style={{ color: SEM.label.alternative }}>{k}</span>
                <span style={{ color: list.length ? SEM.label.strong : SEM.label.assistive }}>{list.join(' · ') || '상관없음'}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );

  // ── 조건 입력 틀 — 단계 · 본문 · 오른쪽 「검색 조건」 · 아래 이동 ──────
  const summary = (i, title, lines, error, extra = null) => (
    <div style={{ padding: `${SP[12]} 0`, borderBottom: `1px solid ${LINE}` }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ ...TYPE.label2, fontWeight: W.semibold, color: step === i ? EMPH : SEM.label.alternative }}>{title}</span>
        <Button variant="ghost" size="icon-xs" ariaLabel={`${title} 조건 고치기`} onClick={() => goStep(i)}><Icon name="edit" size={14} /></Button>
      </div>
      {lines.map((t) => <div key={t} style={{ ...TYPE.label1, color: SEM.label.normal, marginTop: SP[4], ...tnum }}>{t}</div>)}
      {extra}
      {error ? <div style={{ ...TYPE.caption1, color: T.error, marginTop: SP[6] }}>{error}</div> : null}
    </div>
  );
  const wizard = view !== 'wizard' ? null : (
    <div style={{ position: 'relative', flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
      {/* 레이캐스트 결에서는 단계 줄을 왼쪽에 둡니다 — 가운데는 빨간 사선 띠가 지나가는 자리라 글자가 겹칩니다. */}
      {/* 팔란티어 결 — 단계 줄을 소수 색인 탭(/0.1 언제 …)으로 · 지금 단계는 흰 밑줄(GIS GisGxNavbar 탭과 같은 표시). */}
      {pal ? (
        <div style={{ position: 'relative', flex: 'none', height: SP[48], display: 'flex', alignItems: 'stretch', gap: SP[8], padding: `0 ${SP[24]}`, boxSizing: 'border-box', borderBottom: `1px solid ${LINE}` }}>
          {STEPS.map((name, i) => {
            const done = i < step, now = i === step;
            const inner = (
              <>
                <span style={{ fontFamily: pal.mono, ...TYPE.caption1, letterSpacing: '0.04em', color: now ? pal.ink : pal.silver }}>/0.{i + 1}</span>
                <span style={{ ...TYPE.label1, fontWeight: now ? W.semibold : W.regular, color: now ? pal.ink : done ? SEM.label.normal : pal.silver }}>{name}</span>
                {done ? <Icon name="check" size={12} color={pal.mark} /> : null}
                {now ? <span aria-hidden="true" style={{ position: 'absolute', left: SP[8], right: SP[8], bottom: -1, height: 2, background: pal.ink }} /> : null}
              </>
            );
            const box = { position: 'relative', display: 'inline-flex', alignItems: 'center', gap: SP[8], padding: `0 ${SP[8]}`, border: 'none', background: 'transparent', fontFamily: T.font };
            return i < 3
              ? <button key={name} type="button" className="pds-focus" aria-current={now ? 'step' : undefined} aria-label={`${i + 1}단계 ${name}${done ? ' — 마침' : now ? ' — 지금' : ''}`} onClick={() => goStep(i)} style={{ ...box, cursor: 'pointer' }}>{inner}</button>
              : <span key={name} style={box}>{inner}</span>;
          })}
        </div>
      ) : (
      <div style={{ position: 'relative', flex: 'none', display: 'flex', alignItems: 'center', justifyContent: ray ? 'flex-start' : 'center', gap: SP[8], padding: ray ? `${SP[8]} ${SP[32]}` : `${SP[8]} 0`, borderBottom: `1px solid ${LINE}` }}>
        {STEPS.map((name, i) => {
          const done = i < step, now = i === step;
          const mark = <span style={{ flex: 'none', width: 20, height: 20, borderRadius: R.full, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', ...TYPE.caption1, fontWeight: W.bold, ...tnum, background: done || now ? MARK : SEM.fill.strong, color: done || now ? MARK_FG : SEM.label.alternative }}>{done ? <Icon name="check" size={12} color={MARK_FG} /> : i + 1}</span>;
          const text = <span style={{ ...TYPE.label1, fontWeight: now ? W.bold : W.medium, color: now ? SEM.label.strong : done ? SEM.label.normal : SEM.label.alternative }}>{name}</span>;
          return (
            <Fragment key={name}>
              {i > 0 ? <span aria-hidden="true" style={{ width: 40, height: 1, background: i <= step ? MARK : SEM.line.solidNormal }} /> : null}
              {i < 3
                ? <Button variant="ghost" size="sm" ariaLabel={`${i + 1}단계 ${name}${done ? ' — 마침' : now ? ' — 지금' : ''}`} onClick={() => goStep(i)}>{mark}{text}</Button>
                : <span style={{ display: 'inline-flex', alignItems: 'center', gap: SP[6], padding: `0 ${SP[12]}` }}>{mark}{text}</span>}
            </Fragment>
          );
        })}
      </div>
      )}
      <div style={{ flex: 1, minHeight: 0, display: 'flex' }}>
        <div className="prevax-scroll" style={{ flex: 1, minWidth: 0, minHeight: 0, display: 'flex', flexDirection: 'column', padding: `${SP[24]} ${SP[32]}`, overflowY: 'auto' }}>
          {whenPage}{wherePage}{outfitPage}
        </div>
        <div style={{ width: 360, flex: 'none', display: 'flex', flexDirection: 'column', padding: `${SP[20]} ${SP[20]}`, borderLeft: `1px solid ${LINE}`, background: lit(BAR) }}>
          <div style={{ ...TYPE.headline2, fontWeight: W.bold, color: SEM.label.strong, marginBottom: SP[4] }}>검색 조건</div>
          {summary(0, '언제', whenLines, whenError)}
          {summary(1, '어디서', whereLines, whereError, <div style={{ ...TYPE.label2, color: SEM.label.alternative, marginTop: SP[4] }}>검색 대상 카메라 <span style={{ ...TYPE.label1, fontWeight: W.bold, color: SEM.label.strong, ...tnum }}>{num(pickedCount)}</span> 대</div>)}
          {summary(2, '어떤 옷', outfitLines, outfitError)}
          <span style={{ flex: 1 }} />
          <Message tone="info">조건은 결과 화면에서도 바꿀 수 있습니다. 옷차림을 고르지 않으면 시간과 장소만으로 찾습니다.</Message>
        </div>
      </div>
      <div style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: SP[12], padding: `${SP[12]} ${SP[32]}`, borderTop: `1px solid ${LINE}`, background: STRIP }}>
        <Button variant="ghost" size="default" onClick={resetAll}><Icon name="cycle" size={16} />검색 조건 초기화</Button>
        <span style={{ flex: 1 }} />
        {stepError ? <Notice severity="error">{stepError}</Notice> : null}
        {/* 취소 — 바꾼 조건을 버리고 들어오기 전 결과로(세 단계 모두). 처음 판(레이캐스트 · 팔란티어)은 그때 모습 그대로 둡니다. */}
        {ray || pal ? null : <Button variant="outline" size="lg" title="바꾼 조건을 버리고 이전 검색 결과로 돌아갑니다" onClick={cancelWizard}>취소하고 결과로</Button>}
        <Button variant="outline" size="lg" disabled={step === 0} onClick={() => setStep(step - 1)} style={{ minWidth: 96 }}>이전</Button>
        <Button size="lg" disabled={nextOff} onClick={goNextKeep} style={{ minWidth: 128, ...cta }}>{step === 2 ? '사람 찾기' : '다음'}{ray ? <span style={{ display: 'inline-flex', gap: SP[2], marginLeft: SP[4] }}><GisRayKey light>Ctrl</GisRayKey><GisRayKey light>↵</GisRayKey></span> : null}</Button>
      </div>
    </div>
  );

  // ── 결과 ───────────────────────────────────────────────
  const STATUS = { ok: ['분석 완료', T.positive, 'green'], empty: ['분석 완료', T.positive, 'green'], countfail: ['분석 완료', T.positive, 'green'], loading: ['검색 중', EMPH, 'blue'], partial: ['분석 미완료', T.cautionary, 'yellow'], down: ['연결 확인 필요', T.error, 'red'] }[state] || ['분석 완료', T.positive, 'green'];
  const condChip = (i, title, text) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: SP[10], minWidth: 0, padding: `${SP[4]} ${SP[4]} ${SP[4]} ${SP[12]}`, borderRadius: TILE, background: FILL, border: `1px solid ${FILL_EDGE}` }}>
      <span style={{ flex: 'none', ...TYPE.caption1, fontWeight: W.semibold, color: SEM.label.alternative }}>{title}</span>
      <span style={{ ...TYPE.label2, color: SEM.label.strong, ...clip, ...tnum }}>{text}</span>
      <Button variant="ghost" size="icon-xs" ariaLabel={`${title} 조건 고치기`} onClick={() => goStepKeep(i)}><Icon name="edit" size={14} /></Button>
    </div>
  );
  // 결과가 없을 때 · 불러오는 중 · 서버에 닿지 않을 때 — 가운데 한 덩어리(무슨 일인지 + 다음에 할 일).
  const blank = (mark, title, sub, actions) => (
    <div role="status" style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: SP[8], textAlign: 'center' }}>
      {mark}
      <div style={{ ...TYPE.heading2, fontWeight: W.bold, color: SEM.label.strong, marginTop: SP[8] }}>{title}</div>
      <div style={{ ...TYPE.body2, color: SEM.label.alternative }}>{sub}</div>
      <div style={{ display: 'flex', gap: SP[8], marginTop: SP[12] }}>{actions}</div>
    </div>
  );
  const editBtn = <Button variant="outline" size="default" onClick={() => goStepKeep(0)}>조건 수정</Button>;
  // ── 레이캐스트 결의 조건 줄 · 도구 줄 부품(autoRaycast 에서만) ─────────────
  //   조건 칸 = raycast.md command-palette-row(투명 · 6px 10px · 둥글기 6) 를 surface-card 판 하나에 이어 붙임 + 색 타일 + 키캡(1 · 2 · 3 = 그 단계로).
  //   알약 = pill-tab(투명 · 본문 글자 · 4px 10px · 둥글기 끝까지) · 고르면 한 단 밝은 면 + 밝은 글자. 짜임 · 키는 에이전트 해석.
  //   `ray &&` 로 감싼 까닭 — 고속검색_01 의 MCP 코드에서 걷어 내기(prune autoRaycast)가 정의까지 통째로 지우게.
  const raySeg = ray && ((i, icon, tone, title, text) => (
    <button key={title} type="button" className="pds-focus pds-tree-row" aria-label={`${title} 조건 고치기 — ${text}`} onClick={() => goStepKeep(i)} style={{ flex: '0 1 auto', minWidth: 0, display: 'flex', alignItems: 'center', gap: SP[8], padding: `${SP[6]} ${SP[10]}`, borderRadius: R[6], border: 'none', background: 'transparent', cursor: 'pointer', fontFamily: T.font, textAlign: 'left' }}>
      <GisRayTile icon={icon} tone={tone} size={20} />
      <span style={{ flex: 'none', ...TYPE.caption1, color: SEM.label.alternative }}>{title}</span>
      <span style={{ minWidth: 0, ...TYPE.label2, fontWeight: W.medium, color: ray.ink, ...clip, ...tnum }}>{text}</span>
      <GisRayKey>{i + 1}</GisRayKey>
    </button>
  ));
  const rayPill = ray && (({ on, disabled = false, onClick, ariaLabel, children }) => (
    <button type="button" aria-pressed={on} aria-label={ariaLabel} disabled={disabled} className="pds-focus" onClick={onClick} style={{ flex: 'none', display: 'inline-flex', alignItems: 'center', gap: SP[6], height: SP[24], padding: `0 ${SP[10]}`, boxSizing: 'border-box', borderRadius: R.full, border: `1px solid ${on ? ray.lineStrong : ray.line}`, background: on ? ray.chip : ray.base, color: on ? ray.ink : ray.body, cursor: disabled ? 'not-allowed' : 'pointer', opacity: disabled ? 0.4 : 1, fontFamily: T.font, ...TYPE.caption1, fontWeight: W.medium, whiteSpace: 'nowrap', ...tnum }}>{children}</button>
  ));
  const rayTabs = ray && ((ariaLabel, items, value, onChange) => (
    <div role="group" aria-label={ariaLabel} style={{ flex: 'none', display: 'inline-flex', alignItems: 'center', gap: SP[2], padding: SP[2], borderRadius: R.full, border: `1px solid ${ray.line}`, background: ray.card }}>
      {items.map((it) => {
        const on = it.value === value;
        return <button key={it.value} type="button" aria-pressed={on} className="pds-focus" onClick={() => onChange(it.value)} style={{ height: SP[24], padding: `0 ${SP[10]}`, borderRadius: R.full, border: 'none', cursor: 'pointer', background: on ? ray.chip : 'transparent', color: on ? ray.ink : ray.body, fontFamily: T.font, ...TYPE.caption1, fontWeight: on ? W.semibold : W.regular, ...tnum }}>{it.label}</button>;
      })}
    </div>
  ));
  // ── 팔란티어 결의 조건 줄 · 도구 줄 부품(autoPalantir 에서만) ─────────────
  //   조건 칸 = md index-divider-row 를 가로로 — 소수 색인(/0.1) · 은색 이름 · 흰 값, 칸 사이 1px 은색 실선 · 누르면 그 단계로(1 · 2 · 3 키도 같음).
  //   알약 = md filter-pill(모서리 4 · 1px 실선) · 고르면 흰 면 + 잉크 글자(어두운 면이라 md 의 canvas 활성을 그대로 흰색으로). 숫자는 고정폭.
  //   `pal &&` 로 감싼 까닭 — _01 · _02 의 MCP 코드에서 걷어 내기(prune autoPalantir)가 정의까지 통째로 지우게.
  const palSeg = pal && ((i, title, text) => (
    <button key={title} type="button" className="pds-focus pds-tree-row" aria-label={`${title} 조건 고치기 — ${text}`} onClick={() => goStepKeep(i)} style={{ flex: '1 1 0', minWidth: 0, display: 'flex', alignItems: 'baseline', gap: SP[10], padding: `${SP[10]} ${SP[16]}`, border: 'none', borderLeft: i ? `1px solid ${pal.line}` : 'none', background: 'transparent', cursor: 'pointer', fontFamily: T.font, textAlign: 'left' }}>
      <span style={{ flex: 'none', fontFamily: pal.mono, ...TYPE.caption1, letterSpacing: '0.04em', color: pal.silver }}>/0.{i + 1}</span>
      <span style={{ flex: 'none', ...TYPE.label2, color: pal.silver }}>{title}</span>
      <span style={{ minWidth: 0, ...TYPE.label1, fontWeight: W.medium, color: pal.ink, ...clip, ...tnum }}>{text}</span>
    </button>
  ));
  const palPill = pal && (({ on, disabled = false, onClick, ariaLabel, children }) => (
    <button type="button" aria-pressed={on} aria-label={ariaLabel} disabled={disabled} className="pds-focus" onClick={onClick} style={{ flex: 'none', display: 'inline-flex', alignItems: 'center', gap: SP[6], height: SP[24], padding: `0 ${SP[10]}`, boxSizing: 'border-box', borderRadius: R[4], border: `1px solid ${on ? pal.ink : pal.line}`, background: on ? pal.canvas : 'transparent', color: on ? pal.paper : pal.ink, cursor: disabled ? 'not-allowed' : 'pointer', opacity: disabled ? 0.4 : 1, fontFamily: T.font, ...TYPE.caption1, fontWeight: W.medium, whiteSpace: 'nowrap', ...tnum }}>{children}</button>
  ));
  const palTabs = pal && ((ariaLabel, items, value, onChange) => (
    <div role="group" aria-label={ariaLabel} style={{ flex: 'none', display: 'inline-flex', alignItems: 'stretch', borderRadius: R[4], border: `1px solid ${pal.line}`, overflow: 'hidden' }}>
      {items.map((it, k) => {
        const on = it.value === value;
        return <button key={it.value} type="button" aria-pressed={on} className="pds-focus" onClick={() => onChange(it.value)} style={{ height: SP[24], padding: `0 ${SP[10]}`, border: 'none', borderLeft: k ? `1px solid ${pal.line}` : 'none', cursor: 'pointer', background: on ? pal.canvas : 'transparent', color: on ? pal.paper : pal.silver, fontFamily: T.font, ...TYPE.caption1, fontWeight: on ? W.semibold : W.regular, ...tnum }}>{it.label}</button>;
      })}
    </div>
  ));
  // 고정폭 숫자 · 키 표시(대괄호) — 팔란티어 결은 키캡 대신 글자로 적습니다(md 의 mono caption).
  const palMono = pal && ((text, color = pal.silver) => <span style={{ fontFamily: pal.mono, ...TYPE.caption1, letterSpacing: '0.02em', color, whiteSpace: 'nowrap' }}>{text}</span>);
  //   키 안내 = 대괄호 키만 고정폭 · 한국어 이름은 PINTEL 글꼴(고정폭 글꼴에 한글이 없어 대체 글꼴이 넓게 벌어짐 · 캡처로 확인).
  const palHint = pal && ((keys, label, color = pal.silver) => <span style={{ flex: 'none', display: 'inline-flex', alignItems: 'baseline', gap: SP[4], whiteSpace: 'nowrap' }}>{palMono(keys, color)}<span style={{ ...TYPE.caption1, color }}>{label}</span></span>);
  const palDot = pal && ((c, size = 8) => <span aria-hidden="true" style={{ flex: 'none', width: size, height: size, borderRadius: R.full, background: c }} />);
  // 팔란티어 결 옷 속성 줄(상의 · 하의, 위 1px 실선) — 결과 카드 · 관심 후보 카드가 같이 씁니다. on = 고른 카드(흰 면)라 잉크 글자 · 옅은 잉크 선.
  const palAttrLine = pal && ((title, color, kind, on = false) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: SP[8], minWidth: 0, padding: `${SP[6]} 0`, borderTop: `1px solid ${on ? pal.paperLine : pal.line}` }}>
      <span style={{ flex: 'none', width: SP[24], ...TYPE.caption1, color: on ? pal.graphite : pal.silver }}>{title}</span>
      {dot(color, 10, on)}
      <span style={{ flex: 'none', ...TYPE.label2, fontWeight: W.semibold, color: on ? pal.paper : pal.ink }}>{color}</span>
      <span style={{ minWidth: 0, ...TYPE.caption1, color: on ? pal.graphite : pal.silver, ...clip }}>{kind}</span>
    </div>
  ));
  const retryBtn = <Button size="default" onClick={resetResult} style={cta ?? undefined}>다시 조회</Button>;
  // 레이캐스트 결 옷 속성 칩(상의 · 하의) — 결과 카드 · 관심 후보 카드가 같이 씁니다.
  const rayAttrChip = ray && ((title, color, kind) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: SP[8], minWidth: 0 }}>
      <span style={{ flex: 'none', width: SP[24], ...TYPE.caption1, color: SEM.label.alternative }}>{title}</span>
      <span style={{ minWidth: 0, display: 'inline-flex', alignItems: 'center', gap: SP[6], height: SP[24], padding: `0 ${SP[8]}`, boxSizing: 'border-box', borderRadius: R[6], background: ray.chip, ...clip }}>
        {dot(color)}
        <span style={{ ...TYPE.label2, fontWeight: W.semibold, color: ray.ink }}>{color}</span>
        <span style={{ ...TYPE.caption1, color: ray.body, ...clip }}>· {kind}</span>
      </span>
    </div>
  ));
  const resultCard = (r, i) => {
    const on = open?.id === r.id, fav = isFav(r);
    const no = pageNow * PAGE + i + 1;
    // 레이캐스트 결 카드 — store-extension-card(surface · hairline · 둥글기)에 사진을 여백 없이 왼쪽 끝까지 채우고,
    //   큰 시각 · 옷 속성을 칩 두 개(상의 · 하의)로 묶음 · 카메라는 회색 타일 줄 · 관심 후보 책갈피는 노랑(md accent-yellow). 짜임은 에이전트 해석.
    if (ray) {
      const attrChip = rayAttrChip;
      return (
        <div key={r.id} style={{ position: 'relative', display: 'grid', minWidth: 0 }}>
          <div role="button" tabIndex={0} aria-pressed={on} aria-label={`${no}번째 후보 — ${r.date} ${r.time} ${r.dong || '동 미지정'}`} className="pds-focus" onClick={() => openCard(on ? null : r)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openCard(on ? null : r); } }} style={{ display: 'flex', minWidth: 0, overflow: 'hidden', borderRadius: R[10], cursor: 'pointer', background: on ? ray.pick : ray.card, border: `1px solid ${on ? ray.ink : ray.line}`, transition: `background ${MO.fast} ${MO.standard}, border-color ${MO.fast} ${MO.standard}` }}>
            <div style={{ position: 'relative', flex: 'none', display: 'flex', borderRight: `1px solid ${ray.line}` }}>
              <FsPhoto load={load} person={r.person} src={photoOf(r.person)} bg={on ? ray.pick : ray.card} label={`검출 사진 — 상의 ${r.person.up} ${r.person.sleeve} · 하의 ${r.person.lo} ${r.person.kind}`} />
            </div>
            <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: SP[6], padding: `${SP[12]} ${SP[12]} ${SP[10]}` }}>
              <span style={{ ...TYPE.caption2, color: SEM.label.assistive, ...tnum }}>#{no}</span>
              <span style={{ ...TYPE.heading1, fontWeight: W.bold, color: ray.ink, letterSpacing: 0, ...tnum }}>{r.time}</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: SP[6], minWidth: 0 }}>
                <span style={{ flex: 'none', ...TYPE.caption1, color: ray.body, ...tnum }}>{r.date.slice(5)}</span>
                <GisRayTag tone={r.dong ? 'blue' : undefined}>{r.dong || '동 미지정'}</GisRayTag>
              </div>
              {/* 옷 속성은 시각 바로 아래에 붙이고, 남는 높이는 카메라 줄 위로 보냅니다 — 전에는 시각과 옷 속성 사이가 70px 쯤 비었습니다(점검 2026-12-22). */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: SP[6], marginTop: SP[6] }}>
                {attrChip('상의', r.person.up, r.person.sleeve)}
                {attrChip('하의', r.person.lo, r.person.kind)}
              </div>
              <span style={{ flex: 1 }} />
              {/* 카메라 줄 — 관심 후보 카드와 같은 두 줄(이름 · 구 · 관리번호 · 연번). */}
              <div style={{ display: 'flex', alignItems: 'center', gap: SP[8], minWidth: 0, paddingTop: SP[8], borderTop: `1px solid ${ray.line}` }}>
                <GisRayTile icon="videocam" size={20} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div title={r.cam.name} style={{ ...TYPE.label2, color: ray.ink, ...clip }}>{r.cam.name}</div>
                  <div style={{ ...TYPE.caption2, color: ray.body, ...clip, ...tnum }}>{r.cam.gu} · {r.cam.id} · 연번 {num(r.cam.no)}</div>
                </div>
              </div>
            </div>
          </div>
          {r.hasAlt ? <span style={{ position: 'absolute', left: SP[8], bottom: SP[8], display: 'flex' }}><Button variant="secondary" size="xs" shape="pill" labelSize="xs" ariaLabel={`${no}번째 후보 다른 사진 1장 — 나란히 보기`} onClick={() => openCard(r, 'both')}>다른 사진 1장</Button></span> : null}
          <span style={{ position: 'absolute', top: SP[8], right: SP[8], display: 'flex' }}>
            <Button variant="ghost" size="icon-xs" ariaPressed={fav} ariaLabel={fav ? '관심 후보에서 빼기' : '관심 후보에 담기'} title={fav ? '관심 후보에서 빼기' : '관심 후보에 담기'} onClick={() => toggleFav(r)}><FsGlyph name="bookmark" size={16} color={fav ? ray.yellow : ray.body} filled={fav} /></Button>
          </span>
        </div>
      );
    }
    // 팔란티어 결 카드 — 편집물 결: 고정폭 색인(/01) · 큰 가는 시각(자간 좁힘) · 초록 점 동 · 1px 실선으로 나눈 옷 속성 줄 · 고정폭 카메라.
    //   고른 카드는 면을 뒤집습니다(흰 canvas · 잉크 글자 · 초록 점은 md accent 그대로) — 어두운 판 위에서 팔란티어 결이 가장 또렷한 자리. 짜임은 에이전트 해석.
    if (pal) {
      const fg = on ? pal.paper : pal.ink, sub = on ? pal.graphite : pal.silver, rule = on ? pal.paperLine : pal.line;
      const attrLine = (title, color, kind) => palAttrLine(title, color, kind, on);
      return (
        <div key={r.id} style={{ position: 'relative', display: 'grid', minWidth: 0 }}>
          <div role="button" tabIndex={0} aria-pressed={on} aria-label={`${no}번째 후보 — ${r.date} ${r.time} ${r.dong || '동 미지정'}`} className="pds-focus" onClick={() => openCard(on ? null : r)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openCard(on ? null : r); } }} style={{ display: 'flex', minWidth: 0, overflow: 'hidden', borderRadius: R[2], cursor: 'pointer', background: on ? pal.canvas : pal.face, border: `1px solid ${on ? pal.canvas : pal.line}`, transition: `background ${MO.fast} ${MO.standard}, border-color ${MO.fast} ${MO.standard}` }}>
            <div style={{ position: 'relative', flex: 'none', display: 'flex', borderRight: `1px solid ${rule}` }}>
              <FsPhoto load={load} person={r.person} src={photoOf(r.person)} label={`검출 사진 — 상의 ${r.person.up} ${r.person.sleeve} · 하의 ${r.person.lo} ${r.person.kind}`} />
            </div>
            <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', padding: `${SP[10]} ${SP[12]} ${SP[8]}` }}>
              <span style={{ fontFamily: pal.mono, ...TYPE.caption1, letterSpacing: '0.04em', color: sub }}>/{String(no).padStart(2, '0')}</span>
              <span style={{ ...(gridCols >= 6 ? TYPE.title2 : TYPE.display3), fontWeight: W.light, letterSpacing: '-0.045em', color: fg, ...tnum }}>{r.time}</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: SP[8], minWidth: 0 }}>
                <span style={{ flex: 'none', fontFamily: pal.mono, ...TYPE.caption1, color: sub }}>{r.date.slice(5).replace('-', '.')}</span>
                {palDot(r.dong ? (on ? pal.accent : pal.mark) : sub, 6)}
                <span style={{ minWidth: 0, ...TYPE.label2, fontWeight: W.medium, color: r.dong ? fg : sub, ...clip }}>{r.dong || '동 미지정'}</span>
              </div>
              <span style={{ flex: 1 }} />
              {attrLine('상의', r.person.up, r.person.sleeve)}
              {attrLine('하의', r.person.lo, r.person.kind)}
              <div style={{ display: 'flex', alignItems: 'center', gap: SP[6], minWidth: 0, paddingTop: SP[6], borderTop: `1px solid ${rule}` }}>
                <Icon name="videocam" size={12} color={sub} />
                <span title={r.cam.name} style={{ minWidth: 0, ...TYPE.caption1, color: sub, ...clip }}>{r.cam.name}</span>
              </div>
            </div>
          </div>
          {r.hasAlt ? <span style={{ position: 'absolute', left: SP[8], bottom: SP[8], display: 'flex' }}><Button variant="secondary" size="xs" shape="pill" labelSize="xs" ariaLabel={`${no}번째 후보 다른 사진 1장 — 나란히 보기`} onClick={() => openCard(r, 'both')}>다른 사진 1장</Button></span> : null}
          <span style={{ position: 'absolute', top: SP[6], right: SP[6], display: 'flex' }}>
            <Button variant="ghost" size="icon-xs" ariaPressed={fav} ariaLabel={fav ? '관심 후보에서 빼기' : '관심 후보에 담기'} title={fav ? '관심 후보에서 빼기' : '관심 후보에 담기'} onClick={() => toggleFav(r)}><FsGlyph name="bookmark" size={16} color={fav ? (on ? pal.accent : pal.mark) : sub} filled={fav} /></Button>
          </span>
        </div>
      );
    }
    return (
      <div key={r.id} style={{ position: 'relative', display: 'grid', minWidth: 0 }}>
        <div role="button" tabIndex={0} aria-pressed={on} aria-label={`${pageNow * PAGE + i + 1}번째 후보 — ${r.date} ${r.time} ${placeOf(r)}`} className={neo ? 'pds-focus fs-lock-host' : 'pds-focus'} onClick={() => openCard(on ? null : r)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openCard(on ? null : r); } }} style={{ display: 'flex', gap: SP[12], minWidth: 0, padding: SP[12], borderRadius: R[10], cursor: 'pointer', backgroundColor: on ? PICK : FACE, backgroundImage: LIT, border: `1px solid ${on ? PICK_EDGE : EDGE}`, transition: `background-color ${MO.fast} ${MO.standard}, border-color ${MO.fast} ${MO.standard}` }}>
          <div style={{ position: 'relative', flex: 'none', display: 'flex' }}>
            <FsPhoto load={load} person={r.person} src={photoOf(r.person)} bg="transparent" mark={neo ? { bottom: r.hasAlt ? SP[36] : null } : null} label={`검출 사진 — 상의 ${r.person.up} ${r.person.sleeve} · 하의 ${r.person.lo} ${r.person.kind}`} />
          </div>
          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
            <span style={{ ...TYPE.caption1, color: SEM.label.alternative, ...tnum }}>{r.date}</span>
            <span style={{ ...TYPE.heading2, fontWeight: W.bold, color: SEM.label.strong, ...tnum }}>{r.time}</span>
            <span title={placeOf(r)} style={{ ...TYPE.label1, fontWeight: W.semibold, color: SEM.label.normal, ...clip }}>{placeOf(r)}</span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: SP[4], marginTop: SP[10] }}>
              {attrRows(r.person).map(([k, v, c]) => (
                <div key={k} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: SP[8] }}>
                  <span style={{ ...TYPE.caption1, color: SEM.label.alternative }}>{k}</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: SP[6], ...TYPE.label2, color: SEM.label.normal }}>{c ? dot(v) : null}{v}</span>
                </div>
              ))}
            </div>
            <span style={{ flex: 1 }} />
            {/* 카메라 이름 — 두 줄까지(한 줄이면 가운데가 비어 있는데도 이름이 잘렸음 · 2026-12-23). */}
            <span title={r.cam.name} style={{ ...TYPE.caption1, color: SEM.label.alternative, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', wordBreak: 'break-all' }}>{r.cam.name}</span>
          </div>
        </div>
        {/* 다른 사진 — 누르면 후보 상세가 「나란히 보기」로 열립니다(카드 누름과 겹치지 않게 카드 밖 형제로 얹음). */}
        {r.hasAlt ? <span style={{ position: 'absolute', left: SP[16], bottom: SP[16], display: 'flex' }}><Button variant="secondary" size="xs" shape="pill" labelSize="xs" ariaLabel={`${pageNow * PAGE + i + 1}번째 후보 다른 사진 1장 — 나란히 보기`} onClick={() => openCard(r, 'both')}>다른 사진 1장</Button></span> : null}
        <span style={{ position: 'absolute', top: SP[8], right: SP[8], display: 'flex' }}>
          <Button variant="ghost" size="icon-xs" ariaPressed={fav} ariaLabel={fav ? '관심 후보에서 빼기' : '관심 후보에 담기'} title={fav ? '관심 후보에서 빼기' : '관심 후보에 담기'} onClick={() => toggleFav(r)}><FsGlyph name="bookmark" size={16} color={fav ? EMPH : SEM.label.alternative} filled={fav} /></Button>
        </span>
      </div>
    );
  };
  // 후보 상세 — 목록 한 열 자리를 받아 오른쪽에 섭니다(목록은 한 열 줄어듦).
  const detailW = Math.floor((LAYOUT.designWidth - 32 - (colN - 1) * 12) / colN);
  const photoW = detailW - 34;
  const detail = !open ? null : (
    <div style={{ ...panel, flex: `0 0 ${detailW}px`, display: 'flex', flexDirection: 'column', minHeight: 0, background: lit(BAR) }}>
      <div style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: SP[8], padding: `${SP[10]} ${SP[12]} ${SP[10]} ${SP[16]}`, borderBottom: `1px solid ${LINE}` }}>
        <span style={{ ...TYPE.headline1, fontWeight: W.bold, color: SEM.label.strong }}>후보 상세</span>
        <Badge variant="secondary" size="sm">{pageNow * PAGE + openIdx + 1}번째</Badge>
        <span style={{ flex: 1 }} />
        <Button variant="outline" size="xs" disabled={openIdx <= 0} onClick={() => openCard(shown[openIdx - 1])}>이전</Button>
        <Button variant="outline" size="xs" disabled={openIdx >= shown.length - 1} onClick={() => openCard(shown[openIdx + 1])}>다음</Button>
        <Button variant="ghost" size="xs" onClick={closeCard}>닫기</Button>
      </div>
      <div className="prevax-scroll" style={{ flex: 1, minHeight: 0, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: SP[12], padding: SP[16] }}>
        {/* 사진 자리 — 아래 글이 쓰고 남은 높이를 다 씁니다(300 고정이라 밑에 빈 칸이 남던 것 · 2026-12-23). 보기를 바꿔도 자리는 그대로. */}
        <div style={{ flex: '1 0 300px', minHeight: 0, display: 'flex', gap: SP[8], alignItems: 'center', justifyContent: 'center' }}>
          {photoMode === 'both' && open.hasAlt ? (
            <>
              <FsPhoto load={load} person={open.person} src={photoOf(open.person)} w={(photoW - 8) / 2} h={photoW - 8} bg="transparent" mark={neo ? { on: true } : null} label="대표 사진" />
              <FsPhoto load={load} person={open.person} src={photoOf(open.person, true)} w={(photoW - 8) / 2} h={photoW - 8} bg="transparent" mark={neo ? { on: true } : null} label="다른 사진" />
            </>
          ) : (
            <FsPhoto key={`${open.id}-${photoMode}`} load={load} person={open.person} src={photoOf(open.person, photoMode === 'alt' && open.hasAlt)} w={photoW} h="100%" bg="transparent" mark={neo ? { on: true } : null} label={photoMode === 'alt' && open.hasAlt ? '다른 사진' : '대표 사진'} />
          )}
        </div>
        {open.hasAlt
          ? <Segmented block size={ray ? 'default' : 'sm'} ariaLabel="사진 보기" items={[{ value: 'main', label: '대표 사진' }, { value: 'alt', label: '다른 사진' }, { value: 'both', label: '나란히 보기' }]} value={photoMode} onChange={setPhotoMode} />
          : <div style={{ display: 'flex' }}><Badge variant="secondary" size="sm">대표 사진 1장</Badge></div>}
        <div>
          <div style={{ ...TYPE.label2, color: SEM.label.alternative, ...tnum }}>{open.date}</div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: SP[10] }}>
            <span style={{ ...TYPE.title3, fontWeight: W.bold, color: SEM.label.strong, ...tnum }}>{open.time}</span>
            <span style={{ ...TYPE.headline2, fontWeight: W.semibold, color: SEM.label.normal }}>{placeOf(open)}</span>
          </div>
        </div>
        <div>
          <div style={{ ...TYPE.label1, color: SEM.label.normal, wordBreak: 'break-all' }}>{open.cam.name}</div>
          <div style={{ ...TYPE.caption1, color: SEM.label.alternative, marginTop: SP[2], ...tnum }}>{open.cam.id} · 연번 {num(open.cam.no)}</div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: SP[8] }}>
          {attrRows(open.person).map(([k, v, c]) => (
            <div key={k} style={{ padding: `${SP[8]} ${SP[10]}`, borderRadius: TILE, background: FILL }}>
              <div style={{ ...TYPE.caption1, color: SEM.label.alternative }}>{k}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: SP[6], ...TYPE.label1, fontWeight: W.semibold, color: SEM.label.strong, marginTop: SP[2] }}>{c ? dot(v, 12) : null}{v}</div>
            </div>
          ))}
        </div>
        <Button variant={isFav(open) ? 'secondary' : 'default'} size="default" ariaPressed={isFav(open)} onClick={() => toggleFav(open)} style={isFav(open) ? undefined : cta ?? undefined}><FsGlyph name="bookmark" size={16} filled={isFav(open)} />{isFav(open) ? '관심 해제' : '관심 추가'}</Button>
        {ray || pal ? null : <div style={{ ...TYPE.caption1, color: SEM.label.assistive, textAlign: 'center' }}>← → 이동 · Esc 닫기</div>}
      </div>
    </div>
  );
  // 카드가 실제로 깔려 있는가 — 로딩 · 사용 불가 · 결과 없음이면 「후보 열기 ↵」 안내를 내지 않습니다(열 카드가 없음).
  const cardsOn = state !== 'loading' && state !== 'down' && shown.length > 0;
  const result = view !== 'result' ? null : (
    <div style={{ position: 'relative', flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
      {/* 조건 줄 — 지금 무엇으로 찾았는지. 각 조건의 연필이 그 단계로 돌아갑니다. */}
      <div style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: SP[8], padding: `${SP[8]} ${SP[16]}`, borderBottom: `1px solid ${LINE}` }}>
        {ray ? (
          <>
            <div role="group" aria-label="지금 검색 조건 — 1 · 2 · 3 키로 고치기" style={{ position: 'relative', minWidth: 0, display: 'flex', alignItems: 'center', gap: SP[2], padding: SP[2], borderRadius: R[10], background: ray.card, border: `1px solid ${ray.line}` }}>
              {raySeg(0, 'schedule', 'blue', '언제', whenLines.join(' · '))}
              <span aria-hidden="true" style={{ flex: 'none', width: 1, height: SP[20], background: ray.line }} />
              {raySeg(1, 'place', 'green', '어디서', `${whereLines[0]} · 카메라 ${num(pickedCount)}대`)}
              <span aria-hidden="true" style={{ flex: 'none', width: 1, height: SP[20], background: ray.line }} />
              {raySeg(2, 'label', 'yellow', '어떤 옷', hasOutfit ? `상의 ${upText || '상관없음'} / 하의 ${loText || '상관없음'}` : '조건 없음')}
            </div>
            <span style={{ flex: 1 }} />
            <GisRayHint label="조건 고치기" keys={['1', '2', '3']} />
          </>
        ) : pal ? (
          <>
            <div role="group" aria-label="지금 검색 조건 — 1 · 2 · 3 키로 고치기" style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'stretch', margin: `-${SP[8]} 0 -${SP[8]} -${SP[16]}` }}>
              {palSeg(0, '언제', whenLines.join(' · '))}
              {palSeg(1, '어디서', `${whereLines[0]} · 카메라 ${num(pickedCount)}대`)}
              {palSeg(2, '어떤 옷', hasOutfit ? `상의 ${upText || '상관없음'} / 하의 ${loText || '상관없음'}` : '조건 없음')}
            </div>
            <span style={{ flex: 'none', alignSelf: 'stretch', width: 1, margin: `-${SP[8]} 0`, background: pal.line }} />
            {palHint('[1][2][3]', '조건 고치기')}
          </>
        ) : (
          <>
            {condChip(0, '언제', whenLines.join(' · '))}
            {condChip(1, '어디서', `${whereLines[0]} · 카메라 ${num(pickedCount)}대`)}
            {condChip(2, '어떤 옷', hasOutfit ? `상의 ${upText || '상관없음'} / 하의 ${loText || '상관없음'}` : '조건 없음')}
            <span style={{ flex: 1 }} />
            <Button variant="outline" size="sm" onClick={() => goStepKeep(0)}>검색 조건 바꾸기</Button>
          </>
        )}
      </div>
      <div style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: SP[12], minHeight: SP[32], padding: `${SP[8]} ${SP[16]}` }}>
        {pal
          ? <span style={{ ...TYPE.heading1, fontWeight: W.light, letterSpacing: '-0.03em', color: pal.silver }}>검색 결과</span>
          : <span style={{ ...TYPE.headline1, fontWeight: W.bold, color: SEM.label.strong }}>검색 결과</span>}
        <span style={{ ...TYPE.caption1, color: SEM.label.assistive }}>합성 인물 · 동명과 검출 기록은 예시입니다</span>
        {!counted
          ? (pal ? palPill({ disabled: blocked, onClick: () => setCounted(true), children: <><Icon name="search" size={12} color={pal.ink} />전체 건수 확인</> }) : ray ? rayPill({ disabled: blocked, onClick: () => setCounted(true), children: <><Icon name="search" size={12} color={ray.body} />전체 건수 확인</> }) : <Button variant="outline" size="xs" disabled={blocked} onClick={() => setCounted(true)}>전체 건수 확인</Button>)
          : state === 'countfail' ? <Notice severity="error" action="다시 확인" onAction={() => setCounted(true)}>확인 실패</Notice>
          : pal ? <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: SP[4], ...TYPE.label2, color: pal.silver }}>전체<span style={{ fontFamily: pal.mono, ...TYPE.label1, color: pal.ink }}>{num(total)}</span>건</span>
          : ray ? <GisRayTag>전체 {num(total)}건</GisRayTag> : <Badge variant="secondary" count={total} unit="건">전체</Badge>}
        <span style={{ flex: 1 }} />
        {pal
          ? <span style={{ display: 'inline-flex', alignItems: 'center', gap: SP[6] }}>{palDot({ green: pal.mark, blue: pal.ink, yellow: pal.silver, red: pal.error }[STATUS[2]])}<span style={{ ...TYPE.label2, fontWeight: W.medium, color: pal.ink }}>{STATUS[0]}</span></span>
          : ray ? <GisRayTag tone={STATUS[2]}>{STATUS[0]}</GisRayTag> : <Badge tone={STATUS[1]} dot>{STATUS[0]}</Badge>}
        {when.approx ? (pal ? <span style={{ ...TYPE.label2, color: pal.ink }}>&apos;경&apos; 양 끝 포함</span> : ray ? <GisRayTag>&apos;경&apos; 양 끝 포함</GisRayTag> : <Badge variant="outline">&apos;경&apos; 양 끝 포함</Badge>) : null}
        {ray || pal || cardsOn ? <span style={{ ...TYPE.caption1, color: SEM.label.alternative, ...tnum }}>{open ? `목록 ${gridCols}열 · 상세 패널 1열` : `${gridCols}열 × 3행 · 화면당 ${gridCols * 3}장`}</span> : null}
        {pal ? palTabs('한 줄 카드 수', [{ value: '4', label: '4열' }, { value: '5', label: '5열' }, { value: '6', label: '6열' }], cols, setCols) : ray ? rayTabs('한 줄 카드 수', [{ value: '4', label: '4열' }, { value: '5', label: '5열' }, { value: '6', label: '6열' }], cols, setCols) : <Segmented size="sm" ariaLabel="한 줄 카드 수" items={[{ value: '4', label: '4열' }, { value: '5', label: '5열' }, { value: '6', label: '6열' }]} value={cols} onChange={setCols} />}
        {pal ? palTabs('정렬', [{ value: 'new', label: '최신순' }, { value: 'old', label: '과거순' }], sort, (v) => { setSort(v); setPage(0); setOpenId(null); }) : ray ? rayTabs('정렬', [{ value: 'new', label: '최신순' }, { value: 'old', label: '과거순' }], sort, (v) => { setSort(v); setPage(0); setOpenId(null); }) : <Segmented size="sm" ariaLabel="정렬" items={[{ value: 'new', label: '최신순' }, { value: 'old', label: '과거순' }]} value={sort} onChange={(v) => { setSort(v); setPage(0); setOpenId(null); }} />}
      </div>
      {hasOutfit && !blocked ? (
        <div style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: SP[8], padding: `0 ${SP[16]} ${SP[8]}` }}>
          <span style={{ ...TYPE.label2, fontWeight: W.semibold, color: SEM.label.neutral, marginRight: SP[4] }}>조건 넓히기</span>
          {RELAX.map((r) => {
            const on = relax[r.key];
            const more = r.can && !on ? countFor({ ...relax, [r.key]: true }) - countFor(relax) : 0;
            return (
              pal ? (
                <span key={r.key} style={{ display: 'contents' }}>{palPill({ on, disabled: !r.can, onClick: () => { setRelax((x) => ({ ...x, [r.key]: !x[r.key] })); resetResult(); }, children: <>{r.label}<span style={{ fontFamily: pal.mono, color: on ? pal.paper : pal.mark }}>{on ? '적용 중' : !r.can ? '해당 없음' : more > 50 ? '51+' : `+${more}`}</span></> })}</span>
              ) : ray ? (
                <span key={r.key} style={{ display: 'contents' }}>{rayPill({ on, disabled: !r.can, onClick: () => { setRelax((x) => ({ ...x, [r.key]: !x[r.key] })); resetResult(); }, children: <>{r.label}{on ? <span>적용 중</span> : !r.can ? <span>해당 없음</span> : <GisRayTag tone="green" compact>{more > 50 ? '51건 이상' : `+${more}건`}</GisRayTag>}</> })}</span>
              ) : (
              <Button key={r.key} variant={on ? 'secondary' : 'outline'} size="xs" shape="pill" ariaPressed={on} disabled={!r.can || (!on && more === 0)} onClick={() => { setRelax((x) => ({ ...x, [r.key]: !x[r.key] })); resetResult(); }}>
                {r.label}<span style={{ color: on ? 'inherit' : SEM.label.alternative, ...tnum }}>{on ? '적용 중' : !r.can ? '해당 없음' : more > 50 ? '51건 이상' : `+${more}건`}</span>
              </Button>
              )
            );
          })}
          <span style={{ ...TYPE.caption1, color: SEM.label.assistive, marginLeft: SP[4] }}>추가 수에서 현재 결과와 이미 열어 본 카드는 제외합니다.</span>
          <span style={{ flex: 1 }} />
          {pal ? palPill({ disabled: !relaxOn, onClick: () => { setRelax(NO_RELAX); resetResult(); }, children: '원래 조건' }) : ray ? rayPill({ disabled: !relaxOn, onClick: () => { setRelax(NO_RELAX); resetResult(); }, children: '원래 조건' }) : <Button variant="ghost" size="xs" disabled={!relaxOn} onClick={() => { setRelax(NO_RELAX); resetResult(); }}>원래 조건</Button>}
        </div>
      ) : null}
      <div style={{ flex: 1, minHeight: 0, display: 'flex', gap: SP[12], padding: `${SP[4]} ${SP[16]} ${SP[12]}` }}>
        {state === 'loading' ? blank(<Spinner size={32} thickness={3} />, '검색 결과를 불러오는 중입니다.', '조건이 넓으면 시간이 더 걸릴 수 있습니다.', <>{editBtn}<Button variant="ghost" size="default" onClick={() => goStepKeep(2)}>검색 취소</Button></>)
          : state === 'down' ? blank(<Icon name="error" size={32} color={T.error} />, '검색 서버에 연결할 수 없습니다.', '연결 상태를 확인한 뒤 다시 조회해 주세요.', <>{editBtn}{retryBtn}</>)
          : shown.length === 0 ? blank(<Icon name="search" size={32} color={SEM.label.assistive} />, '조건에 맞는 결과가 없습니다.', '시간, 장소 또는 옷차림을 다시 확인하세요.', <>{editBtn}{retryBtn}</>)
          : (
            <>
              <div style={{ flex: 1, minWidth: 0, minHeight: 0, display: 'flex', flexDirection: 'column', gap: SP[8] }}>
                {state === 'partial' ? <Message tone="caution" title="선택한 시간대의 분석이 끝나지 않았습니다.">미분석 구간이 있어 대상 유무를 판단할 수 없습니다. 아래는 지금까지 분석된 구간의 결과입니다.</Message> : null}
                <div className="prevax-scroll" style={{ flex: 1, minHeight: 0, overflowY: 'auto', display: 'grid', gridTemplateColumns: `repeat(${gridCols}, minmax(0, 1fr))`, gridAutoRows: `max(210px, calc((100% - ${SP[24]}) / 3))`, gap: SP[12], alignContent: 'start' }}>
                  {shown.map(resultCard)}
                </div>
              </div>
              {detail}
            </>
          )}
      </div>
      <div style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: SP[12], padding: `${SP[8]} ${SP[16]}`, borderTop: `1px solid ${LINE}`, background: STRIP }}>
        <span style={{ ...TYPE.label2, color: SEM.label.alternative, ...tnum }}>{shown.length ? `${num(pageNow * PAGE + 1)}–${num(pageNow * PAGE + shown.length)}번째 카드 · 검출 일시 ${sort === 'new' ? '최신순' : '과거순'}` : '표시할 카드가 없습니다'}</span>
        {ray ? (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: SP[16], marginLeft: SP[16] }}>
            {open ? <><GisRayHint label="관심" keys={['B']} strong /><GisRayHint label="이동" keys={['←', '→']} /><GisRayHint label="닫기" keys={['Esc']} /></> : cardsOn ? <GisRayHint label="후보 열기" keys={['↵']} strong /> : null}
            <GisRayHint label="문장으로 찾기" keys={['/']} />
          </span>
        ) : pal ? (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: SP[16], marginLeft: SP[16] }}>
            {open ? <>{palHint('[B]', '관심')}{palHint('[←][→]', '이동')}{palHint('[Esc]', '닫기')}</> : cardsOn ? palHint('[↵]', '후보 열기') : null}
            {palHint('[/]', '문장으로 찾기')}
          </span>
        ) : null}
        <span style={{ flex: 1 }} />
        <Button variant="outline" size="sm" disabled={pageNow === 0} onClick={() => { setPage(pageNow - 1); setOpenId(null); }}>이전</Button>
        <span style={{ ...TYPE.label2, color: SEM.label.normal, ...tnum }}>{pageNow + 1}쪽</span>
        <Button variant="outline" size="sm" disabled={pageNow >= pages - 1} onClick={() => { setPage(pageNow + 1); setOpenId(null); }}>다음</Button>
      </div>
    </div>
  );

  // ── 관심 후보 ──────────────────────────────────────────
  const favPage = view !== 'fav' ? null : (
    <div style={{ position: 'relative', flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
      {/* 레이캐스트 결 — 머리 줄 뒤로 빛 띠가 지나가므로 찾기 줄과 같은 검은 바탕(82%)을 깔아 글자를 읽히게 합니다(빛은 옅게 비침). */}
      <div style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: SP[12], padding: `${SP[12]} ${SP[16]}`, borderBottom: `1px solid ${LINE}`, background: ray ? ray.field : undefined }}>
        {ray ? (
          // 레이캐스트 결 — 목록 머리(글자 + 회색 건수 꼬리표) · 회색 안내 · 흰 주 단추에 키캡(Esc). 짜임은 에이전트 해석.
          <>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: SP[8] }}>
              <span style={{ ...TYPE.headline1, fontWeight: W.bold, color: ray.ink }}>관심 후보</span>
              <GisRayTag tone={favs.length ? 'yellow' : undefined}>{favs.length}</GisRayTag>
            </span>
            <span style={{ ...TYPE.caption1, color: ray.body }}>재검색해도 유지됩니다. 창을 새로 열면 비워집니다.</span>
            <span style={{ flex: 1 }} />
            <Button variant="ghost" size="sm" disabled={favs.length === 0} onClick={() => setFavs([])}>전체 해제</Button>
            <Button size="sm" onClick={() => setView(back)} style={cta}>목록으로 돌아가기<span style={{ display: 'inline-flex', marginLeft: SP[4] }}><GisRayKey light>Esc</GisRayKey></span></Button>
          </>
        ) : pal ? (
          // 팔란티어 결 — 편집물 머리: 가는 큰 제목(자간 좁힘) + 고정폭 건수 [06] · 은색 안내 · 테 알약(전체 해제) · 흰 주 단추에 [Esc]. 짜임은 에이전트 해석.
          <>
            <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: SP[10] }}>
              <span style={{ ...TYPE.title3, fontWeight: W.light, letterSpacing: '-0.035em', color: pal.ink }}>관심 후보</span>
              {palMono(`[${String(favs.length).padStart(2, '0')}]`, favs.length ? pal.mark : pal.silver)}
            </span>
            <span style={{ ...TYPE.caption1, color: pal.silver }}>재검색해도 유지됩니다. 창을 새로 열면 비워집니다.</span>
            <span style={{ flex: 1 }} />
            {palPill({ disabled: favs.length === 0, onClick: () => setFavs([]), children: '전체 해제' })}
            <Button size="sm" onClick={() => setView(back)} style={cta}>목록으로 돌아가기<span style={{ display: 'inline-flex', marginLeft: SP[6] }}>{palMono('[Esc]', pal.graphite)}</span></Button>
          </>
        ) : (
          <>
            <span style={{ ...TYPE.heading2, fontWeight: W.bold, color: SEM.label.strong }}>관심 후보 <span style={tnum}>{favs.length}</span>건</span>
            <span style={{ ...TYPE.label2, color: SEM.label.alternative }}>재검색해도 유지됩니다. 창을 새로 열면 비워집니다.</span>
            <span style={{ flex: 1 }} />
            <Button variant="outline" size="sm" disabled={favs.length === 0} onClick={() => setFavs([])}>전체 해제</Button>
            <Button size="sm" onClick={goBackKeep} style={cta ?? undefined}>목록으로 돌아가기</Button>
          </>
        )}
      </div>
      {favs.length === 0 ? blank(<FsGlyph name="bookmark" size={32} color={SEM.label.assistive} />, '담아 둔 관심 후보가 없습니다.', '결과 카드의 책갈피를 누르면 여기에 모입니다.', <Button variant="outline" size="default" onClick={goBackKeep}>목록으로 돌아가기</Button>) : (
        <div className="prevax-scroll" style={{ flex: 1, minHeight: 0, overflowY: 'auto', display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: SP[12], alignContent: 'start', padding: SP[16] }}>
          {favs.map((r, i) => ray ? (
            // 레이캐스트 결 관심 후보 카드 — 결과 카드와 같은 store-extension-card 짜임(사진을 왼쪽 끝까지 · hairline · 둥글기 10)에
            //   카메라 위치 줄 · 사진 장수 꼬리표를 더하고, 노란 책갈피(채움)를 누르면 관심에서 빠집니다. 짜임은 에이전트 해석.
            <div key={r.id} style={{ position: 'relative', display: 'flex', minWidth: 0, overflow: 'hidden', borderRadius: R[10], background: ray.card, border: `1px solid ${ray.line}` }}>
              <div style={{ flex: 'none', display: 'flex', borderRight: `1px solid ${ray.line}` }}>
                {/* 사진 칸 120×240(1:2) — 오른쪽 글자 높이(약 220)에 맞춰, 150×300 일 때 칩과 카메라 줄 사이에 생기던 80px 빈 칸을 없앰(2026-12-22). 크게 보기는 후보 상세에서. */}
                <FsPhoto load={load} person={r.person} src={photoOf(r.person)} w={120} h={240} bg={ray.card} label={`후보 ${i + 1} 대표 사진`} />
              </div>
              <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: SP[6], padding: `${SP[12]} ${SP[12]} ${SP[10]}` }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: SP[6], paddingRight: SP[28] }}>
                  <span style={{ ...TYPE.caption2, color: SEM.label.assistive, ...tnum }}>#{i + 1}</span>
                  <GisRayTag>{r.hasAlt ? '사진 2장' : '사진 1장'}</GisRayTag>
                </div>
                <span style={{ ...TYPE.heading1, fontWeight: W.bold, color: ray.ink, letterSpacing: 0, ...tnum }}>{r.time}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: SP[6], minWidth: 0 }}>
                  <span style={{ flex: 'none', ...TYPE.caption1, color: ray.body, ...tnum }}>{r.date}</span>
                  <GisRayTag tone={r.dong ? 'blue' : undefined}>{r.dong || '동 미지정'}</GisRayTag>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: SP[6], marginTop: SP[6] }}>
                  {rayAttrChip('상의', r.person.up, r.person.sleeve)}
                  {rayAttrChip('하의', r.person.lo, r.person.kind)}
                </div>
                <span style={{ flex: 1 }} />
                <div style={{ display: 'flex', alignItems: 'center', gap: SP[8], minWidth: 0, paddingTop: SP[8], borderTop: `1px solid ${ray.line}` }}>
                  <GisRayTile icon="videocam" size={20} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div title={r.cam.name} style={{ ...TYPE.label2, color: ray.ink, ...clip }}>{r.cam.name}</div>
                    <div style={{ ...TYPE.caption2, color: ray.body, ...clip, ...tnum }}>{r.cam.gu} · {r.cam.id} · 연번 {num(r.cam.no)}</div>
                  </div>
                </div>
              </div>
              <span style={{ position: 'absolute', top: SP[8], right: SP[8], display: 'flex' }}>
                <Button variant="ghost" size="icon-xs" ariaPressed ariaLabel={`후보 ${i + 1} 관심 해제`} title="관심 해제" onClick={() => toggleFav(r)}><FsGlyph name="bookmark" size={16} color={ray.yellow} filled /></Button>
              </span>
            </div>
          ) : pal ? (
            // 팔란티어 결 관심 후보 카드 — 결과 카드와 같은 편집물 짜임(사진을 왼쪽 끝까지 · 1px 실선 · 모서리 2 · 고정폭 색인 /01 · 가는 큰 시각 ·
            //   초록 점 동 · 실선으로 나눈 옷 속성 줄)에 전체 날짜 · 사진 장수 · 카메라 두 줄(이름 · 구 · 관리번호 · 연번)을 더하고,
            //   초록 책갈피(채움)를 누르면 관심에서 빠집니다. 사진 칸은 _02 와 같은 120×240(글 높이에 맞춤). 짜임은 에이전트 해석.
            <div key={r.id} style={{ position: 'relative', display: 'flex', minWidth: 0, overflow: 'hidden', borderRadius: R[2], background: pal.face, border: `1px solid ${pal.line}` }}>
              <div style={{ flex: 'none', display: 'flex', borderRight: `1px solid ${pal.line}` }}>
                <FsPhoto load={load} person={r.person} src={photoOf(r.person)} w={120} h={240} bg={pal.face} label={`후보 ${i + 1} 대표 사진`} />
              </div>
              <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', padding: `${SP[10]} ${SP[12]} ${SP[8]}` }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: SP[8], paddingRight: SP[24] }}>
                  {palMono(`/${String(i + 1).padStart(2, '0')}`)}
                  <span style={{ ...TYPE.caption1, color: pal.silver }}>{r.hasAlt ? '사진 2장' : '사진 1장'}</span>
                </div>
                <span style={{ ...TYPE.display3, fontWeight: W.light, letterSpacing: '-0.045em', color: pal.ink, ...tnum }}>{r.time}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: SP[8], minWidth: 0 }}>
                  {palMono(r.date.replaceAll('-', '.'))}
                  {palDot(r.dong ? pal.mark : pal.silver, 6)}
                  <span style={{ minWidth: 0, ...TYPE.label2, fontWeight: W.medium, color: r.dong ? pal.ink : pal.silver, ...clip }}>{r.dong || '동 미지정'}</span>
                </div>
                <span style={{ flex: 1, minHeight: SP[12] }} />
                {palAttrLine('상의', r.person.up, r.person.sleeve)}
                {palAttrLine('하의', r.person.lo, r.person.kind)}
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: SP[6], minWidth: 0, paddingTop: SP[6], borderTop: `1px solid ${pal.line}` }}>
                  <span style={{ flex: 'none', display: 'flex', paddingTop: SP[2] }}><Icon name="videocam" size={12} color={pal.silver} /></span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div title={r.cam.name} style={{ ...TYPE.label2, color: pal.ink, ...clip }}>{r.cam.name}</div>
                    <div style={{ ...TYPE.caption1, color: pal.silver, ...clip }}>{r.cam.gu} · {palMono(r.cam.id)} · 연번 {palMono(num(r.cam.no))}</div>
                  </div>
                </div>
              </div>
              <span style={{ position: 'absolute', top: SP[6], right: SP[6], display: 'flex' }}>
                <Button variant="ghost" size="icon-xs" ariaPressed ariaLabel={`후보 ${i + 1} 관심 해제`} title="관심 해제" onClick={() => toggleFav(r)}><FsGlyph name="bookmark" size={16} color={pal.mark} filled /></Button>
              </span>
            </div>
          ) : (
            <div key={r.id} style={{ ...panel, display: 'flex', gap: SP[16], padding: SP[16], minWidth: 0 }}>
              <FsPhoto load={load} person={r.person} src={photoOf(r.person)} w={120} h={240} bg="transparent" label={`후보 ${i + 1} 대표 사진`} />
              <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: SP[8] }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: SP[8] }}>
                  <span style={{ ...TYPE.label1, fontWeight: W.bold, color: SEM.label.strong, ...tnum }}>후보 {i + 1}</span>
                  <Badge variant="secondary" size="xs">{r.hasAlt ? '사진 2장' : '대표 사진 1장'}</Badge>
                </div>
                <div>
                  <div style={{ ...TYPE.caption1, color: SEM.label.alternative }}>검출 일시</div>
                  <div style={{ ...TYPE.headline1, fontWeight: W.bold, color: SEM.label.strong, ...tnum }}>{r.date} {r.time}</div>
                </div>
                <div>
                  <div style={{ ...TYPE.label2, color: SEM.label.normal, ...clip }} title={r.cam.name}>{r.cam.name}</div>
                  <div style={{ ...TYPE.caption1, color: SEM.label.alternative, ...clip, ...tnum }}>{placeOf(r)} · {r.cam.id} · 연번 {num(r.cam.no)}</div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: SP[4] }}>
                  {attrRows(r.person).map(([k, v, c]) => (
                    <div key={k} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: SP[8] }}>
                      <span style={{ ...TYPE.caption1, color: SEM.label.alternative }}>{k}</span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: SP[6], ...TYPE.label2, color: SEM.label.normal }}>{c ? dot(v) : null}{v}</span>
                    </div>
                  ))}
                </div>
                <span style={{ flex: 1 }} />
                <Button variant="outline" size="sm" onClick={() => toggleFav(r)}>관심 해제</Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  // ── 창 ─────────────────────────────────────────────────
  return (
    <div onKeyDown={onKeys} style={{ ...LAYOUT.frame, display: 'flex', flexDirection: 'column', background: ray ? ray.base : pal ? pal.base : SEM.background.normalNormal, border: `1px solid ${EDGE}`, borderRadius: R[10], overflow: 'hidden', fontFamily: T.font, color: SEM.label.normal, boxShadow: SEM.shadow.modal }}>
      <PrevaxTitleBar datetime="2026.12.15 09:12:40" />
      {/* 레이캐스트 결 — 탭 막대 자리를 큰 찾기 줄이 대신합니다(GIS 레이캐스트 전체와 같은 짜임 · 에이전트 해석). */}
      {/* 팔란티어 결 — 탭 막대 자리를 흰 머리 띠(md 홈페이지 결의 top-nav)가 대신합니다(에이전트 해석). */}
      {ray || pal ? null : <PrevaxTabBar active="이벤트조회" />}
      <div style={{ position: 'relative', flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', backgroundImage: BACKDROP }}>
        {/* 빛 사선 띠 — 창 위쪽에 한 번(GIS 레이캐스트와 같은 부품 · 본문은 그 위에 섬). */}
        {ray ? <div aria-hidden="true" style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', WebkitMaskImage: ray.glowFade, maskImage: ray.glowFade }}><GisRayGlowStripe /></div> : null}
        {ray ? (
          <div style={{ position: 'relative', flex: 'none', height: SP[56], display: 'flex', alignItems: 'center', gap: SP[12], padding: `0 ${SP[16]}`, boxSizing: 'border-box', borderBottom: `1px solid ${LINE}` }}>
            <GisRayTile icon="location_searching" tone="red" size={28} />
            <span style={{ flex: 'none', ...TYPE.headline2, fontWeight: W.semibold, color: ray.ink }}>사람 찾기</span>
            <span aria-hidden="true" style={{ flex: 'none', width: 1, height: SP[20], background: ray.lineStrong }} />
            <input data-fs-sentence="" className="pds-focus" aria-label="문장으로 찾기 — 찾을 내용" placeholder="문장으로 찾기 — 예시  어제 오후 3시경 해운대구 흰색 반팔 검정 바지" value={sentence} onChange={(e) => setSentence(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); applySentence(); } else if (e.key === 'Escape' && sentence) { e.preventDefault(); e.stopPropagation(); setSentence(''); } }} autoComplete="off" spellCheck={false} style={{ flex: 1, minWidth: 0, padding: `${SP[6]} ${SP[8]}`, borderRadius: R[8], background: ray.field, border: `1px solid ${ray.line}`, outline: 'none', color: ray.ink, fontFamily: T.font, ...TYPE.heading2, fontWeight: W.regular }} />
            {/* 알림은 불투명한 바탕 위에 — 뒤로 사선 띠가 지나가는 자리라 옅은 알림 면만으로는 글자가 묻힙니다. */}
            {sentenceMsg ? <span style={{ flex: 'none', display: 'inline-flex', borderRadius: R[8], background: ray.base }}><Notice severity={sentenceMsg.ok ? 'positive' : 'error'}>{sentenceMsg.text}</Notice></span> : null}
            <GisRayHint label="찾기" keys={['↵']} strong={Boolean(sentence.trim())} />
            <GisRayHint label="입력" keys={['/']} />
            <span aria-hidden="true" style={{ flex: 'none', width: 1, height: SP[20], background: ray.lineStrong }} />
            <Button variant="ghost" size="sm" ariaPressed={view === 'fav'} onClick={() => { if (view === 'fav') { setView(back); } else { setBack(view); setView('fav'); setOpenId(null); } }}>
              <FsGlyph name="bookmark" size={16} filled={favs.length > 0} />관심 후보<GisRayTag>{favs.length}</GisRayTag>
            </Button>
            <Button variant="outline" size="sm" onClick={newSearch}><Icon name="add" size={14} />새 검색</Button>
          </div>
        ) : pal ? (
          <div style={{ position: 'relative', flex: 'none', height: SP[56], display: 'flex', alignItems: 'center', gap: SP[12], padding: `0 ${SP[16]} 0 ${SP[20]}`, boxSizing: 'border-box', background: pal.canvas, color: pal.paper }}>
            <span aria-hidden="true" style={{ flex: 'none', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: SP[28], height: SP[28], borderRadius: R[2], background: pal.accent }}><Icon name="location_searching" size={16} color={pal.canvas} /></span>
            <nav aria-label="경로" style={{ flex: 'none', display: 'flex', alignItems: 'baseline', gap: SP[8], whiteSpace: 'nowrap' }}>
              <span style={{ ...TYPE.label2, color: pal.graphite }}>이벤트조회</span>
              <span aria-hidden="true" style={{ ...TYPE.label2, color: pal.graphite }}>/</span>
              <span aria-current="page" style={{ ...TYPE.headline2, fontWeight: W.semibold, letterSpacing: '-0.02em', color: pal.paper }}>사람 찾기</span>
            </nav>
            <span aria-hidden="true" style={{ flex: 'none', width: 1, height: SP[20], background: pal.paperLine, marginLeft: SP[8] }} />
            <input data-fs-sentence="" className="pds-focus" aria-label="문장으로 찾기 — 찾을 내용" placeholder="문장으로 찾기 — 예시  어제 오후 3시경 해운대구 흰색 반팔 검정 바지" value={sentence} onChange={(e) => setSentence(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); applySentence(); } else if (e.key === 'Escape' && sentence) { e.preventDefault(); e.stopPropagation(); setSentence(''); } }} autoComplete="off" spellCheck={false} style={{ flex: 1, minWidth: 0, height: SP[36], padding: `0 ${SP[12]}`, boxSizing: 'border-box', borderRadius: R[4], background: pal.canvasSoft, border: `1px solid ${pal.paperLine}`, outline: 'none', color: pal.paper, fontFamily: T.font, ...TYPE.body2 }} />
            {sentenceMsg ? <span style={{ flex: 'none', display: 'inline-flex', borderRadius: R[4], background: pal.base }}><Notice severity={sentenceMsg.ok ? 'positive' : 'error'}>{sentenceMsg.text}</Notice></span> : null}
            {palHint('[↵]', '찾기', pal.graphite)}{palHint('[/]', '입력', pal.graphite)}
            <span aria-hidden="true" style={{ flex: 'none', width: 1, height: SP[20], background: pal.paperLine }} />
            <button type="button" className="pds-focus" aria-pressed={view === 'fav'} onClick={() => { if (view === 'fav') { setView(back); } else { setBack(view); setView('fav'); setOpenId(null); } }} style={{ flex: 'none', display: 'inline-flex', alignItems: 'center', gap: SP[6], height: SP[32], padding: `0 ${SP[12]}`, boxSizing: 'border-box', borderRadius: R[4], border: `1px solid ${view === 'fav' ? pal.paper : pal.paperLine}`, background: view === 'fav' ? pal.canvasSoft : 'transparent', color: pal.paper, cursor: 'pointer', fontFamily: T.font, ...TYPE.label1, fontWeight: W.medium }}>
              <FsGlyph name="bookmark" size={16} color={favs.length > 0 ? pal.accent : pal.paper} filled={favs.length > 0} />관심 후보<span style={{ fontFamily: pal.mono, ...TYPE.label2, color: pal.graphite }}>{favs.length}</span>
            </button>
            <button type="button" className="pds-focus" onClick={newSearch} style={{ flex: 'none', display: 'inline-flex', alignItems: 'center', gap: SP[6], height: SP[32], padding: `0 ${SP[12]}`, boxSizing: 'border-box', borderRadius: R[4], border: `1px solid ${pal.paper}`, background: pal.paper, color: pal.canvas, cursor: 'pointer', fontFamily: T.font, ...TYPE.label1, fontWeight: W.semibold }}>
              <Icon name="add" size={14} color={pal.canvas} />새 검색
            </button>
          </div>
        ) : (
          <>
          {/* 머리 — 창 이름 · 문장으로 찾기 · 관심 후보 · 새 검색 */}
          <div style={{ position: 'relative', flex: 'none', display: 'flex', alignItems: 'center', gap: SP[12], padding: `${SP[8]} ${SP[16]}`, borderBottom: `1px solid ${LINE}`, background: STRIP }}>
            {neo ? <span aria-hidden="true" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 1, pointerEvents: 'none', background: `linear-gradient(90deg, transparent 0%, ${tone(T.primaryStrong, 50)} 12%, ${tone(T.primaryStrong, 18)} 45%, transparent 100%)` }} /> : null}
            <span aria-hidden="true" style={{ flex: 'none', width: 32, height: 32, borderRadius: R[8], display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: ROW_PICK }}><Icon name="location_searching" size={18} color={EMPH} /></span>
            <span style={{ ...TYPE.headline1, fontWeight: W.bold, color: SEM.label.strong, marginRight: SP[12] }}>사람 찾기</span>
            <div style={{ width: 520, flex: 'none' }}>
              <SearchField value={sentence} onChange={setSentence} onSubmit={applySentence} placeholder="예시  어제 오후 3시경 해운대구 흰색 반팔 검정 바지" ariaLabel="문장으로 찾기 — 찾을 내용" />
            </div>
            <Button variant="secondary" size="lg" onClick={applySentence}>문장으로 찾기</Button>
            {sentenceMsg ? <Notice severity={sentenceMsg.ok ? 'positive' : 'error'}>{sentenceMsg.text}</Notice> : null}
            <span style={{ flex: 1 }} />
            <Button variant={view === 'fav' ? 'secondary' : 'outline'} size="lg" ariaPressed={view === 'fav'} onClick={() => { if (view === 'fav') { setView(back); } else { setBack(view); setView('fav'); setOpenId(null); } }}>
              <FsGlyph name="bookmark" size={16} filled={favs.length > 0} />관심 후보 <span style={{ fontWeight: W.bold, ...tnum }}>{favs.length}</span>
            </Button>
            <Button variant="outline" size="lg" onClick={newSearch}><Icon name="add" size={16} />새 검색</Button>
          </div>
          </>
        )}
        {wizard}{result}{favPage}
      </div>
    </div>
  );
}
