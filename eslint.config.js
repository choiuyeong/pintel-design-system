import js from '@eslint/js';
import pintelTokens from './eslint-rules/pintel-tokens.js';

const LANG = {
  ecmaVersion: 'latest',
  sourceType: 'module',
  parserOptions: { ecmaFeatures: { jsx: true } },
};

// 팔레트를 "설명·표시"하는 문서 표면 — hex 리터럴이 정당하므로 prefer-color-token 제외.
//  (tokens.js가 팔레트 "정의처"라 제외되는 것과 같은 원리)
const DOC_SURFACES = [
  'src/data/tokens.js',
  'src/data/templates-code.js', // 자동 생성물(원본 Library.jsx가 이미 린트됨)
  'src/data/xaml-tokens.js',    // 자동 생성물(토큰 → XAML 문자열. 정의처는 tokens.js)
  'src/data/components.js',      // 컴포넌트 문서 데이터(색 설명 산문)
  'src/data/templates.js',      // 화면 문서 데이터(설명 산문)
  'src/components/ComponentDoc.jsx', // 문서 렌더러(색상 견본·토큰 표 표시)
  'src/data/docs-chunks.js',    // 자동 생성물(DESIGN.md·docs/*.md 산문 — 원본은 문서이고 린트 대상이 아닙니다)
];

/**
 * 브라우저 전역 — `no-undef` 를 켜려면 «무엇이 원래 있는 이름인가»를 알려 줘야 합니다.
 *   `globals` 패키지를 받지 않고 **실제로 쓰는 것만** 적습니다: 의존성을 하나 더 들이는 것보다
 *   이 목록이 짧고, 여기 없는 이름이 걸리면 그때 «정말 쓰는 게 맞나»를 한 번 보게 됩니다.
 *   ⚠ 늘릴 때는 **실제로 코드에 있는 것만** 넣으세요. 통째로 부어 넣으면 이 규칙이 잡을 것이 사라집니다.
 */
const BROWSER = {
  window: 'readonly',
  document: 'readonly',
  console: 'readonly',
  navigator: 'readonly',
  alert: 'readonly',
  getComputedStyle: 'readonly',
  setTimeout: 'readonly',
  clearTimeout: 'readonly',
  setInterval: 'readonly',
  clearInterval: 'readonly',
  requestAnimationFrame: 'readonly',
  cancelAnimationFrame: 'readonly',
  performance: 'readonly',
  URL: 'readonly',
  Blob: 'readonly',
  Image: 'readonly',
  XMLSerializer: 'readonly',
  ResizeObserver: 'readonly',
  fetch: 'readonly',   // 지식 검색 사람 판정 — 개발 서버 /__rag-feedback 읽기·쓰기(RagPipeline.jsx, 2026-10-08)
  WebGLRenderingContext: 'readonly',
  WebGL2RenderingContext: 'readonly',
};

export default [
  {
    ignores: ['dist/**', 'node_modules/**', 'wpf/**', 'hermes-agent/**', 'functions/**'],
  },
  {
    /**
     * ── `no-undef` — **정의도 없는 이름을 쓰는 것**을 잡습니다 (2026-09-17 · 오너 승인).
     *   ⚠ 이 구멍으로 **한 세션에 세 번** 당했습니다: 이름을 바꾸고 한 자리를 빼먹었고(`P0`),
     *     import 를 빠뜨렸고(`T`), 함수를 부르면서 정의를 안 넣었습니다(`withForest`).
     *     셋 다 **lint 는 통과하고 브라우저에서만 죽습니다** — 없는 토큰이 `undefined` 스프레드로
     *     조용히 사라지던 것과 같은 종류의 실패이고, 그래서 이 레포가 `check:refs` 를 만든 이유와 같습니다.
     *   ⚠ 정적으로 못 보는 것은 여전히 못 봅니다(동적 이름·문자열 참조). 이건 **철자와 누락**만 잡습니다.
     */
    files: ['src/**/*.{js,jsx}'],
    languageOptions: { ...LANG, globals: BROWSER },
    rules: { 'no-undef': 'error' },
  },
  {
    // 폐기 Primary 값은 문서·프로덕션 어디서도 금지(팔레트 정의처만 제외)
    files: ['src/**/*.{js,jsx}'],
    // docs-chunks.js 는 「폐기값 #1751D9… 금지」처럼 폐기값을 **금지로 이름 부르는** 문서 산문을 싣습니다(생성물).
    ignores: ['src/data/tokens.js', 'src/data/docs-chunks.js'],
    languageOptions: LANG,
    plugins: { pintel: pintelTokens },
    rules: { 'pintel/no-deprecated-primary': 'error' },
  },
  {
    // 시맨틱 색 토큰 유도는 실제 스타일 코드에만 적용(문서 표면 제외)
    files: ['src/**/*.{js,jsx}'],
    ignores: DOC_SURFACES,
    languageOptions: LANG,
    plugins: { pintel: pintelTokens },
    rules: { 'pintel/prefer-color-token': 'warn' },
  },
];
