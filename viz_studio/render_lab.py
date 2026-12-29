#!/usr/bin/env python3
"""
Nexus Engine — 3D Dark Obsidian Lab Renderer (Strict Quality Gate)
==================================================================
CHỈ được phép render biểu đồ 3D (Plotly WebGL HTML tương tác + Matplotlib 300 DPI PNG)
khi `state/lab_status.json` xác nhận code người dùng tự viết đã PASS kiểm định toán học
(`status == "PASSED"` và `code_sha256` khớp chính xác với mã nguồn hiện tại).

Theme: Enterprise Luxury Dark Obsidian (`#05070D`) + Champagne Brass (`#D4AF37`).
"""
from __future__ import annotations

import argparse
import hashlib
import importlib.util
import json
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, Tuple

import numpy as np

REPO_ROOT = Path(__file__).resolve().parents[1]
LABS_ROOT = REPO_ROOT / "research_labs"
STATUS_FILE = REPO_ROOT / "state" / "lab_status.json"
OUTPUTS_ROOT = REPO_ROOT / "outputs"

OBSIDIAN_BG = "#05070D"
OBSIDIAN_PANEL = "#0B101D"
OBSIDIAN_GRID = "#1D273B"
CHAMPAGNE_GOLD = "#D4AF37"
EMERALD_PROFIT = "#10B981"
CRIMSON_LOSS = "#EF4444"
TEXT_PRIMARY = "#F3F4F6"
TEXT_MUTED = "#9CA3AF"


class StrictGateError(RuntimeError):
    """Raised when attempting to render before passing mathematical verification."""


def compute_lab_code_sha256(lab_dir: Path) -> str:
    h = hashlib.sha256()
    for py_file in sorted(lab_dir.glob("*.py")):
        if py_file.name == "__init__.py":
            continue
        h.update(py_file.name.encode("utf-8"))
        h.update(b"\x00")
        h.update(py_file.read_bytes())
        h.update(b"\x00")
    return h.hexdigest()[:16]


def assert_strict_gate(lab_id: str) -> Dict[str, Any]:
    """Chặn tuyệt đối việc render nếu Lab chưa PASS hoặc mã nguồn đã bị sửa sau lần verify."""
    if not STATUS_FILE.exists():
        raise StrictGateError(
            f"Missing {STATUS_FILE.relative_to(REPO_ROOT)}. Run `python3 scripts/verify_lab.py --lab {lab_id}` first."
        )

    try:
        status_data = json.loads(STATUS_FILE.read_text(encoding="utf-8"))
    except json.JSONDecodeError as exc:
        raise StrictGateError(f"Corrupted state/lab_status.json: {exc}") from exc

    if status_data.get("lab_id") != lab_id:
        raise StrictGateError(
            f"Status file is for '{status_data.get('lab_id')}', not '{lab_id}'. Re-run verify_lab.py."
        )

    if status_data.get("status") != "PASSED" or not status_data.get("passed") or not status_data.get("render_allowed"):
        raise StrictGateError(
            f"Lab '{lab_id}' status is '{status_data.get('status')}' (failed: {status_data.get('failed_functions')}). "
            "Rendering is LOCKED until all math & zero-leakage checks PASS."
        )

    lab_dir = LABS_ROOT / lab_id
    current_sha = compute_lab_code_sha256(lab_dir)
    verified_sha = status_data.get("code_sha256")
    if current_sha != verified_sha:
        raise StrictGateError(
            f"Code hash mismatch (verified={verified_sha}, current={current_sha}). "
            f"Re-run `python3 scripts/verify_lab.py --lab {lab_id}` after editing code."
        )

    return status_data


