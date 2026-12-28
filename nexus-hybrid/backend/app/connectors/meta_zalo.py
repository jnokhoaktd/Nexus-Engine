from typing import Any, Dict

import httpx

from ..config import settings


class MetaFacebookConnector:
    """
    Meta Graph API Connector (Facebook Page Comment + Messenger Auto-Reply).
    Miễn phí đăng ký App Developer và nhận Webhook real-time ngay trên máy cá nhân qua Cloudflare Tunnel / ngrok.
    """

    GRAPH_BASE = "https://graph.facebook.com/v20.0"

    @property
    def is_configured(self) -> bool:
        return bool(settings.META_PAGE_ACCESS_TOKEN)

    async def reply_comment(self, comment_id: str, message: str) -> Dict[str, Any]:
        if not self.is_configured:
            return {
                "configured": False,
                "sent": False,
                "message": "Chưa điền META_PAGE_ACCESS_TOKEN trong .env.",
            }
        url = f"{self.GRAPH_BASE}/{comment_id}/comments"
        async with httpx.AsyncClient(timeout=12.0) as client:
            res = await client.post(
                url,
                params={"access_token": settings.META_PAGE_ACCESS_TOKEN},
                json={"message": message},
            )
            return {"configured": True, "sent": res.status_code == 200, "data": res.json()}

    async def send_messenger(self, recipient_psid: str, text: str) -> Dict[str, Any]:
        if not self.is_configured:
            return {
                "configured": False,
                "sent": False,
                "message": "Chưa điền META_PAGE_ACCESS_TOKEN trong .env.",
            }
        url = f"{self.GRAPH_BASE}/me/messages"
        payload = {"recipient": {"id": recipient_psid}, "message": {"text": text}}
        async with httpx.AsyncClient(timeout=12.0) as client:
            res = await client.post(
                url,
                params={"access_token": settings.META_PAGE_ACCESS_TOKEN},
                json=payload,
            )
            return {"configured": True, "sent": res.status_code == 200, "data": res.json()}


class ZaloOAConnector:
    """
    Zalo Official Account (OA) Open API v3 Connector.
    Hỗ trợ nhận Webhook tin nhắn khách hàng và trả lời tự động real-time.
    """

    ZALO_SEND_URL = "https://openapi.zalo.me/v3.0/oa/message/cs"

    @property
    def is_configured(self) -> bool:
        return bool(settings.ZALO_OA_ACCESS_TOKEN)

    async def send_text_message(self, user_id: str, text: str) -> Dict[str, Any]:
        if not self.is_configured:
            return {
                "configured": False,
                "sent": False,
                "message": "Chưa điền ZALO_OA_ACCESS_TOKEN trong .env.",
            }
        headers = {"access_token": settings.ZALO_OA_ACCESS_TOKEN, "Content-Type": "application/json"}
        payload = {"recipient": {"user_id": user_id}, "message": {"text": text}}
        async with httpx.AsyncClient(timeout=12.0) as client:
            res = await client.post(self.ZALO_SEND_URL, headers=headers, json=payload)
            return {"configured": True, "sent": res.status_code == 200, "data": res.json()}


meta_connector = MetaFacebookConnector()
zalo_connector = ZaloOAConnector()
