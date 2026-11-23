/**
 * Pintel DS 공용 컴포넌트 — Search field (id: field-search)
 * 이 파일이 단일 출처입니다. 화면에서 import 해 재사용하세요(재작성 금지).
 * 문서/ MCP code 는 gen-component-code.mjs 가 이 파일에서 생성합니다.
 */
import { T, SP, R, CH, TYPE, SEM, STATE, MO } from '../data/tokens';
import { Icon } from '../components/icons';
import { Button } from './Button.jsx';

/**
 * 돋보기 + 입력 + 초기화(×) 로 이루어진 검색 입력.
 *
 * ⚠ **왜 이제야 공용이 되었나** — 화면들이 이미 12곳에서 저마다 그리고 있었습니다.
 *   실측하면 높이 **26·28·30** · 아이콘 **12·13·14** · 아이콘 색 4종(`#6f6f77` · `#8a8a92` ·
 *   `label.disable` · `label.secondary`) · 아이콘이 왼쪽인 곳과 오른쪽인 곳이 섞여 있었습니다.
 *   같은 「검색」이 화면마다 다르게 보이던 자리입니다.
 *
 * ⚠ **높이는 축(24·32·36·40)에서 고릅니다** — 화면들이 쓰던 26·28·30 은 전부 축 밖입니다.
 *   그 값을 축에 넣지 마세요(28·30 을 넣으면 축이 사라집니다). 대신 `sm`=32 · `default`=40 입니다.
 *   ★ 그래서 **이 공용을 넣으면 기존 툴바가 2~6px 높아집니다.** 그건 이 컴포넌트의 버그가 아니라
 *     그 화면들이 축 밖에 있었다는 뜻이고, 옮길 때 같이 정리할 것입니다.
 *
 * ⚠ 초기화 버튼은 **공용 Button** 입니다(`icon-xs` · `circle` · `secondary`). 여기서 다시 그리면
 *   hover·focus-visible 규칙이 이 파일에만 생깁니다 — 화면 하나가 이미 그렇게 쓰고 있었습니다.
 *
 * ⚠ 포커스는 CSS 가 **둘로 나눠** 그립니다: 테두리는 `:focus-within`(마우스로 들어와도 바뀝니다 —
 *   글자를 넣는 칸은 「지금 여기 쓴다」가 보여야 합니다), 링은 `:has(input:focus-visible)`
 *   (키보드로 왔을 때만 — 레포 규칙). 상자가 아니라 **안의 input** 이 포커스를 받으므로
 *   상자에 `:focus-visible` 을 걸면 영영 뜨지 않습니다.
 *
 * @param {string}   value        입력값(제어 컴포넌트)
 * @param {function} onChange     (next: string) => void. 없으면 읽기 전용입니다.
 * @param {function} onSubmit     (value: string) => void. Enter 로 확정할 때.
 * @param {string}   placeholder  안내 문구. 기본 '검색'.
 * @param {string}   size         'sm'(32) | 'default'(40). 기본 default.
 * @param {boolean}  disabled     비활성(50% 불투명 · 입력 불가)
 * @param {string}   ariaLabel    보조기술에 읽힐 이름. 기본은 placeholder.
 * @param {string}   shape        'default'(모서리 R[8]) | 'pill'(R.full — 공용 Button shape pill 과 같은 값 · 좌우 들임 한 단 넓게).
 * @param {string}   variant      'default'(elevatedAlternative · 테 solidAlternative) | 'subtle'(fill.alternative · 테 line.normalAlternative —
 *                                공용 Select · DateField variant subtle 과 **쉬는 바탕 · 테가** 같은 값 — 포커스 테는 T.primary(Select 열림은 primaryStrong) ·
 *                                꺼짐 모양도 다름(state-seed-reference 「disabled 표현이 셋」)). 유리 판 위에서 검색만 짙은 칸으로 튀지 않게 할 때.
 *                                ⚠ 둘 다 2026-11-10 NVR 설정 「설정의 검색창도 통일성 맞추어줘」(라이브 1 iOS 결 — 알약 · 옅은 칸)로 연 축입니다.
 *                                  호출부에서 background · borderRadius 를 덮지 말고 이 축을 쓰세요(덮으면 :focus-within 테 색이 따로 놉니다).
 * @param {object}   combobox     추천 목록을 달 때 입력에 얹는 ARIA — { expanded, controls, activeId }.
 *                                ⚠ **Autocomplete 를 위해 연 슬롯입니다.** 목록을 가진 입력은 자기가
 *                                  「지금 몇 번째를 가리키는지」를 입력 요소에서 말해야 하는데
 *                                  (`aria-activedescendant`), 그 속성은 **포커스를 가진 요소**에만
 *                                  붙을 수 있어 바깥에서 넣을 방법이 없습니다.
 *                                  안 주면 아무것도 붙지 않습니다 — 일반 검색은 그대로입니다.
 */
