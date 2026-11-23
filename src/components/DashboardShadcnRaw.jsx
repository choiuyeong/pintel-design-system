/**
 * 관제 대시보드 3 — shadcn 원본 테마 (대조군)
 *
 * ⚠ 이 파일은 **의도적으로 우리 토큰을 쓰지 않습니다.** 색·폰트·타이포·간격을 전부
 *   shadcn/ui 기본값(neutral 테마 · dark)으로만 그린 대조군입니다.
 *   그래서 check:tokens 검사 대상에서 제외돼 있습니다(scripts/check-tokens.mjs 의 EXCLUDE).
 *   → 다른 화면을 이 파일처럼 만들면 안 됩니다. 비교를 위해 딱 하나만 둡니다.
 *
 * 비교 구도
 *   대시보드    : 우리 규격 · 우리 토큰      (기존)
 *   대시보드 2  : shadcn 규격 · 우리 토큰    (형식만 이식 — 2026-11-23 부터 옵션 「화면 결: 이전 (shadcn)」 · 기본은 iOS 결)
 *   대시보드 3  : shadcn 규격 · shadcn 토큰  (이 파일 — 형식·색·폰트 전부)
 *   세 화면의 데이터와 정보 구조는 동일합니다(대시보드 2 는 그 옵션일 때). 달라지는 것은 규격과 토큰뿐입니다.
 *
 * 값 출처: shadcn 레지스트리 themes/neutral.json 의 dark 블록(HSL)을 hex 로 변환.
 *   눈에 띄는 지점 — neutral 다크 테마의 primary 는 **거의 흰색(#fafafa)** 이라
 *   기본 버튼이 흰 버튼(글자 #171717)이 됩니다. 우리 Primary(#0066FF)와 가장 크게 갈리는 곳입니다.
 */
