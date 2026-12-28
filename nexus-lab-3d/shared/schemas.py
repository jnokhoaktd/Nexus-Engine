"""
Shared Pydantic v2 Contracts for Nexus Lab 3D.
Used by backend FastAPI endpoints and kept in sync with frontend TypeScript types.
"""

from __future__ import annotations

from datetime import datetime
from enum import Enum
from typing import Any, Literal

from pydantic import BaseModel, Field


class StationId(str, Enum):
    LIBRARY = "library"
    DRIVE = "drive"
    DATACENTER = "datacenter"
    QUANT = "quant"
    DEV = "dev"
    MEET = "meet"


class UserRole(str, Enum):
    RESEARCHER = "Quant Researcher"
    AI_ENG = "AI Engineer"
    PM = "Portfolio Manager"
    TRADER = "Trader"
    CONTRIBUTOR = "Open-Source Contributor"


class IntegrationStatus(BaseModel):
    key: str
    label: str
    connected: bool
    mode: Literal["live", "demo_available", "unconfigured"]
    env_hint: str = Field(
        description="Hướng dẫn cấu hình 1 dòng trong file .env khi chưa kết nối"
    )
    detail: str = ""


class HealthResponse(BaseModel):
    status: Literal["ok", "degraded"]
    app_name: str = "Nexus Lab 3D"
    version: str = "0.1.0-phase1"
    timestamp: datetime
    sqlite_ready: bool
    integrations: list[IntegrationStatus]


# --- Realtime WebSocket Contracts ---

class PlayerState(BaseModel):
    client_id: str
    display_name: str
    role: UserRole = UserRole.TRADER
    position: tuple[float, float, float] = (0.0, 0.0, 6.5)
    rotation_y: float = 0.0
    active_station: StationId | None = None
    avatar_color: str = "#0F4C81"


class WsClientEvent(BaseModel):
    type: Literal["join", "move", "station", "chat", "chart_sync", "screen_signal"]
    display_name: str | None = None
    role: UserRole | None = None
    position: tuple[float, float, float] | None = None
    rotation_y: float | None = None
    active_station: StationId | None = None
    message: str | None = None
    tv_symbol: str | None = None
    signal_payload: dict[str, Any] | None = None


class WsServerEvent(BaseModel):
    type: Literal[
        "room_state",
        "player_joined",
        "player_moved",
        "player_left",
        "chat",
        "chart_sync",
        "screen_signal",
    ]
    room_code: str
    client_id: str | None = None
    players: list[PlayerState] = Field(default_factory=list)
    player: PlayerState | None = None
    message: str | None = None
    sender_name: str | None = None
    tv_symbol: str | None = None
    signal_payload: dict[str, Any] | None = None
    timestamp: datetime


# --- Phase 2+ Domain Contracts (Pre-defined for Contract-First Architecture) ---

class PaperItem(BaseModel):
    id: str
    source: Literal["openalex", "semantic_scholar", "crossref", "demo"]
    title: str
    authors: list[str]
    year: int | None = None
    venue: str | None = None
    abstract: str | None = None
    pdf_url: str | None = None
    doi: str | None = None
    apa7_citation: str
    scholar_url: str


class DriveFileItem(BaseModel):
    id: str
    name: str
    mime_type: str
    modified_time: str | None = None
    web_view_link: str | None = None
    size_bytes: int | None = None
    is_demo: bool = False


class QuantRunRequest(BaseModel):
    model_type: Literal[
        "cm_i",
        "z_score",
        "holt_winters_rar",
        "clv_rfm",
        "adf_hurst",
        "diebold_mariano",
        "cohens_kappa",
        "monte_carlo",
    ]
    dataset_name: str = "demo_vn_ecommerce"
    params: dict[str, Any] = Field(default_factory=dict)


class QuantRunResult(BaseModel):
    model_type: str
    is_demo: bool = True
    engine: Literal["python_deterministic"] = "python_deterministic"
    summary: dict[str, Any]
    diagnostics: dict[str, Any] = Field(default_factory=dict)
