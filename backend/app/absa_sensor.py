"""
Local 4-bit ABSA Sensor (Ollama GGUF Q4_K_M) + Vietnamese Teencode Normalizer.
Strictly structured Pydantic v2 output for the 4 complaint aspects:
  1. chat_lieu (Chất liệu)
  2. kich_co   (Kích cỡ)
  3. dong_goi  (Đóng gói)
  4. hau_mai   (Hậu mãi)
Automatically falls back to deterministic Plan B lexicon scoring when Ollama is offline.
"""
from __future__ import annotations

import json
import re
from typing import Dict, List, Literal, Optional

import httpx
from pydantic import BaseModel, Field

from .config import settings
from .nlp_engine import VIETNAMESE_SLANG_DICT
from .privacy import scrub_inline_pii

ASPECT_LABELS_VI: Dict[str, str] = {
    "chat_lieu": "Chất liệu",
    "kich_co": "Kích cỡ",
    "dong_goi": "Đóng gói",
    "hau_mai": "Hậu mãi",
}

ASPECT_LEXICON: Dict[str, List[str]] = {
    "chat_lieu": [
        "vải", "mỏng", "nhăn", "xù lông", "phai màu", "rách", "bung keo", "bung chỉ",
        "mùi", "nhựa", "rẻ tiền", "phèn", "kém chất lượng", "chất liệu", "chất lượng",
        "fake", "giả", "lỗi", "hỏng", "chập chờn", "không vào điện", "bẩn", "ố", "material", "defect", "broken",
    ],
    "kich_co": [
        "size", "chật", "rộng", "kích cỡ", "kích thước", "phom", "form", "ngắn", "dài",
        "không vừa", "nhỏ quá", "to quá", "bó", "lệch size", "sai size", "sizing", "fit", "tight", "loose",
    ],
    "dong_goi": [
        "đóng gói", "hộp", "móp", "méo", "vỡ", "bể", "rách hộp", "không chống sốc",
        "xốp", "bọc", "sơ sài", "tràn", "rò rỉ", "ướt", "thiếu hàng", "giao nhầm", "packaging", "damaged", "box",
    ],
    "hau_mai": [
        "hậu mãi", "bảo hành", "đổi trả", "hoàn tiền", "rep", "trả lời", "cskh", "nhân viên",
        "thái độ", "không phản hồi", "bỏ mặc", "lâu", "chậm", "hỗ trợ", "support", "refund", "warranty", "service",
    ],
}

NEGATIVE_MARKERS = [
    "tệ", "kém", "chán", "thất vọng", "không", "ko", "khum", "chật", "rộng", "móp", "vỡ",
    "rách", "hỏng", "lỗi", "phèn", "flop", "hoàn tiền", "trả hàng", "đổi", "mỏng", "bung",
    "chậm", "lâu", "sơ sài", "thiếu", "nhầm", "phai", "xù", "bad", "poor", "broken", "damaged", "refund", "return",
]

POSITIVE_MARKERS = [
    "đẹp", "xịn", "ưng", "tốt", "chuẩn", "nhanh", "chắc chắn", "mịn", "nhiệt tình", "ổn áp",
    "đỉnh", "hài lòng", "tuyệt", "10 điểm", "good", "great", "perfect", "fast",
]


class AspectScore(BaseModel):
    aspect_key: Literal["chat_lieu", "kich_co", "dong_goi", "hau_mai"]
    aspect_label_vi: str
    complaint_prob: float = Field(ge=0.0, le=1.0)
    polarity: Literal["negative", "neutral", "positive"]
    matched_terms: List[str] = Field(default_factory=list)