import { Bar, BarChart, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

// ── shadcn neutral · dark ──
const S = {
  background: '#0a0a0a',
  foreground: '#fafafa',
  card: '#0a0a0a',
  cardForeground: '#fafafa',
  primary: '#fafafa',
  primaryForeground: '#171717',
  secondary: '#262626',
  secondaryForeground: '#fafafa',
  muted: '#262626',
  mutedForeground: '#a3a3a3',
  border: '#262626',
  ring: '#d4d4d4',
  destructive: '#7f1d1d',
  chart1: '#2662d9',
};
// shadcn 기본 폰트 스택 — Geist 를 설치하지 않았으므로 CLI 기본값인 시스템 산세리프.
const FONT = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';
// Tailwind 스케일 그대로
const TXT = { xs: '12px', sm: '14px', base: '16px', xl: '20px', '2xl': '24px' };
const FW = { medium: 500, semibold: 600, bold: 700 };

const chartData = [
  { label: '배회', count: 22 }, { label: '침입', count: 14 }, { label: '쓰러짐', count: 8 },
  { label: '불법 주정차', count: 5 }, { label: '화재', count: 2 },
];
const chartConfig = { count: { label: '발생 건수', color: S.chart1 } };

const recentEvents = [
  { time: '14:12:05', type: '가상 펜스 침입', cam: 'CAM_08', sev: '위험', status: '미확인' },
  { time: '14:09:44', type: '배회', cam: 'CAM_21', sev: '경고', status: '확인중' },
  { time: '14:03:18', type: '불법 주정차', cam: 'CAM_02', sev: '경고', status: '미확인' },
  { time: '13:58:12', type: '불법 투기', cam: 'CAM_15', sev: '주의', status: '조치완료' },
  { time: '13:45:33', type: '쓰러짐', cam: 'CAM_07', sev: '위험', status: '조치완료' },
  { time: '13:32:01', type: '배회', cam: 'CAM_03', sev: '경고', status: '조치완료' },
];
const kpis = [
  { label: '총 카메라', value: '25', delta: '연결 정상 22 · 오류 3' },
  { label: '미확인 이벤트', value: '7', delta: '긴급 1 · 경보 6' },
  { label: '오늘 이벤트', value: '51', delta: '전일 대비 +12%' },
  { label: '분석기 상태', value: '정상', delta: '서버 2대 운영 중' },
];
const systems = [
  { name: '분석기 서버 1', ip: '192.168.1.101', ok: true },
  { name: '분석기 서버 2', ip: '192.168.1.102', ok: true },
  { name: 'DB 서버', ip: '192.168.1.200', ok: true },
  { name: '녹화 서버', ip: '192.168.1.150', ok: false },
];

// ── shadcn Card ──
const Card = ({ children, style }) => (
  <div style={{
    display: 'flex', flexDirection: 'column', gap: '24px',
    borderRadius: '12px', border: `1px solid ${S.border}`,
    background: S.card, color: S.cardForeground, padding: '24px 0',
    boxShadow: '0 1px 2px 0 rgba(0,0,0,0.3)', minHeight: 0, ...style,
  }}>{children}</div>
);
const CardHeader = ({ action, children }) => (
  <div style={{
    display: 'grid', gridTemplateColumns: action ? '1fr auto' : '1fr',
    alignItems: 'start', gap: '8px', padding: '0 24px', flexShrink: 0,
  }}>
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', minWidth: 0 }}>{children}</div>
    {action && <div style={{ gridColumn: 2, gridRow: '1 / span 2', justifySelf: 'end' }}>{action}</div>}
  </div>
);
const CardTitle = ({ children }) => (
  <span style={{ fontSize: TXT.sm, fontWeight: FW.semibold, lineHeight: 1, color: S.foreground }}>{children}</span>
);
const CardDescription = ({ children }) => (
  <span style={{ fontSize: TXT.sm, color: S.mutedForeground }}>{children}</span>
);
const CardContent = ({ children, style }) => (
  <div style={{ padding: '0 24px', minHeight: 0, ...style }}>{children}</div>
);
const CardFooter = ({ children, style }) => (
  <div style={{ display: 'flex', alignItems: 'center', padding: '0 24px', flexShrink: 0, ...style }}>{children}</div>
);

// ── shadcn Button ── variant × size
const BTN_SIZE = {
  xs: { height: '24px', padding: '0 8px', gap: '4px', fontSize: TXT.xs },
  sm: { height: '32px', padding: '0 12px', gap: '6px', fontSize: TXT.sm },
  default: { height: '36px', padding: '0 16px', gap: '8px', fontSize: TXT.sm },
};
const BTN_VARIANT = {
  default: { background: S.primary, color: S.primaryForeground, border: '1px solid transparent' },
  secondary: { background: S.secondary, color: S.secondaryForeground, border: '1px solid transparent' },
  outline: { background: 'transparent', color: S.foreground, border: `1px solid ${S.border}` },
  ghost: { background: 'transparent', color: S.mutedForeground, border: '1px solid transparent' },
};
const Button = ({ variant = 'default', size = 'sm', children }) => {
  const z = BTN_SIZE[size]; const v = BTN_VARIANT[variant];
  return (
    <button type="button" style={{
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
      height: z.height, padding: z.padding, gap: z.gap, borderRadius: '6px',
      fontSize: z.fontSize, fontWeight: FW.medium, fontFamily: FONT, whiteSpace: 'nowrap',
      cursor: 'pointer', outline: 'none', ...v,
    }}>{children}</button>
  );
};

// ── shadcn Badge ── pill · py-0.5 px-2 · 1px 투명 테두리
const Badge = ({ variant = 'secondary', children }) => {
  const v = variant === 'outline'
    ? { background: 'transparent', color: S.foreground, border: `1px solid ${S.border}` }
    : variant === 'destructive'
      ? { background: S.destructive, color: S.foreground, border: '1px solid transparent' }
      : { background: S.secondary, color: S.secondaryForeground, border: '1px solid transparent' };
  return (
    <span style={{
      display: 'inline-flex', width: 'fit-content', flexShrink: 0,
      alignItems: 'center', justifyContent: 'center', gap: '4px',
      overflow: 'hidden', whiteSpace: 'nowrap', padding: '2px 8px', borderRadius: 9999,
      fontSize: TXT.xs, fontWeight: FW.medium, lineHeight: 1, ...v,
    }}>{children}</span>
  );
};

// ── shadcn Table ──
const Table = ({ cols, rows }) => (
  <div style={{ width: '100%', fontSize: TXT.sm }}>
    <div style={{ display: 'flex', borderBottom: `1px solid ${S.border}` }}>
      {cols.map((c) => (
        <div key={c.label} style={{
          ...(c.w ? { width: c.w, flexShrink: 0 } : { flex: 1, minWidth: 0 }),
          height: '40px', display: 'flex', alignItems: 'center',
          justifyContent: c.align === 'right' ? 'flex-end' : 'flex-start',
          padding: '0 8px', fontWeight: FW.medium, color: S.foreground, whiteSpace: 'nowrap',
        }}>{c.label}</div>
      ))}
    </div>
    {rows.map((r, ri) => (
      <div key={ri} style={{
        display: 'flex', alignItems: 'center',
        borderBottom: ri === rows.length - 1 ? 'none' : `1px solid ${S.border}`,
      }}>
        {r.map((cell, ci) => (
          <div key={ci} style={{
            ...(cols[ci].w ? { width: cols[ci].w, flexShrink: 0 } : { flex: 1, minWidth: 0 }),
            padding: '8px', display: 'flex', alignItems: 'center',
            justifyContent: cols[ci].align === 'right' ? 'flex-end' : 'flex-start',
            color: S.mutedForeground, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
          }}>{cell}</div>
        ))}
      </div>
    ))}
  </div>
);

const ChartTooltip = ({ active, payload }) => {
  if (!active || !payload || !payload.length) return null;
  const p = payload[0];
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 12px',
      borderRadius: '6px', background: S.card, border: `1px solid ${S.border}`,
      boxShadow: '0 12px 32px rgba(0,0,0,0.6)', fontSize: TXT.xs, fontFamily: FONT,
    }}>
      <span style={{ width: '8px', height: '8px', borderRadius: '2px', background: S.chart1 }} />
      <span style={{ color: S.mutedForeground }}>{chartConfig.count.label}</span>
      <span style={{ marginLeft: '12px', color: S.foreground, fontWeight: FW.medium, fontVariantNumeric: 'tabular-nums' }}>{p.value}건</span>
    </div>
  );
};

