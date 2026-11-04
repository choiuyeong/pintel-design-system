/**
 * SDR 전광판 — 표출 케이스 목록.
 *
 * 데이터는 `src/data/sdr.js` 가 단일 출처입니다. 이 파일은 **그리기만** 합니다 —
 *   12 케이스를 여기에 손으로 적지 않습니다(적는 순간 시안과 갈라집니다).
 *
 * ⚠ 판 자체는 우리 UI 팔레트를 쓰지 않습니다. 이유는 `src/data/sdr.js` 머리에 있습니다.
 *   판을 감싸는 카드·표·글자는 UI 라서 토큰(TYPE·SP·SEM·R)을 씁니다. 경계는 **판의 테두리**입니다.
 */
import { useId, useState } from 'react';
import { SP, TYPE, W, SEM, R, N, T } from '../data/tokens';
import { Badge } from '../ds/Badge.jsx';
import { Notice } from '../ds/Notice.jsx';
import { Button } from '../ds/Button.jsx';
import { Checkbox } from '../ds/Checkbox.jsx';
import { encodeGif } from './gif89a.js';
import { SdrScene, NUDGE0 } from './SdrScene.jsx';
import { SDR_COLOR, SDR_GLYPH, SDR_ACTOR, SDR_ROAD, SDR_CASES, SDR_BOARD, SDR_LED, SDR_CHEVRON, SDR_ROAD_TEXT_OPACITY, SDR_TEXT_TRACKING, SDR_TEXT_WEIGHT } from '../data/sdr';

/** 판 좌표계 — 시안 프레임(1920×864) 안의 세로 판 그대로입니다. 여기서만 씁니다. */
const V = { w: 384, h: 864 };
/**
 * 판 안의 두 자리 — **경고가 위, 객체가 아래**입니다(Figma 배치 그대로: fmd_bad y201 · 객체 y227).
 *   ⚠ 순서를 뒤집지 마세요. 경고가 먼저 눈에 들어오고 그 다음 「무엇이」가 읽히는 순서입니다.
 *   ⚠ 경고가 객체보다 **작습니다**(Figma 20 대 24). 경고는 「봐라」이고 객체가 「무엇이」라서,
 *     경고가 더 크면 판마다 똑같은 것만 크게 보입니다 — 12 케이스를 가르는 건 객체 쪽입니다.
 *   글리프마다 비율이 달라 `preserveAspectRatio` 가 각 칸의 가운데를 맞춥니다.
 */
const WARN_BOX = { x: 117, y: 152, w: 150, h: 150 };
const GLYPH_BOX = { x: 87, y: 342, w: 210, h: 210 };

/**
 * 픽토그램 — 우리 아이콘과 같은 표현입니다(20×20 · 단색 채움 · 단일 path).
 *   ⚠ **원본 viewBox 를 그대로 씁니다**(Material Symbols 는 `0 -960 960 960`). 20×20 으로 옮겨 적으면
 *     반올림이 끼고 원본과 대조할 수 없게 됩니다 — 우리 `ICONS` 의 `vb` 필드와 같은 방식입니다.
 *   ⚠ `fillRule="evenodd"` 는 그대로 둡니다. 창·바퀴가 **진짜 구멍**이어야 배경이 바뀌어도 얼룩이 없습니다.
 */
function Glyph({ name, color = SDR_COLOR.lit, box = GLYPH_BOX }) {
  const g = SDR_GLYPH[name];
  if (!g) return null;
  return (
    <svg
      x={box.x} y={box.y} width={box.w} height={box.h}
      viewBox={g.vb || '0 0 20 20'} preserveAspectRatio="xMidYMid meet"
    >
      <path d={g.d} fill={color} fillRule="evenodd" />
    </svg>
  );
}

/**
 * 노면 바닥 — 아스팔트와 차선. **표출이 아니라 표출이 얹히는 곳**입니다.
 *   ⚠ 이걸 깔아야 투명도가 보입니다. 검은 칸에 반투명으로 그리면 그냥 어두운 색일 뿐이고,
 *     「빛이 투사된 것」과 「스티커를 붙인 것」이 구분되지 않습니다.
 *   ⚠ 차선은 **검사 장치**이기도 합니다 — 셰브론이 차선을 가리면 투과가 부족하다는 뜻입니다.
 */
function RoadSurface({ vw, vh }) {
  const dash = vh / 7;
  return (
    <>
      <rect x="0" y="0" width={vw} height={vh} fill={SDR_COLOR.asphalt} />
      <line
        x1={vw / 2} y1="0" x2={vw / 2} y2={vh}
        stroke={SDR_COLOR.laneMark} strokeWidth={vw * 0.035}
        strokeDasharray={`${dash} ${dash * 0.7}`} opacity="0.5"
      />
    </>
  );
}

/**
 * 노면 셰브론 — AR 헤드업 표시의 결(오너 지시). 멀수록 **얇고 흐려집니다**.
 *   그 감쇠가 곧 「이 방향」이고, 균일하게 그리면 사다리로 읽힙니다.
 */
/**
 * 셰브론 하나 — **원점에서 위를 향합니다.** 목록(쌓기)과 현장(길 따라 늘어놓기)이
 *   같은 도형을 쓰도록 낱개로 뽑았습니다.
 *   ⚠ 방향이 필요하면 여기서 좌표를 돌리지 말고 **호출부에서 `rotate`** 하세요 —
 *     도형이 두 벌로 갈라지면 한쪽만 고쳐지는 일이 생깁니다.
 *   ⚠ 테두리(흰색)는 획보다 **먼저** 그립니다. 뒤에 그리면 청록을 덮습니다.
 */
/** 셰브론 꼭짓점 셋 — 원점에서 위(-y)를 봅니다. **폭:높이 = 4:1**, 이 비율이 형식입니다. */
export function chevronPoints(half) {
  const rise = half * 0.5;
  return [[-half, rise / 2], [0, -rise / 2], [half, rise / 2]];
}

/**
 * 셰브론 칠 — 흰 테두리를 먼저, 청록 획을 위에. 꼭짓점은 밖에서 받습니다.
 *   ⚠ 꼭짓점을 받는 이유는 현장 도해가 셰브론을 **벽면 투시에 맞춰** 놓기 때문입니다 — 꼭짓점을 옮기면
 *     획은 균일하게 남지만, `transform` 의 scale 로 눌렀다면 획까지 눌려 한쪽만 가늘어집니다.
 *   ⚠ 이걸로 노면에 **눕히지 마세요** — 한 번 그렇게 했다가 오너가 되돌렸습니다. 눕히면 「길에 칠한 표시」가
 *     되는데 SDR 은 칠하는 장치가 아니라 빔으로 띄우는 장치입니다. 벽에 붙이는 것과는 다릅니다.
 *   ⚠ 한때 각진 끝을 고르는 `sharp` 를 달았다가 **뺐습니다** — 벽 셰브론이 획이 아니라
 *     **채운 띠**가 되면서(현장 도해) 쓰는 곳이 사라졌습니다. 획으로 각진 끝이 다시 필요하면
 *     그때 다시 열되, 공용 `SDR_CHEVRON.round` 를 뒤집지는 마세요 — 그건 판(목록)을 둥글게 하라는
 *     오너의 앞선 결정이고, 축을 뒤집으면 판 12장이 같이 각져 그 결정이 조용히 취소됩니다.
 */
export function ChevronStroke({ pts, th, op = 1 }) {
  const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
  const cap = SDR_CHEVRON.round ? 'round' : 'butt';
  const join = SDR_CHEVRON.round ? 'round' : 'miter';
  return (
    <>
      <path
        d={d} fill="none" stroke={SDR_CHEVRON.rimColor}
        strokeWidth={(th + SDR_CHEVRON.rimWidth * 2).toFixed(2)}
        strokeLinecap={cap} strokeLinejoin={join}
        opacity={(op * SDR_CHEVRON.rimAlpha).toFixed(3)}
      />
      <path
        d={d} fill="none" stroke={SDR_CHEVRON.color}
        strokeWidth={th.toFixed(2)}
        strokeLinecap={cap} strokeLinejoin={join}
        opacity={op.toFixed(2)}
      />
    </>
  );
}

/** 셰브론 하나 — 원점에서 위를 봅니다. 자리·크기·방향은 밖에서 transform 으로 줍니다. */
export function ChevronMark({ half, th, op = 1 }) {
  return <ChevronStroke pts={chevronPoints(half)} th={th} op={op} />;
}

