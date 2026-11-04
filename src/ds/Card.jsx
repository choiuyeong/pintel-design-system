/**
 * Pintel DS 공용 컴포넌트 — Card (id: card-panel)
 * 이 파일이 단일 출처입니다. 화면에서 import 해 재사용하세요(재작성 금지).
 *
 * 형식은 shadcn/ui Card 를 따릅니다(색·타이포는 우리 토큰):
 *   Card        flex-col · gap-6(SP[24]) · rounded-xl(12) · border · py-6(SP[24]) · shadow-sm
 *   CardHeader  grid · gap-2(SP[8]) · px-6(SP[24]) · action 은 우측 상단(col-start-2)
 *   CardContent px-6(SP[24])
 *   CardFooter  flex items-center · px-6(SP[24])
 *
 * variant — 화면 밀도 축. 이 축이 없어서 화면마다 Card 를 다시 그리고 있었습니다.
 *   'card'  기본. shadcn 규격 그대로(여백 큼). 대시보드·요약 카드용.
 *   'panel' 표를 담는 얇은 패널. 내부 여백 0 · radius 6 · 그림자 없음.
 *           표는 자기 패딩을 가지므로 카드가 다시 패딩을 주면 이중 여백이 됩니다.
 */
import { SP, SEM, TYPE, W } from '../data/tokens';

const VARIANT = {
  card: { gap: SP[24], radius: '12px', padY: SP[24], shadow: '0 1px 2px 0 rgba(0,0,0,0.3)' },
  panel: { gap: 0, radius: '6px', padY: '0px', shadow: 'none' },
};
// 좌우 여백은 두 variant 가 같은 값을 씁니다(헤더·본문·푸터가 세로로 정렬되도록).
export const CARD_PX = SP[24];

export function Card({ variant = 'card', flex, children, style }) {
  const v = VARIANT[variant] || VARIANT.card;
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', minHeight: 0, ...(flex ? { flex } : null),
      gap: v.gap, borderRadius: v.radius, border: `1px solid ${SEM.line.border}`,
      background: SEM.background.panel, padding: `${v.padY} 0`,
      boxShadow: v.shadow, overflow: variant === 'panel' ? 'hidden' : 'visible',
      ...style,
    }}>{children}</div>
  );
}

/**
 * 제목·설명·액션 자리. shadcn 처럼 **슬롯**으로 받습니다 — <CardTitle>/<CardDescription> 을 children 으로.
 *   props(title="문자열") 방식이었다가 슬롯으로 바꿨습니다. 제목에 배지를 섞거나 설명을 두 줄로 쓰는 순간
 *   문자열 prop 으로는 막혀서, 그때마다 화면이 헤더를 다시 그리게 됩니다.
 * action 은 shadcn CardAction 자리(우측 상단 고정).
 */
export function CardHeader({ action, px = CARD_PX, children }) {
  return (
    <div style={{
      display: 'grid', gridTemplateColumns: action ? '1fr auto' : '1fr',
      alignItems: 'start', gap: SP[8], padding: `0 ${px}`, flexShrink: 0,
    }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: SP[4], minWidth: 0 }}>{children}</div>
      {action && <div style={{ gridColumn: 2, gridRow: '1 / span 2', justifySelf: 'end', alignSelf: 'start' }}>{action}</div>}
    </div>
  );
}

/** 카드 제목 — shadcn `leading-none font-semibold`. 크기는 우리 타이포 토큰. */
export function CardTitle({ children, style }) {
  return (
    <span style={{ ...TYPE.label1, fontWeight: W.semibold, color: SEM.label.normal, lineHeight: 1, ...style }}>
      {children}
    </span>
  );
}

/** 카드 설명 — shadcn `text-sm text-muted-foreground`. */
export function CardDescription({ children, style }) {
  return <span style={{ ...TYPE.label1, color: SEM.label.assistive, ...style }}>{children}</span>;
}

export function CardContent({ px = CARD_PX, children, style }) {
  return <div style={{ padding: `0 ${px}`, minHeight: 0, ...style }}>{children}</div>;
}

export function CardFooter({ px = CARD_PX, children, style }) {
  return <div style={{ display: 'flex', alignItems: 'center', padding: `0 ${px}`, flexShrink: 0, ...style }}>{children}</div>;
}
