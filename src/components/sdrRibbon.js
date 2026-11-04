/**
 * 노면 리본(화살표)의 **기하만** — 색·층·필터는 그리는 쪽이 정합니다.
 *
 * ■ 왜 따로 빼는가
 *   현장 도해(`SdrScene`)와 오버레이 편집기(Library)가 **같은 화살표**를 그려야 하는데,
 *   좌표계도 색도 다릅니다. 기하를 양쪽에 적으면 한쪽만 고쳐져 **두 화면의 화살표가 갈립니다** —
 *   이 화살표는 이미 여러 번 다듬은 모양이라 갈리면 어느 쪽이 최신인지 알 수 없게 됩니다.
 *
 * ■ 넘겨야 하는 것
 *   `pts`      길의 꼭짓점들(2개면 일직선, 4개면 꺾은 길). **화면 좌표**입니다.
 *   `corner`   꼭짓점 둥글림 반지름. 0 이면 각지는데, ⚠ 꼭짓점이 있는 길에서 0 을 주지 마세요 —
 *              외곽선이 꼭짓점에서 겹쳐 **채움이 빕니다**(감기수 상쇄). 각진 꺾은 길이 필요하면
 *              미터 조인을 따로 짜야 합니다(`SdrScene` 주석에 그때 겪은 것이 적혀 있습니다).
 *   `halfAt`   그 자리의 **반폭**(원근을 담당합니다). 거리 비율이 아니라 **좌표**를 받습니다 —
 *              가로로 눕는 구간에서 거리로 줄이면 같은 깊이인데 폭이 달라집니다.
 *   `squash`   노면에 누운 정도. 폭을 화면으로 투영할 때 씁니다.
 *
 * ■ 돌려주는 것
 *   `d`        리본 외곽선 path(촉 포함). 그리는 쪽이 층마다 이 하나를 씁니다.
 *   `posAt(s)` 거리 비율 s(0~1)의 좌표와 접선 — 안쪽 셰브론을 놓을 때 씁니다.
 *   `halfAtS`  그 자리의 반폭 — 안쪽 셰브론 폭을 몸통에 매달 때.
 *   `headS`    촉이 시작되는 거리 비율.
 *
 * ⚠ 베지에의 t 는 **거리에 비례하지 않습니다.** 안에서 길이를 재어 `posAt` 을 거리 기준으로 만듭니다 —
 *   t 로 자리를 잡으면 굽은 구간에 셰브론이 뭉칩니다.
 */

const hyp = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
const dir = (a, b) => { const L = hyp(a, b) || 1; return { x: (b.x - a.x) / L, y: (b.y - a.y) / L }; };
const off = (p, d, k) => ({ x: p.x + d.x * k, y: p.y + d.y * k });

