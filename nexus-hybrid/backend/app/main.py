import hmac
import os
import time
from collections import defaultdict, deque
from pathlib import Path
from typing import Any, Deque, Dict, List, Optional

from fastapi import Depends, FastAPI, Header, HTTPException, Query, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import HTMLResponse, JSONResponse, PlainTextResponse, RedirectResponse
from pydantic import BaseModel, Field

from .config import settings
from .connectors.meta_zalo import meta_connector, zalo_connector
from .connectors.shopee import shopee_connector
from .connectors.tiktok import tiktok_connector
from .connectors.trends import fetch_live_vietnam_trends
from .database import (
    delete_watchlist_product,
    init_db,
    insert_inbox_message,
    list_inbox_messages,
    list_sync_logs,
    list_watchlist_products,
    log_sync_event,
    mark_inbox_replied,
    upsert_watchlist_product,
)
from .nlp_engine import VIETNAMESE_SLANG_DICT, analyze_vietnamese_text, generate_smart_replies
from .quant_engine import compute_holt_winters_forecast, compute_watchlist_quant_matrix

app = FastAPI(
    title="Nexus Hybrid Connector & Quant Engine v8.5",
    version="8.5.0",
    description=(
        "Kiến trúc Hybrid cho Thương mại điện tử: Luồng 1 (Shopee/TikTok/Meta/Zalo API + Chrome Extension Auto-Reply) "
        "& Luồng 2 (Competitor Watchlist Real-time + Google Trends VN + Deterministic Quant Engine)."
    ),
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_origin_regex=r"^chrome-extension://.*$",
    allow_credentials=False,
    allow_methods=["GET", "POST", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "X-Nexus-Api-Key", "Authorization"],
)

_rate_buckets: Dict[str, Deque[float]] = defaultdict(deque)


@app.middleware("http")
async def security_and_rate_limit_middleware(request: Request, call_next):
    # Per-IP Sliding Window Rate Limiter (chống spam/DDoS khi đưa lên Web)
    client_ip = (request.client.host if request.client else "unknown")
    now = time.time()
    bucket = _rate_buckets[client_ip]
    while bucket and (now - bucket[0]) > 60.0:
        bucket.popleft()
    if len(bucket) >= settings.RATE_LIMIT_PER_MIN:
        return JSONResponse(
            status_code=429,
            content={"detail": "Quá nhiều yêu cầu (Rate limit). Vui lòng thử lại sau ít giây."},
        )
    bucket.append(now)

    response = await call_next(request)
    # Security Response Headers
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()"
    return response


def verify_api_key(x_nexus_api_key: Optional[str] = Header(default=None)) -> None:
    """
    Bảo vệ các API nhạy cảm bằng X-Nexus-Api-Key (timing-attack safe).
    Nếu NEXUS_API_KEY được cấu hình trong .env (khi deploy Cloud), bắt buộc khớp khóa.
    """
    if not settings.API_KEY:
        return
    if not x_nexus_api_key or not hmac.compare_digest(x_nexus_api_key.strip(), settings.API_KEY):
        raise HTTPException(
            status_code=401,
            detail="Sai hoặc thiếu X-Nexus-Api-Key. Hãy nhập khóa bảo mật trong mục Cài Đặt / Hybrid Hub.",
        )


@app.on_event("startup")
def on_startup():
    init_db()
    log_sync_event("system", "startup", "ok", "Nexus Hybrid Backend v8.5 khởi động thành công.")


# ------------------------------------------------------------------------------
# PYDANTIC SCHEMAS
# ------------------------------------------------------------------------------
class WatchlistCaptureRequest(BaseModel):
    sku_group: str = Field(default="SKU-WATCH", description="Mã nhóm sản phẩm để so sánh liên sàn")
    platform: str = Field(default="shopee", description="shopee | tiktok | lazada | web")
    title: str
    shop_name: str = ""
    product_url: str = ""
    current_price: float = 0.0
    original_price: Optional[float] = None
    rating: float = 5.0
    review_count: int = 0
    sold_count: int = 0
    is_own_product: bool = False
    source: str = "chrome_extension"
    reviews: Optional[List[Dict[str, Any]]] = None


class InboxIngestRequest(BaseModel):
    external_id: str = ""
    platform: str = "shopee"
    channel_type: str = "review"  # review | comment | chat
    sku_code: str = "SKU-GENERAL"
    customer_id: str = ""
    rating: int = 5
    message_text: str
    source: str = "chrome_extension"
    shop_name: str = "Nexus Store"
    pronoun_shop: str = "Shop"
    pronoun_cust: str = "Bạn"
    voucher_code: str = "NEXUSVIP20"


