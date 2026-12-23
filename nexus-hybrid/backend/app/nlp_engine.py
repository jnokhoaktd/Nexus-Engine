import re
from typing import Any, Dict, List, Optional

import httpx

from .config import settings

# Bộ từ điển Tiếng Việt Thuần Hóa + Tiếng Lóng Gen Z + Teen Code TMĐT (50+ mục)
VIETNAMESE_SLANG_DICT: Dict[str, str] = {
    "sp": "sản phẩm",
    "k": "không",
    "ko": "không",
    "kh": "không",
    "khum": "không",
    "hong": "không",
    "cx": "cũng",
    "dc": "được",
    "đc": "được",
    "dk": "được",
    "ntn": "như thế này",
    "ms": "mới",
    "mik": "mình",
    "mk": "mình",
    "shop": "cửa hàng",
    "ib": "nhắn tin hộp thư",
    "rep": "phản hồi trả lời",
    "ship": "giao hàng vận chuyển",
    "vl": "rất nhiều (cảm thán mạnh)",
    "vcl": "rất nhiều (cảm thán mạnh)",
    "vch": "rất nhiều (cảm thán)",
    "xịn xò": "chất lượng cao xuất sắc",
    "xịn sò": "chất lượng cao",
    "ổn áp": "chất lượng ổn định tốt",
    "đỉnh kout": "rất xuất sắc",
    "đỉnh chóp": "chất lượng tuyệt vời",
    "đỉnh nóc": "cực kỳ xuất sắc",
    "kịch trần": "tuyệt hảo vượt kỳ vọng",
    "cháy": "rất đẹp hoặc bán rất chạy",
    "xinh xỉu": "rất đẹp mê ly",
    "mê chữ ê kéo dài": "rất yêu thích sản phẩm",
    "flop": "thất bại rất tệ",
    "phèn": "chất lượng kém rẻ tiền",
    "scam": "lừa đảo gian lận",
    "bom hàng": "từ chối nhận gói hàng",
    "auth": "hàng chính hãng",
    "rep 1:1": "hàng nhái tinh vi",
    "fake": "hàng giả nhái",
    "over hợp": "rất phù hợp",
    "10 điểm ko có nhưng": "hoàn hảo tuyệt đối",
    "10 điểm không có nhưng": "hoàn hảo tuyệt đối",
    "chê": "không hài lòng",
    "xu cà na": "gặp xui xẻo / hàng lỗi",
    "cứu": "cần hỗ trợ gấp",
    "nhức nách": "rất ấn tượng / rất tốt",
    "chấm hóng": "quan tâm theo dõi sản phẩm",
    "chốt đơn": "quyết định mua ngay",
    "săn sale": "mua hàng khuyến mãi",
    "real": "hàng thật chính hãng",
    "mid": "bình thường không nổi bật",
    "slay": "rất đẹp nổi bật",
    "cringe": "kỳ cục khó chịu",
    "fomo": "sợ bỏ lỡ ưu đãi",
}

ASPECT_KEYWORDS = {
    "sizing_fit": ["size", "chật", "rộng", "kích", "phom", "form", "dáng", "vừa", "ngắn", "dài"],
    "product_quality": [
        "hỏng", "lỗi", "không vào điện", "rách", "bung keo", "kẹt", "chập chờn",
        "phèn", "tệ", "mỏng", "nhăn", "phai màu", "mùi", "giả", "fake", "vải", "chất lượng"
    ],
    "shipping_packaging": [
        "ship", "giao", "chậm", "lâu", "đợi", "vận chuyển", "bưu tá", "móp", "hộp", "đóng gói", "vỡ"
    ],
    "service_communication": [
        "rep", "trả lời", "tư vấn", "thái độ", "cskh", "nhân viên", "ib", "nhắn tin", "đổi trả", "hoàn tiền", "bảo hành"
    ],
    "pricing_value": ["giá", "đắt", "rẻ", "đáng tiền", "sale", "voucher", "hời", "mắc"],
}

