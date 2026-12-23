from __future__ import annotations

import os
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parents[2]
ENV_PATH = BASE_DIR / ".env"
if ENV_PATH.exists():
    load_dotenv(ENV_PATH)


class Settings:
    host: str = os.getenv("NEXUS_HOST", "127.0.0.1")
    port: int = int(os.getenv("NEXUS_PORT", "8000"))
    db_path: Path = Path(os.getenv("NEXUS_DB_PATH", str(BASE_DIR / "backend" / "nexus_lab.db")))
    cors_origins: list[str] = [
        origin.strip()
        for origin in os.getenv(
            "CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
        ).split(",")
        if origin.strip()
    ]

    ollama_base_url: str = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
    ollama_default_model: str = os.getenv("OLLAMA_DEFAULT_MODEL", "qwen2.5:7b-instruct-q4_K_M")

    gemini_api_key: str = os.getenv("GEMINI_API_KEY", "").strip()
    anthropic_api_key: str = os.getenv("ANTHROPIC_API_KEY", "").strip()

    google_client_id: str = os.getenv("GOOGLE_CLIENT_ID", "").strip()
    google_client_secret: str = os.getenv("GOOGLE_CLIENT_SECRET", "").strip()
    google_drive_folder_name: str = os.getenv("GOOGLE_DRIVE_FOLDER_NAME", "Nexus -nckh").strip()
    google_drive_folder_id: str = os.getenv("GOOGLE_DRIVE_FOLDER_ID", "").strip()
    google_meet_default_url: str = os.getenv("GOOGLE_MEET_DEFAULT_URL", "").strip()

    github_owner: str = os.getenv("GITHUB_OWNER", "jnokhoaktd").strip()
    github_repo: str = os.getenv("GITHUB_REPO", "Nexus-Engine").strip()
    github_token: str = os.getenv("GITHUB_TOKEN", "").strip()
    workspace_local_path: str = os.getenv("WORKSPACE_LOCAL_PATH", str(BASE_DIR.parent)).strip()


settings = Settings()
