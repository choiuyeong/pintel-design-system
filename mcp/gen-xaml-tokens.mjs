/**
 * 토큰 → WPF XAML ResourceDictionary 생성기
 *   실행:  node mcp/gen-xaml-tokens.mjs        →  xaml/PintelTokens.generated.xaml
 *          node mcp/gen-xaml-tokens.mjs --check  (파일을 쓰지 않고 최신인지만 검사, 낡으면 종료코드 1)
 *
 * 왜 필요한가: 토큰에는 이미 xamlKey 가 붙어 있지만(색 69 · 굵기 6 · 간격 10 · 타이포 19×2)
 *   **XAML 산출물이 없었습니다.** 그래서 "토큰 단일 출처"가 웹에서만 성립하고, WPF 쪽은
 *   화면마다 hex 리터럴을 손으로 적는 상태였습니다. 이 생성기가 두 번째 산출물을 만듭니다.
 *
 * 변환 규칙(정확성이 핵심):
 *   · CSS #RRGGBB      → XAML #RRGGBB          (그대로)
 *   · CSS #RRGGBBAA    → XAML #AARRGGBB        (알파가 앞으로 이동 — 자리를 안 바꾸면 색이 완전히 달라진다)
 *   · px               → DIP 1:1               (WPF 논리 단위 = 1/96in, 96dpi 기준 px 와 동일)
 *   · fontWeight 300~800 → FontWeight 이름(Light/Normal/Medium/SemiBold/Bold/ExtraBold)
 *   · z-index          → Int32 (Panel.ZIndex)
 *
 * 이식 불가 항목은 만들지 않고 파일 주석과 stdout 에 명시합니다(있는 척하지 않는다):
 *   · letterSpacing — WPF TextBlock 에 자간 속성이 없다. 필요하면 문자 단위 커닝을 따로 구현해야 한다.
 *   · box-shadow    — 다중 레이어 그림자를 DropShadowEffect 하나로 표현할 수 없다.
 *                     그림자는 XAML 쪽에서 별도 정의가 필요하며, 값 자체는 role 주석으로 남긴다.
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import {
  COLOR_PRIMARY, COLOR_STATUS, COLOR_ACCENT, COLOR_NEUTRAL,
  SEMANTIC, TYPOGRAPHY, WEIGHTS, SPACING, SPACING_SEMANTIC, CONTROL_HEIGHT, LAYOUT, STATE, FONT_FAMILY, Z,
  MOTION_DURATION, MOTION_EASING, RADIUS,
} from '../src/data/tokens.js';
import { EVENT_BADGE_SEV } from '../src/data/event-severity.js';
import { ICON_PATHS } from '../src/data/icons.js';
import { BUTTON_SIZE, BUTTON_VARIANT } from '../src/data/button.js';
import { BADGE_TONE, BADGE_TONE_XAML, badgeToneBg, badgeToneFg } from '../src/data/badge.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = 'xaml/PintelTokens.generated.xaml';
// MCP는 Cloudflare Worker(파일 시스템 없음)에서도 돌아야 하므로 같은 내용을 JS 모듈로도 낸다.
//  런타임 readFileSync 를 쓰면 배포된 /mcp 엔드포인트가 통째로 죽는다.
const OUT_JS = 'src/data/xaml-tokens.js';
const checkOnly = process.argv.includes('--check');

// ── 변환 헬퍼
/** CSS hex → XAML hex. 8자리는 #RRGGBBAA → #AARRGGBB 로 자리 이동. */
function toXamlColor(css) {
  const h = String(css).trim();
  if (/^#[0-9a-fA-F]{6}$/.test(h)) return h.toUpperCase();
  if (/^#[0-9a-fA-F]{8}$/.test(h)) {
    const b = h.slice(1).toUpperCase();
    return `#${b.slice(6, 8)}${b.slice(0, 6)}`;
  }
  // rgba(r, g, b, a) — hex 가 아닐 뿐 엄연한 색입니다. 이걸 null 로 버리는 바람에
  //   STATE 의 focusColor·hoverOverlay·selectedTint 가 **조용히 산출에서 빠져** 있었습니다.
  const m = h.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)$/);
  if (m) {
    const [r, g, b] = [m[1], m[2], m[3]].map((v) => Number(v));
    const a = Math.round((m[4] === undefined ? 1 : Number(m[4])) * 255);
    const hx = (n) => n.toString(16).toUpperCase().padStart(2, '0');
    return `#${hx(a)}${hx(r)}${hx(g)}${hx(b)}`;
  }
  return null;   // box-shadow 등 색이 아닌 값
}
const px = (v) => Number(String(v).replace('px', ''));
const WEIGHT_NAME = { 300: 'Light', 400: 'Normal', 500: 'Medium', 600: 'SemiBold', 700: 'Bold', 800: 'ExtraBold' };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/-->/g, '--&gt;');