/**
 * 셰브론 더미 — 아래에서 위로 **틈(gap)을 쌓습니다**(y 를 등간격으로 찍으면 실제 틈이 벌어집니다).
 *   좌표계 100×120, 가운데(50) 기준.
 */
export function ChevronPaths({ rows = SDR_CHEVRON.rows }) {
  const near = { half: 33, th: 9 };
  const far = { half: 17, th: 4.5 };
  const items = [];
  let y = 112;
  for (let i = 0; i < rows; i += 1) {
    const t = rows === 1 ? 0 : i / (rows - 1);
    const at = (a, b) => a + (b - a) * t;
    const half = at(near.half, far.half);
    const rise = half * 0.5;
    items.push({ half, rise, y, th: at(near.th, far.th), op: at(SDR_CHEVRON.nearOpacity, SDR_CHEVRON.farOpacity) });
    y -= rise + SDR_CHEVRON.gap;
  }
  return (
    <>
      {items.map((it, i) => (
        <g key={i} transform={`translate(50 ${(it.y - it.rise / 2).toFixed(1)})`}>
          <ChevronMark half={it.half} th={it.th} op={it.op} />
        </g>
      ))}
    </>
  );
}

/**
 * 노면 셰브론 — AR 헤드업 표시의 결(오너 지시). 멀수록 **얇고 흐려집니다**.
 *   그 감쇠가 곧 「이 방향」이고, 균일하게 그리면 사다리로 읽힙니다.
 *   ⚠ 획 굵기는 viewBox 단위라 판을 키워도 **비율이 유지**됩니다 —
 *     px 로 적으면 작은 카드와 큰 판에서 서로 다른 굵기가 됩니다.
 */
export function SdrChevron({ w = 120, h = 92, rows = SDR_CHEVRON.rows }) {
  return (
    <svg width={w} height={h} viewBox="0 0 100 120" role="img" aria-label="노면 셰브론 — 이 방향으로">
      <RoadSurface vw={100} vh={120} />
      <ChevronPaths rows={rows} />
    </svg>
  );
}

/**
 * 전광판 한 판. 세 덩어리뿐입니다 — 픽토그램(무엇이 온다) · 경고 삼각 · 문구 띠.
 * @param {number} w  그릴 너비(px). 높이는 판 비율이 정합니다 — 따로 넘기지 않습니다.
 */
/**
 * 판 한 장.
 *   ■ LED 톤(오너 지시: 「전광판도 디지털 톤으로」) — 세 겹입니다.
 *     ① **도트 마스크**: 픽토그램(경고·객체)을 점의 격자로 뚫습니다. 실물 판이 LED 모듈이라
 *        그림이 점의 집합으로 켜지는 것을 그대로 냅니다. 판 바탕·레일·베젤은 구조물이라 뚫지 않습니다.
 *        ⚠ **띠와 문구는 뚫지 않습니다.** 한 번 뚫었다가 뺐습니다 — 문구는 띠 위의 어두운 글자라 마스크가
 *          띠에 걸리면 글자 자리가 「안 켜진 점」이 되는데, 노란 점 사이의 검은 틈과 글자의 검정이 섞여
 *          **208px 판에서도 읽히지 않았습니다.** 문구는 이 판이 하는 말이라 읽히는 것이 LED 질감보다 앞섭니다.
 *     ② **발광**: 픽토그램을 흐려 뒤에 한 번 더 깔아 빛이 번지는 것처럼 — 현장 도해의 표출과 같은 방법입니다.
 *        ⚠ 마스크를 걸기 **전** 도형을 흐립니다. 점을 흐리면 점점이 번져 격자 무늬가 번집니다.
 *        ⚠ 띠는 번지게 하지 않습니다 — 노란 빛이 글자 자리를 덮어 문구 대비가 떨어집니다.
 *     ③ **베젤**: 판 둘레의 검은 테 — 「그려진 사각형」이 아니라 「장치」로 읽히게 하는 최소한입니다.
 *   ⚠ 규격(비율·색·문구 크기)은 하나도 바뀌지 않았습니다 — SDR_BOARD 그대로이고 LED 값은 SDR_LED 에 따로 있습니다.
 *   ⚠ id 는 useId 로 — 한 페이지에 판이 13장이라 마스크·필터 id 가 겹치면 서로의 정의를 가져다 씁니다.
 */
/**
 * ⚠ `style` 은 **유동 크기**를 위해 있습니다. `w` 는 고정 px 라 부모가 커져도 판만 그대로 남는데,
 *   편집기에서는 판이 캔버스와 **같이** 커져야 합니다(안 그러면 큰 화면에서 판이 우표가 됩니다).
 *   `style={{ width: '100%', height: 'auto' }}` 를 주면 viewBox 의 4:9 로 높이가 따라옵니다 —
 *   이때도 `w` 는 남겨 두세요. CSS 가 안 먹는 자리(이미지로 굽는 경우)의 바탕 크기입니다.
 */
export function SdrBoardFace({ w = 120, glyph, text, title, style }) {
  const h = Math.round(w / SDR_BOARD.ratio);
  const uid = useId().replace(/:/g, '');
  const bandY = V.h - SDR_BOARD.bandRatio * V.h;
  const glyphs = (
    <>
      {/* 경고가 위 — 12 케이스가 모두 같습니다. 여기서 등급을 나누지 않습니다. */}
      <Glyph name="warn" color={SDR_COLOR.warn} box={WARN_BOX} />
      {/* 무엇이 오는지 — 판마다 다른 유일한 그림입니다. */}
      <Glyph name={glyph} box={GLYPH_BOX} />
    </>
  );
  const band = (
    <>
      {/* 문구 띠 — 판 아래에 고정입니다. 위로 올리면 멀리서 픽토그램과 겹쳐 읽힙니다. */}
      <rect x="0" y={bandY} width={V.w} height={V.h - bandY} fill={SDR_COLOR.band} />
      <text
        x="192" y="786" textAnchor="middle" dominantBaseline="middle"
        fontSize={SDR_BOARD.textRatio * V.w} fontWeight={SDR_TEXT_WEIGHT.band} letterSpacing={SDR_TEXT_TRACKING.band} fill={SDR_COLOR.bandInk}
      >{text}</text>
    </>
  );
  return (
    <svg
      width={w} height={h} viewBox={`0 0 ${V.w} ${V.h}`} role="img" aria-label={title || text}
      style={{ display: 'block', borderRadius: R[4], ...style }}
    >
      <defs>
        <pattern id={`${uid}-dots`} width={SDR_LED.pitch} height={SDR_LED.pitch} patternUnits="userSpaceOnUse">
          <circle cx={SDR_LED.pitch / 2} cy={SDR_LED.pitch / 2} r={SDR_LED.dot / 2} fill="#fff" />
        </pattern>
        <mask id={`${uid}-led`} maskUnits="userSpaceOnUse" x="0" y="0" width={V.w} height={V.h}>
          <rect x="0" y="0" width={V.w} height={V.h} fill={`url(#${uid}-dots)`} />
        </mask>
        <filter id={`${uid}-glow`} x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation={SDR_LED.glow} />
        </filter>
      </defs>
      <rect x="0" y="0" width={V.w} height={V.h} fill={SDR_COLOR.board} />
      {/* 양옆 레일 — 표출이 아니라 판을 잡는 구조물이라 흐리게 둡니다. */}
      {SDR_BOARD.railX.map((rx) => (
        <rect
          key={rx} x={rx * V.w} y="20" width={SDR_BOARD.railW * V.w} height="664"
          fill={SDR_COLOR.rail} opacity="0.55"
        />
      ))}
      {/* ② 발광 — 마스크 전 도형을 흐려 뒤에. **픽토그램만**입니다 — 띠까지 번지면 노란 빛이 글자 자리를
          덮어 문구 대비가 떨어집니다(처음 그렇게 했다가 뺐습니다). 문구는 이 판이 하는 말이라 흐려지면 안 됩니다. */}
      <g filter={`url(#${uid}-glow)`} opacity={SDR_LED.glowAlpha}>{glyphs}</g>
      {/* ① 켜진 층 — 도트로 뚫습니다. */}
      <g mask={`url(#${uid}-led)`}>{glyphs}</g>
      {/* 띠는 뚫지 않습니다 — 아래 함수 주석 ①. */}
      {band}
      {/* ③ 베젤 — 안쪽으로 그립니다(stroke 는 절반이 밖으로 나가 잘립니다). */}
      <rect
        x={SDR_LED.bezel / 2} y={SDR_LED.bezel / 2} width={V.w - SDR_LED.bezel} height={V.h - SDR_LED.bezel}
        fill="none" stroke={SDR_COLOR.board} strokeWidth={SDR_LED.bezel}
      />
    </svg>
  );
}

