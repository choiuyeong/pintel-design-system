import * as THREE from 'three';
import { useRef, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Outlines } from '@react-three/drei';
import { T } from '../data/tokens';

// 사이드바 포커스 마커용 작은 3D 보석 — Get Started 히어로 보석과 동일 형태/재질 계열
const gemGeometry = new THREE.IcosahedronGeometry(1, 0); // detail 0 = 20면 크리스털(작은 크기에서 또렷)
const gemMaterial = new THREE.MeshPhysicalMaterial({
  color: T.primary,      // Pintel Primary
  roughness: 0.22,
  metalness: 0.1,
  clearcoat: 1.0,
  clearcoatRoughness: 0.25,
  flatShading: true,     // 면을 살려 컷팅된 보석 느낌
  emissive: '#0a2a66',   // 어두운 면도 브랜드색으로 은은히 떠오름
  emissiveIntensity: 0.35,
});

function Gem() {
  const ref = useRef(null);
  useFrame((_, delta) => {
    if (!ref.current) return;
    ref.current.rotation.y += delta * 0.9;
    ref.current.rotation.x += delta * 0.35;
  });
  return (
    <mesh ref={ref} geometry={gemGeometry} material={gemMaterial}>
      <Outlines thickness={0.03} color="#9ec2ff" />
    </mesh>
  );
}

// 그리기 횟수 상한 — **초당 30번**(오너 지적 2026-10-02 선별관제 「타이핑 · 분석 효과가 끊기고 훅훅 넘어간다」).
//   전에는 frameloop 기본값(always)이라 22px 보석 하나가 모니터 주사율대로(60~144번/초) WebGL 을 다시 그렸고,
//   그 일이 화면과 **같은 메인 스레드**에서 돌아 카드 도착 렌더와 겹치면 연출이 끊겼습니다(headless 실측: 이 캔버스를 숨기면
//   네이티브 시간이 20초 중 5.8초 → 0.6초). 회전 속도는 delta(시계) 기준이라 그대로이고, 22px 에서 30fps 는 눈으로 구분되지 않습니다.
//   ⚠ 탭 바 3D(TabBar3D)는 이미 frameloop="demand"(탭을 바꿀 때만 그림)입니다.
const GEM_FPS = 30;
function Throttle({ fps }) {
  const { invalidate } = useThree();
  useEffect(() => {
    const id = setInterval(() => invalidate(), 1000 / fps);
    return () => clearInterval(id);
  }, [fps, invalidate]);
  return null;
}

export default function SidebarGem3D({ size = 22 }) {
  return (
    <Canvas
      frameloop="demand"
      gl={{ antialias: true, alpha: true }}
      dpr={[1, 2]}
      camera={{ position: [0, 0, 3.2], fov: 38, near: 0.1, far: 10 }}
      style={{ width: `${size}px`, height: `${size}px`, display: 'block', pointerEvents: 'none' }}
    >
      <ambientLight intensity={0.55} />
      <directionalLight position={[2, 3, 4]} intensity={1.5} color="#dfeaff" />
      <directionalLight position={[-3, -1, 2]} intensity={0.6} color={T.primaryStrong} />
      <Gem />
      <Throttle fps={GEM_FPS} />
    </Canvas>
  );
}