const notPortable = [];
const lines = [];
const push = (s = '') => lines.push(s);

// ── 색: Color + SolidColorBrush 쌍으로 낸다.
//    Color 는 애니메이션·그라디언트 조립에, Brush 는 Fill/Foreground 직접 바인딩에 쓰인다.
function emitColors(title, arr) {
  const rows = [];
  for (const t of arr) {
    if (!t.xamlKey) continue;
    const c = toXamlColor(t.value);
    if (c === null) { notPortable.push({ key: t.xamlKey, why: '색 형식이 아님(다중 레이어 그림자 등)', value: String(t.value).slice(0, 60) }); continue; }
    rows.push({ key: t.xamlKey, color: c, role: t.role || '' });
  }
  if (rows.length === 0) return;
  push(`    <!-- ${title} (${rows.length}) -->`);
  for (const r of rows) push(`    <Color x:Key="${r.key}.Color">${r.color}</Color>${r.role ? `  <!-- ${esc(r.role)} -->` : ''}`);
  push('');
  for (const r of rows) push(`    <SolidColorBrush x:Key="${r.key}" Color="{StaticResource ${r.key}.Color}"/>`);
  push('');
}

push('<!-- 자동 생성 파일 — 직접 수정 금지. `node mcp/gen-xaml-tokens.mjs` 로 재생성됩니다. -->');
push('<!-- 단일 출처: src/data/tokens.js  ·  키 이름은 토큰의 xamlKey 를 그대로 씁니다. -->');
push('<!--');
push('     사용:  <ResourceDictionary Source="pack://application:,,,/PREVAXCommon;component/Themes/PintelTokens.generated.xaml"/>');
push('     예:    Background="{StaticResource Pintel.Color.Primary}"');
push('            FontSize="{StaticResource Pintel.Size.Label2}"');
push('            FontWeight="{StaticResource Pintel.Weight.Bold}"');
push('-->');
push('<ResourceDictionary xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"');
push('                    xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"');
push('                    xmlns:sys="clr-namespace:System;assembly=mscorlib">');
push('');

emitColors('Primary — 오너 확정 브랜드색', COLOR_PRIMARY);
emitColors('Status — 상태 의미색', COLOR_STATUS);
emitColors('Accent — 전경 강조색', COLOR_ACCENT);
emitColors('Neutral — 중립 스케일', COLOR_NEUTRAL);
for (const [slot, arr] of Object.entries(SEMANTIC)) {
  if (slot === 'shadow') continue;   // 그림자는 색이 아니라 Effect 다 — 아래에서 따로 낸다
  emitColors(`Semantic.${slot}`, arr);
}

// ── 이벤트 위험 3밴드 — 단일 출처가 tokens.js 가 아니라 src/data/event-severity.js 입니다.
//    (컴포넌트와 check:contrast 가 함께 읽어야 해서 데이터로 분리돼 있습니다.)
//    ⚠ 그래서 **여태 XAML 로 나갈 길이 없었습니다.** 공용 팔레트인데 토큰 파일 밖이라
//      생성기가 못 봤고, 화면에서도 48곳이 hex 로 적혀 있습니다(check:tokens --strict 는
//      "대응 토큰이 있는데 하드코딩한 것" 만 보므로 대응 토큰이 없는 이 색들은 잡지 않습니다).
//    tx(글자색)는 세 단계가 같은 값이고 SEM.background.normalNormal 과 같은 색이지만,
//      쓰임이 "채움 위 글자" 라 별도 키로 냅니다 — 배경 키를 글자에 쓰라고 하면 다음 사람이 헷갈립니다.
{
  const rows = Object.values(EVENT_BADGE_SEV);
  push(`    <!-- Event severity — 선별관제 위험도 3밴드 (${rows.length}) · 출처 src/data/event-severity.js -->`);
  for (const r of rows) {
    const key = `Pintel.EventSeverity.${r.key.charAt(0).toUpperCase()}${r.key.slice(1)}`;
    push(`    <Color x:Key="${key}.Color">${toXamlColor(r.token)}</Color>  <!-- ${esc(r.label)} — ${esc(r.desc)} -->`);
    push(`    <SolidColorBrush x:Key="${key}" Color="{StaticResource ${key}.Color}"/>`);
  }
  const tx = [...new Set(rows.map((r) => r.tx))];
  if (tx.length === 1) {
    push(`    <Color x:Key="Pintel.EventSeverity.Text.Color">${toXamlColor(tx[0])}</Color>  <!-- 채움 위 글자 — 세 단계 공통(어두운 글자) -->`);
    push('    <SolidColorBrush x:Key="Pintel.EventSeverity.Text" Color="{StaticResource Pintel.EventSeverity.Text.Color}"/>');
  } else {
    // 단계별로 글자색이 갈리면 공통 키를 내면 안 됩니다 — 조용히 한 단계가 틀려집니다.
    for (const r of rows) {
      const key = `Pintel.EventSeverity.${r.key.charAt(0).toUpperCase()}${r.key.slice(1)}.Text`;
      push(`    <Color x:Key="${key}.Color">${toXamlColor(r.tx)}</Color>`);
      push(`    <SolidColorBrush x:Key="${key}" Color="{StaticResource ${key}.Color}"/>`);
    }
  }
  push('');
}