/**
 * 노면 문구 「서행」 — 판의 문구와 같이 **SVG 로** 냅니다.
 *   UI 글자가 아니라 아스팔트에 칠한 표지라 타이포 축(TYPE)이 정할 값이 아닙니다.
 *   크기는 px 가 아니라 그리는 칸에 대한 비율입니다 — 실물에서도 그렇습니다.
 */
function SdrRoadText({ w = 104, h = 104 }) {
  return (
    <svg width={w} height={h} viewBox="0 0 100 120" role="img" aria-label="노면 문구 서행">
      <RoadSurface vw={100} vh={120} />
      <text
        x="50" y="62" textAnchor="middle" dominantBaseline="middle"
        fontSize="34" fontWeight={SDR_TEXT_WEIGHT.road} letterSpacing={SDR_TEXT_TRACKING.road}
        fill={SDR_COLOR.ink} opacity={SDR_ROAD_TEXT_OPACITY}
      >서행</text>
    </svg>
  );
}

/** 노면이 낸 지시를 한 칸으로. 판이 아니라 UI 라서 공용 Badge 를 씁니다. */
function RoadChip({ road }) {
  return <Badge tone={road.color} size="sm" dot>{road.label}</Badge>;
}

const card = {
  background: SEM.background.normalNormal,
  border: `1px solid ${SEM.line.border}`,
  borderRadius: R[8],
  padding: SP[12],
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: SP[8],
};

/**
 * LED 글리프 한 장 — 판(`SdrBoardFace`)이 입히는 처리를 **같은 방식으로** 그립니다.
 *   발광 → 도트 마스크 → 모서리. 판과 순서·값이 같아야 「판에서 오려 낸 것」으로 보입니다.
 *
 * ⚠ 값은 전부 `SDR_LED` 에서 옵니다. 여기에 숫자를 적으면 판과 갈리고, 갈린 것을 눈으로는 못 잡습니다.
 * ⚠ **도트 밀도를 판에서 계산해 뽑습니다.** 판은 글리프 칸(210)을 간격 8 로 나눠 가로 ≈26 점이고,
 *   여기서도 그 **점 개수**를 맞춥니다. 간격을 배율로 얼버무리면 칸 크기를 바꿀 때마다 밀도가 흔들립니다 —
 *   처음 그렇게 했다가 판보다 절반쯤 성기게 나왔습니다.
 * ⚠ 내부 좌표를 표시 크기보다 **크게** 잡습니다(160). 48 로 잡으면 점 간격이 1.8px 라 미리보기에서
 *   점이 뭉개지고, 이 노드가 곧 내보내기 원본이라 PNG 까지 같이 망가집니다. 표시는 CSS 가 줄입니다.
 * ⚠ 이 조각이 **미리보기이자 내보내기 원본**입니다. 화면에 보이는 그 SVG 를 그대로 떠서 PNG 로 만듭니다 —
 *   따로 그리면 「본 것과 받은 것」이 달라집니다(실제로 그랬습니다: 받은 아이콘에 도트도 모서리도 없었습니다).
 */