class ABSAOutput(BaseModel):
    sanitized_text: str
    normalized_text: str
    detected_teencode: List[Dict[str, str]] = Field(default_factory=list)
    aspects: Dict[str, AspectScore]
    primary_complaint_aspect: Optional[Literal["chat_lieu", "kich_co", "dong_goi", "hau_mai"]] = None
    return_intent_prob: float = Field(ge=0.0, le=1.0)
    engine_mode: Literal["ollama_q4_k_m", "plan_b_deterministic_fallback"]
    model_name: str
    ollama_reachable: bool


def normalize_vietnamese_teencode(text: str) -> tuple[str, str, List[Dict[str, str]]]:
    sanitized, _ = scrub_inline_pii(text or "")
    lower = sanitized.lower()
    normalized = sanitized
    detected: List[Dict[str, str]] = []

    for slang, meaning in sorted(VIETNAMESE_SLANG_DICT.items(), key=lambda kv: -len(kv[0])):
        pattern = rf"(^|\s|[.,!?;:()\"']){re.escape(slang)}($|\s|[.,!?;:()\"'])"
        if re.search(pattern, lower):
            detected.append({"slang": slang, "meaning": meaning})
            normalized = re.sub(
                pattern,
                lambda m: f"{m.group(1)}{meaning}{m.group(2)}",
                normalized,
                flags=re.IGNORECASE,
            )
    return sanitized, normalized, detected


def _plan_b_score(sanitized: str, normalized: str, detected: List[Dict[str, str]], rating: Optional[int]) -> ABSAOutput:
    lower = f"{sanitized} {normalized}".lower()
    neg_global = sum(1 for w in NEGATIVE_MARKERS if w in lower)
    pos_global = sum(1 for w in POSITIVE_MARKERS if w in lower)
    low_rating_boost = 0.25 if (rating is not None and rating <= 2) else (0.10 if rating == 3 else 0.0)
    high_rating_damp = 0.25 if (rating is not None and rating >= 4 and neg_global == 0) else 1.0

    aspects: Dict[str, AspectScore] = {}
    best_key: Optional[str] = None
    best_prob = 0.0

    for key, keywords in ASPECT_LEXICON.items():
        hits = [kw for kw in keywords if kw in lower]
        if hits:
            raw_score = min(0.95, 0.34 + 0.16 * len(hits) + 0.08 * min(neg_global, 3) + low_rating_boost)
            if pos_global > neg_global and (rating is None or rating >= 4):
                prob = round(max(0.03, raw_score * 0.22), 4)
                polarity: Literal["negative", "neutral", "positive"] = "positive"
            else:
                prob = round(min(0.98, raw_score * high_rating_damp), 4)
                polarity = "negative" if prob >= 0.35 else "neutral"
        else:
            base_prob = 0.14 + low_rating_boost * 0.4 if (neg_global > pos_global and low_rating_boost > 0) else 0.04
            prob = round(min(0.95, base_prob), 4)
            polarity = "neutral" if prob < 0.35 else "negative"

        aspects[key] = AspectScore(
            aspect_key=key,  # type: ignore[arg-type]
            aspect_label_vi=ASPECT_LABELS_VI[key],
            complaint_prob=prob,
            polarity=polarity,
            matched_terms=hits[:6],
        )
        if prob > best_prob and prob >= 0.30:
            best_prob = prob
            best_key = key

    return_signal = 0.22 if re.search(r"hoàn tiền|trả hàng|đổi size|đổi trả|refund|return", lower) else 0.0
    return_intent = round(min(0.98, max(0.02, best_prob * 0.72 + return_signal + low_rating_boost * 0.5)), 4)

    return ABSAOutput(
        sanitized_text=sanitized,
        normalized_text=normalized,
        detected_teencode=detected,
        aspects=aspects,
        primary_complaint_aspect=best_key,  # type: ignore[arg-type]
        return_intent_prob=return_intent,
        engine_mode="plan_b_deterministic_fallback",
        model_name="nexus-vietnamese-absa-plan-b-v2",
        ollama_reachable=False,
    )