// ── 아이콘 — 경로형 35종을 PathGeometry 로 냅니다. 공용은 src/data/icons.js.
//
//    ⚠ **SVG viewBox 를 그대로 옮기는 것이 핵심입니다.** SVG 는 `viewBox` 라는 고정 상자에 path 를
//      맞춰 넣으므로, 글리프가 상자를 다 채우지 않으면 그 여백까지 그대로 유지됩니다.
//      WPF `Path` 의 `Stretch="Uniform"` 은 **geometry 자기 경계**를 기준으로 늘려서 여백을 없애 버립니다
//      (예: cancel 은 20 박스 안 16.667 글리프라 Stretch 를 쓰면 17% 커집니다).
//      그래서 여기서 **모든 아이콘을 20×20 좌표계로 정규화**해 두고, 쓰는 쪽은 항상
//      `<Viewbox Width=N Height=N><Canvas Width="20" Height="20"><Path Stretch="None" .../></Canvas></Viewbox>`
//      로 감쌉니다. Canvas 가 상자를 20 으로 고정하고 Viewbox 가 원하는 크기로 줄입니다 — SVG 와 같은 의미입니다.
//      ⚠ Stretch 를 쓰지 마세요. 쓰는 순간 위 정규화가 무의미해집니다.
//
//    변환 순서는 공용 렌더와 같습니다: rotate(중심 10,10) → translate(tx,ty).
//      커스텀 viewBox 는 20 으로 맞추는 스케일을 **가장 안쪽**에 더합니다(SVG 의 xMidYMid meet 와 동일하게
//      균등 배율 + 가운데 정렬). 비정방 viewBox 3종이 여기 해당합니다.
//
//    ⚠ 합성(2색) 3종(check_on · check_off · nest_cam_outdoor_in)은 **내지 않습니다** —
//      두 색을 Geometry 하나로 표현할 수 없습니다. 없는 것을 있는 것처럼 두지 않습니다.
{
  const pascal = (k) => k.split('_').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join('');
  const rows = Object.entries(ICON_PATHS);
  push(`    <!-- Icon — 경로형 글리프 ${rows.length}종 · 20×20 좌표계로 정규화(공용 src/data/icons.js) -->`);
  push('    <!-- 쓰는 법: Viewbox(원하는 크기) > Canvas 20×20 > Path Stretch="None" Data="{StaticResource ...}" -->');
  for (const [name, ic] of rows) {
    const key = `Pintel.Icon.${pascal(name)}`;
    const tf = [];
    if (ic.rotate) tf.push(`<RotateTransform Angle="${ic.rotate}" CenterX="10" CenterY="10"/>`);
    if (ic.tx || ic.ty) tf.push(`<TranslateTransform X="${ic.tx || 0}" Y="${ic.ty || 0}"/>`);
    // 커스텀 viewBox → 20 정규화(균등 배율 + 가운데 정렬). 가장 안쪽이라 배열 끝에 둡니다.
    if (ic.vb) {
      const [, , w, h] = String(ic.vb).trim().split(/\s+/).map(Number);
      if (w && h && (w !== 20 || h !== 20)) {
        const k = Math.min(20 / w, 20 / h);
        tf.push(`<TranslateTransform X="${+((20 - w * k) / 2).toFixed(4)}" Y="${+((20 - h * k) / 2).toFixed(4)}"/>`);
        tf.push(`<ScaleTransform ScaleX="${+k.toFixed(6)}" ScaleY="${+k.toFixed(6)}"/>`);
      }
    }
    if (!tf.length) {
      push(`    <PathGeometry x:Key="${key}" Figures="${ic.d}"/>`);
    } else {
      // TransformGroup 은 **앞에서부터** 적용되므로, 안쪽에 두어야 할 것을 뒤에 넣습니다.
      push(`    <PathGeometry x:Key="${key}" Figures="${ic.d}">`);
      push('      <PathGeometry.Transform>');
      push('        <TransformGroup>');
      for (const t of [...tf].reverse()) push(`          ${t}`);
      push('        </TransformGroup>');
      push('      </PathGeometry.Transform>');
      push('    </PathGeometry>');
    }
  }
  push('');
  for (const n of ['check_on', 'check_off', 'nest_cam_outdoor_in']) {
    notPortable.push({ key: `Pintel.Icon.${pascal(n)}`, why: '합성(2색) 아이콘 — Geometry 하나로 두 색을 표현할 수 없음', value: 'JSX node' });
  }
}