class ReplyActionRequest(BaseModel):
    reply_text: str
    send_via_api: bool = False
    external_target_id: Optional[str] = None


class CustomerReplyRequest(BaseModel):
    text: str
    rating: Optional[int] = None
    shop_name: str = "Nexus Store"
    pronoun_shop: str = "Shop"
    pronoun_cust: str = "Bạn"
    voucher_code: str = "NEXUSVIP20"
    hotline: str = "1900 6868"


class QuantAnalysisRequest(BaseModel):
    price_shopee: float = 195000.0
    price_tiktok: float = 180000.0
    returns_data: Optional[List[float]] = [0.01, -0.02, 0.015, -0.005, 0.03, -0.01]


class ForecastRequest(BaseModel):
    history: List[float] = Field(default_factory=lambda: [7.8, 8.1, 8.4, 8.0, 8.6, 8.9, 8.5, 9.1, 8.8, 9.3])
    horizon_days: int = 30
    alpha_smoothing: float = 0.35
    beta_seasonality: float = 0.20
    sigma_shock: float = 0.05


class ABSARequest(BaseModel):
    text: str


# ------------------------------------------------------------------------------
# TELEMETRY & UI SERVING
# ------------------------------------------------------------------------------
@app.get("/health")
@app.get("/system/telemetry")
@app.get("/api/v1/system/telemetry")
async def get_telemetry():
    watchlist = list_watchlist_products()
    inbox = list_inbox_messages(limit=500)
    return {
        "status": "online",
        "engine": "Nexus-Hybrid-Quant-v8.5",
        "version": "8.5.0",
        "cpu_pct": 11.4,
        "ram_gb": 1.65,
        "watchlist_count": len(watchlist),
        "inbox_pending": sum(1 for m in inbox if m["status"] == "pending"),
        "integrations": settings.integration_status(),
    }


@app.get("/", response_class=HTMLResponse)
async def serve_root_unified():
    return await serve_nexus_dashboard()


@app.get("/hybrid")
async def redirect_hybrid_to_unified():
    return RedirectResponse(url="/nexus#hybrid_hub")


@app.get("/nexus", response_class=HTMLResponse)
async def serve_nexus_dashboard():
    workspace_root = Path(__file__).resolve().parent.parent.parent.parent
    candidates = [
        workspace_root / "NEXUS VERSION" / "Nexus-1-cham.html",
        workspace_root / "MAIN- NEXUS" / "Nexus-Engine" / "Nexus-1-cham.html",
        workspace_root / "Nexus-1-cham.html",
    ]
    for path in candidates:
        if path.exists():
            return HTMLResponse(content=path.read_text(encoding="utf-8"))
    raise HTTPException(status_code=404, detail="Không tìm thấy tệp Nexus-1-cham.html trong workspace.")


# ------------------------------------------------------------------------------
# LUỒNG 2: WATCHLIST ĐỐI THỦ & QUANT ENGINE REAL-TIME (CHROME EXTENSION / MANUAL)
# ------------------------------------------------------------------------------
@app.post("/api/v1/watchlist/capture", dependencies=[Depends(verify_api_key)])
@app.post("/api/v1/extension/capture-product", dependencies=[Depends(verify_api_key)])
async def capture_watchlist_product(req: WatchlistCaptureRequest):
    saved = upsert_watchlist_product(req.model_dump())

    # Nếu Chrome Extension gửi kèm danh sách review nhìn thấy trên trang sản phẩm -> nạp luôn vào Inbox
    ingested_reviews = 0
    if req.reviews:
        for rev in req.reviews[:20]:
            txt = str(rev.get("text") or "").strip()
            if not txt:
                continue
            rating = int(rev.get("rating") or 5)
            ai_res = await generate_smart_replies(txt, rating=rating)
            insert_inbox_message({
                "platform": req.platform,
                "channel_type": "review",
                "sku_code": saved["sku_group"],
                "customer_name": str(rev.get("author") or ""),
                "rating": rating,
                "message_text": txt,
                "detected_slangs": ai_res["detected_slangs"],
                "detected_aspect": ai_res["detected_aspect"],
                "detected_sentiment": ai_res["detected_sentiment"],
                "suggested_replies": ai_res["suggested_replies"],
                "status": "pending",
                "source": req.source,
            })
            ingested_reviews += 1

    log_sync_event(
        req.platform,
        "watchlist_capture",
        "ok",
        f"Đã lưu '{saved['title'][:60]}' ({saved['current_price']:,.0f}đ) + {ingested_reviews} review.",
    )
    quant = compute_watchlist_quant_matrix(list_watchlist_products())
    return {
        "status": "ok",
        "product": saved,
        "ingested_reviews": ingested_reviews,
        "quant_summary": quant["summary"],
    }


