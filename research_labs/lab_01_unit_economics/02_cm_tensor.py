"""
Lab 01 — Part 2: Unit Economics Core Equations & 3D Contribution Margin Tensor
==============================================================================
Mục tiêu:
  Cài đặt bằng NumPy thuần (vectorized, không vòng lặp Python) toàn bộ Phương trình 1
  của Nexus Engine:
    1. Biên lợi nhuận đóng góp đơn vị: CM_i
    2. Giá bán hòa vốn giải tích:      P_{BE, i}
    3. Tỷ lệ hoàn hàng tối đa chịu đựng: r_{max, i}
    4. Lưới Tensor 2D CM(P, r) để dựng bề mặt địa hình 3D Dark Obsidian.

NGUYÊN TẮC:
  - Chỉ dùng NumPy thuần (`numpy as np`).
  - Hỗ trợ broadcasting cho cả vector 1D `(N,)` lẫn lưới 2D `(K, M)`.
  - Điền code của bạn vào đúng các vị trí `# TODO(KHOA)` bên dưới.
  - Sau khi hoàn thành, chạy:
      python3 scripts/verify_lab.py --lab lab_01_unit_economics
      python3 scripts/render_if_passed.py --lab lab_01_unit_economics
"""
from __future__ import annotations

from typing import Tuple, Union

import numpy as np

ArrayLike = Union[float, np.ndarray]


def compute_contribution_margin(
    price: ArrayLike,
    cogs: ArrayLike,
    fee_rate: ArrayLike,
    fixed_fee: ArrayLike,
    mkt_cost: ArrayLike,
    expected_return_rate: ArrayLike,
    return_logistics_cost: ArrayLike,
) -> np.ndarray:
    r"""
    Tính Biên lợi nhuận đóng góp đơn vị $CM_i$ (Nexus Engine — Phương trình 1).

    Công thức LaTeX:
    $$C_{\text{fee}, i} = P_i \cdot f_i + F_{\text{fixed}, i}$$
    $$CM_i = P_i - \left(C_{\text{cogs}, i} + C_{\text{fee}, i} + C_{\text{mkt}, i} + \mathbb{E}[r_i] \cdot C_{\text{ret}, i}\right)$$

    Trong đó:
    - $P_i$: Giá bán thực thu sau voucher shop (VNĐ)
    - $C_{\text{cogs}, i}$: Giá vốn hàng bán (VNĐ)
    - $f_i \in [0, 1)$: Tổng tỷ lệ biến phí sàn TMĐT (hoa hồng + thanh toán + gói Xtra)
    - $F_{\text{fixed}, i}$: Phí cố định trên mỗi đơn hàng (VNĐ, VD: 3,000 VNĐ)
    - $C_{\text{mkt}, i}$: Chi phí quảng cáo/marketing phân bổ trên 1 đơn (VNĐ)
    - $\mathbb{E}[r_i] \in [0, 1]$: Tỷ lệ hoàn/hủy hàng kỳ vọng
    - $C_{\text{ret}, i}$: Chi phí logistics hoàn hàng 2 chiều + đóng gói/hao hụt (VNĐ)

    Returns
    -------
    np.ndarray (`dtype=np.float64`)
        Mảng $CM_i$ cùng shape kết quả sau broadcasting của các tham số đầu vào.
    """
    # TODO(KHOA): Chuyển các đầu vào về mảng float64 bằng `np.asarray(..., dtype=np.float64)`
    # và tính $C_{\text{fee}, i}$ cùng $CM_i$ bằng biểu thức NumPy vectorized.
    raise NotImplementedError("TODO(KHOA): Hãy tự cài đặt compute_contribution_margin().")


def compute_break_even_price(
    cogs: ArrayLike,
    fee_rate: ArrayLike,
    fixed_fee: ArrayLike,
    mkt_cost: ArrayLike,
    expected_return_rate: ArrayLike,
    return_logistics_cost: ArrayLike,
) -> np.ndarray:
    r"""
    Tính Giá bán hòa vốn giải tích $P_{\text{BE}, i}$ (điểm làm $CM_i = 0$).

    Công thức LaTeX (suy ra bằng cách giải phương trình $CM_i(P_{\text{BE}, i}) = 0$):
    $$P_{\text{BE}, i} = \frac{C_{\text{cogs}, i} + F_{\text{fixed}, i} + C_{\text{mkt}, i} + \mathbb{E}[r_i] \cdot C_{\text{ret}, i}}{\max(1 - f_i,\, 10^{-6})}$$

    Lưu ý điều kiện biên:
    - Mẫu số $(1 - f_i)$ PHẢI được chặn dưới bởi `1e-6` (`np.maximum(1.0 - fee_rate, 1e-6)`)
      để tránh chia cho 0 khi thử nghiệm Stress-Test cực đoan.

    Returns
    -------
    np.ndarray (`dtype=np.float64`)
        Giá bán hòa vốn $P_{\text{BE}, i}$ (VNĐ).
    """
    # TODO(KHOA): Cài đặt công thức giải tích $P_{\text{BE}, i}$ kèm chặn mẫu số `1e-6`.
    raise NotImplementedError("TODO(KHOA): Hãy tự cài đặt compute_break_even_price().")


