/**
 * Pintel DS 공용 컴포넌트 — Chart (id: chart-default)
 * 이 파일이 단일 출처입니다. 화면에서 import 해 재사용하세요(재작성 금지).
 *
 * 형식은 shadcn/ui Chart 를 따릅니다(recharts 위 얇은 래퍼):
 *   ChartContainer      config(시리즈별 label·color) → CSS 변수 --color-<key> 로 주입.
 *                       막대·선은 var(--color-<key>) 를 참조하므로 색이 한 군데서만 바뀝니다.
 *   ChartTooltipContent 툴팁 내용. hideLabel 로 카테고리 라벨 생략(단일 시리즈용).
 *
 * 시각화 규칙(전사 공통, 이 파일이 강제):
 *   · 막대 두께 ≤ 24px — 슬롯을 꽉 채우지 않고 여백을 남깁니다.
 *   · 모서리는 **데이터 끝만** 둥글게(4px), 기준선 쪽은 각지게. 네 모서리를 다 굴리면
 *     막대가 기준선에서 떠 보여 길이 비교가 틀어집니다. → BAR_RADIUS_X / BAR_RADIUS_Y
 *   · 축·그리드는 실선 hairline, 표면에서 한 단계만 떨어진 회색(점선 금지).
 *   · 값은 막대마다 찍지 않습니다 — 축과 툴팁이 나릅니다.
 *   · 글자는 절대 시리즈 색을 입지 않습니다(텍스트 토큰만). 정체성은 옆의 색 마크가 나릅니다.
 *   · 단일 시리즈는 범례를 두지 않습니다(제목이 이미 무엇인지 말합니다).
 *   · 도넛(비율)은 아직 이 파일에 없습니다 — 화면 안 함수 1곳(library-dashboard2 `donut` · 2026-11-23). 두 번째 화면 전에 여기로 올립니다.
 *     그때까지의 조건: 조각 5개 이하 · 옆 표가 전 항목의 건수와 비율을 말함(색만으로 가르지 않음) · 가운데 글자는 텍스트 토큰만 · 등급은 EVENT_BADGE_SEV ·
 *     등급 아닌 범주 색은 규칙 미정(오너 확인 전)이라 새로 고르지 말고 그 화면의 다섯을 따릅니다.
 */
import { SEM, TYPE, W, T, R, SP } from '../data/tokens';

/** 가로 막대(오른쪽으로 자람) — 오른쪽 끝만 둥글게 */
export const BAR_RADIUS_X = [0, 4, 4, 0];
/** 세로 막대(위로 자람) — 위쪽 끝만 둥글게 */
export const BAR_RADIUS_Y = [4, 4, 0, 0];
/** 막대 최대 두께 */
export const BAR_MAX_SIZE = 24;

/** 축 눈금 공통 스타일 — 텍스트 토큰만 사용(시리즈 색 금지) */
export const axisTick = { ...TYPE.caption1, fill: SEM.label.assistive };
/** 그리드·축선 — 표면에서 한 단계 떨어진 실선 hairline */
export const AXIS_LINE = SEM.line.border;

/**
 * config: { [key]: { label, color } }
 * 컨테이너가 --color-<key> 를 심으므로 recharts 쪽은 fill="var(--color-<key>)" 로 참조합니다.
 */
export function ChartContainer({ config = {}, height = 200, children, style }) {
  const vars = {};
  for (const [k, v] of Object.entries(config)) {
    if (v && v.color) vars[`--color-${k}`] = v.color;
  }
  return (
    <div style={{
      width: '100%', height, fontFamily: T.font, ...vars, ...style,
    }}>{children}</div>
  );
}

/**
 * shadcn ChartTooltipContent 대응. recharts 가 active/payload 를 넣어 줍니다.
 * hideLabel — 단일 시리즈에서 카테고리 라벨을 숨깁니다(막대 옆 축이 이미 말해 줌).
 */
export function ChartTooltipContent({ active, payload, label, config = {}, hideLabel = false, unit = '' }) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', gap: SP[6],
      padding: `${SP[8]} ${SP[12]}`, borderRadius: R[6],
      background: SEM.background.elevatedNormal,
      border: `1px solid ${SEM.line.solidAlternative}`,
      boxShadow: SEM.shadow.overlay,
    }}>
      {!hideLabel && label != null && (
        <span style={{ ...TYPE.caption1, fontWeight: W.medium, color: SEM.label.normal }}>{label}</span>
      )}
      {payload.map((p) => {
        const c = config[p.dataKey] || {};
        return (
          <span key={p.dataKey} style={{ display: 'flex', alignItems: 'center', gap: SP[8], ...TYPE.caption1 }}>
            {/* 정체성은 색 마크가 나르고, 글자는 텍스트 토큰을 유지합니다 */}
            <span style={{ width: '8px', height: '8px', borderRadius: R[2], flexShrink: 0, background: c.color || p.color }} />
            <span style={{ color: SEM.label.assistive }}>{c.label || p.name}</span>
            <span style={{
              marginLeft: 'auto', color: SEM.label.normal, fontWeight: W.medium,
              fontVariantNumeric: 'tabular-nums',
            }}>{p.value}{unit}</span>
          </span>
        );
      })}
    </div>
  );
}