// ── Button 의 색·패딩 — 공용 src/data/button.js.
//    토큰이 아니라 **컴포넌트 값**이지만 여기서 냅니다. 이유:
//      destructive·success 의 테두리·hover 가 `hexA(T.error, 0.5)` 처럼 런타임 계산이라
//      XAML 쪽에서 손으로 적으면 값이 두 곳에 생기고, 공용 알파를 바꿔도 WPF 는 따라오지 않습니다.
//    ⚠ 상태 **규칙**(언제 hover 인가)은 여기 없습니다 — PintelDsButton.xaml 의 트리거가 담당합니다.
//      여기 있는 것은 그 트리거가 쓸 색뿐입니다.
{
  const pascal = (k) => k.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join('');
  push(`    <!-- Button 색 — variant ${Object.keys(BUTTON_VARIANT).length}종 × (Bg · Fg · Bd · BgHover · Ring) · 공용 src/data/button.js -->`);
  for (const [name, v] of Object.entries(BUTTON_VARIANT)) {
    for (const [slot, css] of [['Bg', v.bg], ['Fg', v.fg], ['Bd', v.bd], ['BgHover', v.bgHover], ['Ring', v.ring]]) {
      const key = `Pintel.Button.${pascal(name)}.${slot}`;
      if (css === 'transparent') { push(`    <SolidColorBrush x:Key="${key}" Color="Transparent"/>`); continue; }
      const c = toXamlColor(css);
      if (!c) { notPortable.push({ key, why: '색 형식이 아님', value: String(css) }); continue; }
      push(`    <SolidColorBrush x:Key="${key}" Color="${c}"/>`);
    }
  }
  push('');
  // 크기 — 높이·글자 단은 이미 Control.* / Size.* 로 있고, 패딩만 새로 냅니다.
  //   정사각(icon*) 은 패딩 0 이고 Width 를 Height 와 같게 두는 것이 규격입니다.
  push(`    <!-- Button 패딩 — 높이는 Pintel.Control.*, 글자 단은 Pintel.Size.* 를 그대로 쓰세요 -->`);
  for (const [name, z] of Object.entries(BUTTON_SIZE)) {
    const m = String(z.padding).trim().match(/^0(?:px)?\s+(\d+)px$/);
    const x = m ? Number(m[1]) : 0;
    push(`    <Thickness x:Key="Pintel.Button.Padding.${pascal(name)}">${x},0,${x},0</Thickness>  <!-- 공용 padding: ${esc(String(z.padding))} · 높이 ${z.height} · 아이콘 ${z.icon} -->`);
  }
  push('');
}

// ── Badge tone 글자 · 채움 — 공용 src/data/badge.js.
//    글자(Fg)가 런타임 계산(4.5 까지 흰 쪽으로 · liftForContrast)이라 XAML 에 손으로 적으면 값이 두 곳에 생깁니다(Button 색과 같은 이유).
//    채움(Bg)은 원색 알파 BADGE_TONE.fillAlpha. 목록은 BADGE_TONE_XAML(이름 있는 팔레트 색) — 없는 tone 은 그 목록에 더하세요.
{
  push(`    <!-- Badge tone — ${Object.keys(BADGE_TONE_XAML).length}종 × (Fg · Bg) · 글자는 4.5 까지 흰 쪽으로 올린 색 · 채움 원색 ${Math.round(BADGE_TONE.fillAlpha * 100)}% · 공용 src/data/badge.js -->`);
  for (const [name, tone] of Object.entries(BADGE_TONE_XAML)) {
    for (const [slot, css] of [['Fg', badgeToneFg(tone)], ['Bg', badgeToneBg(tone)]]) {
      const key = `Pintel.Badge.Tone.${name}.${slot}`;
      const c = toXamlColor(css);
      if (!c) { notPortable.push({ key, why: '색 형식이 아님', value: String(css) }); continue; }
      push(`    <SolidColorBrush x:Key="${key}" Color="${c}"/>`);
    }
  }
  push('');
}

