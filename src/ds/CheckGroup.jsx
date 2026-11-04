/**
 * Pintel DS 공용 컴포넌트 — CheckGroup (id: control-check-group)
 * 이 파일이 단일 출처입니다. 화면에서 import 해 재사용하세요(재작성 금지).
 *
 * 여러 항목을 동시에 켜고 끄는 **체크박스 묶음**입니다.
 *   검색 조건 패널의 "이벤트 종류" · "객체 종류" · "판정" 처럼, 항목 수가 유동적이고
 *   줄바꿈이 필요한 자리에 씁니다.
 *
 * 왜 공용인가 — 같은 묶음을 화면마다 다르게 그리고 있었습니다.
 *   · 이벤트 조회: 13×13 사각 + 흰 체크(인라인 `Chk`)를 줄바꿈 흐름으로
 *   · 통계 보고서: **버튼 칩**(인라인 `EvBtn`, 선택 시 Primary 채움)으로
 *   같은 "여러 개 고르기"가 한쪽은 체크박스, 한쪽은 버튼이라 무엇을 뜻하는지 갈렸습니다.
 *   버튼 칩은 "누르면 실행"으로 읽히고, 체크박스는 "선택 상태"로 읽힙니다 — 후자가 맞습니다.
 *
 * 글리프 판정은 공용 Checkbox 한 곳에만 둡니다(여기서 사각형을 다시 그리지 않습니다).
 *
 * 전체 선택 — `allLabel` 을 주면 그 항목이 나머지 전체를 켜고 끕니다.
 *   ⚠ 전체 항목을 그냥 목록에 섞어 두면(이전 두 화면이 그랬습니다) 사용자가 "전체"를 눌러도
 *      다른 항목이 안 따라와서, 켜져 있는데 아무것도 안 고른 상태가 만들어집니다.
 */
import { SP, TYPE, SEM } from '../data/tokens';
import { Checkbox } from './Checkbox.jsx';

/** 줄바꿈 흐름의 기본 간격 — 세로 SP[8] · 가로 SP[12] (검색 조건 패널 기준) */
export const CHECK_GROUP_GAP = `${SP[8]} ${SP[12]}`;

/**
 * @param options   ['전체', '침입', …] 또는 [{ value, label }]
 * @param value     선택된 값 배열
 * @param onChange  (nextArray) => void
 * @param allLabel  '전체' 처럼 나머지를 한 번에 켜고 끄는 항목의 값(선택)
 * @param size      글리프 크기 px (기본 14 — 필터 패널 밀도)
 * @param labelSize 라벨 타이포 'sm'(12px) | 'default'(14px). 기본 sm
 * @param columns   고정 열 수. 미지정 시 줄바꿈 흐름(항목 길이에 맞춰 흐름)
 */
export function CheckGroup({
  options = [], value = [], onChange,
  allLabel, size = 14, labelSize = 'sm', columns, style,
}) {
  const items = options.map((o) => (typeof o === 'string' ? { value: o, label: o } : o));
  const rest = items.filter((i) => i.value !== allLabel).map((i) => i.value);
  const allOn = allLabel != null && rest.length > 0 && rest.every((v) => value.includes(v));

  const toggle = (v) => {
    if (typeof onChange !== 'function') return;
    if (v === allLabel) { onChange(allOn ? [] : [...rest]); return; }
    onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);
  };

  return (
    <div style={{
      display: columns ? 'grid' : 'flex',
      ...(columns ? { gridTemplateColumns: `repeat(${columns}, 1fr)` } : { flexWrap: 'wrap' }),
      gap: CHECK_GROUP_GAP,
      ...style,
    }}>
      {items.map((it) => {
        const on = it.value === allLabel ? allOn : value.includes(it.value);
        return (
          <Checkbox
            key={it.value}
            checked={on}
            size={size}
            labelSize={labelSize}
            onChange={() => toggle(it.value)}
          >
            <span style={{
              ...(labelSize === 'sm' ? TYPE.caption1 : TYPE.label1),
              color: on ? SEM.label.normal : SEM.label.assistive,
              whiteSpace: 'nowrap',
            }}>{it.label}</span>
          </Checkbox>
        );
      })}
    </div>
  );
}