NEGATIVE_STRONG = [
    "hoàn tiền", "lừa đảo", "scam", "tệ", "kém", "flop", "phèn", "chán", "bực",
    "vứt", "rác", "không vào điện", "bung keo", "hỏng", "xu cà na", "thất vọng", "chê"
]
NEGATIVE_MILD = ["chật", "rộng", "lỗi", "chậm", "kẹt", "kích", "móp", "hơi mỏng", "hơi lâu", "thiếu"]
POSITIVE_WORDS = [
    "đẹp", "xịn", "ưng", "mát", "yêu", "tuyệt", "tốt", "chuẩn", "xinh", "ổn áp",
    "đỉnh", "slay", "nhanh", "nhiệt tình", "10 điểm", "ủng hộ", "mịn", "chắc chắn"
]


def mask_pii_text(text: str) -> str:
    """Ẩn SĐT & email trước khi gửi văn bản ra bất kỳ LLM đám mây nào (Luật 91/2025/QH15)."""
    masked = re.sub(r"\b(0|\+84)[0-9\.\-\s]{8,12}\b", "[SDT_DA_AN]", text)
    masked = re.sub(r"[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}", "[EMAIL_DA_AN]", masked)
    return masked


def analyze_vietnamese_text(text: str, rating: Optional[int] = None) -> Dict[str, Any]:
    raw = (text or "").strip()
    lower = raw.lower()

    # 1. Phát hiện & dịch nghĩa tiếng lóng / teen code
    detected_slangs: List[Dict[str, str]] = []
    normalized_text = raw
    for slang, meaning in sorted(VIETNAMESE_SLANG_DICT.items(), key=lambda kv: -len(kv[0])):
        pattern = rf"(^|\s|[.,!?;:()\"']){re.escape(slang)}($|\s|[.,!?;:()\"'])"
        if re.search(pattern, lower):
            detected_slangs.append({"slang": slang, "meaning": meaning})
            normalized_text = re.sub(
                pattern,
                lambda m: f"{m.group(1)}{meaning}{m.group(2)}",
                normalized_text,
                flags=re.IGNORECASE,
            )

    # 2. Xác định khía cạnh ABSA
    aspect_scores: Dict[str, int] = {}
    for asp, kws in ASPECT_KEYWORDS.items():
        score = sum(1 for kw in kws if kw in lower)
        if score > 0:
            aspect_scores[asp] = score
    primary_aspect = max(aspect_scores, key=aspect_scores.get) if aspect_scores else "general"

    # 3. Xác định cảm xúc & ý định hoàn hàng
    neg_strong_hits = sum(1 for kw in NEGATIVE_STRONG if kw in lower)
    neg_mild_hits = sum(1 for kw in NEGATIVE_MILD if kw in lower)
    pos_hits = sum(1 for kw in POSITIVE_WORDS if kw in lower)

    if neg_strong_hits > 0 or (rating is not None and rating <= 2 and pos_hits == 0):
        sentiment = "negative_critical"
    elif neg_mild_hits > pos_hits or (rating is not None and rating == 2):
        sentiment = "negative_mild"
    elif pos_hits > 0 or (rating is not None and rating >= 4):
        sentiment = "positive"
    else:
        sentiment = "neutral"

    wants_return = bool(
        re.search(r"trả hàng|hoàn tiền|đổi size|đổi trả|đổi hàng|bảo hành|trả lại", lower)
    )

    # 4. Tính trọng số chú ý (Attention Weights xác định)
    tokens = []
    for word in raw.split():
        clean = re.sub(r"[^\w]", "", word.lower())
        if any(clean in kw or kw in clean for kw in NEGATIVE_STRONG if len(clean) >= 2):
            weight, polarity = 0.94, "negative"
        elif any(clean in kw or kw in clean for kw in NEGATIVE_MILD if len(clean) >= 2):
            weight, polarity = 0.76, "warning"
        elif any(clean in kw or kw in clean for kw in POSITIVE_WORDS if len(clean) >= 2):
            weight, polarity = 0.85, "positive"
        else:
            weight, polarity = 0.22, "neutral"
        tokens.append({"token": word, "weight": weight, "polarity": polarity})

    return {
        "raw_text": raw,
        "normalized_text": normalized_text,
        "detected_slangs": detected_slangs,
        "detected_aspect": primary_aspect,
        "all_aspects": list(aspect_scores.keys()) or ["general"],
        "detected_sentiment": sentiment,
        "wants_return": wants_return,
        "tokens_attention": tokens,
    }


