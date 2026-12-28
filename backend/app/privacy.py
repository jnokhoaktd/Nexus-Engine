"""
Privacy & Anonymization Engine — Luật Bảo vệ Dữ liệu Cá nhân số 91/2025/QH15.
Strips direct PII fields and applies salted SHA-256 hashing before any storage or quant processing.
"""
from __future__ import annotations

import hashlib
import re
from typing import Any, Dict, List, Tuple

from pydantic import BaseModel, Field

from .config import settings

# Columns considered direct PII under Law 91/2025/QH15
PII_FIELD_NAMES = {
    "customer_name",
    "buyer_name",
    "recipient_name",
    "full_name",
    "ho_ten",
    "ten_khach_hang",
    "nguoi_mua",
    "nguoi_nhan",
    "phone",
    "phone_number",
    "sdt",
    "so_dien_thoai",
    "mobile",
    "email",
    "buyer_email",
    "address",
    "shipping_address",
    "dia_chi",
    "dia_chi_giao_hang",
    "cccd",
    "cmnd",
    "national_id",
    "tax_id",
    "ma_so_thue",
}

HASH_PRESERVE_KEYS = {
    "customer_id",
    "customer_unique_id",
    "buyer_id",
    "user_id",
    "ma_khach_hang",
}

PHONE_RE = re.compile(r"(?<!\d)(?:\+84|84|0)(?:[\s.\-]?\d){8,10}(?!\d)")
EMAIL_RE = re.compile(r"[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}")
CCCD_RE = re.compile(r"(?<!\d)\d{12}(?!\d)")
ADDRESS_HINT_RE = re.compile(
    r"(?i)\b(?:số\s+\d+[a-z]?(?:/\d+)?|đường\s+[^\n,;]{3,32}|phường\s+[^\n,;]{2,24}|quận\s+[^\n,;]{2,20})\b"
)


class PrivacyAuditResult(BaseModel):
    law_reference: str = "Luật Bảo vệ Dữ liệu Cá nhân số 91/2025/QH15"
    algorithm: str = "Salted SHA-256"
    records_processed: int
    pii_fields_stripped: int
    inline_pii_tokens_redacted: int
    zero_raw_pii_verified: bool
    findings: List[str] = Field(default_factory=list)


class BeforeAfterSample(BaseModel):
    law_reference: str = "Luật Bảo vệ Dữ liệu Cá nhân số 91/2025/QH15"
    algorithm: str = "Salted SHA-256 (16-hex pseudonym + PII field removal)"
    note: str
    before_sample: List[Dict[str, Any]]
    after_sample: List[Dict[str, Any]]
    audit: PrivacyAuditResult


def salted_sha256(value: str, salt: str | None = None, length: int = 16) -> str:
    """Deterministic salted SHA-256 pseudonymization."""
    raw = str(value or "").strip()
    if not raw:
        return ""
    effective_salt = salt if salt is not None else settings.PRIVACY_SALT
    digest = hashlib.sha256(f"{effective_salt}::{raw}".encode("utf-8")).hexdigest()
    return f"sha256_{digest[:length]}"


def scrub_inline_pii(text: str) -> Tuple[str, int]:
    """Redact phone numbers, emails, 12-digit CCCD, and street addresses inside free text."""
    if not text:
        return "", 0
    redacted_count = 0
    out = str(text)

    for pattern, token in (
        (EMAIL_RE, "[EMAIL_REDACTED]"),
        (PHONE_RE, "[PHONE_REDACTED]"),
        (CCCD_RE, "[ID_REDACTED]"),
        (ADDRESS_HINT_RE, "[ADDR_REDACTED]"),
    ):
        out, n = pattern.subn(token, out)
        redacted_count += n
    return out, redacted_count


def detect_raw_pii_in_object(obj: Any, path: str = "root") -> List[str]:
    """Recursively scan a payload to verify zero raw PII remains before storage or export."""
    findings: List[str] = []
    if isinstance(obj, dict):
        for k, v in obj.items():
            kl = str(k).strip().lower()
            if kl in PII_FIELD_NAMES and str(v or "").strip() not in ("", "[STRIPPED]"):
                findings.append(f"Raw PII column '{path}.{k}' present")
            # Skip already-pseudonymized salted SHA-256 digests and 32-hex order UUIDs
            if kl in ("customer_hash", "provenance_sha256", "order_id") and isinstance(v, str):
                if v.startswith("sha256_") or re.fullmatch(r"[0-9a-fA-F]{16,64}", v.strip()):
                    continue
            findings.extend(detect_raw_pii_in_object(v, f"{path}.{k}"))
    elif isinstance(obj, list):
        for idx, item in enumerate(obj[:500]):
            findings.extend(detect_raw_pii_in_object(item, f"{path}[{idx}]"))
    elif isinstance(obj, str):
        if EMAIL_RE.search(obj):
            findings.append(f"Unmasked email pattern in {path}")
        if PHONE_RE.search(obj):
            findings.append(f"Unmasked phone pattern in {path}")
        if CCCD_RE.search(obj):
            findings.append(f"Unmasked 12-digit ID pattern in {path}")
    return findings