// ── 그림자: DropShadowEffect. **단일 레이어로 정리한 뒤부터 이식이 가능해졌습니다.**
//    전에는 다중 레이어(3겹)라 DropShadowEffect 하나로 표현할 수 없어 이식 불가로 빠졌습니다.
//    변환: `0 Ypx Bpx rgba(0,0,0,A)` → Direction 270(아래) · ShadowDepth Y · BlurRadius B · Opacity A.
//    ⚠ BlurRadius 는 CSS blur 와 **정확히 같은 정의가 아닙니다**(CSS 는 2σ 가우시안, WPF 는 자체 커널).
//      값을 1:1로 옮기면 육안상 비슷하지만 동일하지는 않습니다 — 픽셀 일치가 필요하면 실측 보정하세요.
const shadowRe = /^0\s+(-?\d+)px\s+(\d+)px\s+rgba\(\s*0\s*,\s*0\s*,\s*0\s*,\s*([0-9.]+)\s*\)$/;
push(`    <!-- Semantic.shadow (${SEMANTIC.shadow.length}) — DropShadowEffect. Direction 270 = 아래 -->`);
for (const sh of SEMANTIC.shadow) {
  const m = shadowRe.exec(String(sh.value).trim());
  if (!m) {
    notPortable.push({ key: sh.xamlKey, why: '단일 레이어 검정 그림자가 아님(다중 레이어·색 그림자)', value: sh.value });
    continue;
  }
  const [, y, blur, a] = m;
  push(`    <DropShadowEffect x:Key="${sh.xamlKey}" Color="#000000" Direction="270" ShadowDepth="${y}" BlurRadius="${blur}" Opacity="${a}"/>  <!-- ${esc(sh.role)} -->`);
}
push('');

// ── 타이포: FontSize / LineHeight (px → DIP 1:1). letterSpacing 은 이식 불가.
push(`    <!-- Typography — FontSize · LineHeight (${TYPOGRAPHY.length}종, px = DIP 1:1) -->`);
push(`    <FontFamily x:Key="Pintel.FontFamily">${esc(String(FONT_FAMILY).replace(/['"]/g, '').split(',')[0].trim())}</FontFamily>`);
push('');
// ⚠ **Reading 변형은 크기 키를 공유합니다**(body1/body1Reading 둘 다 16px). 그대로 내면
//   같은 x:Key 가 두 번 나오고, ResourceDictionary 는 **로드하는 순간 통째로 죽습니다**
//   (실제로 Size.Body1 · Body2 · Label1 셋이 중복돼 있었습니다 — 제품이 아직 이 파일을
//   병합하지 않아 아무도 못 보고 있었습니다). 값이 같을 때만 한 번 내고,
//   **값이 다른데 키가 같으면 멈춥니다** — 그건 한쪽 값이 조용히 사라지는 것이라 더 나쁩니다.
const sizeSeen = new Map();
for (const t of TYPOGRAPHY) {
  if (!t.xamlSizeKey) continue;
  const v = px(t.fontSize);
  if (sizeSeen.has(t.xamlSizeKey)) {
    const prev = sizeSeen.get(t.xamlSizeKey);
    if (prev.v !== v) {
      console.error(`[gen-xaml-tokens] ❌ 같은 키에 다른 값: ${t.xamlSizeKey} — ${prev.key}=${prev.v} vs ${t.key}=${v}`);
      process.exit(1);
    }
    continue;
  }
  sizeSeen.set(t.xamlSizeKey, { key: t.key, v });
  // 키를 공유하는 형제를 주석에 적어 둡니다 — 없으면 "Reading 은 왜 없지?" 를 매번 다시 찾습니다.
  const shared = TYPOGRAPHY.filter((o) => o.xamlSizeKey === t.xamlSizeKey && o.key !== t.key).map((o) => o.key);
  const note = shared.length ? ` (${[t.key, ...shared].join(' = ')})` : '';
  push(`    <sys:Double x:Key="${t.xamlSizeKey}">${v}</sys:Double>  <!-- ${esc(t.name)}${t.role ? ` — ${esc(t.role)}` : ''}${esc(note)} -->`);
}
push('');
for (const t of TYPOGRAPHY) {
  if (t.xamlLineKey) push(`    <sys:Double x:Key="${t.xamlLineKey}">${px(t.lineHeight)}</sys:Double>`);
}
push('');
for (const t of TYPOGRAPHY) {
  if (t.letterSpacing && t.letterSpacing !== '0em') {
    notPortable.push({ key: `${t.xamlSizeKey}.LetterSpacing`, why: 'WPF TextBlock 에 자간 속성 없음', value: t.letterSpacing });
  }
}

// ── 굵기
push(`    <!-- Weights (${WEIGHTS.length}) -->`);
for (const w of WEIGHTS) {
  const name = WEIGHT_NAME[w.value];
  if (!name) { notPortable.push({ key: w.xamlKey, why: `FontWeight 이름 매핑 없음(${w.value})`, value: String(w.value) }); continue; }
  push(`    <FontWeight x:Key="${w.xamlKey}">${name}</FontWeight>  <!-- ${w.value}${w.role ? ` — ${esc(w.role)}` : ''} -->`);
}
push('');