export function PrevaxDashboard3Screen() {
  return (
    <div style={{
      width: '100%', maxWidth: '1920px', aspectRatio: '16 / 9',
      display: 'flex', flexDirection: 'column',
      background: S.background, color: S.foreground, fontFamily: FONT,
      border: `1px solid ${S.border}`, borderRadius: '10px', overflow: 'hidden',
      boxShadow: '0 24px 64px rgba(0,0,0,0.5)',
    }}>
      <div style={{
        flex: 1, minHeight: 0, overflowY: 'auto', padding: '24px',
        display: 'flex', flexDirection: 'column', gap: '24px',
      }} className="prevax-scroll">

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', flexShrink: 0 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <span style={{ fontSize: TXT['2xl'], fontWeight: FW.semibold, lineHeight: 1 }}>관제 대시보드</span>
            <span style={{ fontSize: TXT.sm, color: S.mutedForeground }}>강남 관제구역 · 2026.08.10 14:12 기준</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Button variant="outline" size="sm">기간 · 오늘</Button>
            <Button variant="outline" size="sm">내보내기</Button>
            <Button variant="default" size="sm">새로고침</Button>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '24px', flexShrink: 0 }}>
          {kpis.map((k) => (
            <Card key={k.label}>
              <CardHeader action={<Badge variant="outline">24h</Badge>}>
                <CardTitle>{k.label}</CardTitle>
              </CardHeader>
              <CardContent>
                <span style={{ fontSize: TXT['2xl'], fontWeight: FW.bold, lineHeight: 1 }}>{k.value}</span>
              </CardContent>
              <CardFooter>
                <span style={{ fontSize: TXT.sm, color: S.mutedForeground }}>{k.delta}</span>
              </CardFooter>
            </Card>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: '24px', alignItems: 'start' }}>
          <Card>
            <CardHeader action={<Button variant="ghost" size="xs">전체 보기</Button>}>
              <CardTitle>최근 이벤트</CardTitle>
              <CardDescription>미확인 건을 먼저 확인하세요</CardDescription>
            </CardHeader>
            <CardContent style={{ padding: '0 8px' }}>
              <Table
                cols={[
                  { label: '시각', w: '96px' }, { label: '이벤트' }, { label: '카메라', w: '104px' },
                  { label: '등급', w: '84px' }, { label: '상태', w: '104px', align: 'right' },
                ]}
                rows={recentEvents.map((e) => [
                  e.time,
                  <span key="t" style={{ color: S.foreground }}>{e.type}</span>,
                  e.cam,
                  <Badge key="s" variant={e.sev === '위험' ? 'destructive' : 'secondary'}>{e.sev}</Badge>,
                  <Badge key="st" variant={e.status === '미확인' ? 'outline' : 'secondary'}>{e.status}</Badge>,
                ])}
              />
            </CardContent>
            <div style={{ height: '1px', background: S.border, width: '100%', flexShrink: 0 }} />
            <CardFooter>
              <span style={{ fontSize: TXT.sm, color: S.mutedForeground }}>총 51건 중 6건 표시 · 미확인 2건</span>
            </CardFooter>
          </Card>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', minWidth: 0 }}>
            <Card>
              <CardHeader>
                <CardTitle>이벤트 유형</CardTitle>
                <CardDescription>오늘 00:00 – 14:12 누적</CardDescription>
              </CardHeader>
              <CardContent>
                <div style={{ width: '100%', height: '188px' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} layout="vertical" margin={{ left: 0, right: 8 }}>
                      <XAxis type="number" dataKey="count" hide />
                      <YAxis
                        dataKey="label" type="category" width={96}
                        tickLine={false} axisLine={false} tickMargin={10}
                        tick={{ fontSize: 12, fill: S.mutedForeground }}
                      />
                      <Tooltip cursor={false} isAnimationActive={false} content={<ChartTooltip />} />
                      <Bar dataKey="count" fill={S.chart1} radius={[0, 4, 4, 0]} maxBarSize={24} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
              <CardFooter style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '8px' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: TXT.sm, fontWeight: FW.medium, lineHeight: 1 }}>
                  전일 대비 12% 증가
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path d="M2 11.5L6 7.5L9 10.5L14 5" stroke={S.foreground} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M10.5 5H14V8.5" stroke={S.foreground} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <span style={{ fontSize: TXT.sm, color: S.mutedForeground, lineHeight: 1 }}>총 51건 · 상위 5개 유형</span>
              </CardFooter>
            </Card>

            <Card>
              <CardHeader action={<Badge>4대</Badge>}>
                <CardTitle>시스템 현황</CardTitle>
              </CardHeader>
              <CardContent style={{ padding: '0 8px' }}>
                <Table
                  cols={[{ label: '장비' }, { label: 'IP', w: '124px' }, { label: '상태', w: '84px', align: 'right' }]}
                  rows={systems.map((s) => [
                    <span key="n" style={{ color: S.foreground }}>{s.name}</span>,
                    <span key="i" style={{ fontVariantNumeric: 'tabular-nums' }}>{s.ip}</span>,
                    <Badge key="s" variant={s.ok ? 'secondary' : 'outline'}>{s.ok ? '정상' : '점검'}</Badge>,
                  ])}
                />
              </CardContent>
            </Card>
          </div>
        </div>

        <Card style={{ flexShrink: 0 }}>
          <CardHeader action={<Badge variant="outline">대조군</Badge>}>
            <CardTitle>이 화면은 shadcn 기본 테마를 그대로 쓴 대조군입니다</CardTitle>
            <CardDescription>우리 색·폰트 토큰을 하나도 적용하지 않았습니다 — 대시보드 2(화면 결: 이전 (shadcn))와 나란히 보세요</CardDescription>
          </CardHeader>
          <CardContent>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {[
                'background #0a0a0a · foreground #fafafa',
                'primary #fafafa (다크 neutral 은 흰 버튼)',
                'border/secondary/muted #262626',
                'muted-foreground #a3a3a3',
                'chart-1 #2662d9',
                'font: system-ui (Geist 미설치)',
              ].map((t) => <Badge key={t} variant="outline">{t}</Badge>)}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