function SdrLedGlyph({ name, color, show = 48, tag, onBoard = true }) {
  const uid = useId().replace(/:/g, '');
  const box = 160;                                        // 내부 좌표(표시 크기와 별개 — 위 주석)
  const pad = box * 0.1;
  const dotsAcross = GLYPH_BOX.w / SDR_LED.pitch;         // 판에서 글리프를 가로지르는 점 수 ≈26
  const pitch = (box - pad * 2) / dotsAcross;
  const dot = pitch * (SDR_LED.dot / SDR_LED.pitch);      // 채움률은 판 그대로
  const glow = box * (SDR_LED.glow / V.w);                // 번짐도 판과 같은 비율
  const art = <Glyph name={name} color={color} box={{ x: pad, y: pad, w: box - pad * 2, h: box - pad * 2 }} />;
  return (
    <svg
      width={show} height={show} viewBox={`0 0 ${box} ${box}`} role="img"
      data-sdr-png={tag} aria-label={`${name} 픽토그램`}
      style={{ display: 'block' }}
    >
      <defs>
        <pattern id={`${uid}-d`} width={pitch} height={pitch} patternUnits="userSpaceOnUse">
          <circle cx={pitch / 2} cy={pitch / 2} r={dot / 2} fill="#fff" />
        </pattern>
        <mask id={`${uid}-m`} maskUnits="userSpaceOnUse" x="0" y="0" width={box} height={box}>
          <rect x="0" y="0" width={box} height={box} fill={`url(#${uid}-d)`} />
        </mask>
        <filter id={`${uid}-g`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation={glow} />
        </filter>
        {/* 모서리 — 판과 같은 R[4] 입니다. PNG 는 CSS 를 데려가지 않으므로 **도형으로** 잘라야 합니다. */}
        <clipPath id={`${uid}-r`}>
          <rect x="0" y="0" width={box} height={box} rx={parseFloat(R[4]) * (box / show)} />
        </clipPath>
      </defs>
      {/*
        ⚠ 배경을 끄면 **모서리 자르기도 끕니다.** 자를 바탕이 없는데 잘라 두면 발광이 네모로 잘려
          투명 PNG 가장자리에 보이지 않는 상자가 생깁니다. 둥근 모서리는 **검은 판의 성질**이지
          글리프의 성질이 아닙니다.
      */}
      <g clipPath={onBoard ? `url(#${uid}-r)` : undefined}>
        {onBoard && <rect x="0" y="0" width={box} height={box} fill={SDR_COLOR.board} />}
        <g filter={`url(#${uid}-g)`} opacity={SDR_LED.glowAlpha}>{art}</g>
        <g mask={`url(#${uid}-m)`}>{art}</g>
      </g>
    </svg>
  );
}

/**
 * 픽토그램·셰브론 PNG 내려받기 — 이 페이지의 그림을 문서·현장 스펙에 옮길 때 씁니다.
 *
 * ■ 왜 화면 캡처가 아니라 내려받기인가
 *   판에 그려진 글리프는 화면에서 **판 크기에 맞춰 축소된 것**이라, 캡처하면 그 배율에 묶입니다.
 *   여기서는 원본 좌표계(`vb`)에서 바로 래스터화하므로 **어느 크기로 받아도 또렷합니다.**
 *
 * ■ **화면에 보이는 SVG 를 그대로 떠 옵니다**
 *   처음에는 `Path2D(d)` 로 캔버스에 직접 그렸습니다. 빠르고 동기라 좋았지만 **판이 입히는 것이
 *   하나도 안 따라왔습니다** — LED 도트도, 발광도, 모서리도 없는 맨 글리프가 받아졌습니다.
 *   오너가 「라디우스와 디지털 형식이 왜 반영이 안 되냐」고 물어 바꿨습니다.
 *   ⚠ 다시 `Path2D` 로 돌아가지 마세요. 마스크·필터를 캔버스로 재현하려면 판의 세 겹을 손으로
 *     옮겨 적어야 하고, 한 겹만 틀려도 **받은 그림이 화면과 달라집니다.**
 *   ⚠ 미리보기 타일이 곧 **내보내기 원본**입니다. 화면에 보이는 그 노드를 직렬화하므로
 *     「본 것과 받은 것」이 갈릴 수가 없습니다.
 *
 * ■ 두 종류가 섞여 있습니다 — 출처가 다릅니다
 *   ① **픽토그램 5종**은 `SDR_GLYPH` 의 path 를 원본 좌표계에서 그립니다(위 방식).
 *   ② **현장 셰브론·화살표**는 「현장에서는 이렇게 보입니다」 장면에 **그려진 것을 그대로** 떠 옵니다.
 *      ⚠ 한 번 「원근에 매인 도형이라 뺐다」고 내보내지 않았는데 오너가 **그 둘을 원한다**고 정정했습니다.
 *        원근에 매인 것은 맞지만, 원하는 그림이 바로 그 원근에서 본 모습입니다 — 뺄 이유가 아니었습니다.
 *      ⚠ 기하를 여기서 다시 계산하지 않습니다. 장면의 DOM 에서 `data-sdr-png` 표식이 붙은 요소만
 *        골라 오므로 **화면과 어긋날 수가 없습니다** — 다시 계산하면 그 순간 두 벌이 됩니다.
 */
const SDR_PNG = {
  /** 내보내는 변 길이(px). 현장 스펙·발표 자료에 넣어도 흐려지지 않는 크기입니다. */
  size: 512,
  /** 글리프가 캔버스에서 차지하는 몫 — 가장자리에 여백을 남겨야 다른 그림 옆에 놓기 좋습니다. */
  inset: 0.82,
};

/**
 * 화살표 GIF — 주행 셰브론이 도는 한 바퀴를 담습니다.
 *   ⚠ `frames × delayCs` 가 장면의 한 주기(`--pds-sdr-march-ms`)와 **정확히 같아야** 합니다.
 *     어긋나면 마지막 프레임과 첫 프레임이 이어지지 않아 한 바퀴마다 툭 끊깁니다.
 *     20 × 9/100초 = 1.8초 — 장면의 1800ms 와 같습니다. 한쪽을 바꾸면 다른 쪽도 봐야 합니다.
 *   ⚠ 크기가 PNG(512)보다 작습니다. GIF 는 프레임마다 화면 전체를 담아 20장이면 금세 무거워집니다 —
 *     384 는 문서에 넣어도 또렷하면서 파일이 감당되는 선입니다.
 */
const SDR_GIF = { size: 384, frames: 20, delayCs: 9 };

/** 내보낼 것 — 색은 판에서 쓰는 그대로입니다(경고만 빨강, 나머지는 흰색). */
const SDR_PNG_ITEMS = [
  { key: 'warn', label: '경고', color: SDR_COLOR.warn },
  { key: 'ped', label: '보행자', color: SDR_COLOR.lit },
  { key: 'car', label: '차량', color: SDR_COLOR.lit },
  { key: 'pm', label: '킥보드', color: SDR_COLOR.lit },
  { key: 'cart', label: '배달카트', color: SDR_COLOR.lit },
];

function SdrDownloads({ curved, setCurved, inbound, setInbound, chevIn, setChevIn, street, setStreet }) {
  /**
   * 배경 — **기본이 투명입니다**(오너 지시 2026-09-17: 「버튼 눌러 받을 때 배경 다 투명으로」).
   *   ⚠ 전에는 기본이 **켜짐**이어서, 그것도 모르고 받은 파일이 전부 검은 판이었습니다
   *     (받은 파일 이름에 `-board` 가 붙어 있었습니다). 자산은 붙여 넣는 것이라 투명이 기본이 맞습니다.
   *   ⚠ 대가를 적어 둡니다: 글리프가 **흰색**이라 투명 PNG 는 밝은 문서에서 거의 안 보입니다.
   *     그럴 때 「판 배경」을 켜면 실제 판과 같은 검정이 깔려 그대로 붙일 수 있습니다 —
   *     그래서 토글을 **없애지 않았습니다.** 둘 중 하나만 두면 반드시 한쪽 용도가 막힙니다.
   *   ⚠ **GIF 는 여전히 검정입니다**(토글과 무관). GIF 의 알파는 1비트라 발광의 번짐이
   *     톱니로 잘립니다 — 근거는 `gif89a.js` 머리말에 있습니다.
   */
  const [onBoard, setOnBoard] = useState(false);

  /** 공통 캔버스 — 배경은 여기서 한 번만 정합니다(그리는 쪽이 저마다 칠하면 갈립니다). */
  const canvas = () => {
    const cv = document.createElement('canvas');
    cv.width = SDR_PNG.size;
    cv.height = SDR_PNG.size;
    const g = cv.getContext('2d');
    if (onBoard) {
      g.fillStyle = SDR_COLOR.board;
      g.fillRect(0, 0, cv.width, cv.height);
    }
    return { cv, g };
  };

  /**
   * 글리프 — **미리보기 타일의 SVG 를 그대로** 떠 옵니다(위 주석).
   *   ⚠ 배경·모서리는 SVG 안에 이미 있습니다. 여기서 `canvas()` 의 배경을 또 칠하지 마세요 —
   *     모서리 밖까지 검정이 차서 둥근 모서리가 사라집니다.
   */
  const rasterGlyph = async (key) => {
    const node = document.querySelector(`svg[data-sdr-png="glyph-${key}"]`);
    if (!node) return null;
    const clone = node.cloneNode(true);
    clone.removeAttribute('style');
    const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(clone))}`;
    const img = new Image();
    img.src = url;
    await img.decode();
    const cv = document.createElement('canvas');
    cv.width = SDR_PNG.size;
    cv.height = SDR_PNG.size;
    cv.getContext('2d').drawImage(img, 0, 0, SDR_PNG.size, SDR_PNG.size);
    return cv;
  };

  const rasterChevron = () => {
    const { cv, g } = canvas();
    const half = (SDR_PNG.size * SDR_PNG.inset) / 2;
    const pts = chevronPoints(half);
    // 굵기도 크기에 매답니다 — 고정 px 로 두면 512 에서는 실오라기가 됩니다.
    const th = half * 0.26;
    const cap = SDR_CHEVRON.round ? 'round' : 'butt';
    g.translate(cv.width / 2, cv.height / 2);
    const stroke = (color, width, alpha) => {
      g.beginPath();
      pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.strokeStyle = color;
      g.lineWidth = width;
      g.lineCap = cap;
      g.lineJoin = cap === 'round' ? 'round' : 'miter';
      g.globalAlpha = alpha;
      g.stroke();
      g.globalAlpha = 1;
    };
    // 흰 테두리를 먼저, 청록 획을 위에 — 화면(ChevronStroke)과 같은 순서입니다. 뒤집으면 테두리가 획을 덮습니다.
    stroke(SDR_CHEVRON.rimColor, th + (th * SDR_CHEVRON.rimWidth) / 4, SDR_CHEVRON.rimAlpha);
    stroke(SDR_CHEVRON.color, th, 1);
    return cv;
  };

  /**
   * 장면에서 떠 오기 — `data-sdr-png` 가 붙은 요소만 남긴 **독립 SVG** 를 만들어 래스터화합니다.
   *
   *   ⚠ 여기만 `Path2D` 가 아니라 **SVG 직렬화**입니다. 이유가 있습니다: 화살표는 여섯 겹(발광 ·
   *     접지 그림자 · 옆면 · 윗면 · 주행 셰브론 · 테두리)이고 그중 둘이 **블러 필터**를 씁니다.
   *     캔버스로 다시 그리면 그 여섯 겹의 순서·필터를 손으로 재현해야 하고, 한 겹만 틀려도
   *     화면과 다른 그림이 나옵니다. 브라우저에게 같은 SVG 를 주면 같은 그림이 나옵니다.
   *   ⚠ 통째로 복제한 뒤 **지우는** 방식입니다(필요한 것만 옮겨 담지 않습니다) — `<defs>` 의 필터 id 를
   *     참조가 그대로 찾아야 하기 때문입니다. 옮겨 담으면 필터가 조용히 빠져 번짐이 사라집니다.
   *   ⚠ 경계는 **화면 좌표로 재서** 뷰박스 단위로 되돌립니다. `getBBox()` 는 transform(두께의 lift)과
   *     획 굵기를 빼고 재서 리본 아래가 잘립니다.
   *   ⚠ 주행 셰브론은 CSS 로 **명멸**합니다. 정지 그림에 어느 프레임이 잡힐지 모르므로 클래스를 떼어
   *     전부 켜진 상태로 고정합니다 — 받을 때마다 다른 그림이 나오면 자산이 아닙니다.
   */
  /**
   * 장면에서 **독립 SVG 를 잘라 옵니다.** PNG 도 GIF 도 이 하나를 씁니다 —
   *   따로 만들면 잘라내는 범위가 갈려 두 파일의 그림이 달라집니다.
   */
  const carveScene = (kind) => {
    const src = document.querySelector('svg[data-sdr-scene]');
    const live = src ? [...src.querySelectorAll(`[data-sdr-png="${kind}"]`)] : [];
    if (!live.length) return null;

    const r0 = src.getBoundingClientRect();
    const vb = src.viewBox.baseVal;
    const k = vb.width / r0.width;
    let x0 = Infinity; let y0 = Infinity; let x1 = -Infinity; let y1 = -Infinity;
    live.forEach((el) => {
      const r = el.getBoundingClientRect();
      x0 = Math.min(x0, (r.left - r0.left) * k);
      y0 = Math.min(y0, (r.top - r0.top) * k);
      x1 = Math.max(x1, (r.right - r0.left) * k);
      y1 = Math.max(y1, (r.bottom - r0.top) * k);
    });
    // 발광은 경계 밖으로 번지므로 여유를 둡니다 — 딱 맞추면 번짐이 잘려 네모난 가장자리가 생깁니다.
    const pad = Math.max(x1 - x0, y1 - y0) * 0.08;
    const bw = x1 - x0 + pad * 2;
    const bh = y1 - y0 + pad * 2;

    const clone = src.cloneNode(true);
    clone.setAttribute('viewBox', `${x0 - pad} ${y0 - pad} ${bw} ${bh}`);
    clone.removeAttribute('style');
    clone.setAttribute('width', bw);
    clone.setAttribute('height', bh);
    clone.querySelectorAll('.pds-sdr-march').forEach((el) => el.removeAttribute('class'));
    // 남길 것: defs · 표식이 붙은 요소 · 그 조상. 나머지(사진 · 구역 · 격자 · 다른 종류)는 지웁니다.
    [...clone.querySelectorAll('*')].forEach((el) => {
      if (el.closest('defs') || el.tagName.toLowerCase() === 'defs') return;
      if (el.matches(`[data-sdr-png="${kind}"]`)) return;
      if (el.querySelector(`[data-sdr-png="${kind}"]`)) return;
      el.remove();
    });

    return { clone, bw, bh };
  };

  /** 잘라 온 SVG 한 장을 정사각 캔버스에 그립니다. 긴 변을 맞춰 가운데 — 비율을 지키려면 이 계산이 필요합니다. */
  const paint = async (carved, size, bg) => {
    const { clone, bw, bh } = carved;
    const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(clone))}`;
    const img = new Image();
    img.src = url;
    await img.decode();
    const cv = document.createElement('canvas');
    cv.width = size;
    cv.height = size;
    const g = cv.getContext('2d');
    if (bg) { g.fillStyle = SDR_COLOR.board; g.fillRect(0, 0, size, size); }
    const fit = (size * SDR_PNG.inset) / Math.max(bw, bh);
    g.drawImage(img, (size - bw * fit) / 2, (size - bh * fit) / 2, bw * fit, bh * fit);
    return cv;
  };

  const rasterScene = async (kind) => {
    const carved = carveScene(kind);
    return carved ? paint(carved, SDR_PNG.size, onBoard) : null;
  };

  /**
   * 화살표 GIF — 주행 셰브론의 한 주기를 프레임으로 떠서 인코딩합니다.
   *
   *   ⚠ CSS 애니메이션을 **캡처하지 않습니다.** 화면이 지금 어느 프레임인지 알 수 없고,
   *     알아도 프레임 사이의 시간이 고르지 않습니다. 대신 키프레임 규칙을 **계산해서** 각 장의
   *     투명도를 직접 넣습니다 — 그래서 받을 때마다 **같은 GIF** 가 나옵니다.
   *   ⚠ 규칙은 `index.css` 의 `@keyframes pds-sdr-march` 와 같아야 합니다(0 → base · 12% → 1 · 34% → base).
   *     한쪽만 고치면 화면과 GIF 가 다르게 움직입니다. CSS 를 고치면 여기도 고치세요.
   *   ⚠ 지연(`--pds-sdr-march-delay`)은 요소마다 다릅니다 — DOM 에서 읽습니다. 여기 다시 적으면
   *     셰브론 개수를 바꿨을 때 GIF 만 옛 순서로 남습니다.
   *   ⚠ **배경은 항상 검정입니다**(토글과 무관). GIF 의 알파는 1비트라 발광의 번짐이 톱니로 잘립니다 —
   *     gif89a.js 머리에 같은 경고가 있습니다.
   */
  const marchOpacity = (phase, base) => {
    if (phase < 0.12) return base + (1 - base) * (phase / 0.12);
    if (phase < 0.34) return 1 - (1 - base) * ((phase - 0.12) / 0.22);
    return base;
  };

  const [busy, setBusy] = useState(false);
  const gifArrow = async (tag) => {
    const carved = carveScene('arrow');
    if (!carved) { setSceneMiss(true); return; }
    setSceneMiss(false);
    setBusy(true);
    try {
      const marchers = [...carved.clone.querySelectorAll('[style*="--pds-sdr-march-delay"]')];
      const num = (el, prop) => parseFloat(el.style.getPropertyValue(prop)) || 0;
      const cycle = marchers.length ? num(marchers[0], '--pds-sdr-march-ms') : SDR_GIF.frames * SDR_GIF.delayCs * 10;
      const shots = [];
      for (let i = 0; i < SDR_GIF.frames; i += 1) {
        const t = i / SDR_GIF.frames;
        marchers.forEach((el) => {
          const phase = ((t - num(el, '--pds-sdr-march-delay') / cycle) % 1 + 1) % 1;
          el.setAttribute('opacity', marchOpacity(phase, num(el, '--pds-sdr-march-base')).toFixed(3));
        });
        // ⚠ 순차로 기다립니다 — 한꺼번에 띄우면 프레임마다 다른 투명도를 넣은 **같은 clone** 을
        //   동시에 읽어 전부 마지막 프레임이 됩니다. 여기서는 병렬이 답이 아닙니다.
        const cv = await paint(carved, SDR_GIF.size, true);
        shots.push(cv.getContext('2d').getImageData(0, 0, SDR_GIF.size, SDR_GIF.size));
      }
      const blob = new Blob([encodeGif(shots, SDR_GIF.delayCs)], { type: 'image/gif' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sdr-scene-arrow${tag ? `-${tag}` : ''}-${SDR_GIF.size}.gif`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } finally {
      setBusy(false);
    }
  };

  /**
   * 내보내기 전에 **숲길 현장으로 돌려놓습니다.**
   *   ⚠ 골목 표출(`StreetOverlay`)에는 `data-sdr-png` 표식이 없습니다. 골목이 켜진 채로 누르면
   *     찾을 도형이 없어 「장면을 못 찾았습니다」가 뜹니다 — **버튼이 고장난 것처럼** 보입니다.
   *   ⚠ 골목도 받게 하려면 표식을 달고 파일 이름에 **현장 축**을 더해야 합니다. 지금은 안이
   *     정해지지 않아 늘리지 않았습니다(굽힘·진행에서 한 판단과 같습니다).
   *   ⚠ 받고 나서 **켜 두셨던 현장으로 되돌립니다** — 화면이 말없이 바뀌어 있으면 그것도 고장입니다.
   */
  const withForest = async (run) => {
    if (street) {
      setStreet(false);
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    }
    await run();
    if (street) setStreet(true);
  };

  /**
   * 굽힘을 바꾼 뒤 내보내기 — **다시 그려질 때까지 기다립니다.**
   *   ⚠ `setCurved` 직후에 DOM 을 읽으면 **바뀌기 전 그림**을 떠 옵니다(React 가 아직 안 그렸습니다).
   *     그러면 「일직선」을 눌렀는데 굽은 판이 저장되고, 파일만 보고는 눈치채지 못합니다.
   *   ⚠ `requestAnimationFrame` 을 **두 번** 기다립니다 — 한 번은 상태 반영, 한 번은 그리기입니다.
   *     한 번만 기다리면 간헐적으로 옛 그림이 잡힙니다(재현이 어려운 종류라 처음부터 두 번 둡니다).
   */
  const withBend = async (want, run) => {
    /*
      ⚠ **진행도 함께 되돌립니다**(2026-09-17). 「다가옴」 판이 켜진 채로 받으면 파일 이름은
        `-bend`·`-line` 인데 그림은 들어오는 판이라 **이름과 내용이 갈립니다** — 파일만 보고는
        눈치채지 못하는, 위 굽힘과 똑같은 종류의 사고입니다.
      ⚠ 「다가옴」 판의 내려받기는 **아직 없습니다.** 안이 정해지지 않아 파일 이름 축을 늘리지
        않았습니다(`-bend`·`-line` 옆에 `-in` 을 더하면 조합이 넷이 됩니다). 안이 정해지면
        지는 쪽을 지우고 이름은 그대로 두세요.
    */
    const needBend = curved !== want;
    const needOut = inbound;
    if (needBend || needOut) {
      if (needBend) setCurved(want);
      if (needOut) setInbound(false);
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    }
    await withForest(run);
    // 켜 두셨던 상태로 돌려놓습니다 — 받고 나서 화면이 말없이 바뀌어 있으면 고장으로 읽힙니다.
    if (needOut) setInbound(true);
  };

  /**
   * 셰브론 방향을 바꾼 뒤 내보내기 — **화살표의 `withBend` 와 같은 모양**입니다(다시 그려질 때까지 대기).
   *   ⚠ 전에는 무조건 「멀어짐」으로 되돌려 한 장만 냈습니다. 파일 이름에 방향 축이 없어서
   *     두 판을 같은 이름으로 낼 수 없었기 때문인데, 오너가 **다가옴도 받게** 해서 이름에 축을 넣었습니다
   *     (`scene-chevron-out` · `scene-chevron-in`).
   *   ⚠ 이제 **둘 다 이름이 붙습니다.** 멀어짐만 옛 이름(`scene-chevron`)으로 두지 않았습니다 —
   *     한쪽만 이름이 없으면 그쪽이 「기본」처럼 보여 아직 안 정해진 판단을 파일 이름이 대신 내립니다.
   *   ⚠ `requestAnimationFrame` 을 **두 번** 기다립니다(상태 반영 + 그리기). 한 번이면 간헐적으로
   *     옛 그림이 잡히고, 그러면 `-in` 파일에 멀어짐 판이 들어가도 아무도 모릅니다.
   */
  const withChev = async (want, run) => {
    if (chevIn !== want) {
      setChevIn(want);
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    }
    await withForest(run);
  };

  const save = (cv, name) => {
    cv.toBlob((blob) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      // 배경을 파일명에 남깁니다 — 투명판과 검정판을 같은 폴더에 받아도 덮어쓰지 않습니다.
      a.download = `sdr-${name}-${onBoard ? 'board' : 'alpha'}-${SDR_PNG.size}.png`;
      a.click();
      // ⚠ 즉시 revoke 하면 브라우저가 blob 을 읽기 전에 URL 이 사라져 **조용히** 저장이 실패합니다.
      //   전체 내려받기처럼 연속 호출할 때 특히 잘 납니다(VMS 쪽에서 겪은 그대로).
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, 'image/png');
  };

  const one = async (it) => {
    const cv = await rasterGlyph(it.key);
    if (cv) save(cv, it.key);
  };
  const chevron = () => save(rasterChevron(), 'chevron');
  /**
   * 장면에서 떠 오는 둘 — **비동기**입니다(이미지 디코드를 기다립니다).
   *   ⚠ 장면이 「서행」 케이스면 화살표·셰브론이 **아예 그려지지 않아** 표식을 못 찾습니다.
   *     조용히 빈 파일을 내놓지 않고 안내를 띄웁니다 — 저장이 실패한 줄 모르는 것이 제일 나쁩니다.
   */
  const [sceneMiss, setSceneMiss] = useState(false);
  /**
   * ⚠ `tag` 는 **굽힘을 파일명에 남기려고** 받습니다. 두 화살표의 이름이 같으면 둘 다 받았을 때
   *   뒤엣것이 앞엣것을 **조용히 덮어씁니다** — 받은 사람은 한 장만 받은 줄 압니다.
   *   ⚠ 여기서 `curved` 를 읽어 이름을 짓지 마세요. 이 함수는 **바뀌기 전 렌더의 값**을 쥐고 있어
   *     굽힘을 바꾼 직후에는 옛 이름이 붙습니다(그림은 새것인데 이름만 옛것 — 제일 나쁜 조합입니다).
   */
  const fromScene = async (kind, tag) => {
    const cv = await rasterScene(kind);
    if (!cv) { setSceneMiss(true); return; }
    setSceneMiss(false);
    save(cv, tag ? `scene-${kind}-${tag}` : `scene-${kind}`);
  };
  // ⚠ 한 번에 쏟아내면 브라우저가 다중 다운로드를 막습니다. 간격을 두고 순차 저장합니다.
  /**
   * 전부 받기 — 낱장 전부(픽토그램 5 · 판 셰브론 · 벽 셰브론 · 화살표 **둘**).
   *   ⚠ 「전부」가 정말 전부여야 합니다. 화살표를 하나만 넣어 뒀다가 고쳤습니다 —
   *     누르는 사람은 세어 보지 않고, 빠진 장이 있어도 **알 방법이 없습니다.**
   *   ⚠ 앞부분은 간격을 두고 순차 저장합니다(한 번에 쏟으면 브라우저가 다중 다운로드를 막습니다).
   *     화살표 둘은 굽힘을 바꿔 가며 받아야 해서 **기다렸다가 차례로** 갑니다(withBend 가 다시 그려질
   *     때까지 기다립니다). 간격을 안 두면 두 장이 같은 판으로 나옵니다.
   *   ⚠ GIF 는 여기 넣지 않았습니다 — 20프레임씩 둘이면 몇 초가 걸리고, 그동안 눌린 줄도 모릅니다.
   *     무거운 것은 눌러서 받게 둡니다.
   */
  const all = async () => {
    SDR_PNG_ITEMS.forEach((it, i) => setTimeout(() => one(it), i * 250));
    const n = SDR_PNG_ITEMS.length;
    setTimeout(chevron, n * 250);
    await new Promise((r) => setTimeout(r, (n + 1) * 250));
    // 벽 셰브론 둘 — 화살표와 같이 **판을 바꿔 가며** 받습니다(간격만 두면 두 장이 같은 판으로 나옵니다).
    await withChev(false, () => fromScene('chevron', 'out'));
    await new Promise((r) => setTimeout(r, 250));
    await withChev(true, () => fromScene('chevron', 'in'));
    await new Promise((r) => setTimeout(r, 250));
    await withBend(true, () => fromScene('arrow', 'bend'));
    await new Promise((r) => setTimeout(r, 250));
    await withBend(false, () => fromScene('arrow', 'line'));
  };

  return (
    <>
      <h3 style={{ ...TYPE.heading4, color: SEM.label.strong, margin: `0 0 ${SP[6]}` }}>PNG 로 내려받기</h3>
      <p style={{ ...TYPE.label1Reading, color: SEM.label.secondary, margin: `0 0 ${SP[12]}`, maxWidth: '78ch' }}>
        판에 쓰는 픽토그램과 셰브론을 {SDR_PNG.size}×{SDR_PNG.size} PNG 로 받습니다. 화면 캡처가 아니라
        원본 좌표계에서 바로 그리므로 확대해도 또렷합니다.
      </p>

      <div style={{ display: 'flex', alignItems: 'center', gap: SP[12], flexWrap: 'wrap', marginBottom: SP[12] }}>
        <Button size="sm" disabled={busy} onClick={all}>전부 받기 ({SDR_PNG_ITEMS.length + 5}장)</Button>
        <Checkbox checked={onBoard} onChange={() => setOnBoard(!onBoard)} labelSize="sm">
          판 배경(검정) 포함
        </Checkbox>
        <span style={{ ...TYPE.caption1, color: SEM.label.assistive }}>
          {onBoard ? '판과 같은 LED 도트 · 발광 · 둥근 모서리가 들어갑니다.' : '배경이 투명합니다 — 도트·발광은 남고 검은 판과 모서리만 빠집니다.'}
        </span>
      </div>

      <div style={{ display: 'flex', gap: SP[12], flexWrap: 'wrap', marginBottom: SP[16] }}>
        {SDR_PNG_ITEMS.map((it) => (
          <div key={it.key} style={{ ...card, gap: SP[8], width: '104px' }}>
            {/* 미리보기가 곧 내보내기 원본입니다 — 판과 같은 LED 처리가 들어 있습니다(위 주석). */}
            <SdrLedGlyph name={it.key} color={it.color} show={48} tag={`glyph-${it.key}`} onBoard={onBoard} />
            <span style={{ ...TYPE.caption1, color: SEM.label.secondary }}>{it.label}</span>
            <Button size="xs" variant="outline" onClick={() => one(it)}>PNG</Button>
          </div>
        ))}
        <div style={{ ...card, gap: SP[8], width: '104px' }}>
          <svg width="48" height="48" viewBox="-24 -24 48 48" role="img" aria-label="셰브론"
            style={{ background: onBoard ? SDR_COLOR.board : 'transparent', borderRadius: R[4] }}
          >
            <ChevronMark half={17} th={5} />
          </svg>
          <span style={{ ...TYPE.caption1, color: SEM.label.secondary }}>셰브론 (판)</span>
          <Button size="xs" variant="outline" onClick={chevron}>PNG</Button>
        </div>

        {/*
          현장 둘 — 미리보기를 여기서 다시 그리지 않고 **글자로만** 가리킵니다.
            그림은 위 「현장에서는 이렇게 보입니다」에 이미 크게 있고, 작게 한 번 더 그리면
            그것이 또 하나의 출처가 되어 장면과 어긋날 수 있습니다.
        */}
        {/*
          벽 셰브론 둘 — **꼭짓점이 보는 쪽으로 따로** 받습니다(오너 지시 2026-09-17).
            ⚠ 전에는 한 칸이었고 늘 「멀어짐」만 냈습니다. 화살표를 굽은/일직선 두 칸으로 가른 것과
              같은 이유로 가릅니다 — 받기 전에 **어느 쪽인지 알 수 있어야** 합니다.
            ⚠ 누르면 장면이 먼저 그 판으로 바뀝니다. 안 보이는 것을 받게 하면 안 됩니다.
            ⚠ GIF 는 없습니다 — 벽 셰브론은 움직이지 않아 장이 전부 같습니다(화살표만 순차 점등).
        */}
        {[
          { want: false, tag: 'out', label: '셰브론 (벽·멀어짐)', desc: '꼭짓점 소실점' },
          { want: true, tag: 'in', label: '셰브론 (벽·다가옴)', desc: '꼭짓점 이쪽' },
        ].map((x) => (
          <div
            key={x.tag}
            style={{
              ...card, gap: SP[8], width: '104px', justifyContent: 'space-between',
              // 지금 장면에 켜진 쪽을 표시합니다 — 화살표 칸과 같은 규칙입니다.
              borderColor: chevIn === x.want ? T.primary : undefined,
            }}
          >
            <span style={{ ...TYPE.caption1, color: SEM.label.secondary, textAlign: 'center' }}>
              <span style={{ display: 'block', color: SEM.label.normal, fontWeight: W.semibold }}>{x.label}</span>
              {x.desc}
            </span>
            <Button size="xs" variant="outline" onClick={() => withChev(x.want, () => fromScene('chevron', x.tag))}>PNG</Button>
          </div>
        ))}

        {/*
          화살표 둘 — **굽은 판과 일직선 판을 따로** 받습니다.
            ⚠ 전에는 한 칸이었고 「지금 장면에 켜진 쪽」을 받았습니다. 그러면 일직선을 받으려고
              위로 올라가 토글하고 다시 내려와야 했고, 무엇보다 **받기 전에 어느 쪽인지 알 수 없었습니다.**
            ⚠ 누르면 장면이 먼저 그 판으로 바뀝니다 — 받을 그림을 **눈으로 보고** 받게 됩니다.
              안 보이는 것을 받게 하면 안 됩니다.
        */}
        {[
          { want: true, tag: 'bend', label: '화살표 (굽은)', desc: '꺾은 길' },
          { want: false, tag: 'line', label: '화살표 (일직선)', desc: '한 줄' },
        ].map((x) => (
          <div
            key={x.label}
            style={{
              ...card, gap: SP[8], width: '104px', justifyContent: 'space-between',
              // 지금 장면에 켜진 쪽을 표시합니다 — 누르지 않아도 어느 것이 보이는 중인지 알 수 있게.
              borderColor: curved === x.want ? T.primary : undefined,
            }}
          >
            <span style={{ ...TYPE.caption1, color: SEM.label.secondary, textAlign: 'center' }}>
              <span style={{ display: 'block', color: SEM.label.normal, fontWeight: W.semibold }}>{x.label}</span>
              {x.desc}
            </span>
            <div style={{ display: 'flex', gap: SP[4] }}>
              <Button size="xs" variant="outline" disabled={busy} onClick={() => withBend(x.want, () => fromScene('arrow', x.tag))}>PNG</Button>
              <Button size="xs" variant="outline" disabled={busy} onClick={() => withBend(x.want, () => gifArrow(x.tag))}>
                {busy ? '…' : 'GIF'}
              </Button>
            </div>
          </div>
        ))}
      </div>

      <Notice severity={sceneMiss ? 'error' : 'caution'} style={{ marginBottom: SP[32] }}>
        {sceneMiss
          ? '현장 도해를 「자리」 케이스로 바꾸세요 — 「서행」에는 화살표가 없습니다'
          : '현장 둘은 위 도해에 그려진 그대로입니다 — 케이스를 바꾸면 그림도 바뀝니다'}
      </Notice>
    </>
  );
}

export function SdrBoard() {
  const RULE = '상대가 나보다 무거우면 노면은 「자리」, 같거나 가벼우면 「서행」.';
  /**
   * 화살표 굽힘 — 장면과 내려받기 절이 **같은 값**을 봅니다.
   *   ⚠ 장면이 혼자 들고 있던 것을 여기로 올렸습니다. 내려받기에서 「일직선」을 누르면 장면도 같이
   *     바뀌어야 **받을 그림을 눈으로 먼저 보고** 받습니다 — 안 보이는 것을 받게 하면 안 됩니다.
   */
  const [curved, setCurved] = useState(true);
  /**
   * 화살표 투과 — 굽힘과 같은 성격의 **안 고르기**입니다(오너 지시로 견주는 중).
   *   ⚠ 정해지면 한쪽과 버튼을 같이 지우세요. 내려받기는 **지금 켜진 쪽**을 받습니다 —
   *     굽힘처럼 타일을 늘리지 않았습니다. 굽힘 2 × 투과 2 = 4칸이 되면 무엇을 받는지가 오히려 흐려집니다.
   */
  const [solid, setSolid] = useState(true);
  // 진행 — 「다가옴」 판(오너 지시 2026-09-17). 굽힘·투과와 같은 이유로 **페이지가 들고 있습니다**.
  const [inbound, setInbound] = useState(false);
  // 셰브론 진행 — 화살표와 **따로** 둡니다(층이 다른 두 말이라 같이 묶으면 견줄 수가 없습니다).
  const [chevIn, setChevIn] = useState(false);
  // 현장 — 사진 둘(숲길 · 골목). 각이 달라 표출 기하가 통째로 다릅니다.
  const [street, setStreet] = useState(false);
  // 골목 셰브론 각 — 「두 점」(기본) / 「−27°」(화면 각을 정하고 세계 방향을 역으로 품).
  const [chevAngle, setChevAngle] = useState(false);
  // 골목 화살표 모양 — 「꺾은 길」(기본) / 「쓸기」(AR HUD 결 · 한 번 휘고 부채 촉).
  const [sweep, setSweep] = useState(false);
  // 골목 요소의 놓임(회전·이동) — **보기 도구**입니다. 정해지면 코드 좌표로 옮겨 굳히세요.
  const [rot, setRot] = useState(NUDGE0);
  return (
    <div style={{ textAlign: 'left' }}>
      {/* ── 두 문장 — 전광판과 노면이 각자 다른 말을 합니다 ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: SP[16], marginBottom: SP[32] }}>
        {[
          { t: '전광판은 「무엇이 온다」', d: '접근하는 객체의 픽토그램과 이름만 냅니다. 보는 사람이 무엇을 해야 하는지는 말하지 않습니다.' },
          { t: '노면은 「너는 어떻게」', d: '비켜야 하면 갈 곳을 가리키는 셰브론을, 속도만 줄이면 되면 문구 「서행」을 냅니다. 칠한 페인트가 아니라 투사된 빛이라 아스팔트와 차선이 비칩니다.' },
        ].map((x) => (
          <div key={x.t} style={{ ...card, alignItems: 'flex-start', gap: SP[6] }}>
            <span style={{ ...TYPE.label1, fontWeight: W.bold, color: SEM.label.strong }}>{x.t}</span>
            <span style={{ ...TYPE.label1Reading, color: SEM.label.secondary }}>{x.d}</span>
          </div>
        ))}
      </div>

      {/* ── 읽는 법 — 판 한 장을 크게 두고 세 덩어리를 가리킵니다 ── */}
      <h3 style={{ ...TYPE.heading4, color: SEM.label.strong, margin: `0 0 ${SP[12]}` }}>판 읽는 법</h3>
      <div style={{ display: 'flex', gap: SP[24], alignItems: 'flex-start', flexWrap: 'wrap', marginBottom: SP[32] }}>
        <SdrBoardFace w={168} glyph="car" text="차량 접근주의" title="전광판 예시 — 차량 접근주의" />
        <div style={{ flex: 1, minWidth: '280px', display: 'flex', flexDirection: 'column', gap: SP[12] }}>
          {[
            { n: '1', t: '경고', d: '판 맨 위. 12 케이스가 모두 같습니다 — 여기서 등급을 나누지 않습니다. 급할 때 색을 구분하게 만들면 늦습니다.' },
            { n: '2', t: '픽토그램', d: '경고 아래. 접근하는 쪽을 그립니다 — 보는 사람이 아닙니다. 보행자용 판에 보행자는 없습니다.' },
            { n: '3', t: '문구 띠', d: '노랑 바탕에 검정 글자. 판 아래 고정이고, 길에서 쓰는 말로 적습니다(PM → 「킥보드」).' },
          ].map((x) => (
            <div key={x.n} style={{ display: 'flex', gap: SP[12], alignItems: 'flex-start' }}>
              <span style={{
                flexShrink: 0, width: '22px', height: '22px', borderRadius: '50%',
                background: SEM.line.border, color: SEM.label.neutral,
                ...TYPE.caption2, fontWeight: W.bold,
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              }}>{x.n}</span>
              <span style={{ minWidth: 0 }}>
                <span style={{ ...TYPE.label2, fontWeight: W.semibold, color: SEM.label.strong, marginRight: SP[8] }}>{x.t}</span>
                <span style={{ ...TYPE.label1Reading, color: SEM.label.secondary }}>{x.d}</span>
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* ── 규칙 — 12 케이스가 한 줄로 접힙니다 ── */}
      <Notice severity="positive" variant="pill" style={{ marginBottom: SP[24] }}>
        12 케이스의 노면 지시는 규칙 하나로 전부 나옵니다 — {RULE} 그래서 표를 손으로 적지 않고
        조합에서 계산합니다. 시안 12장과 12/12 일치합니다.
      </Notice>

      {/* ── 12 케이스 — 전광판이 선 자리(주체)별로 묶습니다 ── */}
      {['ped', 'car', 'pm', 'cart'].map((meKey) => {
        const me = SDR_ACTOR[meKey];
        const cases = SDR_CASES.filter((c) => c.me.key === meKey);
        const roads = [...new Set(cases.map((c) => c.road.label))];
        return (
          <section key={meKey} style={{ marginBottom: SP[32] }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: SP[8], flexWrap: 'wrap', marginBottom: SP[12] }}>
              <h3 style={{ ...TYPE.heading4, color: SEM.label.strong, margin: 0 }}>
                {me.name} 앞 전광판
              </h3>
              <span style={{ ...TYPE.caption1, color: SEM.label.assistive }}>
                {me.full ? `${me.full} · ` : ''}노면은 {roads.join(' / ')}
              </span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 200px))', gap: SP[12] }}>
              {cases.map((c) => (
                <div key={c.id} style={card}>
                  <SdrBoardFace w={116} glyph={c.other.glyph} text={c.text} title={`${me.name} 앞 전광판 — ${c.text}`} />
                  <div style={{ display: 'flex', alignItems: 'center', gap: SP[6], flexWrap: 'wrap', justifyContent: 'center' }}>
                    <span style={{ ...TYPE.caption2, color: SEM.label.assistive }}>노면</span>
                    <RoadChip road={c.road} />
                  </div>
                </div>
              ))}
            </div>
          </section>
        );
      })}

      {/* ── 현장 합성 — 판과 노면이 같이 있을 때 ── */}
      <h3 style={{ ...TYPE.heading4, color: SEM.label.strong, margin: `0 0 ${SP[6]}` }}>현장에서는 이렇게 보입니다</h3>
      <p style={{ ...TYPE.label1Reading, color: SEM.label.secondary, margin: `0 0 ${SP[12]}`, maxWidth: '78ch' }}>
        판 하나만 보면 「무엇이 온다」로 끝나고, 노면만 보면 왜 비켜야 하는지 모릅니다. 둘은 같이 서 있습니다.
      </p>
      <div style={{ marginBottom: SP[32] }}>
        <SdrScene curved={curved} onCurved={setCurved} solid={solid} onSolid={setSolid} inbound={inbound} onInbound={setInbound} chevIn={chevIn} onChevIn={setChevIn} street={street} onStreet={setStreet} chevAngle={chevAngle} onChevAngle={setChevAngle} sweep={sweep} onSweep={setSweep} rot={rot} onRot={setRot} />
      </div>

      {/* ── 노면 지시 둘 — 왜 둘뿐인지 ── */}
      <h3 style={{ ...TYPE.heading4, color: SEM.label.strong, margin: `0 0 ${SP[12]}` }}>노면 지시는 둘뿐입니다</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: SP[16], marginBottom: SP[32] }}>
        {Object.values(SDR_ROAD).map((r) => (
          <div key={r.key} style={{ ...card, flexDirection: 'row', alignItems: 'flex-start', gap: SP[16] }}>
            {/* 노면은 어두운 아스팔트 위에 얹힙니다 — 카드 배경에 바로 그리면 실제보다 흐려 보입니다. */}
            <div style={{
              flexShrink: 0, width: '104px', height: '104px', borderRadius: R[6],
              background: SDR_COLOR.asphalt, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
            }}>
              {r.key === 'place'
                ? <SdrChevron w={104} h={104} />
                : <SdrRoadText />}
            </div>
            <span style={{ display: 'flex', flexDirection: 'column', gap: SP[6], minWidth: 0 }}>
              <RoadChip road={r} />
              <span style={{ ...TYPE.caption1, color: SEM.label.normal }}>{r.desc}</span>
              <span style={{ ...TYPE.label1Reading, color: SEM.label.secondary }}>{r.why}</span>
            </span>
          </div>
        ))}
      </div>

      {/* ── 내려받기 — 규격 바로 앞. 「무엇인지」를 다 읽은 뒤에 「가져가기」가 옵니다 ── */}
      <SdrDownloads curved={curved} setCurved={setCurved} inbound={inbound} setInbound={setInbound} chevIn={chevIn} setChevIn={setChevIn} street={street} setStreet={setStreet} />

      {/* ── 규격 — px 가 아니라 비율입니다 ── */}
      <h3 style={{ ...TYPE.heading4, color: SEM.label.strong, margin: `0 0 ${SP[12]}` }}>규격</h3>
      <div style={{ border: `1px solid ${SEM.line.border}`, borderRadius: R[8], overflow: 'hidden' }}>
        {[
          ['판 비율', '4 : 9 (세로)', '실물 크기는 설치 높이가 정합니다. 지켜야 하는 것은 비율입니다'],
          ['문구 띠', '판 높이의 18.5%', '판 아래 고정. 노랑 바탕 · 검정 글자'],
          ['문구 크기', '판 너비의 12.5%', '가장 긴 문구(배달카트 접근주의)가 띠 폭의 86%를 씁니다 — 자간을 빼도 89%라 넘치지 않습니다'],
          ['자간', 'TYPE.display1 (-0.0319em)', '우리 타이포 축의 가장 조인 칸. 자간은 WPF 로 안 넘어가므로 레이아웃이 기대면 안 됩니다'],
          ['굵기', 'W.extrabold 800 / 노면 W.bold 700', '축의 가장 굵은 칸. 노면은 한 단 아래 — 반투명이라 굵으면 속이 안 비칩니다'],
          ['판 색', '도로 안전 표지 기준', 'UI 팔레트를 쓰지 않습니다 — 길에서 학습된 색입니다'],
          ['픽토그램', '20×20 · 단색 채움', '우리 아이콘과 같은 작도 언어. 창·바퀴는 덧칠이 아니라 구멍입니다'],
          ['셰브론', 'ACCENT.accentCyan', '안내선이라 경고 색을 쓰지 않습니다. 둥근 획 넷 · 틈이 넷 다 같습니다'],
          ['셰브론 테두리', '흰색 · 폭 2 · 투과 45%', '넷 다 같은 폭입니다 — 테두리의 일은 원근이 아니라 바닥에서 형태를 떼어내는 것입니다'],
          ['노면 투과도', '0.82 → 0.26', '표출은 칠한 페인트가 아니라 투사된 빛입니다 — 아스팔트와 차선이 비쳐야 맞습니다'],
        ].map((row, i) => (
          <div key={row[0]} style={{
            display: 'grid', gridTemplateColumns: '1fr 1.2fr 2.2fr', gap: SP[12],
            padding: `${SP[10]} ${SP[16]}`,
            ...(i ? { borderTop: `1px solid ${SEM.line.divider}` } : null),
            background: i % 2 ? 'transparent' : SEM.background.elevatedAlternative,
          }}>
            <span style={{ ...TYPE.caption1, fontWeight: W.semibold, color: SEM.label.normal }}>{row[0]}</span>
            <span style={{ ...TYPE.caption1, color: SEM.label.strong, fontVariantNumeric: 'tabular-nums' }}>{row[1]}</span>
            <span style={{ ...TYPE.label1Reading, color: SEM.label.secondary }}>{row[2]}</span>
          </div>
        ))}
      </div>

      <p style={{ ...TYPE.label1Reading, color: SEM.label.assistive, marginTop: SP[16], maxWidth: '78ch' }}>
        ⚠ 이 판들은 <span style={{ color: N.neutral80 }}>표출 케이스</span>이지 제품 화면이 아닙니다.
        콘솔에서 케이스를 켜고 끄거나 문구를 바꾸는 설정 화면은 아직 없습니다 — 어떤 조합을 현장에
        내보낼지는 지금 설계·개발 단계에서 정합니다.
      </p>
    </div>
  );
}
