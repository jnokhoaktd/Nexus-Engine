## Mô tả thay đổi (Summary)
- [ ] Quantitative Core (`quant_core.py` / `validation.py`)
- [ ] Privacy & ABSA 4-bit (`privacy.py` / `absa_sensor.py`)
- [ ] Explorable Math Lab / Enterprise UI (`frontend/`)
- [ ] CI / Docs / Wiki

## Bảng kiểm Định lượng & Bảo mật (Mandatory Verification Checklist)
- [ ] **Zero LLM in Math:** Mọi chỉ số (`CM_i`, `Z_{i,t}`, `r_tilde`, `RaR`, `CLV_j`) được tính 100% bởi Python xác định từ dữ liệu thực (không bịa số).
- [ ] **Exact Equations Parity:** Đối soát giải tích đạt sai số `< 1e-6` và tuân thủ ràng buộc `w_k >= 0`, `r_tilde in [0, 1]`, `N_c >= 10`.
- [ ] **Anti-Overfitting:** Kiểm định chuỗi thời gian dùng Rolling-Origin Walk-Forward (`h = 7, 14, 30`) không rò rỉ dữ liệu tương lai.
- [ ] **Privacy Law 91/2025/QH15:** Không có PII thô trong code, log, snapshot hoặc dữ liệu xuất; áp dụng Salted `SHA-256`.
- [ ] **Automated Checks:**
  - `pytest -v tests/test_nexus_quant_core.py` PASSED
  - `npx tsc --noEmit && npm run build` PASSED
  - QA/QC Gate `6/6` PASSED
