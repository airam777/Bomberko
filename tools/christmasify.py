#!/usr/bin/env python3
"""Apply a small, reversible winter skin to the original Bomberko SWF exports."""
from pathlib import Path
import sys

SHAPES = Path(sys.argv[1] if len(sys.argv) > 1 else "swf-inspection/shapes")


def append_svg(shape_id: int, fragment: str) -> None:
    path = SHAPES / f"{shape_id}.svg"
    if not path.exists():
        raise SystemExit(f"Missing exported shape: {path}")
    svg = path.read_text(encoding="utf-8")
    if "BOMBERKO_WINTER_SKIN" in svg:
        return
    svg = svg.replace("</svg>", f"<!-- BOMBERKO_WINTER_SKIN -->\\n{fragment}\\n</svg>")
    path.write_text(svg, encoding="utf-8")


# Santa hats on every animation pose of both player characters.
santa_hat = """
  <path d="M 7.0 12.0 C 8.0 5.5 14.0 1.0 20.0 1.2 C 24.5 1.2 28.5 4.5 30.0 9.0 L 27.5 13.0 C 20.0 11.0 14.0 11.0 7.0 14.0 Z" fill="#c62828" stroke="#8f1515" stroke-width="0.8"/>
  <path d="M 6.5 11.8 Q 18 8.5 30 9.3 L 30.5 13.2 Q 18 12 7 15 Z" fill="#fffdf5" stroke="#d7e2e8" stroke-width="0.6"/>
  <circle cx="20" cy="1.8" r="2.7" fill="#fffdf5" stroke="#d7e2e8" stroke-width="0.6"/>
"""
for shape_id in list(range(58, 81)) + list(range(101, 123)):
    append_svg(shape_id, santa_hat)

# Snow-covered block, trees and bushes.
append_svg(42, """
  <path d="M 0 8 C 7 3 12 7 18 3 C 24 1 31 5 36 2 C 43 0 49 4 54 7 L 54 14 C 45 12 39 15 32 12 C 24 16 17 12 10 14 L 0 13 Z" fill="#f8fcff" stroke="#d6edf7" stroke-width="1"/>
  <path d="M 12 13 L 14 19 L 17 13 M 36 12 L 38 18 L 41 12" fill="#e7f5fb" stroke="#d6edf7" stroke-width="0.6"/>
""")
append_svg(44, """
  <path d="M 8 32 L 18 17 L 28 31 Q 18 27 8 32 Z M 31 24 L 43 6 L 56 24 Q 44 19 31 24 Z M 51 54 L 62 37 L 74 53 Q 63 49 51 54 Z" fill="#f8fcff" stroke="#d6edf7" stroke-width="0.8"/>
""")
append_svg(46, """
  <path d="M 4 40 L 13 27 L 22 40 Q 13 36 4 40 Z M 29 28 L 40 11 L 51 28 Q 40 24 29 28 Z M 55 47 L 64 32 L 74 47 Q 64 43 55 47 Z M 76 29 L 86 13 L 97 29 Q 86 25 76 29 Z" fill="#f8fcff" stroke="#d6edf7" stroke-width="0.8"/>
""")
append_svg(49, """
  <path d="M 4 15 C 9 8 15 11 20 6 C 26 1 33 6 37 10 C 43 6 49 10 52 16 C 45 14 39 18 33 15 C 26 19 18 15 12 18 L 4 18 Z" fill="#f8fcff" stroke="#d6edf7" stroke-width="1"/>
  <path d="M 17 16 L 19 22 L 22 17 M 38 16 L 40 21 L 43 16" fill="#e7f5fb"/>
""")

# Icy playfield and dark-teal border.
for shape_id in (17, 41, 163):
    path = SHAPES / f"{shape_id}.svg"
    if path.exists():
        svg = path.read_text(encoding="utf-8").replace("#9ba376", "#d6edf2")
        if shape_id == 41:
            svg = (svg.replace("#353535", "#1f3e4b")
                      .replace("#3a3a3a", "#345866")
                      .replace("#5c5c5c", "#6d8993"))
        path.write_text(svg, encoding="utf-8")

# Evergreen menu buttons.
for shape_id in (24, 132, 136):
    path = SHAPES / f"{shape_id}.svg"
    if path.exists():
        path.write_text(path.read_text(encoding="utf-8").replace("#ff0000", "#17654c"),
                        encoding="utf-8")

print("Winter graphics applied: Santa hats, snow-covered obstacles, icy playfield and evergreen menu buttons.")
