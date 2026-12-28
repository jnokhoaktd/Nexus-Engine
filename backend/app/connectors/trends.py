import xml.etree.ElementTree as ET
from typing import Any, Dict, List

import httpx


GOOGLE_TRENDS_VN_RSS = "https://trends.google.com/trending/rss?geo=VN"


async def fetch_live_vietnam_trends(limit: int = 12) -> Dict[str, Any]:
    """
    Lấy xu hướng tìm kiếm thực tế tại Việt Nam từ Google Trends RSS (miễn phí 100%, không cần API Key).
    Nếu máy không có mạng hoặc Google giới hạn tạm thời, trả về cờ fallback rõ ràng.
    """
    try:
        async with httpx.AsyncClient(timeout=8.0, follow_redirects=True) as client:
            res = await client.get(
                GOOGLE_TRENDS_VN_RSS,
                headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) NexusHybrid/1.0"},
            )
            if res.status_code == 200 and "<item>" in res.text:
                root = ET.fromstring(res.text)
                ns = {"ht": "https://trends.google.com/trending/rss"}
                items: List[Dict[str, Any]] = []
                for item in root.findall(".//item")[:limit]:
                    title = (item.findtext("title") or "").strip()
                    traffic = (item.findtext("ht:approx_traffic", default="", namespaces=ns) or "").strip()
                    pub_date = (item.findtext("pubDate") or "").strip()
                    link = (item.findtext("link") or "").strip()
                    if title:
                        items.append({
                            "keyword": title,
                            "approx_traffic": traffic or "Trending",
                            "published_at": pub_date,
                            "source": "Google Trends VN [LIVE]",
                            "url": link,
                        })
                if items:
                    return {"mode": "LIVE", "source": GOOGLE_TRENDS_VN_RSS, "trends": items}
    except Exception as exc:
        return {
            "mode": "OFFLINE_FALLBACK",
            "error": str(exc),
            "source": "Local Fallback (Chưa kết nối Internet)",
            "trends": _fallback_ecom_trends(),
        }

    return {
        "mode": "OFFLINE_FALLBACK",
        "source": "Local Fallback",
        "trends": _fallback_ecom_trends(),
    }


def _fallback_ecom_trends() -> List[Dict[str, Any]]:
    return [
        {"keyword": "Áo Polo Unisex vải cá sấu", "approx_traffic": "50K+", "source": "E-Com Radar [DEMO]"},
        {"keyword": "Quần Jeans ống rộng hack dáng", "approx_traffic": "100K+", "source": "E-Com Radar [DEMO]"},
        {"keyword": "Tai nghe Bluetooth chống ồn ANC", "approx_traffic": "50K+", "source": "E-Com Radar [DEMO]"},
        {"keyword": "Váy hoa nhí Vintage đi biển", "approx_traffic": "20K+", "source": "E-Com Radar [DEMO]"},
        {"keyword": "Giày Sneaker đế độn Retro", "approx_traffic": "20K+", "source": "E-Com Radar [DEMO]"},
    ]
