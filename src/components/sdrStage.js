/**
 * SDR 노면 무대(stage)의 **좌표만** — 색·투과·두께·핸들은 그리는 쪽이 정합니다.
 *
 * ■ 왜 따로 빼는가
 *   오버레이 편집기(화면 ①)와 표출 스타일(화면 ②)이 **같은 장면**을 그립니다. 편집기는 자리를 찍고
 *   스타일 화면은 그 자리에 값을 입혀 보여 주는데, 두 화면의 도로·구역·벽이 어긋나면
 *   **여기서 맞춘 값이 저기서 다른 그림**이 됩니다 — 스타일 화면의 존재 이유가 사라집니다.
 *   기하를 양쪽에 적어 두었다가 셰브론이 갈렸던 적이 이미 있습니다(`sdrRibbon.js` 머리 주석).
 *
 * ■ 이 모듈이 내는 것과 안 내는 것
 *   낸다     소실점·도로·보도·벽·횡단보도·차선, 보드 구역과 그 바닥 격자, 우측 가장자리 구역,
 *            벽 셰브론 띠, 들어가는 리본과 그 안의 주행 셰브론, 「서행」이 앉는 자리.
 *   안 낸다  색 한 톨도 내지 않습니다. 문서 02 의 고정값은 `SDR_OVERLAY`, 표지 색은 `SDR_COLOR` 이고
 *            **운영자가 만지는 값은 화면 ②가 상태로 들고 있습니다.** 여기서 색을 정하면
 *            스타일 화면이 바꿀 수 있는 것이 사라집니다.
 *
 * ⚠ 좌표는 전부 **소실점에서 나옵니다.** `VP` 를 옮기면 도로·구역·벽이 함께 따라옵니다 —
 *   하나만 손으로 고치면 그 순간 원근이 갈립니다.
 * ⚠ 소실점은 **화면 안**(y=150)에 있어야 합니다. 한때 y=−204(거의 내려다보는 각)였는데
 *   그 각에서는 옆면이 거의 안 보여 **벽 셰브론이 무엇을 해도 실오라기**가 됐습니다.
 *   이 캔버스는 카메라 스냅샷이 깔릴 자리라 실제 CCTV 화각에 가까운 편이 맞기도 합니다.
 * ⚠ 스테이지는 640×360 고정입니다. 화면은 `viewBox` 로 늘여 쓰세요 — 숫자를 키우지 마세요.
 */
import { buildRibbon, marchChevrons, wallChevronBands } from './sdrRibbon.js';

export const SDR_STAGE = { w: 640, h: 360 };