export const SEARCH_SIZE = {
  sm: { h: CH.sm, text: TYPE.caption1, icon: 14, gap: SP[6], px: SP[8], pillPx: SP[12] },
  default: { h: CH.lg, text: TYPE.label1, icon: 16, gap: SP[8], px: SP[12], pillPx: SP[16] },
};

export function SearchField({
  value = '', onChange, onSubmit, placeholder = '검색',
  size = 'default', disabled = false, ariaLabel, combobox, shape = 'default', variant = 'default',
}) {
  const pill = shape === 'pill';
  const subtle = variant === 'subtle';
  const s = SEARCH_SIZE[size] || SEARCH_SIZE.default;
  const editable = !disabled && typeof onChange === 'function';
  return (
    <div
      className="pds-searchfield"
      style={{
        '--pds-search-ring': STATE.focusColor,
        '--pds-search-border': subtle ? SEM.line.normalAlternative : SEM.line.solidAlternative,
        '--pds-search-border-focus': T.primary,
        '--pds-search-placeholder': SEM.label.assistive,
        '--pds-search-dur': MO.fast,
        display: 'flex', alignItems: 'center', gap: s.gap,
        height: `${s.h}px`, padding: `0 ${pill ? s.pillPx : s.px}`, minWidth: 0,
        background: subtle ? SEM.fill.alternative : SEM.background.elevatedAlternative,
        borderRadius: pill ? R.full : R[8],
        opacity: disabled ? STATE.disabledOpacity : 1,
      }}
    >
      {/* 돋보기는 **왼쪽 고정**입니다. 화면마다 좌우가 달라 눈이 매번 다시 찾던 자리입니다. */}
      <Icon name="search" size={s.icon} color={SEM.label.secondary} />
      <input
        className="pds-searchfield-input"
        value={value}
        onChange={editable ? (e) => onChange(e.target.value) : undefined}
        readOnly={!editable}
        disabled={disabled}
        placeholder={placeholder}
        aria-label={ariaLabel || placeholder}
        // 목록을 가진 입력일 때만 붙습니다(위 머리말의 combobox 슬롯).
        role={combobox ? 'combobox' : undefined}
        aria-autocomplete={combobox ? 'list' : undefined}
        aria-expanded={combobox ? Boolean(combobox.expanded) : undefined}
        aria-controls={combobox ? combobox.controls : undefined}
        aria-activedescendant={combobox ? combobox.activeId : undefined}
        // Enter 는 확정, ESC 는 비우기 — 규격이 정한 두 키입니다.
        //   ⚠ ESC 는 **비어 있지 않을 때만** 먹습니다. 빈 칸에서 ESC 를 먹으면 그 위의 모달이
        //     닫히지 않아, 사용자는 「ESC 가 안 듣는다」고 느낍니다.
        onKeyDown={(e) => {
          if (e.key === 'Enter' && typeof onSubmit === 'function') onSubmit(value);
          if (e.key === 'Escape' && value && editable) { e.stopPropagation(); onChange(''); }
        }}
        style={{
          flex: 1, minWidth: 0,
          background: 'transparent', border: 'none', outline: 'none',
          color: SEM.label.normal, fontFamily: T.font, ...s.text,
        }}
      />
      {/* 값이 있을 때만 나타납니다(규격). 자리를 늘 비워 두면 좁은 툴바에서 폭을 먹습니다. */}
      {value && editable ? (
        <Button
          size="icon-xs" shape="circle" variant="secondary"
          ariaLabel="입력 내용 지우기"
          onClick={() => onChange('')}
        >
          {/* ⚠ **색을 반드시 넘깁니다.** `cancel` 글리프는 세트 안에 기본색(정보 파랑)이 박혀 있어
              생략하면 초기화 버튼만 파랗게 튑니다(실제로 그렇게 렌더됐습니다). */}
          <Icon name="cancel" size={12} color={SEM.label.neutral} />
        </Button>
      ) : null}
    </div>
  );
}
