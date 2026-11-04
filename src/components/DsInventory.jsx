/**
 * 공용 커버리지 (component-overview-default)
 *
 * 이름을 "Overview" 로 두지 않은 이유 — Foundation 탭의 Overview 는 **산문 소개**이고
 *   이 페이지는 **실시간 계수**입니다. 같은 이름이면 둘 다 무엇인지 알 수 없게 됩니다.
 *   핵심 지표가 "문서 대비 실제 구현 비율"이라 테스트 커버리지와 같은 뜻의 '커버리지'를 씁니다.
 *
 * ⚠ 숫자를 **적어 두지 않습니다.** 전부 데이터에서 그때그때 셉니다 —
 *   손으로 적은 순간 다음 컴포넌트가 추가될 때 조용히 틀린 숫자가 됩니다.
 *   단일 출처: COMPONENT_DOCS · TIERS(문서) · COMPONENT_PROPS(생성물 = 공용 코드가 실제로 있는 것)
 *              · LIBRARY_TEMPLATES(화면) · PLAN_TERMS(기획 용어) · tokens.js(토큰)
 *
 * 이 페이지가 답하는 질문은 하나입니다 —
 *   **"문서에 있는 것 중 실제로 import 해 쓸 수 있는 건 몇 개인가."**
 *   문서 100여 종과 공용 코드 십수 종 사이의 간격이 이 시스템의 현재 상태이고,
 *   "문서에 있으니 공용도 있겠지"가 실제로 틀리는 지점입니다.
 *   ⚠ 이 문장에 숫자를 다시 적지 마세요 — 위 규칙대로 화면이 세는 값이 공용이고,
 *      주석에 박아 두면 그때부터 조용히 어긋납니다(실제로 "16종"으로 박혀 있다가 18종이 됐습니다).
 *
 * 실제로 이 페이지가 잡아낸 것 — `control-radio` 는 문서·Anatomy 데모까지 있는데 `src/ds` 구현이 없었고,
 *   그래서 두 화면이 문서를 보고 각자 그려 미선택 테두리가 1.5px / 2px 로 갈렸습니다(2026-08-19 공용 승격).
 *   "문서만 있는 것"은 공용이 아니며, 그 판정을 하는 자리가 여기입니다.
 *
 * 형태 선택(dataviz) — 대부분 **개수**라서 차트가 아니라 stat 타일이 맞습니다.
 *   막대는 "공용 코드 보유 비율" 한 곳에만 씁니다(단일 계열이라 범례 없음).
 */
import { COMPONENT_DOCS, TIERS } from '../data/components';
import { COMPONENT_PROPS } from '../data/components-props';
import { LIBRARY_TEMPLATES } from '../data/templates';
import { PLAN_TERMS } from '../data/plan-terms';
import {
  COLOR_PRIMARY, COLOR_STATUS, COLOR_ACCENT, COLOR_NEUTRAL, SEMANTIC,
  TYPOGRAPHY, SPACING, SPACING_SEMANTIC, RADIUS, CONTROL_HEIGHT, STATE,
  MOTION_DURATION, MOTION_EASING,
  WEIGHTS, ICONS, Z, T, TYPE, W, SP, SEM, N, R, ACCENT } from '../data/tokens';
// 알려진 부채는 **기준선 파일에서 읽습니다** — 화면에 숫자를 적으면 래칫을 내릴 때마다 낡습니다
//   (이 레포에서 Spacing 표·Elevation 표가 사본이라 낡았던 것과 같은 이유입니다).
import radiusBaseline from '../../scripts/radius.baseline.json';
import spacingBaseline from '../../scripts/spacing.baseline.json';
import heightBaseline from '../../scripts/height.baseline.json';
import stateBaseline from '../../scripts/state.baseline.json';
import shadowBaseline from '../../scripts/shadow.baseline.json';
import iconBaseline from '../../scripts/icon.baseline.json';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../ds/Card.jsx';
// 배포할 때마다 한 줄씩 쌓이는 지표 기록. **이 페이지의 「숫자를 적지 않는다」 규칙은 추이에도 적용됩니다** —
//   "Switch 를 만들어 21종이 됐다" 같은 문장을 손으로 적으면 다음 공용이 생길 때 조용히 낡습니다.
//   그래서 값은 기록 파일에서 읽고 화면은 **증감만 계산**합니다(단일 출처: npm run metrics -- --record).
import historyRaw from '../../docs/metrics/history.jsonl?raw';
import { Badge } from '../ds/Badge.jsx';
import { DataTable } from '../ds/DataTable.jsx';

