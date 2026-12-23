import hashlib
import hmac
import time
from typing import Any, Dict, Optional
from urllib.parse import urlencode

import httpx

from ..config import settings


class ShopeeConnector:
    """
    Shopee Open Platform v2 Connector (chuẩn ký HMAC-SHA256 chính thức).
    Hỗ trợ đầy đủ Sandbox (miễn phí test) và Production.
    Docs: https://open.shopee.com/documents
    """

    @property
    def host(self) -> str:
        if settings.SHOPEE_ENV == "production":
            return "https://partner.shopeemobile.com"
        return "https://partner.test-stable.shopeemobile.com"

    @property
    def is_configured(self) -> bool:
        return bool(settings.SHOPEE_PARTNER_ID and settings.SHOPEE_PARTNER_KEY)

    def _sign(self, path: str, timestamp: int, access_token: str = "", shop_id: str = "") -> str:
        base_str = f"{settings.SHOPEE_PARTNER_ID}{path}{timestamp}{access_token}{shop_id}"
        return hmac.new(
            settings.SHOPEE_PARTNER_KEY.encode("utf-8"),
            base_str.encode("utf-8"),
            hashlib.sha256,
        ).hexdigest()

    def build_auth_url(self) -> Dict[str, Any]:
        if not self.is_configured:
            return {
                "configured": False,
                "auth_url": None,
                "message": "Chưa cấu hình SHOPEE_PARTNER_ID và SHOPEE_PARTNER_KEY trong tệp .env (Đăng ký Sandbox miễn phí tại https://open.shopee.com).",
            }
        path = "/api/v2/shop/auth_partner"
        ts = int(time.time())
        sign = self._sign(path, ts)
        query = urlencode({
            "partner_id": int(settings.SHOPEE_PARTNER_ID),
            "timestamp": ts,
            "sign": sign,
            "redirect": settings.SHOPEE_REDIRECT_URL,
        })
        return {
            "configured": True,
            "env": settings.SHOPEE_ENV,
            "auth_url": f"{self.host}{path}?{query}",
        }

    def verify_webhook_signature(self, url: str, body_bytes: bytes, signature_header: str) -> bool:
        if not settings.SHOPEE_PARTNER_KEY or not signature_header:
            return False
        base = url.encode("utf-8") + b"|" + body_bytes
        expected = hmac.new(
            settings.SHOPEE_PARTNER_KEY.encode("utf-8"), base, hashlib.sha256
        ).hexdigest()
        return hmac.compare_digest(expected, signature_header.strip())

    async def get_comments(self, page_size: int = 20, cursor: str = "") -> Dict[str, Any]:
        if not (self.is_configured and settings.SHOPEE_ACCESS_TOKEN and settings.SHOPEE_SHOP_ID):
            return {
                "configured": False,
                "mode": "SANDBOX_KEY_REQUIRED",
                "message": "Thiếu SHOPEE_ACCESS_TOKEN hoặc SHOPEE_SHOP_ID trong .env. Bạn vẫn có thể dùng Chrome Extension để đồng bộ đánh giá Shopee 0đ ngay lập tức.",
                "comments": [],
            }
        path = "/api/v2/product/get_comment"
        ts = int(time.time())
        sign = self._sign(path, ts, settings.SHOPEE_ACCESS_TOKEN, settings.SHOPEE_SHOP_ID)
        params = {
            "partner_id": int(settings.SHOPEE_PARTNER_ID),
            "timestamp": ts,
            "access_token": settings.SHOPEE_ACCESS_TOKEN,
            "shop_id": int(settings.SHOPEE_SHOP_ID),
            "sign": sign,
            "page_size": page_size,
            "cursor": cursor,
        }
        async with httpx.AsyncClient(timeout=15.0) as client:
            res = await client.get(f"{self.host}{path}", params=params)
            return {"configured": True, "status_code": res.status_code, "data": res.json()}

    async def reply_comment(self, comment_id: int, reply_text: str) -> Dict[str, Any]:
        if not (self.is_configured and settings.SHOPEE_ACCESS_TOKEN and settings.SHOPEE_SHOP_ID):
            return {
                "configured": False,
                "sent": False,
                "message": "Chưa kết nối Shopee Open API Token. Đã lưu bản nháp để bạn duyệt & gửi qua Chrome Extension.",
            }
        path = "/api/v2/product/reply_comment"
        ts = int(time.time())
        sign = self._sign(path, ts, settings.SHOPEE_ACCESS_TOKEN, settings.SHOPEE_SHOP_ID)
        params = {
            "partner_id": int(settings.SHOPEE_PARTNER_ID),
            "timestamp": ts,
            "access_token": settings.SHOPEE_ACCESS_TOKEN,
            "shop_id": int(settings.SHOPEE_SHOP_ID),
            "sign": sign,
        }
        payload = {"comment_list": [{"comment_id": comment_id, "comment": reply_text}]}
        async with httpx.AsyncClient(timeout=15.0) as client:
            res = await client.post(f"{self.host}{path}", params=params, json=payload)
            return {"configured": True, "sent": res.status_code == 200, "data": res.json()}


shopee_connector = ShopeeConnector()
