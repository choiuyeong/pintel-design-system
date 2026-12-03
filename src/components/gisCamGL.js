// 지도 카메라 — 실제 3D(Three.js · WebGL) 판의 그림 공장.
//   오너 2026-11-24 「WebGL · WebGPU | Metal 이걸로 다 적용해줘」 → 「진짜 3D로 그린 저 버전을 적용해줘」 —
//   레포 밖 실험(카메라 3D 미리보기 · Three.js 판)의 카메라 모델을 GIS 눕혀 보기 시안의 지도 카메라 전부에 씁니다.
//
// 왜 「한 번 찍어 그림으로」인가:
//   지도에 카메라가 32대입니다. 한 대마다 WebGL 캔버스를 두면 브라우저 문맥 한도(크롬 약 16)에 걸려 앞의 것이 꺼지고,
//   확대 · 끌기 · 이벤트마다 32번 그립니다. 그래서 **렌더러 하나**가 상태(마감 · 흐림 · 켜짐 색 · 좌우 · 숙임)마다
//   한 번 그려 투명 PNG 로 두고, 지도는 그 그림을 SVG <image> 로 얹습니다. 같은 상태는 다시 그리지 않습니다(보통 10장 안팎).
//   빛은 실제 3D 계산(그림자 맵 · 환경 반사 · ACES)이고, 손으로 칠한 그라데이션이 아닙니다.
//   ⚠ 애플 기기에서는 이 WebGL 이 Metal 위에서 돕니다(Safari 의 WebGL 은 Metal 백엔드). WebGPU 렌더러는 쓰지 않았습니다 —
//     한 번 찍고 끝나는 그림이라 이득이 없고, 실험에서 WebGPU 판만 배경이 순검정으로 나온 원인이 아직 풀리지 않았습니다.
//
// 모델 · 재질 · 빛은 레포 밖 3D 실험(카메라 3D 미리보기 · Three.js 판)에서 옮겨 왔고, **이제 이 파일이 원본**입니다 — 보는 방향은 이미 실험과 다릅니다(렌즈 정면).
//   실험을 다시 고칠 일이 있으면 이 파일에서 가져갑니다(값을 두 곳에서 따로 고치지 않게):
//   상태는 몸통이 아니라 **LED · 렌즈 우물**로만 말합니다((12-02 까지) 몸통 물들임 없음 → 12-03 부터 위험이 든 RED_HOLD_MS 동안 검지한 카메라만 BODY_TINT 만큼(DESIGN 1342) — paint 의 body) · 빛은 화면 기준 하나(어느 쪽을 보는 카메라든 화면 왼쪽 위가 밝음) · 테두리 역광 없음.
//   ⚠ LatheGeometry 는 점 순서(뒤 마개 → 앞)가 면 방향이고 **이 순서가 바깥**입니다 — 뒤집으면 면이 안쪽을 향해, 정면에서는 멀쩡해 보여도
//     반대 각도에서 몸통 한쪽이 빕니다. 11-24 실험에서 「몸통이 사라졌다」고 오판해 뒤집은 것이 여기까지 옮겨 왔다가 11-25 에 되돌렸습니다
//     (그때는 보는 각도 때문에 렌즈가 가리개에 숨었을 뿐). 고치기 전에 다른 각도 · 양면 색 재질로 먼저 확인하세요.
import { N } from '../data/tokens';

// 그림 규격 — S: 찍는 크기(px) · H: 관절에서 그림 끝까지(3D 단위) · K: 3D 1 = 지도 그림 단위 K(Camera3DSoft 와 같은 단위계 · 몸통 반지름 0.5 → 5).
export const CAM_GL = { S: 224, H: 2, K: 10 };
// 몸통이 관절에서 떨어진 자리 · 유리 앞(몸통 좌표) — 모델(init)과 렌즈 자리 계산(camGLLens)이 같이 읽습니다(한쪽만 고치면 빛줄기가 렌즈에서 어긋남).
const BODY = { x: 0.35, y: 0.55 };
const LENS_FRONT = 0.97;

