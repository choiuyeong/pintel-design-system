"""라이트 지도 캡처 → 다크 지도 그림(GIS 눕혀 보기 시안 「지도: 거리 지도」 · public/maps/gis-tilt-street.jpg).

    python -I -X utf8 scripts/bake-map-dark.py <라이트 캡처.png> public/maps/gis-tilt-street.jpg --crop-left 20

색은 제품이 라이트 타일을 다크로 바꾸는 행렬 하나만 씁니다 — 이 스크립트에 숫자를 적지 않고
src/components/Library.jsx 의 GIS_TILE_DARK 문자열을 읽습니다(행렬이 두 벌이 되면 한쪽이 말없이 낡음 · 코치 K-137).
GIS_TILE_DARK 가 바뀌면 이 스크립트를 다시 돌려 그림을 다시 굽습니다.

굽는 이유: 실행 때 feColorMatrix 를 씌우면(GisTileLayer 처럼) 3.75 배 지도 면 전체에 필터가 걸려 끌기 · 확대마다
다시 그립니다. 행렬은 창 폭 · 눕힘에 따라 바뀌지 않는 값이라 구워도 한 폭에서만 맞는 일이 없습니다(DESIGN.md 「실행 값을 픽셀로 굽지 않습니다」의 예외 조건).
눕힘 · 원근은 굽지 않습니다(mapFlat — 면 안에 깔아 함께 눕힘).

필요: Pillow · numpy(레포 의존성 아님 — 이 레포의 다른 픽셀 실측과 같은 Python 환경).
원본 캡처는 레포에 두지 않습니다(사용 확인 전 · public/maps/README.md).
"""
import argparse
import re
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent


def tile_dark_matrix():
    src = (ROOT / 'src/components/Library.jsx').read_text(encoding='utf-8')
    m = re.search(r"const GIS_TILE_DARK = '([^']+)'", src)
    if not m:
        raise SystemExit('GIS_TILE_DARK 를 Library.jsx 에서 못 찾음')
    v = [float(x) for x in m.group(1).split()]
    if len(v) != 20:
        raise SystemExit(f'GIS_TILE_DARK 값이 20개가 아님({len(v)})')
    return np.array(v, dtype=np.float32).reshape(4, 5)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('src')
    ap.add_argument('out')
    ap.add_argument('--crop-left', type=int, default=0, help='왼쪽 끝을 잘라 냄(px · 캡처에 찍힌 지도 서비스 단추 자리)')
    ap.add_argument('--quality', type=int, default=90)
    a = ap.parse_args()

    im = Image.open(a.src).convert('RGBA')
    im = Image.alpha_composite(Image.new('RGBA', im.size, (255, 255, 255, 255)), im).convert('RGB')
    px = np.asarray(im).astype(np.float32) / 255
    if a.crop_left:
        px = px[:, a.crop_left:, :]
    M = tile_dark_matrix()
    rgba = np.concatenate([px, np.ones(px.shape[:2] + (1,), np.float32), np.ones(px.shape[:2] + (1,), np.float32)], -1)  # R G B A 1
    out = np.clip(rgba @ M[:3].T, 0, 1)  # feColorMatrix 의 R · G · B 줄(sRGB — GisTileLayer 의 colorInterpolationFilters="sRGB" 와 같음)
    Image.fromarray((out * 255 + 0.5).astype(np.uint8)).save(a.out, quality=a.quality, subsampling=0)
    print(f'{a.out} · {out.shape[1]} × {out.shape[0]} · 행렬 = Library.jsx GIS_TILE_DARK')


if __name__ == '__main__':
    main()
