import { T, SEM, TYPE, W, SP, R, PROSE } from '../data/tokens';

/**
 * Asset 탭 — 빌드된 결과물(HTML 한 장)을 그대로 띄웁니다(오너 2026-12-02 「이것도 상단에 ASSET 탭 만들어서 배포해줘」).
 *   공용 컴포넌트 · Library 화면이 아니라 **완성된 페이지**라 이 사이트 셸 안에 iframe 으로 넣고, 따로 열 수 있게 「새 창으로 열기」를 둡니다.
 *   파일은 public/asset3d/ · 출처 · 사용 확인은 그 폴더 README 표(빌드 뒤 scripts/check-asset-license.mjs 가 봄).
 *   ⚠ 파일은 빌드된 것을 **복사한 것**입니다 — 원본을 다시 빌드하면 다시 복사합니다(README 의 복사한 날).
 *   목록은 TIERS.asset(components.js)의 id 와 이 표의 키가 같아야 열립니다. 없는 id 면 첫 항목을 엽니다.
 */
const ASSETS = {
  'asset-camera-3d': {
    title: '카메라 3D 미리보기',
    src: '/asset3d/camera-3d-webgl.html',
    desc: 'CCTV 카메라 · 보행 신호등 · 사람 · 속도계 · 승용차 · 버스를 한 대씩 크게 돌려 봅니다. 왼쪽 목록에서 물체와 모양(원래 · 말랑)을 고르고, 아래 막대에서 상태 · 야간 · 자동 회전을 바꿉니다. 걷는 사람은 바닥(횡단보도 · 경로)과 경로 표시(지점 상태 · 번호 · 경로 밖 카메라)를, 카메라는 투망을, 차는 달리는 도로 · 라이트 · 연기(모양 넷)를 켜고 끄며, 객체 박스로 대상을 감쌀 수 있습니다. WebGL2 직접 판(라이브러리 없음).',
  },
};

export default function AssetViewer({ componentId }) {
  const a = ASSETS[componentId] || Object.values(ASSETS)[0];
  return (
    // 머리 = Library 페이지 머리와 같은 축(PROSE.title + PROSE.body · 최대 폭 680 · 오너 2026-09-29 — DESIGN 「타이포 3층」 아래 「전체 화면을 담는 페이지 머리」) · 바깥은 같은 ds-main 패딩 40 / 48.
    <main className="ds-main" style={{ width: '100%', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: SP[16], padding: `${SP[40]} ${SP[48]}` }}>
      {/* 두 줄 모두 width 100% — .ds-main 바로 아래 블록에 걸리는 가운데 맞춤(margin auto)이 폭을 내용만큼 줄여 iframe 이 300 으로 쪼그라들었음(CDP). */}
      <div style={{ width: '100%', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: SP[16] }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: SP[6], minWidth: 0 }}>
          <h1 style={{ margin: 0, ...PROSE.title }}>{a.title}</h1>
          <p style={{ margin: 0, maxWidth: '680px', ...PROSE.body }}>{a.desc}</p>
        </div>
        <a className="pds-focus" href={a.src} target="_blank" rel="noopener noreferrer"
          style={{ flexShrink: 0, ...TYPE.label2, fontWeight: W.medium, color: T.primaryStrong, textDecoration: 'none', whiteSpace: 'nowrap' }}>
          새 창으로 열기 ↗
        </a>
      </div>
      {/* 높이 — 창 높이에서 머리(--ds-header-h)와 위 제목 줄을 뺀 만큼(최소 640). 안쪽 페이지가 화면 전체를 쓰는 고정 배치라 높이가 곧 보기 크기입니다. */}
      <div style={{ width: '100%', boxSizing: 'border-box', borderRadius: R[12], overflow: 'hidden', border: `1px solid ${SEM.line.border}`, background: SEM.background.normalNormal }}>
        <iframe title={a.title} src={a.src} loading="lazy"
          style={{ display: 'block', width: '100%', height: 'max(640px, calc(100vh - var(--ds-header-h) - 180px))', border: 0 }} />
      </div>
    </main>
  );
}