const cache = new Map();     // 키 → { url: PNG data URL, badge: [x, y] 그림 안 배지 자리(±1) }(실패면 null)
const pending = new Set();
const subs = new Set();
let ctx = null;              // { THREE, renderer, scene, ... } — 처음 부를 때 만듦
let ctxPromise = null;

// body — 몸통 물들임 색(없으면 평소 흰 · 검정 점토). 위험이 들어온 카메라의 몸통을 그 색 쪽으로 BODY_TINT 만큼 섞습니다(오너 2026-12-03 「카메라 바디가 빨개지면 이상한가?」 → 「응 그렇게 해줘」).
//   원색 그대로면 흰 점토 위에서 장난감처럼 보여 한 단 낮춥니다(0.6). 값을 바꾸면 저장 이름(storeName)이 바뀌어 다시 찍습니다.
const BODY_TINT = 0.6;
export function camGLKey({ finish, dim, hot, led, flip, tiltDeg, body }) {
  return [finish === 'black' ? 'b' : 'w', dim ? 1 : 0, hot ? (/^#/.test(led) ? led : '#ffffff') : '-', flip ? 1 : 0, Math.round(tiltDeg ?? 20), body && /^#/.test(body) ? body : '-'].join('|');
}
// 브라우저 저장 — 새로고침마다 three 를 받아 다시 찍는 1초 남짓 동안 카메라가 비지 않게(오너 2026-11-24 「재 로드 될때마다 왜 전 카메라 아이콘이 보이는거야?」 —
//   찍기 전에 클레이 2 를 대신 그렸던 것). 그림 규칙(보는 방향 · 배지 자리 · 크기)이 바뀌면 STORE 이름의 판을 올려 옛 그림을 버립니다.
//   저장은 그 사람 브라우저의 편의일 뿐이라 막혀 있어도(사생활 창 · 용량) 그냥 다시 찍습니다.
//   판 이름은 그림 규칙의 지문입니다 — 크기 · 보는 방향 · 빛 · 모델 상수 · 쓰는 색 토큰이 바뀌면 저절로 새 이름이 되어 다시 찍습니다(손으로 판을 올리다 잊으면 옛 그림이 오류 없이 뜸 · 코치 K-71).
//   ⚠ init 의 모델 숫자(지오메트리)를 바꾸면 MODEL_REV 를 올리세요 — 지오메트리 값까지 지문에 넣지는 않았습니다.
const MODEL_REV = 2;   // 2: 몸통 면 방향 바로잡음(11-25)
let STORE = null;
function storeName() {
  if (STORE) return STORE;
  const src = JSON.stringify([MODEL_REV, BODY_TINT, CAM_GL, VIEW_DIR, KEY_DIR, GLINT_DIR, BODY, LENS_FRONT, N.neutral5, N.neutral10, N.neutral15, N.neutral20, N.neutral22, N.neutral50, N.neutral70, N.neutral90, N.neutral95]);
  let h = 0;
  for (let i = 0; i < src.length; i += 1) h = (Math.imul(h, 31) + src.charCodeAt(i)) | 0;
  STORE = `pds-camgl-${(h >>> 0).toString(36)}`;
  return STORE;
}
let loaded = false;
function loadStore() {
  if (loaded) return;
  loaded = true;
  try {
    const saved = JSON.parse(window.localStorage.getItem(storeName()) || '{}');
    Object.entries(saved).forEach(([k, v]) => { if (v && v.url) cache.set(k, v); });
  } catch { /* 저장소 없음 — 다시 찍음 */ }
}
function saveStore() {
  try {
    const out = {};
    cache.forEach((v, k) => { if (v) out[k] = v; });
    window.localStorage.setItem(storeName(), JSON.stringify(out));
  } catch { /* 용량 · 막힘 — 이번 세션 캐시만 씀 */ }
}
export function camGLCached(key) { loadStore(); return cache.get(key); }
export function camGLSubscribe(fn) { subs.add(fn); return () => subs.delete(fn); }

async function init() {
  const THREE = await import('three');
  const { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js');
  const canvas = document.createElement('canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(CAM_GL.S, CAM_GL.S, false);
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;

  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.28;

  const key = new THREE.DirectionalLight(0xffffff, 2.4);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.radius = 4;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.02;
  Object.assign(key.shadow.camera, { left: -2.5, right: 2.5, top: 2.5, bottom: -2.5, near: 1, far: 30 });
  scene.add(key, key.target);
  scene.add(new THREE.HemisphereLight(N.neutral95, N.neutral15, 0.55));   // 하늘 빛 — 실험의 0xeef2f8(토큰 밖)을 가장 가까운 회색 토큰으로
  const glint = new THREE.PointLight(0xffffff, 30, 0, 2);
  scene.add(glint);

  const clay = new THREE.MeshStandardMaterial({ color: N.neutral90, roughness: 0.6 });
  const inner = new THREE.MeshStandardMaterial({ color: N.neutral20, roughness: 0.75, side: THREE.BackSide });
  const plate = new THREE.MeshStandardMaterial({ color: N.neutral10, roughness: 0.35 });
  const glass = new THREE.MeshPhysicalMaterial({ color: N.neutral15, roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 6 });
  const barrel = new THREE.MeshStandardMaterial({ color: N.neutral5, roughness: 0.3, metalness: 0.4 });
  const irLed = new THREE.MeshStandardMaterial({ color: N.neutral20, roughness: 0.2, metalness: 0.1 });
  const ledMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: N.neutral50, emissiveIntensity: 1 });
  const cast = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };
  const toX = (g) => g.rotateZ(-Math.PI / 2);

  // 관절 = 원점. 목은 관절 아래로 0.62 — 지도의 기둥(SVG)이 그 아래를 잇습니다.
  //   레포 밖 실험 판의 목(높이 0.32 · 위아래 테두리 둥글림 0.05, 11-25)과 일부러 다릅니다 — 이쪽 아래 끝은 지도 기둥과 맞닿아
  //   둥글리면 이음매가 빌 것으로 봅니다(추론 · 미렌더). 목 · 받침 · 기둥은 지도 그림과 잇는 자리라 실험과 따로 둡니다.
  const root = new THREE.Group();
  scene.add(root);
  root.add(cast(new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.62, 48).translate(0, -0.31, 0), clay)));
  root.add(cast(new THREE.Mesh(new THREE.SphereGeometry(0.2, 32, 24), clay)));
  const pitch = new THREE.Group();
  root.add(pitch);
  const body = new THREE.Group();
  body.position.set(BODY.x, BODY.y, 0);
  pitch.add(body);

  const prof = [];
  for (let i = 0; i <= 16; i += 1) { const t = (i / 16) * Math.PI / 2; prof.push(new THREE.Vector2(0.5 * Math.sin(t), -1 - 0.3 * Math.cos(t))); }
  prof.push(new THREE.Vector2(0.5, 0.9), new THREE.Vector2(0.49, 0.97), new THREE.Vector2(0.46, 1.0), new THREE.Vector2(0.4, 1.0));
  body.add(cast(new THREE.Mesh(toX(new THREE.LatheGeometry(prof, 96)), clay)));

  const a0 = -0.1 * Math.PI, a1 = 1.1 * Math.PI;
  const arc = new THREE.Shape();
  arc.absarc(0, 0, 0.66, a0, a1, false);
  arc.absarc(0, 0, 0.6, a1, a0, true);
  const hood = new THREE.ExtrudeGeometry(arc, { depth: 2.2, curveSegments: 64, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.025, bevelSegments: 5 });
  body.add(cast(new THREE.Mesh(hood.rotateY(Math.PI / 2).translate(-0.92, 0.03, 0), clay)));

  body.add(cast(new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.06, 24, 96).rotateY(Math.PI / 2).translate(1.0, 0, 0), clay)));
  body.add(new THREE.Mesh(toX(new THREE.CylinderGeometry(0.37, 0.37, 0.16, 64, 1, true)).translate(0.94, 0, 0), inner));
  body.add(new THREE.Mesh(new THREE.CircleGeometry(0.37, 64).rotateY(Math.PI / 2).translate(0.87, 0, 0), plate));
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    body.add(new THREE.Mesh(new THREE.SphereGeometry(0.026, 16, 12).scale(0.5, 1, 1).translate(0.875, Math.sin(a) * 0.3, Math.cos(a) * 0.3), irLed));
  }
  body.add(new THREE.Mesh(new THREE.TorusGeometry(0.205, 0.028, 16, 64).rotateY(Math.PI / 2).translate(0.89, 0, 0), barrel));
  body.add(new THREE.Mesh(new THREE.SphereGeometry(0.2, 48, 32).scale(0.45, 1, 1).translate(0.89, 0, 0), glass));
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.032, 16, 12), ledMat);
  const la = -Math.PI / 4;
  led.position.set(1.07, Math.sin(la) * 0.42, Math.cos(la) * 0.42);
  body.add(led);
  const wellLight = new THREE.PointLight(0xffffff, 0, 1.2, 2);
  wellLight.position.set(1.02, 0, 0);
  body.add(wellLight);
  const badgeAnchor = new THREE.Object3D();
  badgeAnchor.position.set(-0.6, 0.9, 0);   // 가리개 위 끝(0.66)보다 조금 위 — 배지가 머리를 덮지 않게(덮지 않게 올리는 양 · 뒤쪽으로 미는 양은 Library cam3dDims().BADGE_UP · BADGE_BACK 이 더함 · 2026-12-01)
  body.add(badgeAnchor);

  const { H } = CAM_GL;
  const view = new THREE.OrthographicCamera(-H, H, H, -H, 0.1, 50);
  return { THREE, renderer, scene, key, glint, view, root, pitch, mats: { clay, inner, ledMat }, wellLight, badgeAnchor };
}

