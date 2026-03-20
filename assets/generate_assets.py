#!/usr/bin/env python3
"""
SVG → PNG 変換スクリプト
使用方法: python3 generate_assets.py

必要なライブラリ:
  pip install cairosvg
  または
  brew install librsvg && rsvg-convert (macOS)
"""

import subprocess
import os

ASSETS_DIR = os.path.dirname(os.path.abspath(__file__))

CONVERSIONS = [
    # (input_svg, output_png, width, height)
    ("icon.svg",         "icon.png",          1024, 1024),
    ("icon.svg",         "adaptive-icon.png",  1024, 1024),
    ("splash.svg",       "splash.png",         1284, 2778),
]

def convert_with_cairosvg(src, dst, w, h):
    import cairosvg
    src_path = os.path.join(ASSETS_DIR, src)
    dst_path = os.path.join(ASSETS_DIR, dst)
    cairosvg.svg2png(url=src_path, write_to=dst_path, output_width=w, output_height=h)
    print(f"✅ {dst} ({w}x{h})")

def convert_with_rsvg(src, dst, w, h):
    src_path = os.path.join(ASSETS_DIR, src)
    dst_path = os.path.join(ASSETS_DIR, dst)
    cmd = ["rsvg-convert", "-w", str(w), "-h", str(h), "-o", dst_path, src_path]
    result = subprocess.run(cmd, capture_output=True)
    if result.returncode == 0:
        print(f"✅ {dst} ({w}x{h})")
    else:
        print(f"❌ {dst}: {result.stderr.decode()}")

if __name__ == "__main__":
    # Try cairosvg first, then rsvg-convert
    try:
        import cairosvg
        for src, dst, w, h in CONVERSIONS:
            convert_with_cairosvg(src, dst, w, h)
    except ImportError:
        print("cairosvg not found, trying rsvg-convert...")
        for src, dst, w, h in CONVERSIONS:
            convert_with_rsvg(src, dst, w, h)
    print("\nAssets generated! Run 'eas build' to build the app.")