def compute_max_tolerable_return_rate(
    price: ArrayLike,
    cogs: ArrayLike,
    fee_rate: ArrayLike,
    fixed_fee: ArrayLike,
    mkt_cost: ArrayLike,
    return_logistics_cost: ArrayLike,
) -> np.ndarray:
    r"""
    Tính Tỷ lệ hoàn hàng tối đa có thể chịu đựng $r_{\max, i} \in [0, 1]$ trước khi lỗ ($CM_i = 0$).

    Công thức LaTeX:
    $$M_{\text{pre-ret}, i} = P_i - C_{\text{cogs}, i} - (P_i \cdot f_i + F_{\text{fixed}, i}) - C_{\text{mkt}, i}$$
    $$r_{\max, i} = \begin{cases}
        \operatorname{clip}\!\left(\dfrac{M_{\text{pre-ret}, i}}{C_{\text{ret}, i}},\, 0.0,\, 1.0\right) & \text{nếu } C_{\text{ret}, i} > 10^{-6} \\
        1.0 & \text{nếu } C_{\text{ret}, i} \le 10^{-6} \text{ và } M_{\text{pre-ret}, i} \ge 0 \\
        0.0 & \text{nếu } C_{\text{ret}, i} \le 10^{-6} \text{ và } M_{\text{pre-ret}, i} < 0
    \end{cases}$$

    Returns
    -------
    np.ndarray (`dtype=np.float64`)
        Tỷ lệ hoàn tối đa $r_{\max, i} \in [0.0, 1.0]$.
    """
    # TODO(KHOA): Tính biên trước hoàn $M_{\text{pre-ret}, i}$, chia an toàn cho $C_{\text{ret}, i}$
    # (xử lý trường hợp $C_{\text{ret}, i} \le 10^{-6}$ bằng `np.where`) và kẹp về `[0.0, 1.0]`.
    raise NotImplementedError("TODO(KHOA): Hãy tự cài đặt compute_max_tolerable_return_rate().")


def build_cm_surface_tensor(
    price_axis: np.ndarray,
    return_rate_axis: np.ndarray,
    cogs: float,
    fee_rate: float,
    fixed_fee: float,
    mkt_cost: float,
    return_logistics_cost: float,
) -> Tuple[np.ndarray, np.ndarray, np.ndarray]:
    r"""
    Xây dựng Tensor bề mặt 3D $CM(P, r)$ trên lưới Descartes 2 chiều.

    Quy ước hình học & chiều ma trận:
    - Đầu vào:
      - `price_axis`: mảng 1D hình dạng `(M,)` (trục X — Giá bán $P$, VNĐ)
      - `return_rate_axis`: mảng 1D hình dạng `(K,)` (trục Y — Tỷ lệ hoàn $r \in [0, 1]$)
    - Tạo lưới tọa độ 2D bằng `np.meshgrid(price_axis, return_rate_axis, indexing="xy")`:
      - `P_grid.shape == (K, M)`
      - `R_grid.shape == (K, M)`
    - Tính `CM_grid = compute_contribution_margin(...)` có shape `(K, M)`.
    - Đường đồng mức $CM(P, r) = 0$ chính là **Đường sống còn Hòa vốn (Break-Even Ridge)**
      sẽ được `viz_studio/render_lab.py` trực quan hóa 3D ở giao diện Dark Obsidian.

    Returns
    -------
    (P_grid, R_grid, CM_grid) : tuple[np.ndarray, np.ndarray, np.ndarray]
        Ba ma trận 2D `float64` đều có cùng shape `(len(return_rate_axis), len(price_axis))`.
    """
    # TODO(KHOA): Kiểm tra `price_axis` và `return_rate_axis` là mảng 1D, tạo `(P_grid, R_grid)`
    # bằng `np.meshgrid(..., indexing="xy")`, sau đó gọi `compute_contribution_margin` để lấy `CM_grid`.
    raise NotImplementedError("TODO(KHOA): Hãy tự cài đặt build_cm_surface_tensor().")
