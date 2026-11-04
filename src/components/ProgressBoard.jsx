/**
 * Progress Board — 플랫폼별 컴포넌트 구현 현황 (Component ▸ 현황)
 *
 * 당근 Seed 의 Progress Board 와 같은 형식이되 **열이 우리 플랫폼**입니다: Figma · WPF · React.
 *
 * 열마다 출처가 다릅니다(src/data/platform-status.js 주석에 근거 전문):
 *   · React — `COMPONENT_PROPS`(= src/ds 구현)에서 **살아 있게 계산**합니다. 여기 적지 않습니다.
 *   · WPF   — 제품 테마 `PintelDs*.xaml` 의 `TargetType` 실증. 근거 문자열을 함께 보여 줍니다.
 *   · Figma — 전부 `Not Planned`(오너 결정). 컴포넌트 라이브러리가 없습니다.
 *
 * ⚠ `not-ready`(할 자리는 있는데 아직)와 `not-planned`(할 계획 없음)를 섞지 마세요 — 처방이 다릅니다.
 *   Seed 보드도 이 둘을 구분합니다. 범례를 표 아래에 그대로 노출합니다.
 */
import { COMPONENT_DOCS, TIERS } from '../data/components';
import { COMPONENT_PROPS } from '../data/components-props';
import { T, W, TYPE, SP, SPACE, SEM, R } from '../data/tokens';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../ds/Card.jsx';
import { Badge } from '../ds/Badge.jsx';
import { DataTable } from '../ds/DataTable.jsx';
import { FIGMA_STATUS, FIGMA_REASON, WPF, WPF_ONLY, STATUS_LABEL, STATUS_MEANING } from '../data/platform-status';

const CANON = new Set(Object.keys(COMPONENT_PROPS));

// 네 상태 모두 **tone 배지**로 통일합니다 — tone 은 테두리 없이 연한 채움(16%)과 같은 색 글자를 씁니다.
//   중립 상태에 색을 안 주면(secondary) 표 배경과 거의 같아 칩이 아니라 맨 글자로 읽혔습니다.
//   ⚠ Not Ready 와 Not Planned 는 뜻이 다르므로 **회색 단계를 달리** 둡니다 —
//     라벨을 읽지 않고도 "아직" 과 "계획 없음" 이 갈려 보입니다.
//   ⚠ 더 흐린 회색(label.disable #6f6f77)은 11px 글자에서 AA 를 밑돌아 쓰지 않았습니다.
const TONE = {
  done: T.positive,
  'in-progress': T.cautionary,
  // 둘 다 같은 회색입니다 — **구분은 색이 아니라 라벨과 범례가 합니다.**
  //   한 단 흐린 회색(label.secondary #8a8a92)을 써 봤더니 16% 채움이 배경을 밝혀
  //   실측 대비가 **4.40** 으로 AA(4.5)를 밑돌았습니다(칩 글자는 11px = 일반 텍스트).
  //   색으로 뜻을 나누려다 읽기를 잃는 것은 맞바꿀 값이 아닙니다.
  'not-ready': SEM.label.assistive,
  'not-planned': SEM.label.assistive,
};

function Chip({ status, title }) {
  const tone = TONE[status];
  // dot 은 상태색이 **의미를 가지는 것**(Done · In Progress)에만 붙입니다 —
  //   중립 상태에까지 점을 달면 네 상태가 다 같은 무게로 보여 훑을 때 구분이 안 됩니다.
  const withDot = status === 'done' || status === 'in-progress';
  return <Badge tone={tone} dot={withDot} title={title}>{STATUS_LABEL[status]}</Badge>;
}

/** Component 탭의 문서 목록을 그룹 순서대로 펼칩니다(사이드바와 같은 순서로 읽히게).
 *   ⚠ '현황' 그룹(Progress Board — Coverage 는 Updates 탭으로 이동)은 **컴포넌트가 아니라 보드 자신**이라 뺍니다 —
 *     넣으면 자기 자신이 "Not Ready" 로 표에 나오고 합계도 2 만큼 부풀었습니다(실제로 그랬습니다). */
const SKIP_GROUPS = new Set(['component-overview-group']);

function componentRows() {
  const groups = (TIERS.component?.groups || []).filter((g) => !SKIP_GROUPS.has(g.id));
  const rows = [];
  for (const g of groups) {
    for (const c of g.categories || []) {
      for (const k of c.children || []) {
        rows.push({ id: k.id, group: g.label || g.id, name: COMPONENT_DOCS[k.id]?.name || k.name || k.id });
      }
    }
  }
  return rows;
}

