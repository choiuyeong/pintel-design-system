#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
변경 요약 덱(.pptx) 생성기 — PINTEL 디자인 시스템.

공용 팔레트로 테마된 16:9 덱을 JSON 스펙에서 만든다. 스크린샷(Before/After·단일)을
슬라이드에 배치하고, 요약/영향/검증 불릿을 넣는다. 스킬 `change-deck`이 호출한다.

실행: <hermes venv python> scripts/gen_change_deck.py <spec.json> [out.pptx]
  - out.pptx 생략 시 spec의 out 필드 또는 docs/decks/<slug>-<date>.pptx.
  - 이미지 경로는 spec 파일 기준 상대 또는 절대. 없는 이미지는 자리표시 박스로 대체(경고 출력).

스펙(JSON) 예:
{
  "title": "이벤트 배지 공용 승격",
  "subtitle": "선별관제 팔레트 · MCP 공용화",
  "date": "2026-08-07",
  "scope": "src/ds/EventBadge.jsx · Library 3화면 · mcp/tools.mjs",
  "author": "우영 에이전트",
  "out": "docs/decks/event-badge-2026-08-07.pptx",
  "slides": [
    {"type": "summary", "title": "변경 요약",
     "bullets": ["EventBadge를 ds 공용으로 승격", "선별관제 severity 팔레트 확대 적용"]},
    {"type": "beforeafter", "title": "선별관제 배지",
     "before": "shots/before.png", "after": "shots/after.png",
     "caption": "임의 색 → 공용 팔레트(위험 #F0436A / 경고 #C9847A / 주의 #F5EFE0)"},
    {"type": "image", "title": "MCP get_component 공용",
     "image": "shots/mcp.png", "caption": "derivedProps + whenToUse 노출"},
    {"type": "bullets", "title": "영향 범위 · 검증",
     "bullets": ["where_used: 3화면", "check:all 통과 · 대비 4.5:1 이상", "렌더 200 확인"]}
  ]
}
"""
import json
import os
import sys

from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE
from PIL import Image

# ── 공용 팔레트 (src/data/tokens.js) ───────────────────────────────
PRIMARY        = RGBColor(0x00, 0x66, 0xFF)   # T.primary
PRIMARY_STRONG = RGBColor(0x33, 0x85, 0xFF)   # T.primaryStrong
POSITIVE       = RGBColor(0x1E, 0xD4, 0x5A)
CAUTIONARY     = RGBColor(0xFF, 0xA9, 0x38)
ERROR          = RGBColor(0xFF, 0x63, 0x63)
BG_DEEP        = RGBColor(0x0F, 0x0F, 0x12)   # 표지 배경
BG_CARD        = RGBColor(0x16, 0x16, 0x1A)   # 본문 배경
PANEL          = RGBColor(0x1E, 0x1E, 0x24)   # 이미지 패널/자리표시
BORDER         = RGBColor(0x2A, 0x2A, 0x30)
INK            = RGBColor(0xF3, 0xF4, 0xF6)   # 본문 텍스트
INK_DIM        = RGBColor(0x8A, 0x8A, 0x92)   # 캡션/메타

FONT = "Malgun Gothic"  # Windows 기본 한글 폰트

# 16:9
EMU_W, EMU_H = Inches(13.333), Inches(7.5)


def _solid(shape, color):
    shape.fill.solid()
    shape.fill.fore_color.rgb = color
    shape.line.fill.background()


def _bg(slide, color):
    r = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, EMU_W, EMU_H)
    _solid(r, color)
    slide.shapes._spTree.remove(r._element)
    slide.shapes._spTree.insert(2, r._element)
    return r


def _text(slide, left, top, width, height, runs, *, size, color, bold=False,
          align=PP_ALIGN.LEFT, anchor=MSO_ANCHOR.TOP, line_spacing=1.15):
    """runs: 문자열 또는 [(text, {overrides})...]."""
    tb = slide.shapes.add_textbox(left, top, width, height)
    tf = tb.text_frame
    tf.word_wrap = True
    tf.vertical_anchor = anchor
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
    if isinstance(runs, str):
        runs = [runs]
    first = True
    for item in runs:
        p = tf.paragraphs[0] if first else tf.add_paragraph()
        first = False
        p.alignment = align
        p.line_spacing = line_spacing
        segs = item if isinstance(item, list) else [(item, {})]
        for seg_text, ov in segs:
            r = p.add_run()
            r.text = seg_text
            f = r.font
            f.name = FONT
            f.size = Pt(ov.get("size", size))
            f.bold = ov.get("bold", bold)
            f.color.rgb = ov.get("color", color)
    return tb


def _accent_bar(slide, left, top, width=Inches(0.9), height=Pt(6), color=PRIMARY):
    bar = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, left, top, width, height)
    _solid(bar, color)
    return bar


def _fit(img_path, box_w, box_h):
    """box 안에 들어가는 (w,h) EMU를 종횡비 유지로 계산."""
    with Image.open(img_path) as im:
        iw, ih = im.size
    box_ratio = box_w / box_h
    img_ratio = iw / ih
    if img_ratio > box_ratio:
        w = box_w
        h = int(box_w / img_ratio)
    else:
        h = box_h
        w = int(box_h * img_ratio)
    return w, h


def _placeholder(slide, left, top, width, height, label):
    box = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, left, top, width, height)
    _solid(box, PANEL)
    box.line.color.rgb = BORDER
    box.line.width = Pt(1)
    _text(slide, left, top, width, height, "(스크린샷 없음)\n" + label,
          size=12, color=INK_DIM, align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.MIDDLE)


def _panel_image(slide, img_path, left, top, box_w, box_h, spec_dir, label=""):
    """패널(테두리) 위에 이미지를 종횡비 유지·중앙 배치. 없으면 자리표시."""
    panel = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, left, top, box_w, box_h)
    _solid(panel, PANEL)
    panel.line.color.rgb = BORDER
    panel.line.width = Pt(1)
    if not img_path:
        _placeholder(slide, left, top, box_w, box_h, label)
        return
    resolved = img_path if os.path.isabs(img_path) else os.path.join(spec_dir, img_path)
    if not os.path.exists(resolved):
        print("  ! 이미지 없음: %s" % resolved, file=sys.stderr)
        _placeholder(slide, left, top, box_w, box_h, os.path.basename(img_path))
        return
    pad = Inches(0.1)
    iw, ih = _fit(resolved, box_w - 2 * pad, box_h - 2 * pad)
    ix = left + (box_w - iw) // 2
    iy = top + (box_h - ih) // 2
    slide.shapes.add_picture(resolved, ix, iy, iw, ih)


# ── 슬라이드 종류 ──────────────────────────────────────────────────
MARGIN = Inches(0.7)
CONTENT_W = EMU_W - 2 * MARGIN


def slide_cover(prs, spec):
    s = prs.slides.add_slide(prs.slide_layouts[6])
    _bg(s, BG_DEEP)
    _accent_bar(s, MARGIN, Inches(2.35), width=Inches(1.2), height=Pt(8))
    _text(s, MARGIN, Inches(2.6), CONTENT_W, Inches(1.8),
          spec.get("title", "변경 요약"), size=40, color=INK, bold=True)
    if spec.get("subtitle"):
        _text(s, MARGIN, Inches(3.85), CONTENT_W, Inches(0.9),
              spec["subtitle"], size=19, color=PRIMARY_STRONG)
    meta = []
    if spec.get("date"):
        meta.append(("📅 " + spec["date"], {}))
    if spec.get("author"):
        meta.append(("   ·   " + spec["author"], {"color": INK_DIM}))
    if meta:
        _text(s, MARGIN, Inches(5.7), CONTENT_W, Inches(0.5),
              [meta], size=14, color=INK_DIM)
    if spec.get("scope"):
        _text(s, MARGIN, Inches(6.15), CONTENT_W, Inches(0.9),
              [[("변경 범위  ", {"color": INK_DIM, "bold": True}),
                (spec["scope"], {"color": INK})]], size=13, color=INK)
    _text(s, MARGIN, Inches(0.55), CONTENT_W, Inches(0.4),
          "PINTEL 디자인 시스템 · 변경 요약 덱", size=12, color=INK_DIM)
    return s


def _header(s, title):
    _bg(s, BG_CARD)
    _accent_bar(s, MARGIN, Inches(0.62))
    _text(s, MARGIN, Inches(0.72), CONTENT_W, Inches(0.7),
          title, size=24, color=INK, bold=True)


def slide_bullets(prs, spec):
    s = prs.slides.add_slide(prs.slide_layouts[6])
    _header(s, spec.get("title", ""))
    runs = [[("•  ", {"color": PRIMARY_STRONG, "bold": True}), (b, {})]
            for b in spec.get("bullets", [])]
    _text(s, MARGIN, Inches(1.7), CONTENT_W, Inches(5.2),
          runs or ["(내용 없음)"], size=17, color=INK, line_spacing=1.5)
    return s


def slide_image(prs, spec, spec_dir):
    s = prs.slides.add_slide(prs.slide_layouts[6])
    _header(s, spec.get("title", ""))
    cap = spec.get("caption", "")
    box_top = Inches(1.65)
    box_h = Inches(4.85) if cap else Inches(5.25)
    _panel_image(s, spec.get("image"), MARGIN, box_top, CONTENT_W, box_h, spec_dir,
                 label=spec.get("title", ""))
    if cap:
        _text(s, MARGIN, box_top + box_h + Inches(0.12), CONTENT_W, Inches(0.5),
              cap, size=13, color=INK_DIM, align=PP_ALIGN.CENTER)
    return s


def slide_beforeafter(prs, spec, spec_dir):
    s = prs.slides.add_slide(prs.slide_layouts[6])
    _header(s, spec.get("title", ""))
    gap = Inches(0.4)
    col_w = (CONTENT_W - gap) // 2
    box_top = Inches(2.05)
    cap = spec.get("caption", "")
    box_h = Inches(4.0) if cap else Inches(4.4)
    # 라벨
    _text(s, MARGIN, Inches(1.65), col_w, Inches(0.4),
          [[("BEFORE", {"color": INK_DIM, "bold": True})]], size=13, color=INK_DIM)
    _text(s, MARGIN + col_w + gap, Inches(1.65), col_w, Inches(0.4),
          [[("AFTER", {"color": PRIMARY_STRONG, "bold": True})]], size=13, color=PRIMARY_STRONG)
    _panel_image(s, spec.get("before"), MARGIN, box_top, col_w, box_h, spec_dir, "before")
    _panel_image(s, spec.get("after"), MARGIN + col_w + gap, box_top, col_w, box_h, spec_dir, "after")
    if cap:
        _text(s, MARGIN, box_top + box_h + Inches(0.15), CONTENT_W, Inches(0.6),
              cap, size=13, color=INK_DIM, align=PP_ALIGN.CENTER)
    return s


BUILDERS = {
    "summary": lambda prs, sp, d: slide_bullets(prs, sp),
    "bullets": lambda prs, sp, d: slide_bullets(prs, sp),
    "image": slide_image,
    "beforeafter": slide_beforeafter,
}


def build(spec_path, out_path=None):
    spec_dir = os.path.dirname(os.path.abspath(spec_path))
    with open(spec_path, "r", encoding="utf-8") as f:
        spec = json.load(f)

    prs = Presentation()
    prs.slide_width = EMU_W
    prs.slide_height = EMU_H

    slide_cover(prs, spec)
    for sl in spec.get("slides", []):
        t = sl.get("type", "bullets")
        builder = BUILDERS.get(t)
        if not builder:
            print("  ! 알 수 없는 슬라이드 type: %s (건너뜀)" % t, file=sys.stderr)
            continue
        builder(prs, sl, spec_dir)

    if not out_path:
        out_path = spec.get("out")
    if not out_path:
        slug = "".join(c if c.isalnum() else "-" for c in spec.get("title", "deck")).strip("-").lower()
        out_path = os.path.join("docs", "decks", "%s-%s.pptx" % (slug or "deck", spec.get("date", "draft")))
    out_abs = out_path if os.path.isabs(out_path) else os.path.abspath(out_path)
    os.makedirs(os.path.dirname(out_abs), exist_ok=True)
    prs.save(out_abs)
    print("저장: %s (슬라이드 %d장)" % (out_abs, len(prs.slides._sldIdLst)))
    return out_abs


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print(__doc__)
        sys.exit(1)
    build(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None)