def _load_module(module_name: str, file_path: Path) -> Any:
    spec = importlib.util.spec_from_file_location(module_name, str(file_path))
    if spec is None or spec.loader is None:
        raise ImportError(f"Cannot load {file_path}")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def _render_lab_01(lab_dir: Path, out_dir: Path, status_data: Dict[str, Any]) -> Dict[str, Any]:
    """Lấy ma trận 3D trực tiếp từ chính hàm người dùng viết ở Lab 1 và xuất HTML WebGL + PNG 300 DPI."""
    import matplotlib

    matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    from matplotlib.colors import LinearSegmentedColormap, TwoSlopeNorm
    import plotly.graph_objects as go

    mod_data = _load_module("user_lab01_data", lab_dir / "01_synthetic_data.py")
    mod_math = _load_module("user_lab01_math", lab_dir / "02_cm_tensor.py")

    # 1. Lấy dữ liệu & Tensor 3D từ CHÍNH hàm của người dùng
    ds = mod_data.generate_unit_economics_dataset(seed=42, n_skus=60, n_days=90)
    sku_cm = np.asarray(
        mod_math.compute_contribution_margin(
            ds["price"],
            ds["cogs"],
            ds["fee_rate"],
            ds["fixed_fee"],
            ds["mkt_cost"],
            ds["expected_return_rate"],
            ds["return_logistics_cost"],
        ),
        dtype=np.float64,
    )

    med_cogs = float(np.median(ds["cogs"]))
    med_fee_rate = float(np.median(ds["fee_rate"]))
    med_fixed_fee = float(np.median(ds["fixed_fee"]))
    med_mkt_cost = float(np.median(ds["mkt_cost"]))
    med_ret_cost = float(np.median(ds["return_logistics_cost"]))

    price_axis = np.linspace(150_000.0, 650_000.0, 64)
    return_axis = np.linspace(0.0, 0.40, 64)
    P_grid, R_grid, CM_grid = mod_math.build_cm_surface_tensor(
        price_axis=price_axis,
        return_rate_axis=return_axis,
        cogs=med_cogs,
        fee_rate=med_fee_rate,
        fixed_fee=med_fixed_fee,
        mkt_cost=med_mkt_cost,
        return_logistics_cost=med_ret_cost,
    )

    # Break-even ridge P_BE(r) computed via user's own analytical formula
    p_be_ridge = np.asarray(
        mod_math.compute_break_even_price(
            cogs=med_cogs,
            fee_rate=med_fee_rate,
            fixed_fee=med_fixed_fee,
            mkt_cost=med_mkt_cost,
            expected_return_rate=return_axis,
            return_logistics_cost=med_ret_cost,
        ),
        dtype=np.float64,
    )
    ridge_mask = (p_be_ridge >= price_axis[0]) & (p_be_ridge <= price_axis[-1])

    out_dir.mkdir(parents=True, exist_ok=True)
    html_path = out_dir / "cm_surface_3d.html"
    png_path = out_dir / "cm_surface_3d_300dpi.png"

    # 2. Render Plotly WebGL 3D Interactive HTML (Dark Obsidian #05070D)
    z_min, z_max = float(np.min(CM_grid)), float(np.max(CM_grid))
    zero_pos = float(np.clip((0.0 - z_min) / max(z_max - z_min, 1e-6), 0.05, 0.95))
    obsidian_colorscale = [
        [0.0, "#7F1D1D"],
        [max(0.01, zero_pos * 0.65), CRIMSON_LOSS],
        [zero_pos, CHAMPAGNE_GOLD],
        [min(0.99, zero_pos + (1.0 - zero_pos) * 0.45), EMERALD_PROFIT],
        [1.0, "#34D399"],
    ]

    fig = go.Figure()
    fig.add_trace(
        go.Surface(
            x=P_grid / 1_000.0,
            y=R_grid * 100.0,
            z=CM_grid / 1_000.0,
            colorscale=obsidian_colorscale,
            opacity=0.92,
            name="CM(P, r) Surface",
            colorbar=dict(
                title=dict(text="CM (k VNĐ)", font=dict(color=CHAMPAGNE_GOLD)),
                tickfont=dict(color=TEXT_PRIMARY),
                bgcolor=OBSIDIAN_PANEL,
                bordercolor=OBSIDIAN_GRID,
            ),
            contours=dict(
                z=dict(show=True, usecolormap=False, color=CHAMPAGNE_GOLD, width=2, project_z=True),
            ),
            hovertemplate=(
                "Price: %{x:.1f}k VNĐ<br>"
                "Return Rate: %{y:.1f}%<br>"
                "CM_i: %{z:.1f}k VNĐ<extra></extra>"
            ),
        )
    )

    # Break-even ridge (CM = 0)
    if np.any(ridge_mask):
        fig.add_trace(
            go.Scatter3d(
                x=p_be_ridge[ridge_mask] / 1_000.0,
                y=return_axis[ridge_mask] * 100.0,
                z=np.zeros(int(np.sum(ridge_mask))),
                mode="lines",
                line=dict(color=CHAMPAGNE_GOLD, width=7),
                name="Break-Even Ridge (CM = 0)",
            )
        )

    # Synthetic SKU scatter overlay
    sku_colors = [EMERALD_PROFIT if v >= 0.0 else CRIMSON_LOSS for v in sku_cm]
    fig.add_trace(
        go.Scatter3d(
            x=ds["price"] / 1_000.0,
            y=ds["expected_return_rate"] * 100.0,
            z=sku_cm / 1_000.0,
            mode="markers",
            marker=dict(size=4.5, color=sku_colors, line=dict(color="#FFFFFF", width=0.5)),
            name="Synthetic SKUs (User Data)",
            hovertemplate="SKU Price: %{x:.1f}k<br>Return: %{y:.1f}%<br>CM: %{z:.1f}k VNĐ<extra></extra>",
        )
    )

    fig.update_layout(
        title=dict(
            text="Nexus Engine Lab 01 — 3D Contribution Margin Surface CM(P, r) [Dark Obsidian]",
            font=dict(color=CHAMPAGNE_GOLD, size=18, family="Inter, Segoe UI, sans-serif"),
            x=0.5,
        ),
        paper_bgcolor=OBSIDIAN_BG,
        plot_bgcolor=OBSIDIAN_BG,
        font=dict(color=TEXT_PRIMARY),
        legend=dict(bgcolor=OBSIDIAN_PANEL, bordercolor=OBSIDIAN_GRID, borderwidth=1),
        scene=dict(
            bgcolor=OBSIDIAN_BG,
            xaxis=dict(title="Price P (k VNĐ)", backgroundcolor=OBSIDIAN_BG, gridcolor=OBSIDIAN_GRID, color=TEXT_PRIMARY),
            yaxis=dict(title="Return Rate r (%)", backgroundcolor=OBSIDIAN_BG, gridcolor=OBSIDIAN_GRID, color=TEXT_PRIMARY),
            zaxis=dict(title="CM_i (k VNĐ)", backgroundcolor=OBSIDIAN_BG, gridcolor=OBSIDIAN_GRID, color=TEXT_PRIMARY),
            camera=dict(eye=dict(x=1.55, y=-1.55, z=0.85)),
        ),
        margin=dict(l=10, r=10, t=60, b=10),
    )
    fig.write_html(str(html_path), include_plotlyjs="cdn", full_html=True)

    # 3. Render Matplotlib 300 DPI Publication Figure (Dark Obsidian #05070D)
    plt.rcParams.update(
        {
            "figure.facecolor": OBSIDIAN_BG,
            "axes.facecolor": OBSIDIAN_BG,
            "savefig.facecolor": OBSIDIAN_BG,
            "text.color": TEXT_PRIMARY,
            "axes.labelcolor": TEXT_PRIMARY,
            "xtick.color": TEXT_MUTED,
            "ytick.color": TEXT_MUTED,
        }
    )

    cmap = LinearSegmentedColormap.from_list(
        "nexus_obsidian", ["#7F1D1D", CRIMSON_LOSS, CHAMPAGNE_GOLD, EMERALD_PROFIT, "#34D399"]
    )
    vmin = min(float(np.min(CM_grid / 1_000.0)), -1.0)
    vmax = max(float(np.max(CM_grid / 1_000.0)), 1.0)
    norm = TwoSlopeNorm(vmin=vmin, vcenter=0.0, vmax=vmax)

    fig_m = plt.figure(figsize=(14, 6.2), dpi=300, facecolor=OBSIDIAN_BG)
    fig_m.suptitle(
        "Nexus Engine Lab 01 — Unit Economics 3D Surface & Break-Even Frontier (Verified User NumPy)",
        color=CHAMPAGNE_GOLD,
        fontsize=13,
        fontweight="bold",
        y=0.97,
    )

    # Panel A: 3D Surface
    ax3d = fig_m.add_subplot(1, 2, 1, projection="3d", facecolor=OBSIDIAN_BG)
    ax3d.xaxis.set_pane_color((0.043, 0.063, 0.114, 1.0))
    ax3d.yaxis.set_pane_color((0.043, 0.063, 0.114, 1.0))
    ax3d.zaxis.set_pane_color((0.043, 0.063, 0.114, 1.0))
    surf = ax3d.plot_surface(
        P_grid / 1_000.0,
        R_grid * 100.0,
        CM_grid / 1_000.0,
        cmap=cmap,
        norm=norm,
        linewidth=0.15,
        antialiased=True,
        alpha=0.92,
    )
    if np.any(ridge_mask):
        ax3d.plot(
            p_be_ridge[ridge_mask] / 1_000.0,
            return_axis[ridge_mask] * 100.0,
            np.zeros(int(np.sum(ridge_mask))),
            color=CHAMPAGNE_GOLD,
            linewidth=2.6,
            label="Break-Even CM = 0",
        )
    ax3d.set_xlabel("Price P (k VNĐ)", labelpad=8, fontsize=9)
    ax3d.set_ylabel("Return Rate r (%)", labelpad=8, fontsize=9)
    ax3d.set_zlabel("CM_i (k VNĐ)", labelpad=8, fontsize=9)
    ax3d.set_title("3D Contribution Margin Tensor", color=TEXT_PRIMARY, fontsize=10.5, pad=10)
    ax3d.view_init(elev=24, azim=-132)

    # Panel B: 2D Iso-Profit Contour + SKU Overlay
    ax2d = fig_m.add_subplot(1, 2, 2, facecolor=OBSIDIAN_PANEL)
    cf = ax2d.contourf(
        P_grid / 1_000.0,
        R_grid * 100.0,
        CM_grid / 1_000.0,
        levels=24,
        cmap=cmap,
        norm=norm,
        alpha=0.88,
    )
    cs0 = ax2d.contour(
        P_grid / 1_000.0,
        R_grid * 100.0,
        CM_grid / 1_000.0,
        levels=[0.0],
        colors=[CHAMPAGNE_GOLD],
        linewidths=2.4,
    )
    ax2d.clabel(cs0, fmt="CM=0", colors=CHAMPAGNE_GOLD, fontsize=8.5)
    profit_mask = sku_cm >= 0.0
    ax2d.scatter(
        ds["price"][profit_mask] / 1_000.0,
        ds["expected_return_rate"][profit_mask] * 100.0,
        c=EMERALD_PROFIT,
        edgecolors="#FFFFFF",
        linewidths=0.4,
        s=28,
        label=f"Profitable SKUs ({int(np.sum(profit_mask))})",
        zorder=5,
    )
    ax2d.scatter(
        ds["price"][~profit_mask] / 1_000.0,
        ds["expected_return_rate"][~profit_mask] * 100.0,
        c=CRIMSON_LOSS,
        edgecolors="#FFFFFF",
        linewidths=0.4,
        s=32,
        marker="X",
        label=f"Loss-Making SKUs ({int(np.sum(~profit_mask))})",
        zorder=5,
    )
    ax2d.set_xlabel("Price P (k VNĐ)", fontsize=9.5)
    ax2d.set_ylabel("Return Rate r (%)", fontsize=9.5)
    ax2d.set_title("Iso-Profit Contour & Synthetic SKU Risk Map", color=TEXT_PRIMARY, fontsize=10.5, pad=10)
    ax2d.grid(color=OBSIDIAN_GRID, linestyle="--", linewidth=0.5, alpha=0.6)
    ax2d.legend(facecolor=OBSIDIAN_BG, edgecolor=OBSIDIAN_GRID, labelcolor=TEXT_PRIMARY, fontsize=8.5, loc="upper left")

    cbar = fig_m.colorbar(cf, ax=ax2d, pad=0.02)
    cbar.set_label("Contribution Margin (k VNĐ)", color=CHAMPAGNE_GOLD, fontsize=9)
    cbar.ax.yaxis.set_tick_params(color=TEXT_MUTED)

    plt.tight_layout(rect=(0.0, 0.0, 1.0, 0.93))
    fig_m.savefig(str(png_path), dpi=300, facecolor=OBSIDIAN_BG)
    plt.close(fig_m)

    manifest = {
        "lab_id": "lab_01_unit_economics",
        "rendered_at_utc": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "verified_code_sha256": status_data["code_sha256"],
        "theme": "Dark Obsidian (#05070D)",
        "tensor_shape": list(CM_grid.shape),
        "sku_summary": {
            "total": int(len(sku_cm)),
            "profitable": int(np.sum(profit_mask)),
            "loss_making": int(np.sum(~profit_mask)),
            "median_cm_vnd": round(float(np.median(sku_cm)), 2),
        },
        "artifacts": {
            "plotly_webgl_html": str(html_path.relative_to(REPO_ROOT)),
            "matplotlib_300dpi_png": str(png_path.relative_to(REPO_ROOT)),
        },
    }
    (out_dir / "render_manifest.json").write_text(
        json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
    )
    return manifest


