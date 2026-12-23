import hashlib
import json
import sqlite3
from contextlib import contextmanager
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from .config import settings


def utc_now() -> str:
    return datetime.now(timezone.utc).isoformat()


def hash_pii(raw_value: str) -> str:
    """Ẩn danh hóa PII bằng SHA-256 theo Luật BVDLCN số 91/2025/QH15."""
    if not raw_value:
        return ""
    return hashlib.sha256(raw_value.strip().encode("utf-8")).hexdigest()[:16]


@contextmanager
def get_conn():
    settings.DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(str(settings.DB_PATH), check_same_thread=False)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
        conn.commit()
    finally:
        conn.close()


def init_db() -> None:
    with get_conn() as conn:
        cur = conn.cursor()

        # 1. Watchlist sản phẩm (Luồng 2: Đối thủ & Shop nhà theo thời gian thực)
        cur.execute("""
            CREATE TABLE IF NOT EXISTS watchlist_products (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                sku_group TEXT NOT NULL,
                platform TEXT NOT NULL,
                title TEXT NOT NULL,
                shop_name TEXT DEFAULT '',
                product_url TEXT UNIQUE,
                current_price REAL NOT NULL DEFAULT 0,
                original_price REAL DEFAULT 0,
                rating REAL DEFAULT 5.0,
                review_count INTEGER DEFAULT 0,
                sold_count INTEGER DEFAULT 0,
                is_own_product INTEGER DEFAULT 0,
                source TEXT DEFAULT 'chrome_extension',
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            )
        """)

        # 2. Lịch sử giá & lượt bán theo thời gian thực (cho Quant Volatility & Time-Series)
        cur.execute("""
            CREATE TABLE IF NOT EXISTS price_snapshots (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                product_id INTEGER NOT NULL,
                price REAL NOT NULL,
                rating REAL DEFAULT 5.0,
                sold_count INTEGER DEFAULT 0,
                captured_at TEXT NOT NULL,
                FOREIGN KEY (product_id) REFERENCES watchlist_products(id) ON DELETE CASCADE
            )
        """)

        # 3. Hộp thư Review / Comment / Tin nhắn tập trung (Luồng 1: Webhook & Extension)
        cur.execute("""
            CREATE TABLE IF NOT EXISTS inbox_messages (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                external_id TEXT,
                platform TEXT NOT NULL,
                channel_type TEXT NOT NULL DEFAULT 'review',
                sku_code TEXT DEFAULT 'SKU-GENERAL',
                customer_hash TEXT DEFAULT '',
                rating INTEGER DEFAULT 5,
                message_text TEXT NOT NULL,
                detected_slangs_json TEXT DEFAULT '[]',
                detected_aspect TEXT DEFAULT 'general',
                detected_sentiment TEXT DEFAULT 'neutral',
                suggested_replies_json TEXT DEFAULT '{}',
                chosen_reply TEXT DEFAULT '',
                status TEXT DEFAULT 'pending',
                source TEXT DEFAULT 'chrome_extension',
                created_at TEXT NOT NULL,
                replied_at TEXT
            )
        """)

        # 4. Nhật ký sự kiện Webhook & Đồng bộ hệ thống
        cur.execute("""
            CREATE TABLE IF NOT EXISTS sync_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                platform TEXT NOT NULL,
                event_type TEXT NOT NULL,
                status TEXT NOT NULL,
                summary TEXT NOT NULL,
                payload_preview TEXT DEFAULT '',
                created_at TEXT NOT NULL
            )
        """)


def log_sync_event(platform: str, event_type: str, status: str, summary: str, payload: Any = None) -> None:
    preview = ""
    if payload is not None:
        try:
            preview = json.dumps(payload, ensure_ascii=False)[:500]
        except Exception:
            preview = str(payload)[:500]
    with get_conn() as conn:
        conn.execute(
            """
            INSERT INTO sync_logs (platform, event_type, status, summary, payload_preview, created_at)
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            (platform, event_type, status, summary, preview, utc_now()),
        )


def upsert_watchlist_product(item: Dict[str, Any]) -> Dict[str, Any]:
    now = utc_now()
    url = (item.get("product_url") or "").strip()
    sku_group = (item.get("sku_group") or item.get("sku") or "SKU-WATCH").strip().upper()
    platform = (item.get("platform") or "shopee").strip().lower()
    title = (item.get("title") or "Sản phẩm chưa đặt tên").strip()
    shop_name = (item.get("shop_name") or "").strip()
    price = float(item.get("current_price") or item.get("price") or 0)
    original_price = float(item.get("original_price") or price)
    rating = float(item.get("rating") or 5.0)
    review_count = int(item.get("review_count") or 0)
    sold_count = int(item.get("sold_count") or 0)
    is_own = 1 if item.get("is_own_product") else 0
    source = item.get("source") or "chrome_extension"

    if not url:
        url = f"{platform}://{sku_group}/{hash_pii(title)}"

    with get_conn() as conn:
        cur = conn.cursor()
        cur.execute("SELECT id FROM watchlist_products WHERE product_url = ?", (url,))
        existing = cur.fetchone()
        if existing:
            product_id = existing["id"]
            cur.execute(
                """
                UPDATE watchlist_products
                SET sku_group=?, platform=?, title=?, shop_name=?, current_price=?,
                    original_price=?, rating=?, review_count=?, sold_count=?,
                    is_own_product=?, source=?, updated_at=?
                WHERE id=?
                """,
                (
                    sku_group, platform, title, shop_name, price, original_price,
                    rating, review_count, sold_count, is_own, source, now, product_id,
                ),
            )
        else:
            cur.execute(
                """
                INSERT INTO watchlist_products (
                    sku_group, platform, title, shop_name, product_url,
                    current_price, original_price, rating, review_count, sold_count,
                    is_own_product, source, created_at, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    sku_group, platform, title, shop_name, url,
                    price, original_price, rating, review_count, sold_count,
                    is_own, source, now, now,
                ),
            )
            product_id = cur.lastrowid

        # Ghi nhận snapshot lịch sử giá để tính Realized Volatility & Time-Series
        cur.execute(
            """
            INSERT INTO price_snapshots (product_id, price, rating, sold_count, captured_at)
            VALUES (?, ?, ?, ?, ?)
            """,
            (product_id, price, rating, sold_count, now),
        )

        cur.execute("SELECT * FROM watchlist_products WHERE id = ?", (product_id,))
        row = dict(cur.fetchone())

    return row