export function buildRibbon({ pts, corner = 0, halfAt, squash = 0.55, headSpread = 2.3, headLenRatio = 2, samples = 240, outlineSteps = 160 }) {
  // ── 조각 — 직선과 모서리(2차 곡선)를 번갈아 잇습니다.
  const pieces = [];
  for (let i = 0; i < pts.length - 1; i += 1) {
    const a = pts[i];
    const b = pts[i + 1];
    const d = dir(a, b);
    const from = i === 0 || corner <= 0 ? a : off(a, d, corner);
    const to = i === pts.length - 2 || corner <= 0 ? b : off(b, d, -corner);
    pieces.push({ a: from, b: to });
    if (corner > 0 && i < pts.length - 2) {
      const d2 = dir(b, pts[i + 2]);
      pieces.push({ a: to, c: b, b: off(b, d2, corner) });
    }
  }
  const withLen = pieces
    .map((pc) => ({ ...pc, len: pc.c ? hyp(pc.a, pc.c) + hyp(pc.c, pc.b) : hyp(pc.a, pc.b) }))
    .filter((pc) => pc.len > 0.01);
  const total = withLen.reduce((acc, pc) => acc + pc.len, 0);

  const at = (t) => {
    let want = Math.min(Math.max(t, 0), 1) * total;
    let pc = withLen[withLen.length - 1];
    for (let i = 0; i < withLen.length; i += 1) {
      if (want <= withLen[i].len || i === withLen.length - 1) { pc = withLen[i]; break; }
      want -= withLen[i].len;
    }
    const u = pc.len ? want / pc.len : 0;
    if (!pc.c) {
      return { x: pc.a.x + (pc.b.x - pc.a.x) * u, y: pc.a.y + (pc.b.y - pc.a.y) * u, dx: pc.b.x - pc.a.x, dy: pc.b.y - pc.a.y };
    }
    const v = 1 - u;
    return {
      x: v * v * pc.a.x + 2 * v * u * pc.c.x + u * u * pc.b.x,
      y: v * v * pc.a.y + 2 * v * u * pc.c.y + u * u * pc.b.y,
      dx: 2 * v * (pc.c.x - pc.a.x) + 2 * u * (pc.b.x - pc.c.x),
      dy: 2 * v * (pc.c.y - pc.a.y) + 2 * u * (pc.b.y - pc.c.y),
    };
  };

  // 거리 기준으로 다시 매깁니다 — 위 주석의 이유.
  const walk = [{ t: 0, len: 0 }];
  let len = 0;
  let prev = at(0);
  for (let i = 1; i <= samples; i += 1) {
    const t = i / samples;
    const q = at(t);
    len += Math.hypot(q.x - prev.x, q.y - prev.y);
    walk.push({ t, len });
    prev = q;
  }
  const posAt = (sFrac) => at((walk.find((w) => w.len >= len * sFrac) || walk[walk.length - 1]).t);

  /**
   * 폭을 화면으로 투영 — 노면에 누운 띠라 그냥 화면 법선으로 벌리면 안 됩니다.
   *   가로로 가는 길은 폭이 눌려 보이고, 깊이로 가는 길은 그대로 보입니다.
   */
  const across = (q, w) => {
    const gx = -q.dy / squash;
    const gy = q.dx;
    const L = Math.hypot(gx, gy) || 1;
    return { x: (gx / L) * w, y: (gy / L) * w * squash };
  };

  const tip = posAt(1);
  const headHalf = halfAt(tip) * headSpread;
  const headS = 1 - (headHalf * headLenRatio) / len;

  const left = [];
  const right = [];
  for (let i = 0; i <= outlineSteps; i += 1) {
    const q = posAt((headS * i) / outlineSteps);
    const o = across(q, halfAt(q));
    left.push([q.x + o.x, q.y + o.y]);
    right.push([q.x - o.x, q.y - o.y]);
  }
  const base = posAt(headS);
  const oh = across(base, headHalf);
  const d = [
    ...left,
    [base.x + oh.x, base.y + oh.y],
    [tip.x, tip.y],
    [base.x - oh.x, base.y - oh.y],
    ...right.reverse(),
  ].map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('') + 'Z';

  return { d, posAt, across, halfAtS: (s) => halfAt(posAt(s)), headS, total: len, tip };
}

/**
 * 안쪽 주행 셰브론 — 리본 안에서 방향을 말하는 표시들.
 *
 *   ⚠ 꼭짓점을 **길 앞쪽의 점**(`posAt(s + ahead)`)으로 잡지 마세요. 길이 휘면 그 점이 두 팔에서
 *     같은 거리에 있지 않아 한쪽 팔만 길어지고, 결과가 셰브론이 아니라 **체크 표시(✓)**로 보입니다.
 *     지금은 **접선 방향**으로 깊이만큼 나간 점을 꼭짓점으로 씁니다 — 두 팔이 접선을 축으로
 *     서로의 거울이라 항상 대칭입니다.
 *   ⚠ 꼭짓점 방향은 **가로 오프셋에 수직**이어야 합니다 — 접선을 그대로 쓰면 안 됩니다.
 *     가로는 `across` 가 노면 투영(squash)으로 재는데 접선은 화면 그대로라, 둘의 내적이
 *     `dx·dy·(squash − 1/squash)` 라서 **대각선 구간에서 0 이 아닙니다.** 직각이 아니면 꼭짓점이
 *     두 팔 끝의 수직이등분선에서 벗어나 한쪽 팔만 길어집니다(작은 갈고리 모양이 그 증상입니다).
 *     오프셋을 90° 돌려 쓰면 어떤 구간에서도 정확히 대칭입니다.
 *   ⚠ 폭:깊이 = 4:1 — 판·벽의 셰브론과 같은 형식입니다(전체 폭 2h, 깊이 h/2).
 *   ⚠ 폭을 **그 자리의 몸통 폭**에 매답니다. 고정 폭이면 좁아지는 끝에서 넘칩니다.
 */
