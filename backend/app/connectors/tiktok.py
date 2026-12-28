import hashlib
import hmac
import json
import time
from typing import Any, Dict
from urllib.parse import urlencode

import httpx

from ..config import settings


class TikTokShopConnector:
    """
    TikTok Shop Partner Center API Connector (chuẩn ký HMAC-SHA256).
    Hỗ trợ Customer Service Chat API, Orders, Reviews trên Sandbox & Production.
    Docs: https://partner.tiktokshop.com/docv2
    """

    @property
    def api_host(self) -> str:
        if settings.TIKTOK_ENV == "production":
            return "https://open-api.tiktokglobalshop.com"
        return "https://open-api-sandbox.tiktokglobalshop.com"

    @property
    def auth_host(self) -> str:
        return "https://services.tiktokshop.com/open/authorize"

    @property
    def is_configured(self) -> bool:
        return bool(settings.TIKTOK_APP_KEY and settings.TIKTOK_APP_SECRET)

    def _sign(self, path: str, params: Dict[str, Any], body_str: str = "") -> str:
        filtered = {
            k: str(v) for k, v in params.items() if k not in ("sign", "access_token")
        }
        sorted_kv = "".join(f"{k}{filtered[k]}" for k in sorted(filtered.keys()))
        sign_input = f"{settings.TIKTOK_APP_SECRET}{path}{sorted_kv}{body_str}{settings.TIKTOK_APP_SECRET}"
        return hmac.new(
            settings.TIKTOK_APP_SECRET.encode("utf-8"),
            sign_input.encode("utf-8"),
            hashlib.sha256,
        ).hexdigest()

    def build_auth_url(self, state: str = "nexus_hybrid_auth") -> Dict[str, Any]:
        if not self.is_configured:
            return {
                "configured": False,
                "auth_url": None,
                "message": "Chưa cấu hình TIKTOK_APP_KEY và TIKTOK_APP_SECRET trong tệp .env (Đăng ký Custom App / Sandbox tại https://partner.tiktokshop.com).",
            }
        query = urlencode({"service_id": settings.TIKTOK_APP_KEY, "state": state})
        return {
            "configured": True,
            "env": settings.TIKTOK_ENV,
            "auth_url": f"{self.auth_host}?{query}",
        }

    async def send_customer_service_message(
        self, conversation_id: str, text_content: str
    ) -> Dict[str, Any]:
        if not (self.is_configured and settings.TIKTOK_ACCESS_TOKEN and settings.TIKTOK_SHOP_CIPHER):
            return {
                "configured": False,
                "sent": False,
                "message": "Chưa cấu hình TIKTOK_ACCESS_TOKEN & TIKTOK_SHOP_CIPHER. Bạn có thể dùng Chrome Extension để trả lời trực tiếp trên TikTok Seller Center.",
            }

        path = f"/customer_service/202309/conversations/{conversation_id}/messages"
        ts = int(time.time())
        params = {
            "app_key": settings.TIKTOK_APP_KEY,
            "timestamp": ts,
            "shop_cipher": settings.TIKTOK_SHOP_CIPHER,
        }
        body = {
            "type": "TEXT",
            "content": json.dumps({"content": text_content}, ensure_ascii=False),
        }
        body_str = json.dumps(body, separators=(",", ":"), ensure_ascii=False)
        params["sign"] = self._sign(path, params, body_str)
        headers = {
            "x-tts-access-token": settings.TIKTOK_ACCESS_TOKEN,
            "Content-Type": "application/json",
        }
        async with httpx.AsyncClient(timeout=15.0) as client:
            res = await client.post(
                f"{self.api_host}{path}", params=params, content=body_str.encode("utf-8"), headers=headers
            )
            return {"configured": True, "sent": res.status_code == 200, "data": res.json()}


tiktok_connector = TikTokShopConnector()
