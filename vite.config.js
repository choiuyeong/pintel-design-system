/**
 * Vite 설정 — 2026-10-08 전까지는 이 파일이 없었습니다(전부 기본값). 지금도 **기본값은 그대로** 두고
 * 개발 서버 전용 플러그인 하나만 더합니다: 지식 검색 사람 판정 저장(scripts/rag-feedback-store.mjs).
 * apply:'serve' 라 빌드(배포물)에는 아무 영향이 없습니다. 다른 옵션을 여기 늘리기 전에 빌드 결과를 비교하세요.
 */
import { fileURLToPath } from 'node:url';
import { dirname } from 'node:path';
import { ragFeedbackPlugin } from './scripts/rag-feedback-store.mjs';

const root = dirname(fileURLToPath(import.meta.url));

export default {
  plugins: [ragFeedbackPlugin(root)],
};
