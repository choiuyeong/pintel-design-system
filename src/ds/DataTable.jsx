/**
 * Pintel DS 공용 컴포넌트 — DataTable (id: table-default)
 * 이 파일이 단일 출처입니다. 화면에서 import 해 재사용하세요(재작성 금지).
 *
 * 왜 다시 썼나 — 기존 DataTable 은 **밀도 한 벌(13/14px · SP[12]/SP[16] · 컬럼 자동 폭)** 뿐이라
 *   제품 그리드를 담지 못했습니다. 그래서 15화면이 "Table 을 쓴다"고 선언해 놓고 각자 그렸고,
 *   오늘 저조차 VMS(Grid)와 대시보드 2(Table)에서 두 번 다시 그렸습니다.
 *   실사용처가 0건이었던 것이 그 증거입니다. 아래 4가지가 없어서 못 쓴 것입니다:
 *     ① 밀도 축(size)  ② 고정 컬럼 폭  ③ 행 선택  ④ 행 hover
 *
 * size — 근거 있는 3단. 임의로 늘리지 마세요.
 *   'default'  13/14px · SP[12]/SP[16]  기존 규격(폼·문서용 여유 밀도)
 *   'sm'       14px · head h-10 · cell p-2   shadcn Table 규격(대시보드용)
 *   'compact'  12px · SP[4]/SP[8] · 행 38    제품 GridControl 규격(설정·목록 화면용)
 *
 * columns: [{ key, label, width?, flex?, align? }]
 *   width — 고정 px(제품 그리드). flex — 가중치(기본 1). 둘 다 없으면 균등 분배.
 *   ⚠ flex 를 넣은 이유: <table> 의 자동 폭에 기대던 화면을 옮기면 모든 칼럼이 균등해져
 *     "분석기 IP" 같은 긴 값이 좁아집니다. 픽셀을 몰라도 비율은 줄 수 있어야 합니다.
 * rows:    [{ [key]: value }]                 값은 문자열이든 노드든 그대로 렌더
 * selected — 선택 행. number | number[] | Set<number> | null.
 *   ⚠ 단일(selectedIndex)만 받으면 다중 선택 화면(설정·계정 관리)이 못 씁니다. 실제 화면이 Set 을 씁니다.
 * stickyHead — 표 상자가 스스로 세로 스크롤하고 머리는 위에 붙어 남습니다(Z.sticky). 높이는 호출부가 style 로 줍니다(예: flex 1 · minHeight 0).
 *   NVR 설정 장치 65건(2026-11-04)에서 넓힘 — 전에는 상자가 overflow hidden 이라 긴 목록은 바깥을 스크롤시켜 머리까지 함께 사라졌습니다.
 * headHeight — 머리 줄 높이(px). 기본은 size 의 값(compact 28). rowHeight 와 같은 덮어쓰기 축입니다 — 꺼진 우물 안처럼 머리 위에 그늘이 덮이는 자리에서 28 은 답답했습니다
 *   (NVR 설정 · 오너 2026-11-04 「여기 간격을 넓혀 줘」 → 선택 「머리 줄 높이」 · 36 = CH.default).
 * variant — 표 면의 무게(DESIGN.md 「variant = 면 무게」). 'default' = 바탕 panel(머리도 같은 색) · 'sunken' = **꺼진 우물 안의 표**:
 *   본문 가장 깊은 면(normalAlternative) · 머리 한 단 위 면(elevatedNormal — 열 이름이 본문과 갈림 · 머리 고정 줄도 같은 색).
 *   NVR 설정(오너 2026-11-04 「여기도 아래에 있는 듯한 깊이감」 · 「열머리글들은 본문들과 구분이 가게」). 처음엔 surface · headSurface 로 색을 직접 받았는데
 *   아무 색이나 받는 칸이라 화면마다 색을 고르게 되고, surface 는 Accordion 에서 boolean(한 단 짙은 배경)이라 같은 이름이 다른 뜻이었습니다(코치 2026-11-04) — 단어 값 하나로 접었습니다.
 *   ⚠ 머리 고정 표에 style.background 로 바탕을 덮지 마세요 — sticky 머리만 옛 색으로 남습니다.
 *   sunken 의 hover = 왼쪽에서 번지는 빛 쓸림(흰 빛 — hover 는 밝기 · 파랑은 선택 전용(DESIGN.md) · 왼쪽 2px 빛 막대 · 겹은 ::before 라 opacity 로 부드럽게 · 링 채널 box-shadow 는 안 씀) —
 *   NVR 설정(오너 2026-11-05 「마우스 호버되는 행에 인터랙션도 넣어 줘」). default 는 공용 hover 겹(--pintel-hover-overlay) 그대로.
 *
 * ⚠ 행 hover 가 **모든 표에서 보이지 않았습니다**(2026-11-05 발견) — 고르지 않은 행에 인라인 background 'transparent' 를 줘서
 *   CSS 의 .pds-row:hover 가 인라인에 졌습니다. 고르지 않은 행은 배경을 비웁니다(undefined).
 */
