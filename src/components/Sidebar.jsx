import { useState, useLayoutEffect, useRef } from 'react';
import { TIERS } from '../data/components';
import { SP , W} from '../data/tokens';
import SidebarGem3D from './SidebarGem3D';

export default function Sidebar({ activeTier, selectedId, onSelect }) {
  const tier = TIERS[activeTier];

  // 모든 하위 카테고리 추출
  const allCategories = tier ? (tier.groups ? tier.groups.flatMap(g => g.categories) : (tier.categories || [])) : [];

  // 활성 항목으로 세로 슬라이드하는 포커스 마커(브랜드 다각형 gem)
  const asideRef = useRef(null);
  const itemRefs = useRef({});
  const GEM = 22; // 마커 크기(px)
  const [gem, setGem] = useState({ center: 0, left: 10, ready: false });

  useLayoutEffect(() => {
    const aside = asideRef.current;
    if (!aside) return undefined;
    const measure = () => {
      const el = itemRefs.current[String(selectedId)];
      // 항목이 없거나, 접힌 카테고리(자식 컨테이너 높이 0)로 가려진 경우 마커 숨김
      // ※ 접혀도 항목 자체 offsetHeight는 유지되므로, 부모 .ds-sidebar-children의 높이로 판정
      const wrap = el && el.closest('.ds-sidebar-children');
      if (!el || el.offsetHeight === 0 || (wrap && wrap.offsetHeight === 0)) { setGem((g) => ({ ...g, ready: false })); return; }
      const a = aside.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      // 항목 텍스트 들여쓰기 바로 왼쪽 여백에 정렬(들여쓰기 단계가 달라도 일관)
      // GAP = 텍스트와 마커 사이 거리(원래값 8px), 최소 좌측 여백 8px 확보
      const GAP = 8;
      const padLeft = parseFloat(getComputedStyle(el).paddingLeft) || 0;
      const left = Math.max(8, padLeft - GEM - GAP);
      setGem({ center: r.top - a.top + aside.scrollTop + r.height / 2, left, ready: true });
    };
    // 드롭다운(max-height 0.25s) 동안 항목들이 움직이므로, 애니메이션 창(≈400ms) 동안
    // 매 프레임 재측정해 마커가 정확히 따라가게 함(transitionend 1회 측정의 어긋남 방지)
    let rafId;
    const start = performance.now();
    const track = (now) => {
      measure();
      if (now - start < 420) rafId = requestAnimationFrame(track);
    };
    rafId = requestAnimationFrame(track);
    measure();
    window.addEventListener('resize', measure);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', measure);
    };
  }, [selectedId, activeTier]);

  const renderCategory = (category) => {
    const hasSingleChild = category.children && category.children.length === 1;

    if (hasSingleChild) {
      const child = category.children[0];
      return (
        <div
          key={child.id}
          ref={(el) => { itemRefs.current[String(child.id)] = el; }}
          className={`ds-sidebar-item ${selectedId === child.id ? 'active' : ''}`}
          style={{ paddingLeft: SP[48], marginRight: SP[12], display: 'flex', alignItems: 'center' }}
          onClick={() => onSelect(child.id)}
        >
          {category.name}
        </div>
      );
    }

    return (
      <div key={category.id} className="ds-sidebar-category">
        {/* 드롭다운 제거 — 카테고리명은 그룹 라벨과 동일 형식(회색 섹션 라벨), 자식은 항상 노출·평평 */}
        <div
          className="ds-sidebar-category-title"
          style={{ fontSize: '11px', fontWeight: W.medium, color: '#888', padding: `0 ${SP[24]} ${SP[8]} ${SP[48]}`, letterSpacing: '0.5px', opacity: 0.8, cursor: 'default' }}
        >
          {category.name}
        </div>
        <div className="ds-sidebar-children">
          {category.children.map((child) => (
            <div
              key={child.id}
              ref={(el) => { itemRefs.current[String(child.id)] = el; }}
              className={`ds-sidebar-item ${selectedId === child.id ? 'active' : ''}`}
              style={{ paddingLeft: SP[48] }}
              onClick={() => onSelect(child.id)}
            >
              {child.name}
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <aside className="ds-sidebar" ref={asideRef}>
      <span
        className="ds-sidebar-gem"
        style={{ top: `${gem.center}px`, left: `${gem.left}px`, opacity: gem.ready ? 1 : 0 }}
        aria-hidden="true"
      >
        <SidebarGem3D size={GEM} />
      </span>
      {tier && (
        <div className="ds-sidebar-tier-label">{tier.description}</div>
      )}

      {activeTier === 'component' && (
        <div style={{ marginBottom: SP[16] }}>
          <div
            ref={(el) => { itemRefs.current['null'] = el; }}
            className={`ds-sidebar-item ${selectedId === null ? 'active' : ''}`}
            style={{ paddingLeft: SP[48], marginRight: SP[12], display: 'flex', alignItems: 'center' }}
            onClick={() => onSelect(null)}
          >
            Overview
          </div>
        </div>
      )}
      
      {tier && tier.groups ? (
        tier.groups.map(group => (
          <div key={group.id} className="ds-sidebar-group" style={{ marginBottom: SP[24] }}>
            {/* 그룹 라벨 — 왼쪽 변을 항목과 같은 52px 에 맞춥니다.
                전에는 24 여서 항목(52)보다 28px 왼쪽에 있어 라벨과 항목이 서로 다른 선에 섰습니다. */}
            <div style={{
              fontSize: '11px', fontWeight: W.medium, color: '#888',
              padding: `0 ${SP[24]} ${SP[8]} ${SP[48]}`, letterSpacing: '0.5px',
              opacity: 0.8
            }}>
              {group.label}
            </div>
            {group.categories.map(renderCategory)}
          </div>
        ))
      ) : (
        allCategories.map(renderCategory)
      )}
    </aside>
  );
}