async def check_ollama_status() -> Dict[str, object]:
    """Non-blocking health probe for local Ollama Q4_K_M server."""
    try:
        async with httpx.AsyncClient(timeout=1.0) as client:
            resp = await client.get(f"{settings.OLLAMA_BASE_URL}/api/tags")
            if resp.status_code == 200:
                models = [m.get("name", "") for m in resp.json().get("models", [])]
                return {
                    "reachable": True,
                    "base_url": settings.OLLAMA_BASE_URL,
                    "configured_model": settings.OLLAMA_MODEL,
                    "installed_models": models,
                    "active_mode": "ollama_q4_k_m",
                }
    except Exception:
        pass
    return {
        "reachable": False,
        "base_url": settings.OLLAMA_BASE_URL,
        "configured_model": settings.OLLAMA_MODEL,
        "installed_models": [],
        "active_mode": "plan_b_deterministic_fallback",
    }


async def analyze_absa_4bit(
    text: str,
    rating: Optional[int] = None,
    prefer_ollama: bool = True,
) -> ABSAOutput:
    """
    Runs Local 4-bit Ollama (GGUF Q4_K_M) with strict JSON schema validation,
    falling back seamlessly to Plan B deterministic ABSA if Ollama is offline.
    """
    sanitized, normalized, detected = normalize_vietnamese_teencode(text)
    fallback = _plan_b_score(sanitized, normalized, detected, rating)

    if not prefer_ollama:
        return fallback

    prompt = (
        "You are a Vietnamese E-commerce ABSA sensor. Return ONLY valid JSON with keys: "
        '{"chat_lieu": float(0..1), "kich_co": float(0..1), "dong_goi": float(0..1), "hau_mai": float(0..1), "return_intent_prob": float(0..1)}. '
        "Each number is the complaint probability for that aspect. "
        f"Rating: {rating if rating is not None else 'N/A'}. "
        f"Normalized review: {normalized}"
    )

    try:
        async with httpx.AsyncClient(timeout=2.5) as client:
            resp = await client.post(
                f"{settings.OLLAMA_BASE_URL}/api/generate",
                json={
                    "model": settings.OLLAMA_MODEL,
                    "prompt": prompt,
                    "format": "json",
                    "stream": False,
                    "options": {"temperature": 0.0, "num_predict": 160},
                },
            )
            if resp.status_code == 200:
                raw_json = resp.json().get("response", "")
                parsed = json.loads(raw_json)
                aspects: Dict[str, AspectScore] = {}
                best_key: Optional[str] = None
                best_prob = 0.0
                for key in ("chat_lieu", "kich_co", "dong_goi", "hau_mai"):
                    prob = float(max(0.0, min(1.0, float(parsed.get(key, 0.0)))))
                    pol: Literal["negative", "neutral", "positive"] = (
                        "negative" if prob >= 0.35 else ("positive" if prob <= 0.10 and (rating or 5) >= 4 else "neutral")
                    )
                    aspects[key] = AspectScore(
                        aspect_key=key,  # type: ignore[arg-type]
                        aspect_label_vi=ASPECT_LABELS_VI[key],
                        complaint_prob=round(prob, 4),
                        polarity=pol,
                        matched_terms=fallback.aspects[key].matched_terms,
                    )
                    if prob > best_prob and prob >= 0.30:
                        best_prob = prob
                        best_key = key

                ret_p = float(max(0.0, min(1.0, float(parsed.get("return_intent_prob", fallback.return_intent_prob)))))
                return ABSAOutput(
                    sanitized_text=sanitized,
                    normalized_text=normalized,
                    detected_teencode=detected,
                    aspects=aspects,
                    primary_complaint_aspect=best_key,  # type: ignore[arg-type]
                    return_intent_prob=round(ret_p, 4),
                    engine_mode="ollama_q4_k_m",
                    model_name=settings.OLLAMA_MODEL,
                    ollama_reachable=True,
                )
    except Exception:
        pass

    return fallback