import { SP, TYPE, W, SEM, T, STATE, Z } from '../data/tokens';

const hexA = (hex, a) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};

export const TABLE_SIZE = {
  default: { padY: SP[12], padX: SP[16], head: TYPE.label2, cell: TYPE.label1, headH: null, rowH: null, radius: 10 },
  sm: { padY: SP[8], padX: SP[8], head: TYPE.label1, cell: TYPE.label1, headH: 40, rowH: null, radius: 8 },
  compact: { padY: SP[4], padX: SP[8], head: TYPE.caption1, cell: TYPE.caption1, headH: 28, rowH: 38, radius: 6 },
};

/** selected 가 number·배열·Set 어느 쪽이든 같은 방식으로 묻습니다. */
const isSelected = (selected, i) => {
  if (selected == null) return false;
  if (typeof selected === 'number') return selected === i;
  if (selected instanceof Set) return selected.has(i);
  if (Array.isArray(selected)) return selected.includes(i);
  return false;
};

export function DataTable({
  columns, rows, size = 'default',
  selected = null, onSelectRow = null, rowHeight = null, headHeight = null,
  bordered = true, stickyHead = false, variant = 'default', style,
}) {
  const z = TABLE_SIZE[size] || TABLE_SIZE.default;
  const rowH = rowHeight != null ? rowHeight : z.rowH;
  const headH = headHeight != null ? headHeight : z.headH;
  const sunken = variant === 'sunken';
  const surface = sunken ? SEM.background.normalAlternative : SEM.background.panel;
  const headSurface = sunken ? SEM.background.elevatedNormal : null;
  // 선택 인디케이터(행 왼쪽 2px 막대) 자리를 **항상** 비워 둡니다.
  //   막대는 행 상자 안에 그려지므로 첫 셀의 좌측 패딩(8px)을 그대로 파고들어
  //   선택된 행에서 막대와 첫 칼럼 내용이 거의 붙어 보였습니다.
  //   선택됐을 때만 여백을 주면 클릭할 때마다 내용이 옆으로 튀므로, 선택 가능한 표는 항상 띄웁니다.
  //   헤더에도 같은 값을 줘야 칼럼이 세로로 어긋나지 않습니다.
  const leadInset = typeof onSelectRow === 'function' ? SP[12] : '0px';
  const colStyle = (c) => (c.width
    ? { width: typeof c.width === 'number' ? `${c.width}px` : c.width, flexShrink: 0 }
    : { flex: c.flex || 1, minWidth: 0 });

  const selectable = typeof onSelectRow === 'function';
  // 첫 포커스 대상 — 선택된 행이 있으면 그 행, 없으면 첫 행 하나만 Tab 순서에 둡니다(roving tabindex).
  //   모든 행에 tabIndex=0 을 주면 47행 표에서 Tab 을 47번 눌러야 표를 지나갑니다.
  const firstStop = rows.findIndex((_, i) => isSelected(selected, i));
  // ArrowUp/Down·Home/End 로 행 사이를 옮깁니다. 선택이 포커스를 따라갑니다 —
  //   이 표들은 고른 행이 아래 상세를 바꾸므로, 마우스로 누른 것과 같은 결과여야 합니다.
  const moveTo = (e, to) => {
    if (to < 0 || to >= rows.length) return;
    e.preventDefault();
    const next = e.currentTarget.parentElement?.querySelector(`[data-row="${to}"]`);
    if (next) next.focus();
    onSelectRow(to);
  };
  const onRowKey = (e, i) => {
    if (e.key === 'ArrowDown') moveTo(e, i + 1);
    else if (e.key === 'ArrowUp') moveTo(e, i - 1);
    else if (e.key === 'Home') moveTo(e, 0);
    else if (e.key === 'End') moveTo(e, rows.length - 1);
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelectRow(i); }
  };

  return (
    <div
      // role — 고를 수 있는 표는 grid(상호작용), 읽기만 하는 표는 table 입니다.
      role={selectable ? 'grid' : 'table'}
      style={{
      ...(bordered ? { border: `1px solid ${SEM.line.border}`, borderRadius: `${z.radius}px` } : null),
      overflow: stickyHead ? 'auto' : 'hidden', background: surface, ...style,
    }}>
      {/* 헤더 */}
      <div style={{ display: 'flex', borderBottom: `1px solid ${SEM.line.border}`, paddingLeft: leadInset, ...(headSurface ? { background: headSurface } : null), ...(stickyHead ? { position: 'sticky', top: 0, zIndex: Z.sticky, background: headSurface || surface } : null) }} role="row">
        {columns.map((c) => (
          <div
            key={c.key} role="columnheader"
            style={{
              ...colStyle(c),
              ...(headH ? { height: `${headH}px` } : null),
              display: 'flex', alignItems: 'center',
              justifyContent: c.align === 'right' ? 'flex-end' : c.align === 'center' ? 'center' : 'flex-start',
              padding: `${headH ? 0 : z.padY} ${z.padX}`,
              ...z.head, fontWeight: W.medium, color: SEM.label.assistive,
              whiteSpace: 'nowrap', boxSizing: 'border-box',
            }}
          >{c.label}</div>
        ))}
      </div>

      {/* 본문 */}
      {rows.map((r, i) => {
        const on = isSelected(selected, i);
        const clickable = typeof onSelectRow === 'function';
        return (
          <div
            key={i} role="row"
            // sunken 은 행을 누를 수 없어도 hover 빛 쓸림을 켭니다(고르기를 칸 안 체크박스가 맡는 표 — NVR 설정 · 오너 2026-11-05 「행을 클릭한다고 체크가 되진 말고」).
            //   고른 행 표시는 data-selected 로(aria-selected 는 grid 의 누를 수 있는 행에만 — role table 의 행에는 맞지 않음).
            className={clickable ? (sunken ? 'pds-row pds-row-sweep' : 'pds-row') : (sunken ? 'pds-row-sweep' : undefined)}
            data-selected={on ? 'true' : undefined}
            // 접근성 — 전에는 `role="row"` 뿐이고 tabIndex 가 없어 **Tab 으로 행에 도달할 수 없었습니다.**
            //   aria-selected 로 선택 상태를 말하고, tabIndex 는 roving 방식으로 한 행만 0 을 갖습니다.
            data-row={i}
            aria-selected={clickable ? on : undefined}
            tabIndex={clickable ? (firstStop === -1 ? (i === 0 ? 0 : -1) : (on ? 0 : -1)) : undefined}
            onKeyDown={clickable ? (e) => onRowKey(e, i) : undefined}
            onClick={clickable ? () => onSelectRow(i) : undefined}
            style={{
              '--pds-row-ring': STATE.focusColor,
              display: 'flex', alignItems: 'center', paddingLeft: leadInset,
              ...(rowH ? { height: `${rowH}px`, boxSizing: 'border-box' } : null),
              borderBottom: i === rows.length - 1 ? 'none' : `1px solid ${SEM.line.divider}`,
              cursor: clickable ? 'pointer' : 'default',
              // 선택 행은 배경 + 좌측 인디케이터 두 채널로 표시합니다(색만으로 가르지 않기).
            //  세기는 실측으로 정했습니다 — 배경 16% 는 카드 대비 1.15:1 로 **행 구분선과 똑같아** 장식에 가까웠습니다.
            //  22% + 막대 3px 로 올렸고, 흰 테두리는 쓰지 않습니다:
            //  테두리·링은 focus-visible 이 쓰는 채널이라 선택과 포커스가 같은 형태로 겹치고,
            //  행 위아래 divider 와 두께가 겹쳐 선이 들쭉날쭉해집니다. 선택 신호는 primary 한 색으로 유지합니다.
              background: on ? hexA(T.primary, 0.22) : undefined,
              boxShadow: on ? `inset 3px 0 0 ${T.primary}` : 'none',
            }}
          >
            {columns.map((c) => (
              <div
                key={c.key} role="cell"
                style={{
                  ...colStyle(c),
                  display: 'flex', alignItems: 'center',
                  justifyContent: c.align === 'right' ? 'flex-end' : c.align === 'center' ? 'center' : 'flex-start',
                  padding: `${z.padY} ${z.padX}`,
                  ...z.cell, color: on ? SEM.label.normal : SEM.label.alternative,
                  whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                  boxSizing: 'border-box',
                }}
              >{r[c.key]}</div>
            ))}
          </div>
        );
      })}
    </div>
  );
}