def _build_template_replies(
    analysis: Dict[str, Any],
    shop_name: str,
    pronoun_shop: str,
    pronoun_cust: str,
    voucher_code: str,
    hotline: str,
) -> Dict[str, str]:
    sentiment = analysis["detected_sentiment"]
    aspect = analysis["detected_aspect"]
    p_shop = pronoun_shop or "Shop"
    p_cust = pronoun_cust or "Bạn"
    p_shop_l = p_shop.lower()
    p_cust_l = p_cust.lower()

    if sentiment == "positive":
        reply_pro = (
            f"Dạ {shop_name} chân thành cảm ơn {p_cust_l} đã tin tưởng ủng hộ và để lại đánh giá tuyệt vời ạ! "
            f"Sự hài lòng của {p_cust_l} là động lực lớn nhất để đội ngũ {p_shop_l} tiếp tục nâng cao chất lượng. "
            f"Chúc {p_cust_l} nhiều niềm vui và hẹn gặp lại trong các đơn hàng tiếp theo nhé ạ! ❤️"
        )
        reply_genz = (
            f"U là trời cảm ơn {p_cust_l} iu quý đã chấm 10 điểm uy tín cho {shop_name} nhaaa! 🥰 "
            f"Nghe {p_cust_l} ưng ý là tụi mình vui hết sẩy luôn nè! Bấm theo dõi {shop_name} để săn thêm deal hời nha! ✨"
        )
        reply_crisis = (
            f"Dạ {shop_name} cảm ơn {p_cust_l} rất nhiều ạ! Để tri ân tình cảm của {p_cust_l}, "
            f"{p_shop_l} xin gửi tặng mã ưu đãi thân thiết [{voucher_code}] áp dụng ngay cho đơn hàng kế tiếp nhé ạ!"
        )
    elif aspect == "sizing_fit":
        reply_pro = (
            f"Dạ {shop_name} chào {p_cust_l}, {p_shop_l} rất tiếc vì phom size chưa thật sự vừa vặn với {p_cust_l} ạ. "
            f"{shop_name} hỗ trợ đổi size 1-1 tận nhà hoàn toàn miễn phí trong 7 ngày. "
            f"{p_cust_l} nhắn tin trực tiếp vào khung chat giúp {p_shop_l} để nhân viên lên đơn đổi size ngay hôm nay nhé ạ!"
        )
        reply_genz = (
            f"Huhu {p_shop_l} nghe mà sốt ruột quá nè! {p_cust_l} đừng lo nha, {shop_name} hỗ trợ đổi size tận cửa "
            f"miễn phí 100% ship luôn ạ! {p_cust_l} ib liền cho tụi mình chiều cao cân nặng để tụi mình xếp shipper đổi liền tay nha! ❤️"
        )
        reply_crisis = (
            f"Dạ {shop_name} thành thật xin lỗi {p_cust_l} vì trải nghiệm chọn size chưa ưng ý ạ. "
            f"{p_shop_l} xin phép đổi ngay size chuẩn tận nhà miễn phí 2 chiều và gửi tặng {p_cust_l} voucher [{voucher_code}] "
            f"bù đắp sự bất tiện này. Hotline hỗ trợ nhanh: {hotline} ạ!"
        )
    elif aspect == "shipping_packaging":
        reply_pro = (
            f"Dạ {shop_name} kính chào {p_cust_l}, {p_shop_l} thành thật xin lỗi vì khâu vận chuyển/đóng gói chưa trọn vẹn ạ. "
            f"{p_shop_l} đã ghi nhận phản ánh để làm việc ngay với đơn vị vận chuyển và nâng cấp hộp đóng gói chống sốc. "
            f"Nếu sản phẩm bên trong có hư hại, {p_cust_l} nhắn ngay hộp thư để {p_shop_l} đổi mới 100% miễn phí ạ!"
        )
        reply_genz = (
            f"Trời ơi {p_shop_l} xin lỗi {p_cust_l} nhiều lắm vì đơn vị vận chuyển làm móp/chậm đơn của {p_cust_l} ạ 😭 "
            f"{p_cust_l} kiểm tra hàng bên trong giúp tụi mình nha, có xước xát gì cứ ib ngay để {shop_name} đổi mới liền trong ngày!"
        )
        reply_crisis = (
            f"Dạ {shop_name} xin nhận hoàn toàn trách nhiệm về sự cố vận chuyển này ạ. "
            f"{p_shop_l} xin gửi bù sản phẩm nguyên vẹn kèm voucher [{voucher_code}] thay lời xin lỗi. "
            f"Mong {p_cust_l} liên hệ hộp thư hoặc hotline {hotline} để {p_shop_l} xử lý ưu tiên ngay ạ!"
        )
    else:
        reply_pro = (
            f"Dạ {shop_name} kính chào {p_cust_l}, {p_shop_l} xin chân thành xin lỗi vì trải nghiệm sản phẩm chưa đạt kỳ vọng ạ. "
            f"Đây là sơ suất trong khâu kiểm định của {p_shop_l}. {shop_name} cam kết hỗ trợ đổi mới 1-1 miễn phí hoặc hoàn tiền 100% "
            f"ngay lập tức. Mong {p_cust_l} kiểm tra khung chat để {p_shop_l} xử lý thỏa đáng nhất ạ!"
        )
        reply_genz = (
            f"Trời ơi {p_shop_l} thành thật xin lỗi {p_cust_l} ngàn lần vì sự cố này ạ 😭 "
            f"{shop_name} xin nhận 100% trách nhiệm và bảo hành đổi mới/hoàn tiền liền trong ngày không làm mất thời gian của {p_cust_l}. "
            f"{p_cust_l} nhắn tin ngay vào khung chat để tụi mình giải quyết liền nha!"
        )
        reply_crisis = (
            f"🚨 XỬ LÝ KHỦNG HOẢNG ƯU TIÊN: Dạ {shop_name} xin nhận trách nhiệm cao nhất về trường hợp này ạ. "
            f"{p_shop_l} sẽ gửi sản phẩm mới nguyên seal tận nhà và thu hồi hàng lỗi hoàn toàn miễn phí, đồng thời gửi tặng "
            f"{p_cust_l} voucher [{voucher_code}] cùng lời xin lỗi chân thành nhất. Hotline 24/7: {hotline} ạ!"
        )

    return {
        "professional": reply_pro,
        "friendly_genz": reply_genz,
        "crisis_recovery": reply_crisis,
    }