RENDERER_REGISTRY = {
    "lab_01_unit_economics": _render_lab_01,
}


def render_lab(lab_id: str) -> Dict[str, Any]:
    if lab_id not in RENDERER_REGISTRY:
        raise ValueError(f"Unsupported lab '{lab_id}'. Available: {list(RENDERER_REGISTRY)}")
    status_data = assert_strict_gate(lab_id)
    lab_dir = LABS_ROOT / lab_id
    out_dir = OUTPUTS_ROOT / lab_id
    return RENDERER_REGISTRY[lab_id](lab_dir, out_dir, status_data)


def resolve_active_lab() -> str:
    if STATUS_FILE.exists():
        try:
            data = json.loads(STATUS_FILE.read_text(encoding="utf-8"))
            lab_id = data.get("lab_id")
            if lab_id in RENDERER_REGISTRY and (LABS_ROOT / lab_id).exists():
                return str(lab_id)
        except Exception:
            pass
    for lab_id in reversed(tuple(RENDERER_REGISTRY)):
        if (LABS_ROOT / lab_id).exists():
            return lab_id
    return "lab_01_unit_economics"


def main() -> int:
    parser = argparse.ArgumentParser(description="Strict-Gate 3D Dark Obsidian Lab Renderer")
    parser.add_argument("--lab", default=None, choices=tuple(RENDERER_REGISTRY))
    parser.add_argument("--active", action="store_true", help="Render the currently active verified lab")
    args = parser.parse_args()
    target_lab = args.lab if (args.lab and not args.active) else resolve_active_lab()

    try:
        manifest = render_lab(target_lab)
    except StrictGateError as exc:
        print(f"[STRICT GATE BLOCKED] {exc}", file=sys.stderr)
        return 1

    print(f"[RENDERED] lab={manifest['lab_id']} theme='{manifest['theme']}'")
    print(f"[HTML]     {manifest['artifacts']['plotly_webgl_html']}")
    print(f"[PNG 300]  {manifest['artifacts']['matplotlib_300dpi_png']}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