export function buildSdrStage() {
  const ST = SDR_STAGE;
  const VP = { x: 340, y: 150 };
  /** 바닥에서 x 인 선이 화면 y 에서 갖는 x — 소실점으로 모입니다. */
  const lane = (x0, y) => x0 + (VP.x - x0) * ((ST.h - y) / (ST.h - VP.y));
  const FAR_Y = 168;                       // 도로를 그리는 가장 먼 높이(소실점에 붙이면 한 점이 됩니다)

  const ROAD_L = 150;
  const ROAD_R = 560;
  const WALK_L = 24;
  const roadPts = `${ROAD_L},${ST.h} ${ROAD_R},${ST.h} ${lane(ROAD_R, FAR_Y).toFixed(1)},${FAR_Y} ${lane(ROAD_L, FAR_Y).toFixed(1)},${FAR_Y}`;
  const walkPts = `${WALK_L},${ST.h} ${ROAD_L},${ST.h} ${lane(ROAD_L, FAR_Y).toFixed(1)},${FAR_Y} ${lane(WALK_L, FAR_Y).toFixed(1)},${FAR_Y}`;

  /**
   * 보드 구역 — 보도와 차도 경계에 걸칩니다(문서 02: 건물선~연석, 횡단보도 앞까지).
   *   네 점이 모두 `lane()` 에서 나오므로 소실점을 옮겨도 구역이 도로를 따라갑니다.
   */
  const ZONE_BOX = {
    bl: 58, br: 196, by: ST.h,
    tl: lane(58, 196), tr: lane(196, 196), ty: 196,
  };
  const ZONE_PTS = `${ZONE_BOX.tl.toFixed(1)},${ZONE_BOX.ty} ${ZONE_BOX.tr.toFixed(1)},${ZONE_BOX.ty} ${ZONE_BOX.br},${ZONE_BOX.by} ${ZONE_BOX.bl},${ZONE_BOX.by}`;
  const EDGE_PTS = `${lane(468, 200).toFixed(1)},200 ${lane(534, 200).toFixed(1)},200 ${600},${ST.h} ${470},${ST.h}`;

  /**
   * 구역 안 **바닥 격자** — 「디지털로 띄운 면」의 신호입니다(현장 도해와 같은 규칙).
   *   ⚠ 가로줄은 **같은 실거리마다**(d = k/(1+k)) — 멀수록 촘촘해져야 바닥에 놓인 격자로 읽힙니다.
   *     화면에서 등간격으로 그으면 벽처럼 **서 있는 판**이 됩니다.
   *   ⚠ 세로줄은 구역의 두 변을 나눈 점을 이으면 저절로 소실점으로 모입니다 — 따로 계산하지 않습니다.
   */
  const zoneEdge = (d) => ({
    l: ZONE_BOX.bl + (ZONE_BOX.tl - ZONE_BOX.bl) * d,
    r: ZONE_BOX.br + (ZONE_BOX.tr - ZONE_BOX.br) * d,
    y: ZONE_BOX.by + (ZONE_BOX.ty - ZONE_BOX.by) * d,
  });
  const gridRows = [0.14, 0.32, 0.55, 0.85, 1.25, 1.85, 2.8].map((k) => zoneEdge(k / (1 + k)));
  const gridCols = [0.25, 0.5, 0.75];

  /**
   * 셰브론이 붙는 **오른쪽 벽** — 현장 도해와 같은 함수(`wallChevronBands`)로 그립니다.
   *   ⚠ 바닥선은 차도의 오른쪽 가장자리입니다. 위선도 같은 점으로 모입니다(높이가 일정한 벽의 투시).
   */
  const WALL = { x: 640, bottom: 330, top: 252, to: { x: lane(ROAD_R, FAR_Y), y: FAR_Y } };
  const wallAt = (t, v) => {
    const x = WALL.x + (WALL.to.x - WALL.x) * t;
    const by = WALL.bottom + (WALL.to.y - WALL.bottom) * t;
    const ty = WALL.top + (WALL.to.y - WALL.top) * t;
    return [x, by + (ty - by) * v];
  };
  const wallChevrons = wallChevronBands({
    wallAt,
    // ⚠ **바닥선의 화면상 길이**입니다(x 차이가 아닙니다 — 모듈 주석).
    run: Math.hypot(WALL.to.x - WALL.x, WALL.to.y - WALL.bottom),
    height: WALL.bottom - WALL.top,
    distances: [0.18, 0.44, 0.76, 1.16],
  });

  /**
   * 구역으로 들어가는 **리본 화살표** — 현장 도해(`SdrScene`)와 같은 기하입니다.
   *   ⚠ 시작은 **구역 밖(차도 위)**입니다. 구역 안에서 시작하면 「들어간다」가 아니라
   *     「구역 안에서 움직인다」가 됩니다.
   *   ⚠ 원근은 **화면 y** 가 정합니다 — 거리 비율로 줄이면 가로 구간에서 폭이 어긋납니다.
   */
  const ribbon = buildRibbon({
    pts: [{ x: 420, y: 356 }, { x: 330, y: 290 }, { x: 196, y: 244 }],
    corner: 34,
    halfAt: (q) => 22 * Math.max(0.12, (q.y - VP.y) / (356 - VP.y)),
    squash: 0.55,
    headSpread: 2.3,
    headLenRatio: 2,
  });
  const marchers = marchChevrons(ribbon, { n: 5, span: 0.4 });

  /**
   * 「서행」이 앉는 자리 — 차도 가운데이고 횡단보도와 겹치지 않습니다(브리핑 ④).
   *   ⚠ 문서 02 가 **눕히지 말라**고 고정했습니다. 두 글자라 이 크기면 눕히지 않아도 읽히고,
   *     눕히면 원근에 따라 글자가 무너집니다.
   */
  const SLOW = { x: 386, y: 300 };

  return {
    ST, VP, lane, FAR_Y, ROAD_L, ROAD_R, WALK_L,
    roadPts, walkPts,
    ZONE_BOX, ZONE_PTS, EDGE_PTS, gridRows, gridCols,
    WALL, wallAt, wallChevrons,
    ribbon, marchers, SLOW,
  };
}