async def generate_smart_replies(
    text: str,
    rating: Optional[int] = None,
    shop_name: str = "Nexus Store",
    pronoun_shop: str = "Shop",
    pronoun_cust: str = "Bạn",
    voucher_code: str = "NEXUSVIP20",
    hotline: str = "1900 6868",
) -> Dict[str, Any]:
    analysis = analyze_vietnamese_text(text, rating=rating)
    replies = _build_template_replies(
        analysis, shop_name, pronoun_shop, pronoun_cust, voucher_code, hotline
    )
    engine_used = "local_vietnamese_slang_nlp"

    # Optional Cloud / Local Ollama LLM refinement nếu người dùng bật trong .env
    if settings.LLM_PROVIDER == "gemini" and settings.GEMINI_API_KEY:
        safe_text = mask_pii_text(text)
        prompt = (
            f"Bạn là chuyên viên CSKH của '{shop_name}' (xưng {pronoun_shop} - {pronoun_cust}, voucher {voucher_code}). "
            f"Khách nhắn: \"{safe_text}\". Khía cạnh: {analysis['detected_aspect']}, cảm xúc: {analysis['detected_sentiment']}. "
            "Viết 1 câu trả lời tiếng Việt ngắn gọn, lịch sự, chân thành (tối đa 3 câu) giải quyết trực tiếp vấn đề."
        )
        try:
            url = (
                "https://generativelanguage.googleapis.com/v1beta/models/"
                f"gemini-2.0-flash:generateContent?key={settings.GEMINI_API_KEY}"
            )
            async with httpx.AsyncClient(timeout=12.0) as client:
                r = await client.post(url, json={"contents": [{"parts": [{"text": prompt}]}]})
                if r.status_code == 200:
                    data = r.json()
                    ai_text = (
                        data.get("candidates", [{}])[0]
                        .get("content", {})
                        .get("parts", [{}])[0]
                        .get("text", "")
                        .strip()
                    )
                    if ai_text:
                        replies["professional"] = ai_text
                        engine_used = "gemini_2.0_flash_hybrid"
        except Exception:
            pass

    return {
        **analysis,
        "suggested_replies": replies,
        "engine_used": engine_used,
    }
