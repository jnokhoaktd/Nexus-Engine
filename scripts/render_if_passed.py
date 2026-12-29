#!/usr/bin/env python3
"""
0-Token Strict-Gate Render Trigger (`scripts/render_if_passed.py`)
==================================================================
Kiểm tra `state/lab_status.json`:
  - Nếu `status == "PASSED"` (và khớp `code_sha256` mã nguồn hiện tại),
    tự động gọi `viz_studio/render_lab.py` lấy ma trận từ chính hàm người dùng viết
    để xuất 3D Dark Obsidian (`#05070D`, Plotly WebGL HTML + Matplotlib 300 DPI PNG)
    vào `outputs/lab_0X/`.
  - Nếu chưa PASS, chặn đứng với exit code 1 (Strict Quality Gate).
"""
from __future__ import annotations

import argparse
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[1]
if str(REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_ROOT))

from viz_studio.render_lab import RENDERER_REGISTRY, StrictGateError, render_lab, resolve_active_lab


def main() -> int:
    parser = argparse.ArgumentParser(description="Render 3D Dark Obsidian Lab visuals ONLY if verified PASSED.")
    parser.add_argument(
        "--lab",
        default=None,
        choices=tuple(RENDERER_REGISTRY),
        help="Lab ID to render (default: active lab)",
    )
    parser.add_argument(
        "--active",
        action="store_true",
        help="Render the currently active verified lab from state/lab_status.json",
    )
    args = parser.parse_args()
    target_lab = args.lab if (args.lab and not args.active) else resolve_active_lab()

    try:
        manifest = render_lab(target_lab)
    except StrictGateError as exc:
        print(f"[STRICT GATE BLOCKED] {exc}", file=sys.stderr)
        return 1

    print(f"[OK] Strict Gate PASSED -> 3D artifacts generated in outputs/{target_lab}/")
    print(f"     - Interactive WebGL HTML : {manifest['artifacts']['plotly_webgl_html']}")
    print(f"     - Publication 300 DPI PNG: {manifest['artifacts']['matplotlib_300dpi_png']}")
    print(f"     - Next Step              : Quay lại Orchestrator trả lời 3 câu hỏi Defense Gate (HUB)!")
    return 0


if __name__ == "__main__":
    sys.exit(main())