export function marchChevrons(rb, { n = 7, from = 0.06, to = 0.86, span = 0.34, thick = 0.24 } = {}) {
  return Array.from({ length: n }, (_, i) => {
    const s = from + ((to - from) * i) / (n - 1);
    const q = rb.posAt(s);
    const h = rb.halfAtS(s) * span;
    const o = rb.across(q, h);
    // 오프셋을 90° 돌린 것이 꼭짓점 방향입니다. 두 후보 중 **진행 방향**과 같은 쪽을 고릅니다.
    const perp = q.dx * -o.y + q.dy * o.x >= 0 ? { x: -o.y, y: o.x } : { x: o.y, y: -o.x };
    const pl = Math.hypot(perp.x, perp.y) || 1;
    // 깊이 = 반폭의 절반 → 전체 폭 : 깊이 = 4 : 1(판·벽의 셰브론과 같은 형식).
    const depth = Math.hypot(o.x, o.y) * 0.5;
    const apex = { x: q.x + (perp.x / pl) * depth, y: q.y + (perp.y / pl) * depth };
    return {
      // ⚠ 소수 **2자리**입니다. 1자리로 줄이면 먼 쪽 셰브론(팔 길이 3px 남짓)에서 반올림이 팔 길이의
      //   몇 %가 되어 대칭이 눈에 띄게 깨집니다 — 기하는 맞는데 출력에서 틀어지는 종류입니다.
      d: `M${(q.x + o.x).toFixed(2)} ${(q.y + o.y).toFixed(2)}L${apex.x.toFixed(2)} ${apex.y.toFixed(2)}L${(q.x - o.x).toFixed(2)} ${(q.y - o.y).toFixed(2)}`,
      th: Math.max(0.9, rb.halfAtS(s) * thick),
      i,
    };
  });
}

/**
 * 벽에 서는 셰브론 — **채운 띠**입니다(획이 아닙니다).
 *
 *   ⚠ 획으로 그리면 끝이 둥글거나 뭉툭해 「벽에 칠한 표시」로 안 보입니다. 위·아래가 **평평하게 잘린**
 *     두꺼운 띠여야 하고, 그 잘린 끝이 벽에 칠했다는 신호입니다.
 *   ⚠ 자르는 방향은 화면의 수직이 아니라 **벽의 세로선**입니다 — `wallAt(t, v)` 로 양 끝을 잡으면
 *     저절로 그렇게 됩니다. 화면 좌표로 자르면 멀어질수록 벽에서 들뜹니다.
 *   ⚠ 자리는 **같은 실거리마다**입니다. 실거리 d 를 화면의 t 로 옮기면 t = d/(1+d) 라 멀수록
 *     촘촘해집니다 — 그게 투시입니다. t 를 등간격으로 찍으면 벽 위를 등속으로 미끄러지는 것처럼 보입니다.
 *   ⚠ 폭:높이 = 4:1 형식을 벽에서도 지킵니다(여기서는 「폭」이 세로입니다).
 *   ⚠ 끝을 `far` 까지 떨구지 마세요 — 가장 흐린 것이 **목적지**가 됩니다. 절반에서 멈춥니다.
 *
 * @param wallAt (t, v) → [x, y]. t 는 소실점 쪽으로 0→1, v 는 벽 바닥 0 → 위 1.
 * @param run    벽 바닥선의 **화면상 길이**(부호 없음).
 *               ⚠ x 차이만 쓰지 마세요. 벽이 **가파르게 멀어지는** 화면에서는 x 차이가 실제 길이보다
 *                 훨씬 짧아 깊이 방향 몫(riseT·thT)이 과장되고, 띠가 벽을 따라 **길게 찌그러집니다**
 *                 (편집기 캔버스에서 실제로 그렇게 나왔습니다). 완만한 벽에서는 둘이 거의 같아 티가 안 납니다.
 *               ⚠ 부호를 그대로 쓰면 벽이 왼쪽일 때 꼭짓점이 뒤로 가 셰브론이 보는 사람 쪽을 봅니다.
 * @param height 벽의 화면 높이(바닥선과 지붕선의 세로 거리).
 */
export function wallChevronBands({
  wallAt, run, height,
  distances = [0.20, 0.46, 0.78, 1.14, 1.56, 2.04],
  span = [0.08, 0.92],
  thickRatio = 0.26,
  near = 0.82, far = 0.26,
}) {
  const vm = (span[0] + span[1]) / 2;
  return distances.map((d, i) => {
    const t = d / (1 + d);
    const k = 1 - t;
    const spanPx = height * (span[1] - span[0]) * k;
    const riseT = spanPx / 4 / run;
    const thT = (spanPx * thickRatio) / run;
    return {
      i,
      pts: [
        wallAt(t, span[0]), wallAt(t + riseT, vm), wallAt(t, span[1]),
        wallAt(t - thT, span[1]), wallAt(t - thT + riseT, vm), wallAt(t - thT, span[0]),
      ],
      op: near + ((near + far) / 2 - near) * t,
    };
  });
}