// 렌즈 가운데 — 지도 화각 「빛줄기」가 나가는 자리(오너 2026-11-24 「렌즈랑 빛의 위치가 안맞아」 — 빛줄기가 클레이 그림의 렌즈 자리 cam3dLens 에서 나가고 있었음).
//   그림을 찍지 않고 같은 정사영(paint 와 같은 보는 방향 · 숙임 · 좌우)으로 계산합니다 — 그림이 아직 없어도 빛줄기 자리가 맞습니다.
//   돌려주는 값은 cam3dLens 와 같은 꼴: 관절 기준이 아니라 그림 기준점(cx · top)에서의 px. jointY = 관절의 top 기준 그림 단위(Library 의 CY + RB + 0.5).
export function camGLLens(sc, flip, deg, jointY) {
  const a = -((deg ?? 20) * Math.PI) / 180;
  const bx = BODY.x + LENS_FRONT, by = BODY.y;            // 몸통 좌표의 유리 앞 → 머리 좌표
  let x = bx * Math.cos(a) - by * Math.sin(a);
  const y = bx * Math.sin(a) + by * Math.cos(a);
  if (flip) x = -x;
  const d = norm([flip ? -VIEW_DIR[0] : VIEW_DIR[0], VIEW_DIR[1], VIEW_DIR[2]]);
  const r = norm([d[2], 0, -d[0]]);                         // 위(0,1,0) × 보는 쪽(d) — 화면 오른쪽
  const u = [d[1] * r[2] - d[2] * r[1], d[2] * r[0] - d[0] * r[2], d[0] * r[1] - d[1] * r[0]];   // d × r — 화면 위
  const X = x * r[0] + y * r[1], Y = x * u[0] + y * u[1];   // z = 0
  const k = CAM_GL.K * sc;
  return { dx: X * k, dy: jointY * sc - Y * k };
}
function norm(v) { const l = Math.hypot(...v); return v.map((c) => c / l); }