def list_watchlist_products() -> List[Dict[str, Any]]:
    with get_conn() as conn:
        rows = conn.execute(
            "SELECT * FROM watchlist_products ORDER BY updated_at DESC"
        ).fetchall()
        result = []
        for r in rows:
            item = dict(r)
            snaps = conn.execute(
                "SELECT price, rating, sold_count, captured_at FROM price_snapshots WHERE product_id = ? ORDER BY captured_at ASC LIMIT 60",
                (item["id"],),
            ).fetchall()
            item["snapshots"] = [dict(s) for s in snaps]
            result.append(item)
        return result


def delete_watchlist_product(product_id: int) -> bool:
    with get_conn() as conn:
        cur = conn.execute("DELETE FROM watchlist_products WHERE id = ?", (product_id,))
        return cur.rowcount > 0


def insert_inbox_message(record: Dict[str, Any]) -> Dict[str, Any]:
    now = utc_now()
    with get_conn() as conn:
        cur = conn.cursor()
        cur.execute(
            """
            INSERT INTO inbox_messages (
                external_id, platform, channel_type, sku_code, customer_hash,
                rating, message_text, detected_slangs_json, detected_aspect,
                detected_sentiment, suggested_replies_json, chosen_reply,
                status, source, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                record.get("external_id") or "",
                record.get("platform", "shopee").lower(),
                record.get("channel_type", "review"),
                record.get("sku_code", "SKU-GENERAL"),
                hash_pii(record.get("customer_id") or record.get("customer_name") or ""),
                int(record.get("rating", 5)),
                record.get("message_text", "").strip(),
                json.dumps(record.get("detected_slangs", []), ensure_ascii=False),
                record.get("detected_aspect", "general"),
                record.get("detected_sentiment", "neutral"),
                json.dumps(record.get("suggested_replies", {}), ensure_ascii=False),
                record.get("chosen_reply", ""),
                record.get("status", "pending"),
                record.get("source", "chrome_extension"),
                now,
            ),
        )
        msg_id = cur.lastrowid
        row = dict(conn.execute("SELECT * FROM inbox_messages WHERE id = ?", (msg_id,)).fetchone())
        row["detected_slangs"] = json.loads(row.pop("detected_slangs_json") or "[]")
        row["suggested_replies"] = json.loads(row.pop("suggested_replies_json") or "{}")
        return row


def list_inbox_messages(status: Optional[str] = None, limit: int = 100) -> List[Dict[str, Any]]:
    with get_conn() as conn:
        if status and status != "all":
            rows = conn.execute(
                "SELECT * FROM inbox_messages WHERE status = ? ORDER BY created_at DESC LIMIT ?",
                (status, limit),
            ).fetchall()
        else:
            rows = conn.execute(
                "SELECT * FROM inbox_messages ORDER BY created_at DESC LIMIT ?",
                (limit,),
            ).fetchall()
        out = []
        for r in rows:
            d = dict(r)
            d["detected_slangs"] = json.loads(d.pop("detected_slangs_json") or "[]")
            d["suggested_replies"] = json.loads(d.pop("suggested_replies_json") or "{}")
            out.append(d)
        return out


def mark_inbox_replied(msg_id: int, chosen_reply: str, status: str = "replied") -> Optional[Dict[str, Any]]:
    now = utc_now()
    with get_conn() as conn:
        cur = conn.execute(
            "UPDATE inbox_messages SET chosen_reply = ?, status = ?, replied_at = ? WHERE id = ?",
            (chosen_reply, status, now, msg_id),
        )
        if cur.rowcount == 0:
            return None
        d = dict(conn.execute("SELECT * FROM inbox_messages WHERE id = ?", (msg_id,)).fetchone())
        d["detected_slangs"] = json.loads(d.pop("detected_slangs_json") or "[]")
        d["suggested_replies"] = json.loads(d.pop("suggested_replies_json") or "{}")
        return d


def list_sync_logs(limit: int = 30) -> List[Dict[str, Any]]:
    with get_conn() as conn:
        rows = conn.execute(
            "SELECT * FROM sync_logs ORDER BY created_at DESC LIMIT ?", (limit,)
        ).fetchall()
        return [dict(r) for r in rows]