// ── 간격: Double 과 균일 Thickness 두 형태. Margin/Padding 에 바로 쓰려면 Thickness 가 필요하다.
push(`    <!-- Spacing (${SPACING.length}) — Double + 균일 Thickness -->`);
for (const s of SPACING) push(`    <sys:Double x:Key="${s.xamlKey}">${s.px}</sys:Double>  <!-- ${esc(s.usage || '')} -->`);
push('');
for (const s of SPACING) push(`    <Thickness x:Key="${s.xamlKey}.All">${s.px}</Thickness>`);

push('');
push('');
push(`    <!-- Spacing semantic (${SPACING_SEMANTIC.length}) — 관계에 이름을 붙인 층. 값은 위 Spacing 스케일에서 받습니다 -->`);
for (const s of SPACING_SEMANTIC) push(`    <sys:Double x:Key="${s.xamlKey}">${s.px}</sys:Double>  <!-- ${esc(s.axis)} · ${esc(s.usage || '')} -->`);

push('');
push('');
// ── 모서리: CornerRadius 와 Double 두 형태.
//    Border.CornerRadius 에 바로 쓰려면 CornerRadius 가 필요하고,
//    계산(예: 탭 상단만 둥글게)에는 Double 이 필요합니다.
//    ⚠ RADIUS 토큰에는 xamlKey 가 진작 붙어 있었는데 **생성기가 내지 않아** 산출 0 이었습니다
//      (선언만 있고 강제되지 않는 패턴). 그 사이 WPF 쪽은 모서리를 손으로 적어야 했습니다.
const radiusRows = RADIUS.filter((r) => r.xamlKey);
push(`    <!-- Radius (${radiusRows.length}) — CornerRadius + Double. px = DIP 1:1 -->`);
for (const r of radiusRows) push(`    <CornerRadius x:Key="${r.xamlKey}">${r.px}</CornerRadius>  <!-- ${esc(r.usage || '')} -->`);
push('');
for (const r of radiusRows) push(`    <sys:Double x:Key="${r.xamlKey}.Value">${r.px}</sys:Double>`);
// pill(full) — 처음에 "WPF 는 클램프가 없어 큰 값이 깨진다" 고 적고 이식 불가로 뺐는데 **틀렸습니다.**
//    WPF `Border` 는 반지름이 변의 절반을 넘으면 네 모서리를 **비례 축소**해 정상적인 알약으로 그립니다
//    (CSS 의 스케일 다운과 같은 처리). 깨지는 것은 Border 가 아니라 RectangleGeometry 를 직접 만들 때입니다.
//    그래서 CSS 와 같은 9999 를 그대로 냅니다 — 높이가 바뀌어도 따라옵니다.
//    ⚠ 다만 `Shape`(Rectangle.RadiusX/Y)·직접 만든 Geometry 에는 이 보정이 없습니다. 알약이 필요하면 Border 를 쓰세요.
for (const r of RADIUS.filter((x) => !x.xamlKey)) {
  push(`    <CornerRadius x:Key="Pintel.Radius.Full">${r.px}</CornerRadius>  <!-- ${esc(r.usage || '')} · Border 가 변의 절반으로 비례 축소합니다 -->`);
  push(`    <sys:Double x:Key="Pintel.Radius.Full.Value">${r.px}</sys:Double>`);
}
push('');
push('    <!-- State — 상호작용 상태. 포커스 링은 WPF FocusVisualStyle 이 따로 있어 두께만 냅니다 -->');
push(`    <sys:Double x:Key="Pintel.State.FocusWidth">${parseFloat(STATE.focusWidth)}</sys:Double>`);
// Thickness 형태 — **Double 을 BorderThickness 에 넣으면 WPF 가 로드 시점에 죽습니다.**
//   {StaticResource} 는 값을 그대로 넘기고 TypeConverter 는 문자열에만 도는데, BorderThickness 는
//   Thickness 라 Double 을 받지 못합니다("'3' is not a valid value"). Space 가 이미 `.All` 로
//   같은 짝을 내고 있어 그 방식을 따릅니다.
//   ⚠ 컴파일이 안 잡고 화면을 띄우는 순간 터지는 종류이고, 제품이 아직 이 딕셔너리를 병합하지
//     않아 그 예외조차 아무도 못 봅니다 — 정적으로 내지 않으면 영영 안 보입니다.
push(`    <Thickness x:Key="Pintel.State.FocusWidth.All">${parseFloat(STATE.focusWidth)}</Thickness>`);
push(`    <sys:Double x:Key="Pintel.State.DisabledOpacity">${STATE.disabledOpacity}</sys:Double>`);
push(`    <sys:Double x:Key="Pintel.State.PressedShift">${parseFloat(STATE.pressedShift)}</sys:Double>`);
// 상태의 **색** 3종 — 두께·불투명도만 내고 색은 빠져 있었습니다(rgba 라 변환기가 null 을 돌려줬습니다).
//   focus 링·hover 오버레이·선택 틴트는 WPF 쪽에서도 그대로 필요합니다.
for (const [k, v] of [['FocusColor', STATE.focusColor], ['HoverOverlay', STATE.hoverOverlay], ['PressedOverlay', STATE.pressedOverlay], ['SelectedTint', STATE.selectedTint]]) {
  const c = toXamlColor(v);
  if (!c) { notPortable.push({ key: `Pintel.State.${k}`, why: '색 형식이 아님', value: String(v) }); continue; }
  push(`    <Color x:Key="Pintel.State.${k}.Color">${c}</Color>  <!-- ${esc(v)} -->`);
  push(`    <SolidColorBrush x:Key="Pintel.State.${k}" Color="{StaticResource Pintel.State.${k}.Color}"/>`);
}
push(`    <sys:Double x:Key="Pintel.State.FocusAlpha">${STATE.focusAlpha}</sys:Double>  <!-- variant 를 가진 공용은 자기 색 × 이 알파로 링을 만듭니다 -->`);
push('');
push('    <!-- Layout — 제품 셸 영역 높이. 프레임(aspect-ratio)은 WPF 대응이 없어 내지 않습니다 -->');
push(`    <sys:Double x:Key="Pintel.Layout.TitleBar">${LAYOUT.shell.titleBar}</sys:Double>`);
push(`    <sys:Double x:Key="Pintel.Layout.TabBar">${LAYOUT.shell.tabBar}</sys:Double>`);
push(`    <sys:Double x:Key="Pintel.Layout.ToolBar">${LAYOUT.shell.toolBar}</sys:Double>`);
push(`    <sys:Double x:Key="Pintel.Layout.DesignWidth">${LAYOUT.designWidth}</sys:Double>`);
push(`    <sys:Double x:Key="Pintel.Layout.DesignHeight">${LAYOUT.designHeight}</sys:Double>`);