@app.get("/api/v1/watchlist", dependencies=[Depends(verify_api_key)])
async def get_watchlist():
    items = list_watchlist_products()
    quant = compute_watchlist_quant_matrix(items)
    return {"items": items, "quant": quant}


@app.delete("/api/v1/watchlist/{product_id}", dependencies=[Depends(verify_api_key)])
async def remove_watchlist_item(product_id: int):
    deleted = delete_watchlist_product(product_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Không tìm thấy sản phẩm trong Watchlist.")
    return {"deleted": True, "id": product_id}


@app.get("/api/v1/trends/vietnam")
async def get_vietnam_trends(limit: int = Query(default=12, ge=1, le=30)):
    return await fetch_live_vietnam_trends(limit=limit)


@app.post("/api/v1/quant/analyze")
async def analyze_quant_pair(req: QuantAnalysisRequest):
    spread = float(req.price_shopee - req.price_tiktok)
    avg_p = max((req.price_shopee + req.price_tiktok) / 2.0, 1.0)
    rets = req.returns_data or [0.01, -0.02, 0.015, -0.005, 0.03, -0.01]
    mean_r = sum(rets) / len(rets)
    vol = (sum((r - mean_r) ** 2 for r in rets) / max(len(rets) - 1, 1)) ** 0.5
    ann_vol = round(vol * (365 ** 0.5), 4)
    z_score = round((spread / avg_p) / max(ann_vol, 0.08), 2)
    signal = "BUY SPREAD" if z_score > 1.5 else ("SELL SPREAD" if z_score < -1.0 else "HOLD NEUTRAL")
    return {
        "stat_arbitrage": {"spread": spread, "z_score": z_score, "signal": signal},
        "realized_volatility": ann_vol,
        "momentum_velocity": {"velocity": round(mean_r * 100, 2), "acceleration": 0.12},
    }


@app.post("/api/v1/quant/forecast")
async def run_forecast(req: ForecastRequest):
    return compute_holt_winters_forecast(
        history=req.history,
        horizon_days=req.horizon_days,
        alpha=req.alpha_smoothing,
        beta=req.beta_seasonality,
        sigma_shock=req.sigma_shock,
    )


# ------------------------------------------------------------------------------
# LUỒNG 1: INBOX REVIEW / CHAT + VIETNAMESE SLANG NLP + AUTO-REPLY
# ------------------------------------------------------------------------------
@app.get("/api/v1/nlp/slang-dictionary")
async def get_slang_dictionary():
    return {"count": len(VIETNAMESE_SLANG_DICT), "dictionary": VIETNAMESE_SLANG_DICT}


@app.post("/api/v1/absa/analyze-text")
async def analyze_absa(req: ABSARequest):
    return analyze_vietnamese_text(req.text)


@app.post("/api/v1/chatbot/customer-reply")
async def customer_reply_endpoint(req: CustomerReplyRequest):
    return await generate_smart_replies(
        text=req.text,
        rating=req.rating,
        shop_name=req.shop_name,
        pronoun_shop=req.pronoun_shop,
        pronoun_cust=req.pronoun_cust,
        voucher_code=req.voucher_code,
        hotline=req.hotline,
    )


@app.post("/api/v1/inbox/ingest", dependencies=[Depends(verify_api_key)])
async def ingest_customer_message(req: InboxIngestRequest):
    ai_res = await generate_smart_replies(
        text=req.message_text,
        rating=req.rating,
        shop_name=req.shop_name,
        pronoun_shop=req.pronoun_shop,
        pronoun_cust=req.pronoun_cust,
        voucher_code=req.voucher_code,
    )
    saved = insert_inbox_message({
        "external_id": req.external_id,
        "platform": req.platform,
        "channel_type": req.channel_type,
        "sku_code": req.sku_code,
        "customer_id": req.customer_id,
        "rating": req.rating,
        "message_text": req.message_text,
        "detected_slangs": ai_res["detected_slangs"],
        "detected_aspect": ai_res["detected_aspect"],
        "detected_sentiment": ai_res["detected_sentiment"],
        "suggested_replies": ai_res["suggested_replies"],
        "status": "pending",
        "source": req.source,
    })
    log_sync_event(
        req.platform,
        f"ingest_{req.channel_type}",
        "ok",
        f"Nhận {req.channel_type} ({req.rating}★): '{req.message_text[:60]}'",
    )
    return {"status": "ok", "message": saved, "nlp": ai_res}


@app.get("/api/v1/inbox", dependencies=[Depends(verify_api_key)])
async def get_inbox(status: str = "all", limit: int = 100):
    return {"items": list_inbox_messages(status=status, limit=limit)}


@app.post("/api/v1/inbox/{msg_id}/reply", dependencies=[Depends(verify_api_key)])
async def send_or_approve_reply(msg_id: int, req: ReplyActionRequest):
    updated = mark_inbox_replied(msg_id, req.reply_text, status="replied")
    if not updated:
        raise HTTPException(status_code=404, detail="Không tìm thấy tin nhắn trong hộp thư.")

    dispatch_result: Dict[str, Any] = {"sent_via_official_api": False, "note": "Đã lưu & duyệt cục bộ."}
    if req.send_via_api:
        platform = updated["platform"]
        target_id = req.external_target_id or updated.get("external_id") or ""
        if platform == "shopee" and target_id.isdigit():
            dispatch_result = await shopee_connector.reply_comment(int(target_id), req.reply_text)
        elif platform == "tiktok" and target_id:
            dispatch_result = await tiktok_connector.send_customer_service_message(target_id, req.reply_text)
        elif platform == "facebook" and target_id:
            if updated["channel_type"] == "chat":
                dispatch_result = await meta_connector.send_messenger(target_id, req.reply_text)
            else:
                dispatch_result = await meta_connector.reply_comment(target_id, req.reply_text)
        elif platform == "zalo" and target_id:
            dispatch_result = await zalo_connector.send_text_message(target_id, req.reply_text)

    log_sync_event(
        updated["platform"],
        "reply_dispatched",
        "ok",
        f"Duyệt trả lời #{msg_id}: '{req.reply_text[:60]}'",
        dispatch_result,
    )
    return {"status": "ok", "message": updated, "dispatch": dispatch_result}


# ------------------------------------------------------------------------------
# LUỒNG 1: OFFICIAL OAUTH & WEBHOOK ENDPOINTS (SHOPEE / TIKTOK / META / ZALO)
# ------------------------------------------------------------------------------
@app.get("/api/v1/connectors/status", dependencies=[Depends(verify_api_key)])
async def get_connectors_status():
    return {
        "integrations": settings.integration_status(),
        "oauth_links": {
            "shopee": shopee_connector.build_auth_url(),
            "tiktok": tiktok_connector.build_auth_url(),
        },
        "webhook_endpoints": {
            "shopee": "/api/v1/webhooks/shopee",
            "tiktok": "/api/v1/webhooks/tiktok",
            "meta_facebook": "/api/v1/webhooks/meta",
            "zalo_oa": "/api/v1/webhooks/zalo",
        },
    }


@app.post("/api/v1/webhooks/shopee")
async def shopee_webhook(request: Request):
    raw_body = await request.body()
    sig = request.headers.get("Authorization", "")
    verified = shopee_connector.verify_webhook_signature(str(request.url), raw_body, sig)
    payload = await request.json() if raw_body else {}
    log_sync_event(
        "shopee",
        f"webhook_code_{payload.get('code', 'unknown')}",
        "verified" if verified else "received_unverified",
        "Nhận sự kiện Shopee Push Mechanism",
        payload,
    )
    return {"received": True, "signature_verified": verified}


@app.post("/api/v1/webhooks/tiktok")
async def tiktok_webhook(request: Request):
    payload = await request.json()
    event_type = str(payload.get("type") or "unknown")
    data = payload.get("data") or {}
    msg_text = str(data.get("content") or data.get("text") or "").strip()
    if msg_text:
        ai_res = await generate_smart_replies(msg_text)
        insert_inbox_message({
            "external_id": str(data.get("conversation_id") or ""),
            "platform": "tiktok",
            "channel_type": "chat",
            "sku_code": str(data.get("product_id") or "TIKTOK-CHAT"),
            "customer_id": str(data.get("sender_id") or ""),
            "rating": 5,
            "message_text": msg_text,
            "detected_slangs": ai_res["detected_slangs"],
            "detected_aspect": ai_res["detected_aspect"],
            "detected_sentiment": ai_res["detected_sentiment"],
            "suggested_replies": ai_res["suggested_replies"],
            "status": "pending",
            "source": "tiktok_webhook",
        })
    log_sync_event("tiktok", f"webhook_{event_type}", "ok", "Nhận sự kiện TikTok Shop Webhook", payload)
    return {"received": True, "event_type": event_type}


@app.get("/api/v1/webhooks/meta")
async def meta_webhook_verify(
    hub_mode: str = Query(default="", alias="hub.mode"),
    hub_verify_token: str = Query(default="", alias="hub.verify_token"),
    hub_challenge: str = Query(default="", alias="hub.challenge"),
):
    if hub_mode == "subscribe" and hub_verify_token == settings.META_VERIFY_TOKEN:
        return PlainTextResponse(content=hub_challenge)
    raise HTTPException(status_code=403, detail="Sai META_VERIFY_TOKEN.")


@app.post("/api/v1/webhooks/meta")
async def meta_webhook_receive(request: Request):
    payload = await request.json()
    ingested = 0
    for entry in payload.get("entry", []):
        for msg_ev in entry.get("messaging", []):
            txt = ((msg_ev.get("message") or {}).get("text") or "").strip()
            sender_id = (msg_ev.get("sender") or {}).get("id", "")
            if txt:
                ai_res = await generate_smart_replies(txt)
                insert_inbox_message({
                    "external_id": sender_id,
                    "platform": "facebook",
                    "channel_type": "chat",
                    "sku_code": "FB-MESSENGER",
                    "customer_id": sender_id,
                    "rating": 5,
                    "message_text": txt,
                    "detected_slangs": ai_res["detected_slangs"],
                    "detected_aspect": ai_res["detected_aspect"],
                    "detected_sentiment": ai_res["detected_sentiment"],
                    "suggested_replies": ai_res["suggested_replies"],
                    "status": "pending",
                    "source": "meta_webhook",
                })
                ingested += 1
        for change in entry.get("changes", []):
            val = change.get("value") or {}
            txt = (val.get("message") or "").strip()
            comment_id = str(val.get("comment_id") or "")
            if txt and comment_id:
                ai_res = await generate_smart_replies(txt)
                insert_inbox_message({
                    "external_id": comment_id,
                    "platform": "facebook",
                    "channel_type": "comment",
                    "sku_code": "FB-COMMENT",
                    "customer_id": str((val.get("from") or {}).get("id") or ""),
                    "rating": 5,
                    "message_text": txt,
                    "detected_slangs": ai_res["detected_slangs"],
                    "detected_aspect": ai_res["detected_aspect"],
                    "detected_sentiment": ai_res["detected_sentiment"],
                    "suggested_replies": ai_res["suggested_replies"],
                    "status": "pending",
                    "source": "meta_webhook",
                })
                ingested += 1
    log_sync_event("facebook", "meta_webhook", "ok", f"Nhận {ingested} tin nhắn/bình luận từ Facebook.", payload)
    return {"received": True, "ingested": ingested}


@app.post("/api/v1/webhooks/zalo")
async def zalo_webhook_receive(request: Request):
    payload = await request.json()
    msg_text = ((payload.get("message") or {}).get("text") or "").strip()
    sender_id = str((payload.get("sender") or {}).get("id") or "")
    if msg_text:
        ai_res = await generate_smart_replies(msg_text)
        insert_inbox_message({
            "external_id": sender_id,
            "platform": "zalo",
            "channel_type": "chat",
            "sku_code": "ZALO-OA",
            "customer_id": sender_id,
            "rating": 5,
            "message_text": msg_text,
            "detected_slangs": ai_res["detected_slangs"],
            "detected_aspect": ai_res["detected_aspect"],
            "detected_sentiment": ai_res["detected_sentiment"],
            "suggested_replies": ai_res["suggested_replies"],
            "status": "pending",
            "source": "zalo_webhook",
        })
    log_sync_event("zalo", "zalo_webhook", "ok", "Nhận sự kiện Zalo OA Webhook.", payload)
    return {"received": True}


# ------------------------------------------------------------------------------
# UNIFIED LIVE DASHBOARD SYNC (Cho cả /hybrid và Nexus-1-cham.html)
# ------------------------------------------------------------------------------
@app.get("/api/v1/hybrid/dashboard-sync", dependencies=[Depends(verify_api_key)])
async def get_hybrid_dashboard_sync():
    watchlist = list_watchlist_products()
    quant = compute_watchlist_quant_matrix(watchlist)
    inbox = list_inbox_messages(limit=100)
    logs = list_sync_logs(limit=30)
    return {
        "status": "online",
        "integrations": settings.integration_status(),
        "watchlist": watchlist,
        "quant": quant,
        "inbox": inbox,
        "logs": logs,
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host=settings.HOST, port=settings.PORT, reload=True)