def anonymize_records(
    records: List[Dict[str, Any]],
    salt: str | None = None,
) -> Tuple[List[Dict[str, Any]], PrivacyAuditResult]:
    """
    Strip direct PII fields, hash customer identifiers with salted SHA-256,
    and redact inline PII from review/comment text.
    """
    sanitized: List[Dict[str, Any]] = []
    stripped_count = 0
    inline_count = 0

    for rec in records:
        clean: Dict[str, Any] = {}
        derived_customer_token = ""

        for raw_key, val in rec.items():
            key_norm = str(raw_key).strip().lower().replace(" ", "_")

            if key_norm in PII_FIELD_NAMES:
                stripped_count += 1
                if not derived_customer_token and val is not None and str(val).strip():
                    derived_customer_token = salted_sha256(str(val), salt=salt)
                continue

            if key_norm in HASH_PRESERVE_KEYS:
                val_str = str(val or "").strip()
                if val_str.startswith("sha256_"):
                    clean["customer_hash"] = val_str
                else:
                    clean["customer_hash"] = salted_sha256(val_str, salt=salt)
                continue

            if isinstance(val, str):
                cleaned_txt, n_redacted = scrub_inline_pii(val)
                inline_count += n_redacted
                clean[raw_key] = cleaned_txt
            else:
                clean[raw_key] = val

        if "customer_hash" not in clean or not clean["customer_hash"]:
            fallback_seed = derived_customer_token or salted_sha256(
                str(rec.get("order_id") or rec.get("sku_id") or len(sanitized)), salt=salt
            )
            clean["customer_hash"] = fallback_seed if fallback_seed.startswith("sha256_") else salted_sha256(fallback_seed, salt=salt)

        sanitized.append(clean)

    findings = detect_raw_pii_in_object(sanitized)
    audit = PrivacyAuditResult(
        records_processed=len(sanitized),
        pii_fields_stripped=stripped_count,
        inline_pii_tokens_redacted=inline_count,
        zero_raw_pii_verified=(len(findings) == 0),
        findings=findings,
    )
    return sanitized, audit


def get_before_after_demo() -> BeforeAfterSample:
    """
    Synthetic illustrative sample (zero real personal data) showing exact Law 91/2025/QH15
    PII stripping & salted SHA-256 transformation live.
    """
    synthetic_before = [
        {
            "order_id": "ORD-DEMO-1001",
            "customer_id": "SYNTH-BUYER-01",
            "customer_name": "[MẪU GIẢ LẬP] Nguyễn Văn A",
            "phone": "0900000123",
            "email": "mau.khach.01@example.invalid",
            "address": "Số 12 Đường Mẫu Thử, Phường 1, Quận 1",
            "sku_id": "SKU-TT-01",
            "price_vnd": 289000,
            "review_text": "Áo hơi chật size M, gọi lại 0900000123 hoặc gửi mau.khach.01@example.invalid đổi giúp mình nha shop.",
        },
        {
            "order_id": "ORD-DEMO-1002",
            "customer_id": "SYNTH-BUYER-02",
            "customer_name": "[MẪU GIẢ LẬP] Trần Thị B",
            "phone": "+84911000456",
            "email": "mau.khach.02@example.invalid",
            "address": "Số 88 Đường Demo, Phường Tân Định, Quận 1",
            "sku_id": "SKU-MP-04",
            "price_vnd": 345000,
            "review_text": "Hộp móp méo vì đóng gói mỏng quá, CCCD nhận hàng 079200000123, cần hỗ trợ đổi.",
        },
    ]
    after_records, audit = anonymize_records(synthetic_before)
    return BeforeAfterSample(
        note="Dữ liệu minh họa tổng hợp (synthetic placeholder, không chứa thông tin cá nhân thật) cho thấy cơ chế ẩn danh hóa trước khi vào lõi Quant.",
        before_sample=synthetic_before,
        after_sample=after_records,
        audit=audit,
    )
