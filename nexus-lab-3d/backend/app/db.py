from __future__ import annotations

import sqlite3
from pathlib import Path
from .config import settings


def get_connection() -> sqlite3.Connection:
    db_path: Path = settings.db_path
    db_path.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(str(db_path), check_same_thread=False)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> bool:
    conn = get_connection()
    try:
        cur = conn.cursor()
        cur.execute(
            """
            CREATE TABLE IF NOT EXISTS lab_rooms (
                room_code TEXT PRIMARY KEY,
                title TEXT NOT NULL,
                meet_url TEXT DEFAULT '',
                whiteboard_notes TEXT DEFAULT '',
                created_at TEXT DEFAULT CURRENT_TIMESTAMP
            )
            """
        )
        cur.execute(
            """
            CREATE TABLE IF NOT EXISTS saved_papers (
                id TEXT PRIMARY KEY,
                title TEXT NOT NULL,
                source TEXT NOT NULL,
                year INTEGER,
                apa7_citation TEXT NOT NULL,
                pdf_url TEXT DEFAULT '',
                created_at TEXT DEFAULT CURRENT_TIMESTAMP
            )
            """
        )
        cur.execute(
            """
            CREATE TABLE IF NOT EXISTS friends (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT NOT NULL UNIQUE,
                display_name TEXT NOT NULL,
                role TEXT NOT NULL DEFAULT 'Đồng tác giả',
                status TEXT NOT NULL DEFAULT 'pending',
                created_at TEXT DEFAULT CURRENT_TIMESTAMP
            )
            """
        )
        cur.execute(
            """
            INSERT OR IGNORE INTO lab_rooms (room_code, title, whiteboard_notes)
            VALUES ('HUB-NCKH-01', 'Phòng Lab Chính Nexus Engine', 'Lộ trình 10 tháng (11/2026 - 08/2027) • Nhóm Khoa & Duyên • GVHD PGS.TS. Đinh Nguyễn Duy Hải')
            """
        )
        conn.commit()
        return True
    finally:
        conn.close()