push(`    <!-- Control height (${CONTROL_HEIGHT.length}) — 누를 수 있는 것의 높이 축. 공용 Button 의 size 축과 같은 값 -->`);
for (const c of CONTROL_HEIGHT) push(`    <sys:Double x:Key="${c.xamlKey}">${c.px}</sys:Double>  <!-- ${esc(c.usage || '')} -->`);
push('');

// ── z-index (Panel.ZIndex 는 Int32)
push(`    <!-- Layer (Panel.ZIndex, ${Object.keys(Z).length}층) -->`);
for (const [k, v] of Object.entries(Z)) {
  const key = `Pintel.ZIndex.${k.charAt(0).toUpperCase()}${k.slice(1)}`;
  push(`    <sys:Int32 x:Key="${key}">${v}</sys:Int32>`);
}
push('');

// ── 모션 — Duration(TimeSpan) + KeySpline(가속 곡선)
//    CSS cubic-bezier(x1,y1,x2,y2) 의 두 제어점이 WPF KeySpline 의 ControlPoint1/2 와 그대로 대응한다
//    (양쪽 다 시작점 0,0 · 끝점 1,1 이 암묵). 그래서 곡선은 근사가 아니라 동일하다.
push(`    <!-- Motion — Duration ${MOTION_DURATION.length} · Easing ${MOTION_EASING.length} (KeySpline) -->`);
for (const d0 of MOTION_DURATION) {
  const sec = (d0.ms / 1000).toFixed(3).replace(/0+$/, '').replace(/\.$/, '');
  push(`    <Duration x:Key="${d0.xamlKey}">0:0:${sec}</Duration>  <!-- ${d0.ms}ms — ${esc(d0.role)} -->`);
}
push('');
for (const e of MOTION_EASING) {
  push(`    <KeySpline x:Key="${e.xamlKey}">${e.spline}</KeySpline>  <!-- ${esc(e.value)} — ${esc(e.role)} -->`);
}
push('');
push('    <!-- ※ CSS transition 축약형에 해당하는 개념은 WPF 에 없습니다. 위 값을 Storyboard 의');
push('         SplineDoubleKeyFrame(KeySpline) · Duration 에 넣어 쓰세요. -->');
push('');

