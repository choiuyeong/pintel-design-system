/**
 * Pintel DS 공용 컴포넌트 — Control.Checkmark (id: control-checkmark)
 * 이 파일이 단일 출처입니다. 화면에서 import 해 재사용하세요(재작성 금지).
 * 문서/ MCP code 는 gen-component-code.mjs 가 이 파일에서 생성합니다.
 */
import { T, SP, W, TYPE, SEM, STATE } from '../data/tokens';
import { Icon } from '../components/icons';

/**
 * 상자 없이 체크(✓)만으로 「선택됨」을 말하는 **표시**.
 *
 * ⚠ **입력 컨트롤이 아닙니다.** Checkbox 의 checked 상태에 종속돼 「이 콘텐츠는 선택·완료됐다」를
 *   라벨과 함께 보여 줍니다. 켜고 끄는 입력이 필요하면 공용 `Checkbox`(control-checkbox)를 쓰세요.
 *   그래서 `onChange` 도 `tabIndex` 도 없습니다 — 누를 수 있어 보이는데 아무 일도 안 일어나는 것이
 *   가장 나쁜 상태입니다(아나토미 도해가 `cursor:pointer` 로 거짓말하던 것과 같은 실패).
 *
 * ⚠ **WPF 와 쌍입니다**(`xaml/components/PintelDsCheckmark.xaml`). 축·색 판단이 같아야 하니
 *   값을 바꿀 때는 **두 파일을 같이** 고치세요.
 *
 * ⚠ **강조색은 규격의 #00A9FF 가 아니라 Primary 입니다.** 그 hex 는 우리 토큰에서 `T.info`
 *   (상태: 정보)라, 쓰면 한 화면에서 「선택됨」과 「정보」가 같은 색이 됩니다. 이 시스템의 선택색은
 *   이미 Primary 입니다 — 공용 `Checkbox` 의 체크 상자가 `T.primary` 이고 `STATE.selectedTint` 도
 *   primary 22% 입니다. **상자를 그리느냐 마느냐가 색을 바꿀 이유는 되지 않습니다.**
 *
 * ⚠ 미선택일 때 체크는 **숨기되 자리는 남깁니다**(`visibility`, `display` 아님). 목록에서 체크가
 *   들락거리며 라벨이 좌우로 흔들리면 읽던 자리를 잃습니다.
 *
 * ⚠ 라벨 굵기도 함께 바뀝니다(600 ↔ 400). 색만 바꾸면 **흑백으로 보는 사람에게 차이가 없습니다.**
 *
 * @param {boolean}   checked   선택 여부. false 면 체크를 숨기고 라벨이 한 단 내려앉습니다.
 * @param {string}    size      'sm'(13/14) | 'default'(15/18) | 'lg'(17/22). 기본 default.
 * @param {string}    color     'accent'(Primary) | 'neutral'(흰색). 기본 accent.
 * @param {boolean}   disabled  비활성(50% 불투명)
 * @param {ReactNode} children  라벨. 생략하면 체크만 그립니다.
 */
export const CHECKMARK_SIZE = {
  sm: { text: TYPE.label2, mark: 14, gap: SP[8] },
  default: { text: TYPE.body2, mark: 18, gap: SP[10] },
  lg: { text: TYPE.headline2, mark: 22, gap: SP[12] },
};

/** 체크 표시의 색 — 두 칸뿐입니다. 「강조하나 마나」는 예·아니오라 세 번째 칸이 없습니다. */
export const CHECKMARK_COLOR = {
  accent: T.primary,
  neutral: SEM.static.white,
};

export function Checkmark({ checked = false, size = 'default', color = 'accent', disabled = false, children }) {
  const s = CHECKMARK_SIZE[size] || CHECKMARK_SIZE.default;
  const mark = CHECKMARK_COLOR[color] || CHECKMARK_COLOR.accent;
  return (
    <span
      // 읽기 전용이어도 role·aria-checked 는 붙입니다 — 상태를 말해 주는 것은 조작 가능성과 별개입니다
      //   (공용 Checkbox 와 같은 규칙). tabIndex 는 주지 않습니다: 조작할 수 없으니까요.
      role="checkbox"
      aria-checked={checked}
      aria-readonly="true"
      aria-disabled={disabled || undefined}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: children != null ? s.gap : 0,
        opacity: disabled ? STATE.disabledOpacity : 1,
        userSelect: 'none',
      }}
    >
      <span
        style={{
          display: 'inline-flex', flexShrink: 0,
          width: `${s.mark}px`, height: `${s.mark}px`,
          // 숨기되 자리는 남깁니다(위 머리말 참고).
          visibility: checked ? 'visible' : 'hidden',
        }}
      >
        <Icon name="check" size={s.mark} color={mark} />
      </span>
      {children != null ? (
        <span style={{
          ...s.text,
          fontWeight: checked ? W.semibold : W.regular,
          color: checked ? SEM.label.normal : SEM.label.assistive,
        }}
        >{children}</span>
      ) : null}
    </span>
  );
}
