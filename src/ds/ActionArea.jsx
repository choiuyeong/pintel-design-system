/**
 * Pintel DS 공용 컴포넌트 — Action area (id: action-area-default)
 * 이 파일이 단일 출처입니다. 화면에서 import 해 재사용하세요(재작성 금지).
 *
 * 왜 이제야 생겼나 — 문서(`action-area-default`)는 진작 있었는데 **구현 공용이 없었습니다.**
 *   그래서 화면 14곳이 확정 버튼 묶음을 저마다 조립했고, 그중 **3곳이 순서를 반대로** 놨습니다
 *   (취소 → 적용 · 취소 → 확인). 취소 변형도 outline 과 secondary 로 갈렸습니다.
 *   ⚠ 그런데 **gap 은 14곳 전부 SP[8]** 이었습니다 — 사람이 지킬 수 있는 것은 이미 지켜졌고,
 *     지켜지지 않은 것은 **순서처럼 눈으로 검산이 안 되는 것**입니다. 그래서 공용이 담는 것도 그쪽입니다.
 *
 * ■ 순서를 컴포넌트가 정합니다 — 이것이 이 공용의 존재 이유입니다
 *     [hint] … [보조 액션(children)] [확정] [취소]
 *   확정이 **왼쪽**입니다. 근거는 두 가지가 같은 말을 합니다:
 *     · 우리 규칙(DESIGN.md "Screen assembly") — 확인이 왼쪽 · 확인 default · 취소 outline
 *     · 제품 소스 — 다이얼로그 6종이 전부 `okBtn` 다음 `cancelBtn` 이고 주석도
 *       「우측정렬 [확인 primary / 취소 ghost]」입니다(UserSeverityWindow.xaml:335 외).
 *   ⚠ 그래서 확정·취소를 **children 으로 받지 않습니다.** children 으로 받으면 호출부가 순서를
 *     정하게 되고, 그러면 지금과 똑같이 갈립니다. 순서를 못 바꾸는 것이 기능입니다.
 *
 * ■ 보조 액션(children)은 **확정보다 앞**입니다
 *   제품 ColumnSettingForm 이 「[초기화 ghost / 확인 primary / 취소 ghost]」입니다.
 *   ⚠ 초기화·건너뛰기 같은 것을 `cancel` 자리에 넣지 마세요 — 취소가 아니라 **세 번째 행위**이고,
 *     취소 자리에 두면 「이걸 누르면 창이 닫힌다」는 잘못된 기대를 만듭니다.
 *
 * ■ 이 컴포넌트가 **담지 않는 것** — 여백·구분선·배경
 *   14곳의 padding 이 다 다릅니다(`SP[12] SP[16]` · `SP[8] SP[12]` · `0 SP[16] SP[16]` · 없음).
 *   그건 이 묶음의 성질이 아니라 **감싸는 패널의 성질**이라 `style` 로 넘겨받습니다.
 *   ⚠ 문서에 한때 "Height 52px" 가 적혀 있었는데 우리 클릭 높이 축(24·32·36·40) 밖 값이고
 *     실제 화면 어디에도 없었습니다. 높이는 버튼 size 가 정합니다 — 여기서 정하지 않습니다.
 *
 * ■ 축 3개
 *     size    'xs'(24) | 'sm'(32) — 공용 Button 의 size 축을 그대로 넘깁니다. 기본 'sm'.
 *     hint    좌측 보조 문구. `marginRight:auto` 로 버튼 묶음을 오른쪽으로 밉니다.
 *     divider 위쪽 구분선. 패널 바닥에 붙는 자리에서 씁니다.
 */
import { SP, SEM, TYPE } from '../data/tokens';
import { Button } from './Button.jsx';

/**
 * @param {object}    confirm   확정 — { label, onClick, disabled, variant, title, ariaLabel }
 *                              ⚠ variant 기본은 'default' 입니다. destructive 는 **되돌릴 수 없는
 *                                작업에만** 쓰세요 — 되돌릴 수 있는데 빨강을 쓰면 거짓 신호가 됩니다.
 * @param {object}    cancel    취소 — 같은 모양. variant 는 항상 'outline' 입니다(제품 dsBtnDialog 와 같은 성질).
 * @param {ReactNode} hint      좌측 보조 문구(문자열이면 caption2 로 그립니다)
 * @param {boolean}   divider   위쪽 구분선
 * @param {string}    size      'xs' | 'sm'
 * @param {ReactNode} children  보조 액션 — 확정 **앞**에 놓입니다
 */
export function ActionArea({
  confirm, cancel, hint, divider = false, size = 'sm', children, style,
}) {
  return (
    <div
      style={{
        display: 'flex', alignItems: 'center', justifyContent: 'flex-end',
        // gap 은 축입니다 — 14곳이 이미 전부 이 값이었고, 호출부가 바꿀 자리가 아닙니다.
        gap: SP[8],
        flexShrink: 0,
        ...(divider ? { borderTop: `1px solid ${SEM.line.divider}` } : null),
        ...style,
      }}
    >
      {hint != null && (
        <span style={{ marginRight: 'auto', minWidth: 0, ...(typeof hint === 'string' ? { ...TYPE.caption2, color: SEM.label.secondary } : null) }}>
          {hint}
        </span>
      )}
      {children}
      {confirm && (
        <Button
          variant={confirm.variant || 'default'} size={size}
          disabled={confirm.disabled} onClick={confirm.onClick}
          title={confirm.title} ariaLabel={confirm.ariaLabel}
        >
          {confirm.label}
        </Button>
      )}
      {cancel && (
        <Button
          variant="outline" size={size}
          disabled={cancel.disabled} onClick={cancel.onClick}
          title={cancel.title} ariaLabel={cancel.ariaLabel}
        >
          {cancel.label}
        </Button>
      )}
    </div>
  );
}
