import { SP, TYPE, W, SEM, R } from '../data/tokens';
import { Button } from '../ds/Button.jsx';
import { SectionHeader } from '../ds/SectionHeader';

// Foundation › Logo — 이 레포에 있는 로고 파일을 한 곳에 모아 「무엇 · 어디에 · 어디서 왔나」를 같이 보여 줍니다(오너 2026-12-09 「로그인 할 때 쓰였던 로고 foundation이나 어디에 정리해줄 수 있어?」).
//   데이터는 components.js 의 logo-default.logos(파일 · 쓰는 곳 · 출처 · 주의) · logoGroups(묶음 머리) — 여기는 그리기만 합니다.
//   묶음: 회사 로고(사각 P · 대표) → Variety(육각 P — 오너 2026-12-09 「육각 P는 variety로 넣어줘」). group 이 없는 로고는 맨 뒤 「기타」.
//   작은 크기 줄은 화면이 실제로 쓰는 크기(14 · 16 · 24 · 40)를 그대로 늘어놓습니다 — 「어느 크기까지 읽히나」를 눈으로 보게(최소 크기 규칙을 새로 정하지 않음).
const SIZES = [14, 16, 24, 40];

export function LogoBoard({ doc }) {
  const save = (lg) => {
    const a = document.createElement('a');
    a.href = lg.file;
    a.download = lg.file.split('/').pop();
    a.click();
  };
  return (
    <div className="doc-tab-content-inner fade-in" style={{ textAlign: 'left' }}>
      <div className="doc-tab-content">
        {doc.overview && <p style={{ ...TYPE.body2Reading, color: SEM.label.alternative, marginBottom: SP[28], maxWidth: '760px' }}>{doc.overview}</p>}
        <div style={{ display: 'flex', flexDirection: 'column', gap: SP[40] }}>
        {groupsOf(doc).map((g) => (
        <div key={g.key} style={{ display: 'flex', flexDirection: 'column', gap: SP[16] }}>
          <SectionHeader heading={g.heading} headingContent={g.note ? <span style={{ ...TYPE.caption1, color: SEM.label.assistive }}>{g.note}</span> : null} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: SP[24] }}>
          {g.logos.map((lg) => (
            <section key={lg.file} data-logo-card style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: SP[32], padding: SP[24], background: SEM.background.elevatedNormal, border: `1px solid ${SEM.line.normalNeutral}`, borderRadius: R[12] }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: SP[20] }}>
                <img src={lg.file} alt={lg.name} style={{ width: '128px', height: '128px', objectFit: lg.fit, borderRadius: lg.rounded ? '20%' : 0 }} />
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: SP[16] }}>
                  {SIZES.map((s) => (
                    <div key={s} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: SP[6] }}>
                      <img src={lg.file} alt="" style={{ width: `${s}px`, height: `${s}px`, objectFit: lg.fit, borderRadius: lg.rounded ? '20%' : 0 }} />
                      <span style={{ ...TYPE.caption2, color: SEM.label.assistive, fontVariantNumeric: 'tabular-nums' }}>{s}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: SP[16], minWidth: 0 }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: SP[4] }}>
                  <span style={{ ...TYPE.heading2, fontWeight: W.semibold, color: SEM.label.strong }}>{lg.name}</span>
                  <code style={{ ...TYPE.caption1, color: SEM.label.neutral }}>public{lg.file}</code>
                </div>
                <dl style={{ display: 'grid', gridTemplateColumns: '72px 1fr', columnGap: SP[16], rowGap: SP[10], margin: 0 }}>
                  {lg.rows.map(([k, v]) => [
                    <dt key={`${k}-k`} style={{ ...TYPE.caption1, color: SEM.label.assistive, paddingTop: SP[2] }}>{k}</dt>,
                    <dd key={`${k}-v`} style={{ ...TYPE.body2Reading, color: SEM.label.normal, margin: 0 }}>{v}</dd>,
                  ])}
                </dl>
                <div>
                  <Button variant="outline" size="xs" onClick={() => save(lg)}>{lg.file.split('.').pop().toUpperCase()} 내려받기</Button>
                </div>
              </div>
            </section>
          ))}
          </div>
        </div>
        ))}
        </div>
      </div>
    </div>
  );
}

function groupsOf(doc) {
  // logoGroups 순서대로 묶고, 어느 묶음에도 안 든 로고는 「기타」로 맨 뒤에.
  const logos = doc.logos || [];
  const gs = (doc.logoGroups || []).map((g) => ({ ...g, logos: logos.filter((lg) => lg.group === g.key) })).filter((g) => g.logos.length);
  const rest = logos.filter((lg) => !(doc.logoGroups || []).some((g) => g.key === lg.group));
  return rest.length ? [...gs, { key: 'etc', heading: '기타', logos: rest }] : gs;
}
