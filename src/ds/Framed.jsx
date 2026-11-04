/**
 * Pintel DS 공용 컴포넌트 — Framed style (id: framed-style-default)
 * 이 파일이 단일 출처입니다. 화면에서 import 해 재사용하세요(재작성 금지).
 * 문서/ MCP code 는 gen-component-code.mjs 가 이 파일에서 생성합니다.
 */
import { T, SP, R, TYPE, SEM, STATE, MO } from '../data/tokens';

/**
 * 배경을 채우지 않고 **테두리만으로** 영역을 묶는 컨테이너.
 *
 * ⚠ **`fieldset` + `legend` 으로 만듭니다.** 이 컴포넌트가 하는 일이 「관련된 입력들을 이름 붙여
 *   묶기」인데, 그건 브라우저에 **이미 있는 의미**입니다. div 로 만들면 보조기술에는 그냥 네모이고,
 *   fieldset 이면 「○○ 그룹」으로 읽힙니다. 라벨이 테두리에 걸쳐 앉는 것도 legend 의 기본 렌더입니다
 *   — 규격의 「상단 테두리에 걸치는 라벨」이 곧 legend 입니다.
 *
 * ⚠ **`disabled` 는 흐리기만 하는 것이 아닙니다.** fieldset 의 disabled 는 **안의 모든 입력을 실제로
 *   잠급니다**(브라우저 기본 동작). 그래서 「비활성처럼 보이는데 입력은 되는」 상태가 생기지 않습니다.
 *
 * ⚠ **포커스 강조는 CSS `:focus-within` 이 합니다.** 규격의 「내부 요소가 포커스되면 테두리가 브랜드
 *   컬러로」는 JS 없이 됩니다 — 상태를 들고 있지 마세요. `tone="selected"` 는 포커스와 무관하게
 *   **골라 둔 영역**을 표시해야 할 때만 씁니다.
 *
 * ⚠ **fieldset 의 기본 `min-inline-size: min-content` 를 꺼야 합니다.** 안 끄면 flex·grid 안에서
 *   내용보다 작아지지 못해 **가로 스크롤**이 생깁니다(브라우저 기본값이라 눈에 안 보이는 함정입니다).
 *
 * ⚠ 색으로만 말하지 않습니다 — `negative` 는 테두리 색과 함께 `aria-invalid` 를 답니다.
 *
 * @param {ReactNode} label     상단 테두리에 걸치는 이름. 없으면 테두리만 그립니다.
 * @param {string}    tone      'normal' | 'selected'(골라 둔 영역) | 'negative'(오류). 기본 normal.
 * @param {boolean}   filled    바탕을 채울지. 기본 false(투명) — 규격의 「투명 또는 #1a1a1a」.
 * @param {boolean}   disabled  비활성. **안의 입력까지 실제로 잠깁니다.**
 * @param {ReactNode} children  묶을 내용
 * @param {object}    style     바깥 여백 등 배치용. 색·테두리를 여기서 덮지 마세요.
 */
export const FRAMED_TONE = {
  normal: SEM.line.solidAlternative,
  selected: T.primary,
  negative: T.error,
};

export function Framed({ label, tone = 'normal', filled = false, disabled = false, children, style }) {
  const line = FRAMED_TONE[tone] || FRAMED_TONE.normal;
  return (
    <fieldset
      className="pds-framed"
      data-tone={tone}
      disabled={disabled || undefined}
      aria-invalid={tone === 'negative' || undefined}
      style={{
        '--pds-framed-line': line,
        '--pds-framed-line-focus': tone === 'negative' ? T.error : T.primary,
        '--pds-framed-fill': filled ? SEM.background.normalNormal : 'transparent',
        '--pds-framed-fill-hover': SEM.fill.alternative,
        '--pds-framed-dur': MO.fast,
        // fieldset 기본값 지우기 — 위 머리말의 min-content 함정.
        minInlineSize: 0, minWidth: 0,
        margin: 0,
        padding: SP[16],
        borderRadius: R[8],
        opacity: disabled ? STATE.disabledOpacity : 1,
        ...style,
      }}
    >
      {label != null ? (
        <legend
          style={{
            ...TYPE.caption1,
            color: tone === 'negative' ? T.error : SEM.label.secondary,
            padding: `0 ${SP[4]}`,
            // legend 는 기본으로 테두리를 끊고 앉습니다 — 그 자리를 그대로 씁니다.
            marginInlineStart: SP[8],
          }}
        >{label}</legend>
      ) : null}
      {children}
    </fieldset>
  );
}