/** 기록 파일 → 배열(오래된 것부터). 빈 줄·깨진 줄은 건너뜁니다 — 기록이 하나 깨졌다고
 *  페이지 전체가 죽으면 정작 봐야 할 커버리지를 못 봅니다. */
const HISTORY = String(historyRaw)
  .split(/\r?\n/)
  .map((l) => l.trim())
  .filter(Boolean)
  .map((l) => { try { return JSON.parse(l); } catch { return null; } })
  .filter(Boolean);

const hexA = (hex, a) => {
  const n = parseInt(String(hex).replace('#', ''), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};

/** 공용 코드가 실제로 있는 id 집합 — 생성물(components-props.js)이 단일 출처입니다. */
const CANON = new Set(Object.keys(COMPONENT_PROPS));
// 코드 표기 색 — 문서 전반에서 쓰는 밝은 파랑(공용 ACCENT).
const ACCENT_LIGHT = ACCENT.accentLightBlue;

/** 탭 하나의 그룹별 집계. children 이 곧 문서 항목입니다.
 *  '현황' 그룹(Progress Board)은 컴포넌트 종류가 아니므로 셈에서 뺍니다.
 *  이 페이지 자신(Coverage)은 Updates 탭 소속이라 component 탭 집계에 애초에 안 들어옵니다. */
function summarize(tabId) {
  const tab = TIERS[tabId];
  const groups = tab?.groups || (tab?.categories ? [{ id: tabId, label: tab.label, categories: tab.categories }] : []);
  return groups
    .filter((g) => g.id !== 'component-overview-group')
    .map((g) => {
      const ids = (g.categories || []).flatMap((c) => (c.children || []).map((ch) => ch.id));
      return {
        id: g.id, label: g.label || g.id,
        cats: (g.categories || []).length,
        docs: ids.length,
        canon: ids.filter((id) => CANON.has(id)).length,
        ids,
      };
    });
}

/** 사이드바(TIERS) 어딘가에 등재된 모든 id — "공용인데 문서에서 못 찾는 것"을 가려내려고 씁니다. */
function listedIds() {
  const out = new Set();
  const walk = (n) => {
    if (Array.isArray(n)) { n.forEach(walk); return; }
    if (!n || typeof n !== 'object') return;
    if (typeof n.id === 'string') out.add(n.id);
    Object.values(n).forEach(walk);
  };
  walk(TIERS);
  return out;
}

/** 큰 숫자 하나 — 개수는 차트가 아니라 이 형태가 맞습니다. */
function Stat({ label, value, unit, note, tone }) {
  return (
    <div style={{
      flex: '1 1 150px', minWidth: 0, boxSizing: 'border-box',
      padding: `${SP[16]} ${SP[16]}`, borderRadius: R[10],
      background: SEM.background.panel, border: `1px solid ${SEM.line.border}`,
      display: 'flex', flexDirection: 'column', gap: SP[4],
    }}>
      <span style={{ ...TYPE.caption1, color: SEM.label.assistive }}>{label}</span>
      <span style={{ display: 'flex', alignItems: 'baseline', gap: SP[4] }}>
        <span style={{ ...TYPE.title3, fontWeight: W.bold, color: tone || SEM.label.normal, fontVariantNumeric: 'tabular-nums' }}>{value}</span>
        {unit && <span style={{ ...TYPE.caption1, color: SEM.label.assistive }}>{unit}</span>}
      </span>
      {note && <span style={{ ...TYPE.caption2, color: SEM.label.disable }}>{note}</span>}
    </div>
  );
}

/** 비율 막대 — 단일 계열이라 범례 없음. 데이터 끝만 둥글게(4px), 바탕과 2px 띄움. */
/** 증감 표기 — 직전 기록 대비. **좋아지는 방향이 축마다 다릅니다**(공용 수는 늘어야 좋고
 *  부채는 줄어야 좋습니다). 그래서 `good` 으로 방향을 받습니다 — 화살표 방향만 보고
 *  색을 정하면 부채가 늘어난 것이 초록으로 칠해집니다.
 *  변화가 없으면 아무 것도 그리지 않습니다: 0 을 나열하면 실제 변화가 묻힙니다. */
function Delta({ now, prev, good = 'up' }) {
  if (prev == null || now == null || now === prev) return null;
  const up = now > prev;
  const better = good === 'up' ? up : !up;
  return (
    <span style={{
      ...TYPE.caption2, marginLeft: SP[4], whiteSpace: 'nowrap',
      color: better ? T.positive : SEM.label.assistive,
      fontVariantNumeric: 'tabular-nums',
    }}>
      {up ? '▲' : '▼'}{Math.abs(now - prev)}
    </span>
  );
}

function Ratio({ have, total }) {
  const pct = total ? Math.round((have / total) * 100) : 0;
  return (
    <span style={{ display: 'flex', alignItems: 'center', gap: SP[8], minWidth: 0 }}>
      <span style={{
        flex: 1, minWidth: '60px', height: '8px', borderRadius: R[4],
        background: hexA(N.neutral90, 0.1), overflow: 'hidden', display: 'flex',
      }}>
        <span style={{
          width: `${pct}%`, background: T.primary,
          borderRadius: `0 ${R[4]} ${R[4]} 0`, minWidth: pct > 0 ? '4px' : 0,
        }} />
      </span>
      <span style={{
        ...TYPE.caption1, color: SEM.label.alternative, fontVariantNumeric: 'tabular-nums',
        whiteSpace: 'nowrap', flexShrink: 0,
      }}>{have}/{total}</span>
    </span>
  );
}

export function DsInventory() {
  const docTotal = Object.keys(COMPONENT_DOCS).length;
  const canonTotal = CANON.size;
  const screens = Object.keys(LIBRARY_TEMPLATES).length;
  const colorCount = [COLOR_PRIMARY, COLOR_STATUS, COLOR_ACCENT, COLOR_NEUTRAL].reduce((n, a) => n + a.length, 0)
    + Object.values(SEMANTIC).reduce((n, a) => n + a.length, 0);
  // 축이 늘 때마다 여기 더하는 것을 잊으면 총합이 조용히 낮게 나옵니다 —
  //   실제로 모서리·클릭높이·상태·간격 의미층·모션이 빠져 있었습니다(2026-08-27 보강).
  const AXES = [
    { key: '색', n: colorCount, check: 'check:tokens --strict', debt: 0, strict: true },
    { key: '타이포', n: TYPOGRAPHY.length, check: 'check:typo', debt: null },
    { key: '굵기', n: WEIGHTS.length, check: 'check:tokens', debt: null },
    { key: '간격', n: SPACING.length, check: 'check:spacing', debt: spacingBaseline.total, extra: `의미 ${SPACING_SEMANTIC.length}` },
    { key: '모서리', n: RADIUS.length, check: 'check:radius', debt: radiusBaseline.total },
    { key: '클릭 높이', n: CONTROL_HEIGHT.length, check: 'check:height', debt: heightBaseline.total },
    { key: '상태', n: Object.keys(STATE).length, check: 'check:state', debt: stateBaseline.total },
    { key: '레이어', n: Object.keys(Z).length, check: 'check:refs', debt: 0, note: '순서·중복' },
    { key: '그림자', n: SEMANTIC.shadow.length, check: 'check:shadow', debt: shadowBaseline.total },
    { key: '아이콘', n: ICONS.length, check: 'check:icon', debt: iconBaseline.total, strict: true },
    { key: '모션', n: MOTION_DURATION.length + MOTION_EASING.length, check: 'check:motion', debt: 0, extra: `시간 ${MOTION_DURATION.length} · 곡선 ${MOTION_EASING.length}` },
  ];
  const tokenTotal = AXES.reduce((n, a) => n + a.n, 0) + SPACING_SEMANTIC.length;

  const compGroups = summarize('component');
  const compDocs = compGroups.reduce((n, g) => n + g.docs, 0);
  const compCanon = compGroups.reduce((n, g) => n + g.canon, 0);

  // 공용 코드는 있는데 사이드바에 없는 것 = 문서에서 찾을 수 없는 공용.
  //  이 대시보드를 만들자마자 chart-default 가 이 상태로 잡혔습니다.
  const listed = listedIds();
  const unlisted = [...CANON].filter((id) => !listed.has(id));

  // 문서에는 있는데 공용 코드가 없는 것 — 이 페이지에서 가장 실행 가치가 높은 목록입니다.
  const missing = compGroups.flatMap((g) => g.ids
    .filter((id) => !CANON.has(id))
    .map((id) => ({ id, group: g.label, name: COMPONENT_DOCS[id]?.name || id })));

  const box = { display: 'flex', gap: SP[12], flexWrap: 'wrap' };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: SP[24], fontFamily: T.font }}>

      {/* ── 한눈에 ── */}
      <div style={box}>
        <Stat label="컴포넌트 종류(그룹)" value={compGroups.length} unit="종" note="Component 탭 기준" />
        <Stat label="컴포넌트 문서" value={compDocs} unit="개" note={`전체 문서 ${docTotal}개(다른 탭 포함)`} />
        <Stat
          label="공용 코드 보유"
          value={canonTotal}
          unit="종"
          note={`src/ds 구현 · Component 탭 ${compCanon}개${unlisted.length ? ` · 미등재 ${unlisted.length}개` : ''}`}
          tone={T.positive}
        />
        <Stat label="화면 예시" value={screens} unit="개" note="Library 탭" />
        <Stat label="토큰" value={tokenTotal} unit="개" note={`축 ${AXES.length}종 — 아래 표에서 축별 개수·검사·알려진 부채`} />
        <Stat label="기획 용어" value={PLAN_TERMS.length} unit="개" note="lookup_term 사전" />
      </div>

      {/* ── 이 시스템의 현재 상태 = 문서와 코드의 간격 ── */}
      <Card style={{ background: hexA(T.primary, 0.06), border: `1px solid ${hexA(T.primary, 0.3)}` }}>
        <CardHeader action={<Badge variant="outline">문서 {compDocs} · 코드 {compCanon}</Badge>}>
          <CardTitle>문서에 있는 것 중 실제로 import 해 쓸 수 있는 것</CardTitle>
          <CardDescription>
            나머지는 &ldquo;공용이 있는 것처럼&rdquo; 쓰면 안 됩니다 — 화면이 각자 다시 그리게 됩니다
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Ratio have={compCanon} total={compDocs} />
        </CardContent>
      </Card>

      {/* ── 추이 ── 위 카드는 「지금 몇 개인가」에 답하고, 이 표는 「줄고 있나」에 답합니다.
             기준선 래칫은 **악화를 막을 뿐** 나아지는지는 말하지 않아서, 배포할 때마다 한 줄씩 남긴
             기록(docs/metrics/history.jsonl)을 그대로 읽습니다. 화면은 증감만 계산합니다. */}
      {HISTORY.length > 1 && (
        <Card>
          <CardHeader action={<Badge variant="outline">{`기록 ${HISTORY.length}회`}</Badge>}>
            <CardTitle>추이 — 커버리지가 나아지고 있나</CardTitle>
            <CardDescription>
              배포할 때 남긴 기록입니다. <strong>②(없어서 못 씀)와 ③(있는데 안 씀)은 처방이 달라</strong> 합치지 않습니다 —
              앞은 &ldquo;공용을 만들어라&rdquo;, 뒤는 &ldquo;화면을 고쳐라&rdquo;입니다
            </CardDescription>
          </CardHeader>
          <CardContent px={SP[24]} style={{ minHeight: 0, overflowY: 'auto' }}>
            <DataTable
              size="sm"
              bordered={false}
              columns={[
                { key: 'date', label: '기록일', width: 110 },
                { key: 'l3', label: '② 공용 구현', width: 150, align: 'right' },
                { key: 'adopt', label: '③ 화면이 쓰는 공용', width: 170, align: 'right' },
                { key: 'btn', label: '공용 Button 비율', width: 150, align: 'right' },
                { key: 'screens', label: '화면', width: 96, align: 'right' },
                { key: 'lines', label: '화면당 줄', width: 110, align: 'right' },
              ]}
              rows={HISTORY.map((h, i) => {
                // 최신이 위로 오게 뒤집어 그리므로, 「직전」은 배열에서 하나 앞입니다.
                const p = HISTORY[i - 1];
                const num = (v) => <span style={{ fontVariantNumeric: 'tabular-nums', color: SEM.label.alternative }}>{v}</span>;
                return {
                  _sort: i,
                  date: <span style={{ ...TYPE.caption2, color: SEM.label.assistive, fontVariantNumeric: 'tabular-nums' }}>{h.date}</span>,
                  l3: (
                    <span>{num(`${h.component?.l3 ?? '—'} / ${h.component?.total ?? '—'}`)}
                      <Delta now={h.component?.l3} prev={p?.component?.l3} good="up" />
                    </span>
                  ),
                  adopt: (
                    <span>{num(`${h.component?.usedInScreens ?? '—'} / ${h.component?.dsFiles ?? '—'}`)}
                      <Delta now={h.component?.usedInScreens} prev={p?.component?.usedInScreens} good="up" />
                    </span>
                  ),
                  btn: (
                    <span>{num(`${h.component?.buttonCanonPct ?? '—'}%`)}
                      <Delta now={h.component?.buttonCanonPct} prev={p?.component?.buttonCanonPct} good="up" />
                    </span>
                  ),
                  screens: (
                    <span>{num(h.file?.screens ?? '—')}
                      <Delta now={h.file?.screens} prev={p?.file?.screens} good="up" />
                    </span>
                  ),
                  // 화면당 줄 수는 **줄어야** 좋습니다 — 한 파일에 몰린 정도를 보는 값이라
                  //   전체 줄 수로 보면 화면을 더할 때마다 무조건 나빠져 아무 것도 못 말합니다.
                  lines: (
                    <span>{num(h.file?.linesPerScreen ?? '—')}
                      <Delta now={h.file?.linesPerScreen} prev={p?.file?.linesPerScreen} good="down" />
                    </span>
                  ),
                };
              }).slice().reverse()}
            />
          </CardContent>
        </Card>
      )}

      {/* ── 축과 검사 ── 이 시스템이 실제로 무엇을 강제하는가.
             숫자는 토큰 배열과 **기준선 파일**에서 읽습니다 — 화면에 적어 두면 래칫을 내릴 때마다 낡습니다. */}
      <Card>
        <CardHeader action={<Badge variant="outline">{`검사 ${AXES.filter((a) => a.debt !== null).length}종`}</Badge>}>
          <CardTitle>축과 검사 — 무엇이 강제되고 있나</CardTitle>
          <CardDescription>
            토큰이 있는 것과 <strong>지켜지는 것</strong>은 다릅니다. 부채 숫자는 기준선(래칫)이고 <strong>늘면 실패</strong>합니다
          </CardDescription>
        </CardHeader>
        <CardContent px={SP[24]} style={{ minHeight: 0, overflowY: 'auto' }}>
          <DataTable
            size="sm"
            bordered={false}
            columns={[
              { key: 'axis', label: '축', flex: 1 },
              { key: 'count', label: '토큰', width: 140, align: 'right' },
              { key: 'check', label: '검사', width: 190 },
              { key: 'debt', label: '알려진 부채', width: 120, align: 'right' },
            ]}
            rows={AXES.map((a) => ({
              axis: <span style={{ color: SEM.label.normal }}>{a.key}</span>,
              count: (
                <span style={{ fontVariantNumeric: 'tabular-nums', color: SEM.label.alternative }}>
                  {a.n}
                  {a.extra ? <span style={{ ...TYPE.caption2, color: SEM.label.faint }}>{` (${a.extra})`}</span> : null}
                </span>
              ),
              check: <code style={{ ...TYPE.caption2, color: ACCENT_LIGHT }}>{a.check}</code>,
              debt: a.debt === null
                ? <span style={{ color: SEM.label.disable }}>—</span>
                : (
                  <Badge
                    tone={a.debt === 0 ? T.positive : T.cautionary}
                    dot
                    title={a.strict ? '위반 0 유지 — 즉시 실패' : '기준선 래칫 — 줄이는 방향만'}
                  >
                    {a.debt === 0 ? (a.note || '0') : String(a.debt)}
                  </Badge>
                ),
            }))}
          />
        </CardContent>
      </Card>

      {/* ── 그룹별 ── */}
      <Card>
        <CardHeader action={<Badge variant="outline">Component 탭</Badge>}>
          <CardTitle>종류별 현황</CardTitle>
          <CardDescription>카테고리 · 문서 수 · 그중 공용 코드가 있는 수</CardDescription>
        </CardHeader>
        <CardContent px={SP[24]} style={{ minHeight: 0, overflowY: 'auto' }}>
          <DataTable
            size="sm"
            bordered={false}
            columns={[
              { key: 'label', label: '종류', flex: 1 },
              { key: 'cats', label: '카테고리', width: 96, align: 'right' },
              { key: 'docs', label: '문서', width: 80, align: 'right' },
              { key: 'ratio', label: '공용 코드', width: 180 },
            ]}
            rows={compGroups.map((g) => ({
              label: <span style={{ color: SEM.label.normal }}>{g.label}</span>,
              cats: <span style={{ fontVariantNumeric: 'tabular-nums' }}>{g.cats}</span>,
              docs: <span style={{ fontVariantNumeric: 'tabular-nums' }}>{g.docs}</span>,
              ratio: <Ratio have={g.canon} total={g.docs} />,
            }))}
          />
        </CardContent>
      </Card>

      {/* ── 공용 코드 보유 목록 ── */}
      <Card>
        <CardHeader action={<Badge tone={T.positive} dot>{canonTotal}종</Badge>}>
          <CardTitle>공용 코드가 있는 컴포넌트</CardTitle>
          <CardDescription>화면에서 <code>import</code> 해 쓰세요 — 다시 그리지 않습니다</CardDescription>
        </CardHeader>
        <CardContent>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: SP[8] }}>
            {[...CANON].sort().map((id) => (
              <Badge key={id} tone={T.positive} dot>
                {COMPONENT_PROPS[id]?.component || COMPONENT_DOCS[id]?.name || id}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* ── 등재 누락 — 공용인데 문서에서 못 찾는 것 ── */}
      {unlisted.length > 0 && (
        <Card style={{ background: hexA(T.cautionary, 0.06), border: `1px solid ${hexA(T.cautionary, 0.35)}` }}>
          <CardHeader action={<Badge tone={T.cautionary} dot>{unlisted.length}개</Badge>}>
            <CardTitle>공용 코드는 있는데 문서에 등재되지 않은 것</CardTitle>
            <CardDescription>
              구현은 있는데 사이드바 어디에도 없어 **문서에서 찾을 수 없습니다** — TIERS 에 등록하세요
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: SP[8] }}>
              {unlisted.map((id) => (
                <Badge key={id} tone={T.cautionary} dot title={id}>
                  {COMPONENT_PROPS[id]?.component || id}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* ── 갭 목록 ── */}
      <Card>
        <CardHeader action={<Badge variant="destructive">{missing.length}개</Badge>}>
          <CardTitle>문서만 있고 공용 코드가 없는 것</CardTitle>
          <CardDescription>
            여기 있는 것을 &ldquo;공용&rdquo;이라고 부르지 마세요. 필요해지면 공용 신설 절차부터 밟습니다
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: SP[8] }}>
            {missing.map((m) => (
              <Badge key={m.id} variant="outline" title={`${m.group} · ${m.id}`}>{m.name}</Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      <span style={{ ...TYPE.caption1, color: SEM.label.disable }}>
        이 페이지의 모든 숫자는 화면을 열 때 데이터에서 다시 셉니다 — 문서·공용·화면·토큰이 늘면 자동으로 반영됩니다.
      </span>
    </div>
  );
}
