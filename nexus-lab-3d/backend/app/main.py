from __future__ import annotations

import sys
import uuid
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from pathlib import Path

import httpx
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware

# Ensure monorepo root (containing `shared/`) is importable
MONOREPO_ROOT = Path(__file__).resolve().parents[2]
if str(MONOREPO_ROOT) not in sys.path:
    sys.path.insert(0, str(MONOREPO_ROOT))

from shared.schemas import (  # noqa: E402
    HealthResponse,
    IntegrationStatus,
    UserRole,
    WsClientEvent,
)
from .config import settings  # noqa: E402
from .db import get_connection, init_db  # noqa: E402
from .ws_manager import room_manager  # noqa: E402


@asynccontextmanager
async def lifespan(_: FastAPI):
    init_db()
    yield


app = FastAPI(
    title="Nexus Lab 3D — Local Research Bridge",
    version="0.1.0-phase1",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def check_sqlite_ready() -> bool:
    try:
        conn = get_connection()
        conn.execute("SELECT 1").fetchone()
        conn.close()
        return True
    except Exception:
        return False


async def check_ollama_reachable() -> bool:
    try:
        async with httpx.AsyncClient(timeout=1.2) as client:
            resp = await client.get(f"{settings.ollama_base_url}/api/tags")
            return resp.status_code == 200
    except Exception:
        return False


@app.get("/health", response_model=HealthResponse)
async def health() -> HealthResponse:
    sqlite_ok = check_sqlite_ready()
    ollama_up = await check_ollama_reachable()
    drive_ok = bool(settings.google_client_id and settings.google_client_secret)
    gemini_ok = bool(settings.gemini_api_key)
    claude_ok = bool(settings.anthropic_api_key)
    github_ok = bool(settings.github_owner)

    integrations = [
        IntegrationStatus(
            key="literature",
            label="OpenAlex / Semantic Scholar / CrossRef",
            connected=True,
            mode="live",
            env_hint="OPENALEX_MAILTO=your_email@hub.edu.vn (tùy chọn tăng rate-limit)",
            detail="API học thuật công khai sẵn sàng (Phase 2).",
        ),
        IntegrationStatus(
            key="drive",
            label=f"Google Drive OAuth 2.0 (Thư mục: {settings.google_drive_folder_name})",
            connected=drive_ok,
            mode="live" if drive_ok else "unconfigured",
            env_hint="GOOGLE_CLIENT_ID=... & GOOGLE_CLIENT_SECRET=... trong .env",
            detail="Đã cấu hình OAuth 2.0" if drive_ok else "Chưa kết nối OAuth 2.0 — xem hướng dẫn .env",
        ),
        IntegrationStatus(
            key="datacenter",
            label="Trung Tâm Dữ Liệu (World Bank + SQLite + SHA-256)",
            connected=sqlite_ok,
            mode="demo_available",
            env_hint="Không cần key; World Bank REST API công khai + Databank 3 tầng [DEMO]",
            detail="SQLite nội bộ sẵn sàng; bộ lọc & Stata/Excel bridge mở ở Phase 3.",
        ),
        IntegrationStatus(
            key="ollama",
            label="Local AI (Ollama 4-bit — Luật 91/2025/QH15)",
            connected=ollama_up,
            mode="live" if ollama_up else "unconfigured",
            env_hint=f"Chạy Ollama tại {settings.ollama_base_url} (OLLAMA_BASE_URL)",
            detail="Ollama đang hoạt động cục bộ" if ollama_up else "Chưa phát hiện Ollama đang chạy ở cổng 11434",
        ),
        IntegrationStatus(
            key="gemini_claude",
            label="Cloud AI (Gemini / Claude API)",
            connected=gemini_ok or claude_ok,
            mode="live" if (gemini_ok or claude_ok) else "unconfigured",
            env_hint="GEMINI_API_KEY=... hoặc ANTHROPIC_API_KEY=... trong .env",
            detail="Chỉ dùng cho dữ liệu công khai hoặc đã ẩn danh SHA-256.",
        ),
        IntegrationStatus(
            key="github",
            label=f"GitHub REST API ({settings.github_owner}/{settings.github_repo})",
            connected=github_ok,
            mode="live" if settings.github_token else "demo_available",
            env_hint="GITHUB_TOKEN=ghp_... trong .env (tùy chọn tăng rate-limit & Actions)",
            detail=f"Theo dõi repo {settings.github_owner}/{settings.github_repo} + vscode://file/{settings.workspace_local_path}",
        ),
        IntegrationStatus(
            key="meet",
            label="Phòng Họp & Kết Bạn (SQLite + Google Meet)",
            connected=sqlite_ok,
            mode="live" if settings.google_meet_default_url else "demo_available",
            env_hint="GOOGLE_MEET_DEFAULT_URL=https://meet.google.com/... trong .env",
            detail="WebSocket room đang hoạt động; bạn bè & biên bản họp lưu tại SQLite.",
        ),
    ]

    return HealthResponse(
        status="ok" if sqlite_ok else "degraded",
        timestamp=datetime.now(timezone.utc),
        sqlite_ready=sqlite_ok,
        integrations=integrations,
    )


@app.websocket("/ws/room/{room_code}")
async def websocket_room(
    websocket: WebSocket,
    room_code: str,
    name: str = "Trần Đăng Khoa",
    role: UserRole = UserRole.LEAD,
) -> None:
    client_id = str(uuid.uuid4())[:8]
    await room_manager.connect(
        room_code=room_code,
        client_id=client_id,
        websocket=websocket,
        display_name=name,
        role=role,
    )
    try:
        while True:
            raw = await websocket.receive_json()
            event = WsClientEvent.model_validate(raw)
            await room_manager.handle_event(room_code, client_id, event)
    except WebSocketDisconnect:
        await room_manager.disconnect(room_code, client_id)
    except Exception:
        await room_manager.disconnect(room_code, client_id)
