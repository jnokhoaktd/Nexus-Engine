"""
Lab 01 — Part 1: Synthetic Ground-Truth Data & Zero-Leakage Temporal Split
==========================================================================
Mục tiêu:
  1. Tự sinh bộ dữ liệu định lượng giả lập (synthetic ground-truth) bằng NumPy thuần
     phản ánh cấu trúc chi phí sàn TMĐT Việt Nam 2026 (Shopee / TikTok Shop).
  2. Tự cài đặt hàm tách tập Train/Test theo đúng trục thời gian (chronological split)
     và tính thống kê chuẩn hóa STRICTLY trên tập Train để đảm bảo Zero Future Leakage.

NGUYÊN TẮC:
  - Chỉ dùng NumPy thuần (`numpy as np`). Không dùng thư viện bên ngoài để che giấu logic.
  - Điền code của bạn vào đúng các vị trí `# TODO(KHOA)` bên dưới.
  - Sau khi viết xong, chạy:
      python3 scripts/verify_lab.py --lab lab_01_unit_economics
"""
from __future__ import annotations

from typing import Dict, Tuple

import numpy as np

# Tham số Ground-Truth chuẩn cho Lab 01 (dùng để kiểm định phân phối & miền giá trị)
GROUND_TRUTH_PARAMS: Dict[str, object] = {
    "seed": 42,
    "n_skus": 60,
    "n_days": 90,
    "train_ratio": 0.70,
    "price_range_vnd": (150_000.0, 650_000.0),
    "cogs_ratio_range": (0.38, 0.58),
    "fee_rate_range": (0.14, 0.24),
    "fixed_fee_vnd": 3_000.0,
    "mkt_ratio_range": (0.06, 0.16),
    "return_logistics_range_vnd": (25_000.0, 55_000.0),
    "return_rate_range": (0.03, 0.28),
    "daily_return_mean": 0.11,
    "daily_return_std": 0.03,
    "daily_return_bounds": (0.01, 0.45),
}


def generate_unit_economics_dataset(
    seed: int = 42,
    n_skus: int = 60,
    n_days: int = 90,
) -> Dict[str, np.ndarray]:
    r"""
    Sinh dữ liệu synthetic ground-truth cho bài toán Unit Economics ($CM_i$).

    Quy ước toán học & miền giá trị (khớp `GROUND_TRUTH_PARAMS`):
    - Khởi tạo bộ sinh ngẫu nhiên xác định: `rng = np.random.default_rng(seed)`.
    - $P_i \sim \mathcal{U}(150\,000,\, 650\,000)$ (VNĐ), shape `(n_skus,)`.
    - $C_{\text{cogs}, i} = P_i \cdot \alpha_i$, với $\alpha_i \sim \mathcal{U}(0.38,\, 0.58)$, shape `(n_skus,)`.
    - $f_i \sim \mathcal{U}(0.14,\, 0.24)$ (tổng biến phí sàn + thanh toán + dịch vụ), shape `(n_skus,)`.
    - $F_{\text{fixed}, i} = 3\,000.0$ (VNĐ/đơn), shape `(n_skus,)`.
    - $C_{\text{mkt}, i} = P_i \cdot \beta_i$, với $\beta_i \sim \mathcal{U}(0.06,\, 0.16)$, shape `(n_skus,)`.
    - $C_{\text{ret}, i} \sim \mathcal{U}(25\,000,\, 55\,000)$ (chi phí logistics hoàn hàng 2 chiều + hao hụt), shape `(n_skus,)`.
    - $\mathbb{E}[r_i] \sim \mathcal{U}(0.03,\, 0.28)$ (tỷ lệ hoàn hàng kỳ vọng), shape `(n_skus,)`.
    - `day_idx` $= [0, 1, \dots, n_{\text{days}} - 1]$, `dtype=np.int64`, shape `(n_days,)`.
    - `daily_return_series`: chuỗi tỷ lệ hoàn theo ngày có tính mùa vụ nhẹ + nhiễu chuẩn
      $\mathcal{N}(0.11,\, 0.03^2)$, được kẹp chặt trong $[0.01,\, 0.45]$, shape `(n_days,)`.

    Returns
    -------
    dict[str, np.ndarray]
        Dictionary gồm đúng 9 khóa:
        `"price"`, `"cogs"`, `"fee_rate"`, `"fixed_fee"`, `"mkt_cost"`,
        `"return_logistics_cost"`, `"expected_return_rate"`,
        `"day_idx"`, `"daily_return_series"`.
    """
    # TODO(KHOA): Khởi tạo `rng = np.random.default_rng(seed)` và sinh đầy đủ 9 mảng NumPy
    # khớp chính xác với GROUND_TRUTH_PARAMS (shape, dtype float64/int64, miền giá trị).
    raise NotImplementedError("TODO(KHOA): Hãy tự cài đặt generate_unit_economics_dataset().")


def temporal_train_test_split(
    series: np.ndarray,
    train_ratio: float = 0.70,
) -> Tuple[np.ndarray, np.ndarray, Dict[str, float]]:
    r"""
    Tách chuỗi thời gian theo đúng thứ tự thời gian (Zero Future Leakage).

    Quy ước toán học:
    - Với chuỗi $y = (y_0, y_1, \dots, y_{T-1})$ và tỷ lệ $\tau = \text{train\_ratio} \in (0, 1)$:
      $$T_{\text{train}} = \lfloor T \cdot \tau \rfloor$$
      $$y_{\text{train}} = y_{0 : T_{\text{train}}}, \qquad y_{\text{test}} = y_{T_{\text{train}} : T}$$
    - Tuyệt đối KHÔNG xáo trộn (no shuffle).
    - Tham số chuẩn hóa chỉ được ước lượng trên quá khứ ($y_{\text{train}}$):
      $$\hat{\mu}_{\text{train}} = \frac{1}{T_{\text{train}}} \sum_{t=0}^{T_{\text{train}}-1} y_t,
        \qquad
        \hat{\sigma}_{\text{train}} = \sqrt{\frac{1}{T_{\text{train}}} \sum_{t=0}^{T_{\text{train}}-1} (y_t - \hat{\mu}_{\text{train}})^2}$$

    Returns
    -------
    (train, test, stats) : tuple[np.ndarray, np.ndarray, dict[str, float]]
        - `train`: lát cắt quá khứ `series[:split_idx]`, `dtype=float64`
        - `test`: lát cắt tương lai `series[split_idx:]`, `dtype=float64`
        - `stats`: dict gồm `"split_idx"`, `"train_mean"`, `"train_std"` (fit STRICTLY trên `train`)
    """
    # TODO(KHOA): Chuyển `series` về mảng 1D float64, tính `split_idx = int(len(arr) * train_ratio)`,
    # cắt lát tuần tự KHÔNG shuffle, và tính `train_mean`, `train_std` CHỈ từ `train`.
    raise NotImplementedError("TODO(KHOA): Hãy tự cài đặt temporal_train_test_split().")
