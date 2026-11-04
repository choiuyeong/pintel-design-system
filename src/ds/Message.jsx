/**
 * Pintel DS 공용 컴포넌트 — Section message (id: feedback-section-message)
 * 이 파일이 단일 출처입니다. 화면에서 import 해 재사용하세요(재작성 금지).
 * 문서/ MCP code 는 gen-component-code.mjs 가 이 파일에서 생성합니다.
 */
import { T, SP, R, W, TYPE, SEM } from '../data/tokens';
import { Icon } from '../components/icons';

/**
 * 패널·폼 **안에 인라인으로** 놓여 맥락을 설명하는 메시지 상자.
 *
 * ⚠ **공용 `Notice` 와 다른 것입니다.** Notice 는 타이틀바·패널 헤더처럼 이미 크롬으로 구분된 줄에
 *   놓이는 **한 줄 띠**(아이콘 + 문구 + 조치 버튼)이고, 이것은 영역 안에 놓이는 **여러 줄 상자**
 *   (제목 + 본문)입니다. 한 줄로 끝나는 상태 알림이면 Notice 를 쓰세요.
 *
 * ⚠ **표면은 `elevatedAlternative` 입니다 — 재고 골랐습니다.** 규격이 말한 `#1e1e1e` 대에 가장
 *   가까운 토큰은 `elevatedNormal`(#212227)인데, 그 위에서 **info 색이 대비 4.49 로 AA 미달**입니다.
 *   한 단 어두운 `elevatedAlternative`(#141417)에서는 네 톤이 모두 통과합니다
 *   (info 5.20 · caution 9.62 · error 6.32 · success 9.30).
 *   ⚠ 표면을 밝히면 **info 부터 깨집니다** — 바꾸려면 네 톤을 다시 재세요.
 *
 * ⚠ **info 에는 아이콘이 없습니다.** Foundation 아이콘 세트에 info 글리프가 없어서, 넣으면
 *   warning·error 와 같은 글리프가 붙어 **뜻이 틀립니다**(공용 Notice 가 같은 이유로 info 축을
 *   아예 두지 않았습니다). 여기서는 좌측 강조선과 제목 색이 그 역할을 합니다 —
 *   **아이콘이 생기면 그때 넣으세요.**
 *
 * ⚠ 색으로만 말하지 않습니다 — 좌측 강조선 + 제목 색 + (있으면) 아이콘 셋이 함께 움직입니다.
 *
 * @param {string}    tone      'info' | 'caution' | 'error' | 'success'. 기본 info.
 * @param {ReactNode} title     한 줄 제목. 없으면 본문만 그립니다.
 * @param {ReactNode} children  본문
 * @param {object}    style     배치용. 색·테두리를 여기서 덮지 마세요.
 */
export const MESSAGE_TONE = {
  // icon: null = 그 톤에는 글리프가 없다(위 머리말 참고). 빈 문자열로 두지 마세요 — 공용 Icon 이
  //   없는 이름을 조용히 지우므로 「왜 안 보이지」를 다시 조사하게 됩니다.
  info: { color: T.primaryStrong, icon: null },
  caution: { color: T.cautionary, icon: 'warning' },
  error: { color: T.error, icon: 'error' },
  success: { color: T.positive, icon: 'check_circle' },
};

export function Message({ tone = 'info', title, children, style }) {
  const t = MESSAGE_TONE[tone] || MESSAGE_TONE.info;
  return (
    <div
      role="status"
      style={{
        display: 'flex', gap: SP[10], alignItems: 'flex-start',
        padding: SP[12],
        background: SEM.background.elevatedAlternative,
        border: `1px solid ${SEM.line.solidAlternative}`,
        // 좌측 강조선 — 톤을 말하는 **두 번째 채널**입니다(제목 색이 첫 번째).
        borderLeft: `3px solid ${t.color}`,
        borderRadius: R[8],
        ...style,
      }}
    >
      {t.icon ? (
        // 제목 줄에 맞춰 위에 붙입니다 — 가운데 정렬하면 본문이 길 때 아이콘이 허공에 뜹니다.
        <span style={{ display: 'inline-flex', flexShrink: 0, marginTop: '1px' }}>
          <Icon name={t.icon} size={16} color={t.color} />
        </span>
      ) : null}
      <div style={{ display: 'flex', flexDirection: 'column', gap: SP[4], minWidth: 0 }}>
        {title != null ? (
          <span style={{ ...TYPE.label1, fontWeight: W.semibold, color: t.color }}>{title}</span>
        ) : null}
        {children != null ? (
          <span style={{ ...TYPE.label1Reading, color: SEM.label.secondary }}>{children}</span>
        ) : null}
      </div>
    </div>
  );
}
