import os
from pathlib import Path

try:
    from dotenv import load_dotenv
    env_path = Path(__file__).resolve().parent.parent / ".env"
    if env_path.exists():
        load_dotenv(env_path)
except ImportError:
    pass


class Settings:
    HOST: str = os.getenv("NEXUS_HOST", "127.0.0.1")
    PORT: int = int(os.getenv("NEXUS_PORT", "8000"))
    BASE_DIR: Path = Path(__file__).resolve().parent.parent
    DB_PATH: Path = Path(os.getenv("NEXUS_DB_PATH", str(BASE_DIR / "nexus_hybrid.db")))

    # Web Security Settings
    API_KEY: str = os.getenv("NEXUS_API_KEY", "").strip()
    ALLOWED_ORIGINS: list = [
        o.strip()
        for o in os.getenv(
            "NEXUS_ALLOWED_ORIGINS",
            "https://jnokhoaktd.github.io,http://127.0.0.1:8000,http://localhost:8000",
        ).split(",")
        if o.strip()
    ]
    RATE_LIMIT_PER_MIN: int = int(os.getenv("NEXUS_RATE_LIMIT_PER_MIN", "120"))

    # Shopee Open Platform
    SHOPEE_ENV: str = os.getenv("SHOPEE_ENV", "sandbox")
    SHOPEE_PARTNER_ID: str = os.getenv("SHOPEE_PARTNER_ID", "").strip()
    SHOPEE_PARTNER_KEY: str = os.getenv("SHOPEE_PARTNER_KEY", "").strip()
    SHOPEE_REDIRECT_URL: str = os.getenv(
        "SHOPEE_REDIRECT_URL", "http://127.0.0.1:8000/api/v1/connectors/shopee/callback"
    )
    SHOPEE_ACCESS_TOKEN: str = os.getenv("SHOPEE_ACCESS_TOKEN", "").strip()
    SHOPEE_SHOP_ID: str = os.getenv("SHOPEE_SHOP_ID", "").strip()

    # TikTok Shop Partner Center
    TIKTOK_ENV: str = os.getenv("TIKTOK_ENV", "sandbox")
    TIKTOK_APP_KEY: str = os.getenv("TIKTOK_APP_KEY", "").strip()
    TIKTOK_APP_SECRET: str = os.getenv("TIKTOK_APP_SECRET", "").strip()
    TIKTOK_REDIRECT_URL: str = os.getenv(
        "TIKTOK_REDIRECT_URL", "http://127.0.0.1:8000/api/v1/connectors/tiktok/callback"
    )
    TIKTOK_ACCESS_TOKEN: str = os.getenv("TIKTOK_ACCESS_TOKEN", "").strip()
    TIKTOK_SHOP_CIPHER: str = os.getenv("TIKTOK_SHOP_CIPHER", "").strip()

    # Meta & Zalo OA
    META_VERIFY_TOKEN: str = os.getenv("META_VERIFY_TOKEN", "nexus_verify_token_2026")
    META_PAGE_ACCESS_TOKEN: str = os.getenv("META_PAGE_ACCESS_TOKEN", "").strip()
    META_APP_SECRET: str = os.getenv("META_APP_SECRET", "").strip()
    ZALO_OA_ACCESS_TOKEN: str = os.getenv("ZALO_OA_ACCESS_TOKEN", "").strip()
    ZALO_OA_SECRET_KEY: str = os.getenv("ZALO_OA_SECRET_KEY", "").strip()

    # LLM Providers
    LLM_PROVIDER: str = os.getenv("LLM_PROVIDER", "local").lower()
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "").strip()
    DEEPSEEK_API_KEY: str = os.getenv("DEEPSEEK_API_KEY", "").strip()
    OPENAI_API_KEY: str = os.getenv("OPENAI_API_KEY", "").strip()
    OLLAMA_BASE_URL: str = os.getenv("OLLAMA_BASE_URL", "http://127.0.0.1:11434")
    OLLAMA_MODEL: str = os.getenv("OLLAMA_MODEL", "qwen2.5:7b")

    # Third-party Market Data
    APIFY_API_TOKEN: str = os.getenv("APIFY_API_TOKEN", "").strip()
    RAPIDAPI_KEY: str = os.getenv("RAPIDAPI_KEY", "").strip()

    def integration_status(self) -> dict:
        return {
            "shopee": {
                "configured": bool(self.SHOPEE_PARTNER_ID and self.SHOPEE_PARTNER_KEY),
                "env": self.SHOPEE_ENV,
                "mode": "LIVE_API" if (self.SHOPEE_PARTNER_ID and self.SHOPEE_PARTNER_KEY) else "EXTENSION_OR_SANDBOX_SETUP",
                "hint": "Điền SHOPEE_PARTNER_ID & SHOPEE_PARTNER_KEY trong .env (open.shopee.com - miễn phí Sandbox)."
            },
            "tiktok": {
                "configured": bool(self.TIKTOK_APP_KEY and self.TIKTOK_APP_SECRET),
                "env": self.TIKTOK_ENV,
                "mode": "LIVE_API" if (self.TIKTOK_APP_KEY and self.TIKTOK_APP_SECRET) else "EXTENSION_OR_SANDBOX_SETUP",
                "hint": "Điền TIKTOK_APP_KEY & TIKTOK_APP_SECRET trong .env (partner.tiktokshop.com)."
            },
            "meta_facebook": {
                "configured": bool(self.META_PAGE_ACCESS_TOKEN),
                "mode": "LIVE_WEBHOOK" if self.META_PAGE_ACCESS_TOKEN else "READY_FOR_TOKEN",
                "hint": "Điền META_PAGE_ACCESS_TOKEN và trỏ Webhook tới /api/v1/webhooks/meta."
            },
            "zalo_oa": {
                "configured": bool(self.ZALO_OA_ACCESS_TOKEN),
                "mode": "LIVE_WEBHOOK" if self.ZALO_OA_ACCESS_TOKEN else "READY_FOR_TOKEN",
                "hint": "Điền ZALO_OA_ACCESS_TOKEN và trỏ Webhook tới /api/v1/webhooks/zalo."
            },
            "chrome_extension": {
                "configured": True,
                "mode": "READY_0_VND",
                "hint": "Cài thư mục nexus-hybrid/chrome-extension vào Chrome (Developer Mode) để lấy dữ liệu thật & auto-reply 0đ."
            },
            "llm_engine": {
                "provider": self.LLM_PROVIDER,
                "cloud_key_present": bool(self.GEMINI_API_KEY or self.DEEPSEEK_API_KEY or self.OPENAI_API_KEY),
                "mode": "LOCAL_VIETNAMESE_SLANG_NLP" if self.LLM_PROVIDER == "local" else f"HYBRID_{self.LLM_PROVIDER.upper()}"
            },
            "web_security": {
                "api_key_enforced": bool(self.API_KEY),
                "cors_strict_allowlist": True,
                "allowed_origins_count": len(self.ALLOWED_ORIGINS),
                "rate_limit_per_min": self.RATE_LIMIT_PER_MIN,
                "pii_sha256_masking": True,
                "mode": "LOCKED_API_KEY" if self.API_KEY else "LOCAL_TRUSTED_CORS_LOCKED"
            }
        }


settings = Settings()