// ── 이식 불가 목록을 파일에도 남긴다(없는 걸 있는 것처럼 두지 않기 위해)
if (notPortable.length) {
  push(`    <!-- ── 생성하지 않은 항목 ${notPortable.length}건 (WPF 에 대응 개념이 없어 그대로 옮길 수 없음) —`);
  for (const n of notPortable) push(`         ${n.key}: ${esc(n.why)} — 값 ${esc(n.value)}`);
  push('    -->');
  push('');
}
push('</ResourceDictionary>');

const xml = `${lines.join('\n')}\n`;

/**
 * 마지막 관문 — **같은 `x:Key` 가 두 번 나오면 여기서 멈춥니다.**
 *   WPF 는 중복 키를 만나면 그 `ResourceDictionary` 를 **통째로** 못 읽습니다. 키 하나가 아니라
 *   전부가 사라지고, `{StaticResource Pintel.*}` 를 쓰는 화면은 띄우는 순간 죽습니다.
 *   ⚠ 정적으로 보지 않으면 **영영 안 보이는** 종류입니다 — 제품이 아직 이 딕셔너리를 병합하지
 *     않아 그 예외조차 아무도 못 봅니다(실제로 Size.Body1 · Body2 · Label1 셋이 중복인 채였습니다).
 *   ⚠ 위쪽 루프에서 이미 걸러도 이 검사를 지우지 마세요 — 막는 자리는 **내보내는 문자열**이어야
 *     새로 추가되는 축에도 자동으로 걸립니다.
 */
const emitted = [...xml.matchAll(/x:Key="([^"]+)"/g)].map((m) => m[1]);
const dupes = [...new Set(emitted.filter((k, i) => emitted.indexOf(k) !== i))];
if (dupes.length) {
  console.error(`[gen-xaml-tokens] ❌ 중복 x:Key ${dupes.length}건 — WPF 가 딕셔너리를 통째로 못 읽습니다: ${dupes.join(', ')}`);
  process.exit(1);
}

const js = `/* 자동 생성 파일 — 직접 수정 금지. 'node mcp/gen-xaml-tokens.mjs' 로 재생성됩니다. */
/* xaml/PintelTokens.generated.xaml 과 같은 내용. MCP가 Cloudflare Worker(파일 시스템 없음)에서도
   읽을 수 있도록 모듈로 냅니다 — 런타임 readFileSync 는 배포 환경에서 동작하지 않습니다. */
export const XAML_TOKENS = ${JSON.stringify(xml)};
`;

if (checkOnly) {
  const stale = [];
  for (const [rel, want] of [[OUT, xml], [OUT_JS, js]]) {
    const p = join(root, rel);
    if (!existsSync(p)) { stale.push(`${rel} 없음`); continue; }
    if (readFileSync(p, 'utf8').replace(/\r\n/g, '\n') !== want) stale.push(`${rel} 낡음`);
  }
  if (stale.length) {
    console.error(`[gen-xaml-tokens] ❌ ${stale.join(' · ')} — node mcp/gen-xaml-tokens.mjs 로 재생성하세요.`);
    process.exit(1);
  }
  console.log(`[gen-xaml-tokens] ✅ ${OUT} · ${OUT_JS} 최신`);
  process.exit(0);
}

mkdirSync(join(root, 'xaml'), { recursive: true });
writeFileSync(join(root, OUT), xml, 'utf8');
writeFileSync(join(root, OUT_JS), js, 'utf8');

const colorCount = (xml.match(/<SolidColorBrush /g) || []).length;
console.log(`[gen-xaml-tokens] ✅ ${OUT} 생성`);
console.log(`  색 ${colorCount} · 타이포 ${TYPOGRAPHY.length}×2(Size·Line) · 굵기 ${WEIGHTS.length} · 간격 ${SPACING.length}×2(Double·Thickness) + 의미 ${SPACING_SEMANTIC.length} · 모서리 ${RADIUS.length}×2(CornerRadius·Double) · 컨트롤높이 ${CONTROL_HEIGHT.length} · 레이아웃 5 · 상태 4+색3 · 레이어 ${Object.keys(Z).length} · 모션 ${MOTION_DURATION.length}+${MOTION_EASING.length} · 아이콘 ${Object.keys(ICON_PATHS).length} · 버튼 ${Object.keys(BUTTON_VARIANT).length}×5+패딩 ${Object.keys(BUTTON_SIZE).length}`);
if (notPortable.length) {
  console.log(`  ⚠️  이식 불가 ${notPortable.length}건은 생성하지 않았습니다(파일 하단 주석에 목록):`);
  const byWhy = notPortable.reduce((m, n) => { m[n.why] = (m[n.why] || 0) + 1; return m; }, {});
  for (const [why, n] of Object.entries(byWhy)) console.log(`      · ${why} — ${n}건`);
}