export function ProgressBoard() {
  const rows = componentRows();
  const wpfOf = (id) => WPF[id] || { status: 'not-ready', by: '제품 테마(PintelDs*.xaml)에 대응 스타일이 없습니다' };
  const reactOf = (id) => (CANON.has(id)
    ? { status: 'done', by: `src/ds 구현 · ${COMPONENT_PROPS[id]?.component || id}` }
    : { status: 'not-ready', by: '문서만 있고 src/ds 구현이 없습니다' });

  const count = (pick, status) => rows.filter((r) => pick(r.id).status === status).length;
  const summary = [
    { key: 'Figma', done: 0, planned: 0, total: rows.length, note: 'Not Planned 전부' },
    { key: 'WPF', done: count(wpfOf, 'done'), planned: count(wpfOf, 'in-progress'), total: rows.length, note: '제품 테마 실증' },
    { key: 'React', done: count(reactOf, 'done'), planned: 0, total: rows.length, note: 'src/ds 구현' },
  ];

  const stat = {
    display: 'flex', flexDirection: 'column', gap: SPACE.betweenText,
    padding: SP[16], borderRadius: R[10], minWidth: '180px',
    background: SEM.background.elevatedAlternative, border: `1px solid ${SEM.line.border}`,
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: SP[24], fontFamily: T.font }}>
      <div style={{ display: 'flex', gap: SP[12], flexWrap: 'wrap' }}>
        {summary.map((s) => (
          <div key={s.key} style={stat}>
            <span style={{ ...TYPE.caption1, color: SEM.label.assistive }}>{s.key}</span>
            <span style={{ ...TYPE.title1, fontWeight: W.bold, color: s.done > 0 ? T.positive : SEM.label.disable, fontVariantNumeric: 'tabular-nums' }}>
              {s.done}
              <span style={{ ...TYPE.label1, color: SEM.label.faint, fontWeight: W.regular }}>{` / ${s.total}`}</span>
            </span>
            <span style={{ ...TYPE.caption2, color: SEM.label.faint }}>
              {s.planned > 0 ? `진행 중 ${s.planned} · ` : ''}{s.note}
            </span>
          </div>
        ))}
      </div>

      <Card style={{ background: SEM.background.elevatedAlternative }}>
        <CardHeader action={<Badge variant="outline">{`문서 ${rows.length}종`}</Badge>}>
          <CardTitle>플랫폼별 구현 상태</CardTitle>
          <CardDescription>
            React 열은 <code>src/ds</code> 구현에서 <strong>화면을 열 때 다시 셉니다.</strong>{' '}
            WPF 열은 제품 테마의 <code>TargetType</code> 실증이고 근거를 함께 보여 줍니다
          </CardDescription>
        </CardHeader>
        <CardContent px={SP[24]} style={{ minHeight: 0, overflowY: 'auto' }}>
          <DataTable
            size="sm"
            bordered={false}
            columns={[
              { key: 'name', label: 'Component', flex: 1 },
              { key: 'group', label: '분류', width: 130 },
              { key: 'figma', label: 'Figma', width: 118 },
              { key: 'wpf', label: 'WPF', width: 128 },
              { key: 'react', label: 'React', width: 118 },
            ]}
            rows={rows.map((r) => {
              const w = wpfOf(r.id);
              const rc = reactOf(r.id);
              return {
                name: <span style={{ color: SEM.label.normal }}>{r.name}</span>,
                group: <span style={{ ...TYPE.caption2, color: SEM.label.faint }}>{r.group}</span>,
                figma: <Chip status={FIGMA_STATUS} title={FIGMA_REASON} />,
                wpf: <Chip status={w.status} title={w.by} />,
                react: <Chip status={rc.status} title={rc.by} />,
              };
            })}
          />
        </CardContent>
      </Card>

      {/* 범례 — not-ready 와 not-planned 를 섞지 않도록 뜻을 그대로 노출합니다. */}
      <Card>
        <CardHeader>
          <CardTitle>상태의 뜻</CardTitle>
          <CardDescription>
            <strong>Not Ready</strong> 와 <strong>Not Planned</strong> 는 다릅니다 — 처방이 갈립니다
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div style={{ display: 'flex', flexDirection: 'column', gap: SPACE.item }}>
            {Object.keys(STATUS_LABEL).map((k) => (
              <span key={k} style={{ display: 'flex', alignItems: 'center', gap: SPACE.item }}>
                <span style={{ minWidth: '110px', display: 'inline-flex' }}><Chip status={k} /></span>
                <span style={{ ...TYPE.caption1, color: SEM.label.alternative }}>{STATUS_MEANING[k]}</span>
              </span>
            ))}
            <span style={{ ...TYPE.caption2, color: SEM.label.faint, paddingTop: SP[8] }}>
              Figma — {FIGMA_REASON}
            </span>
          </div>
        </CardContent>
      </Card>

      {/* 반대 방향의 갭 — 제품에는 있는데 우리 문서에 없는 것 */}
      <Card>
        <CardHeader action={<Badge variant="outline">{`${WPF_ONLY.length}종`}</Badge>}>
          <CardTitle>WPF 에만 있는 것</CardTitle>
          <CardDescription>제품 테마에는 스타일이 있는데 우리 문서에 대응 항목이 없습니다 — 반대 방향의 갭입니다</CardDescription>
        </CardHeader>
        <CardContent>
          <div style={{ display: 'flex', flexDirection: 'column', gap: SPACE.item }}>
            {WPF_ONLY.map((x) => (
              <span key={x.name} style={{ display: 'flex', gap: SPACE.item, alignItems: 'baseline', flexWrap: 'wrap' }}>
                <Badge variant="outline" title={x.by}>{x.name}</Badge>
                <span style={{ ...TYPE.caption1, color: SEM.label.alternative }}>{x.note}</span>
              </span>
            ))}
          </div>
        </CardContent>
      </Card>

      <span style={{ ...TYPE.caption1, color: SEM.label.disable }}>
        React 열과 합계는 열 때마다 데이터에서 다시 셉니다. WPF 열의 근거는 각 칸에 마우스를 올리면 보이고,
        제품 테마와의 색 정합은 `npm run check:xaml` 이 따로 봅니다
      </span>
    </div>
  );
}