// 보는 방향(오른쪽을 보는 카메라 기준) — **렌즈가 앞으로 보이게** 정면 쪽에서 · 조금 위에서(렌즈 면 눌림 ≈ 0.93).
//   오너 2026-11-24 「렌즈가 앞으로 보이는 각도로 좀 조정해줘 예쁘게」 — 처음 값(0.62 · 0.38 · 0.68)은 실험의 옆 3/4 보기라 렌즈가 옆으로 누운 타원이었습니다.
//   숙인 머리(20°)를 위에서 보면 렌즈가 납작해져 눈높이 가까이(위 0.14)에서 봅니다 · 정면만 보면 몸통 길이가 사라져 「원 하나」가 되므로 옆을 조금 남겨 가리개 · 몸통이 뒤로 이어지는 게 보이게 했습니다(값은 에이전트 선택).
const VIEW_DIR = [0.93, 0.14, 0.34];
const KEY_DIR = [-0.55, 0.75, 0.4];     // 화면 좌표(x 오른쪽 · y 위 · z 보는 사람 쪽) — 화면 왼쪽 위
const GLINT_DIR = [0.35, 0.45, 1];

function paint(spec) {
  const { THREE, renderer, scene, key, glint, view, root, pitch, mats, wellLight } = ctx;
  const { finish, dim, hot, led, flip, tiltDeg, body } = spec;
  const black = finish === 'black';
  mats.clay.color.set(black ? (dim ? N.neutral15 : N.neutral22) : (dim ? N.neutral70 : N.neutral90));
  if (body && /^#/.test(body)) mats.clay.color.lerp(new THREE.Color(body), BODY_TINT);
  const sev = hot && /^#/.test(led) ? led : null;
  mats.inner.color.set(N.neutral20);
  if (sev) mats.inner.color.lerp(new THREE.Color(sev), 0.35);
  mats.ledMat.emissive.set(sev || N.neutral50);
  mats.ledMat.emissiveIntensity = sev ? 2.2 : 0.6;
  wellLight.color.set(sev || 0xffffff);
  wellLight.intensity = sev ? 0.8 : 0;

  // 좌우 = 거울(모델 x 뒤집기 + 보는 방향 x 뒤집기) — 빛은 화면 기준이라 뒤집히지 않습니다.
  root.scale.x = flip ? -1 : 1;
  pitch.rotation.z = THREE.MathUtils.degToRad(-(tiltDeg ?? 20));
  const d = new THREE.Vector3(flip ? -VIEW_DIR[0] : VIEW_DIR[0], VIEW_DIR[1], VIEW_DIR[2]).normalize();
  view.position.copy(d).multiplyScalar(10);
  view.up.set(0, 1, 0);
  view.lookAt(0, 0, 0);
  view.updateMatrixWorld();
  const tmp = new THREE.Vector3();
  key.target.position.set(0, 0, 0);
  key.position.copy(tmp.set(...KEY_DIR).normalize().applyQuaternion(view.quaternion).setY(Math.max(0.5, tmp.y)).normalize().multiplyScalar(12));
  glint.position.copy(tmp.set(...GLINT_DIR).normalize().applyQuaternion(view.quaternion).multiplyScalar(6));
  renderer.render(scene, view);
  // 건수 배지 자리 = 가리개 뒤쪽 윗면 조금 위(몸통 좌표 x -0.6 · y 0.9)을 화면에 투영한 점(그림 가운데 0 · 가장자리 ±1).
  ctx.root.updateMatrixWorld(true);
  const p = ctx.badgeAnchor.getWorldPosition(new THREE.Vector3()).project(view);
  return { url: renderer.domElement.toDataURL('image/png'), badge: [p.x, -p.y] };
}

// 그림을 청합니다 — 없으면 한 번 그리고 구독자에게 알립니다. WebGL 이 없으면 null(부르는 쪽은 클레이 2 그림을 그대로 둠).
export function camGLRequest(spec) {
  const k = camGLKey(spec);
  loadStore();
  if (cache.has(k) || pending.has(k)) return;
  pending.add(k);
  if (!ctxPromise) ctxPromise = init().then((c) => { ctx = c; return c; });
  ctxPromise.then(() => {
    let shot = null;
    try { shot = paint(spec); } catch { shot = null; }
    cache.set(k, shot);
    if (shot) saveStore();
  }, () => { cache.set(k, null); }).finally(() => {
    pending.delete(k);
    subs.forEach((fn) => fn());
  });
}
