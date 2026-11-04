/**
 * Pintel DS 공용 컴포넌트 — Popup (id: present-popup)
 * 이 파일이 단일 출처입니다. 화면에서 import 해 재사용하세요(재작성 금지).
 * 문서/ MCP code 는 gen-component-code.mjs 가 이 파일에서 생성합니다.
 */
import { useEffect, useRef } from 'react';
import { T, SP, R, W, TYPE, SEM, MO } from '../data/tokens';
import { Button } from './Button.jsx';
import { ActionArea } from './ActionArea.jsx';
import { POPOVER_SURFACE } from './Popover.jsx';

/**
 * 딤 위에 떠서 **결정을 요구하는** 모달 대화상자.
 *
 * ⚠ **네이티브 `<dialog>` 를 씁니다.** 그러면 브라우저가 **포커스 가두기 · Esc 닫기 · 딤(backdrop) ·
 *   바깥 요소 비활성**을 전부 해 줍니다. div 로 만들면 그 넷을 손으로 만들어야 하고, 특히
 *   포커스 가두기를 빠뜨리면 **Tab 이 모달 뒤의 화면으로 새어 나갑니다**(눈에 잘 안 띄는 결함입니다).
 *   Framed 가 `fieldset`, Accordion 이 `Expander` 인 것과 같은 판단입니다.
 *
 * ⚠ **판 표면은 Popover 에서 가져옵니다** — 떠 있는 판이 화면마다 다른 밝기면 안 됩니다.
 *   다만 그림자는 `modal` 단으로 올립니다(화면을 덮는 표면이라 한 단 위입니다).
 *
 * ⚠ **위험(danger)은 확인 버튼만 빨강**입니다. 판 전체를 빨갛게 만들지 마세요 — 읽어야 할 것은
 *   본문이고, 빨강은 「되돌릴 수 없다」를 버튼에서 말합니다.
 *
 * ⚠ 푸터는 공용 `ActionArea` 입니다 — 확인·취소의 **순서와 간격**이 화면마다 달라지지 않게.
 *
 * ⚠ 딤을 눌러 닫지 **않습니다**. 되돌릴 수 없는 작업을 묻는 자리에서 바깥을 잘못 눌러 닫히면
 *   사용자는 자기가 무엇을 취소했는지 모릅니다. 닫는 길은 취소 버튼과 Esc 입니다.
 *
 * @param {boolean}   open      열림 여부
 * @param {function}  onClose   닫힐 때(Esc·취소). 반드시 주세요 — 없으면 닫을 길이 없습니다
 * @param {string}    title     헤더 한 줄
 * @param {ReactNode} children  본문
 * @param {string}    variant   'default'(확인이 Primary) | 'danger'(확인이 빨강)
 * @param {string}    confirmLabel 확인 버튼 글. 기본 '확인'
 * @param {string}    cancelLabel  취소 버튼 글. 기본 '취소'
 * @param {function}  onConfirm 확인을 눌렀을 때
 */
export const POPUP_WIDTH = 420;

export function Popup({
  open = false, onClose, title, children,
  variant = 'default', confirmLabel = '확인', cancelLabel = '취소', onConfirm,
}) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // showModal() 이어야 포커스 가두기·backdrop 이 붙습니다. show() 는 그냥 떠 있기만 합니다.
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof onClose !== 'function') return undefined;
    // Esc 는 브라우저가 처리하고 cancel/close 로 알려 줍니다 — 우리가 키를 가로채지 않습니다.
    const onCancel = (e) => { e.preventDefault(); onClose(); };
    el.addEventListener('cancel', onCancel);
    return () => el.removeEventListener('cancel', onCancel);
  }, [onClose]);

  return (
    <dialog
      ref={ref}
      className="pds-popup"
      style={{
        // 딤 색 — `::backdrop` 은 인라인 스타일이 닿지 않는 의사 요소라 **변수로 넘깁니다**
        //   (커스텀 속성은 backdrop 으로 상속됩니다. 닿지 않는 브라우저를 위해 CSS 쪽에 대체값).
        '--pds-popup-dim': SEM.material.dimmer,
        ...POPOVER_SURFACE,
        // 화면을 덮는 표면이라 그림자를 한 단 올립니다(축의 modal 단).
        boxShadow: SEM.shadow.modal,
        width: `${POPUP_WIDTH}px`, maxWidth: '100%',
        padding: SP[20],
        color: SEM.label.normal,
        animation: `pds-popup-in ${MO.fast} ${MO.enter} both`,
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: SP[12] }}>
        {title != null ? (
          <span style={{ ...TYPE.headline2, fontWeight: W.semibold, color: SEM.label.strong }}>{title}</span>
        ) : null}
        {children != null ? (
          <div style={{ ...TYPE.label1Reading, color: SEM.label.secondary }}>{children}</div>
        ) : null}
        <ActionArea>
          <Button variant="outline" onClick={onClose}>{cancelLabel}</Button>
          <Button
            variant={variant === 'danger' ? 'destructive' : 'default'}
            onClick={onConfirm}
          >{confirmLabel}</Button>
        </ActionArea>
      </div>
    </dialog>
  );
}

/** 확인 버튼 색 — 변형이 둘뿐인 이유는 「되돌릴 수 있나」가 예·아니오이기 때문입니다. */
export const POPUP_VARIANT = {
  default: T.primary,
  danger: T.error,
};
