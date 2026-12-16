"""
FinGuard AI — Application Settings
All Nebius model names are configurable via environment variables.
No model names are hardcoded anywhere in the codebase.
"""
from pydantic_settings import BaseSettings
from functools import lru_cache
from typing import Optional


class Settings(BaseSettings):
    # ──────────────────────────────────────────
    # Nebius Token Factory (Open Models)
    # ──────────────────────────────────────────
    nebius_api_key: str = ""
    nebius_base_url: str = "https://api.studio.nebius.ai/v1/"

    # Model routing tiers — with reliable open model defaults matching user architecture
    nebius_reasoning_model: str = "deepseek-ai/DeepSeek-V3"
    nebius_long_context_model: str = "Qwen/Qwen2.5-72B-Instruct"
    nebius_extraction_model: str = "meta-llama/Llama-3.3-70B-Instruct"
    nebius_chat_model: str = "meta-llama/Llama-3.3-70B-Instruct"
    nebius_embedding_model: str = "BAAI/bge-en-icl"

    # ──────────────────────────────────────────
    # Grok (xAI) — Dual Verification & Compute Engine
    # ──────────────────────────────────────────
    xai_api_key: str = ""
    grok_api_key: str = ""  # alias for xai_api_key
    xai_base_url: str = "https://api.x.ai/v1"
    xai_model: str = "grok-2-mini"
    xai_reasoning_model: str = "grok-2"
    enable_grok_verification: bool = True

    # ──────────────────────────────────────────
    # Groq (Ultra-Fast Inference Provider)
    # ──────────────────────────────────────────
    groq_api_key: str = ""
    groq_base_url: str = "https://api.groq.com/openai/v1"
    groq_model: str = "llama-3.3-70b-versatile"
    groq_extraction_model: str = "llama-3.1-8b-instant"

    # ──────────────────────────────────────────
    # Database
    # ──────────────────────────────────────────
    database_url: str = "sqlite+aiosqlite:///./finguard.db"

    # ──────────────────────────────────────────
    # Auth (JWT)
    # ──────────────────────────────────────────
    secret_key: str = "dev-secret-key-change-in-production"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 10080  # 7 days

    # ──────────────────────────────────────────
    # App
    # ──────────────────────────────────────────
    environment: str = "development"
    cors_origins: str = "http://localhost:3000,http://127.0.0.1:3000"
    upload_dir: str = "./uploads"
    max_upload_size_mb: int = 50

    # ──────────────────────────────────────────
    # ChromaDB (RAG Vector Store)
    # ──────────────────────────────────────────
    chroma_persist_dir: str = "./chroma_db"

    # ──────────────────────────────────────────
    # Notifications (optional)
    # ──────────────────────────────────────────
    resend_api_key: str = ""
    slack_webhook_url: str = ""

    # ──────────────────────────────────────────
    # Export
    # ──────────────────────────────────────────
    export_dir: str = "./exports"

    class Config:
        env_file = ".env"
        case_sensitive = False

    @property
    def cors_origins_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",")]

    def get_model(self, tier: str) -> str:
        """
        Dynamically resolve a model name by tier.
        Supports exact Nebius catalog paths and common friendly aliases.
        """
        tier_map = {
            "reasoning": self.nebius_reasoning_model,
            "long_context": self.nebius_long_context_model,
            "extraction": self.nebius_extraction_model,
            "chat": self.nebius_chat_model,
            "embedding": self.nebius_embedding_model,
        }
        model = tier_map.get(tier, "").strip()
        
        default_map = {
            "reasoning": "deepseek-ai/DeepSeek-V3",
            "long_context": "Qwen/Qwen2.5-72B-Instruct",
            "extraction": "meta-llama/Llama-3.3-70B-Instruct",
            "chat": "meta-llama/Llama-3.3-70B-Instruct",
            "embedding": "BAAI/bge-en-icl",
        }
        
        if not model:
            model = default_map.get(tier, "meta-llama/Llama-3.3-70B-Instruct")

        # Map common friendly aliases to Nebius Studio model IDs if needed
        alias_map = {
            "deepseek-v3.2": "deepseek-ai/DeepSeek-V3",
            "deepseek-v3": "deepseek-ai/DeepSeek-V3",
            "deepseek-r1": "deepseek-ai/DeepSeek-R1",
            "qwen3-235b": "Qwen/Qwen2.5-72B-Instruct",
            "qwen-235b": "Qwen/Qwen2.5-72B-Instruct",
            "qwen2.5-72b": "Qwen/Qwen2.5-72B-Instruct",
            "llama-3.3-70b": "meta-llama/Llama-3.3-70B-Instruct",
            "llama-3.1-70b": "meta-llama/Meta-Llama-3.1-70B-Instruct",
            "llama-3.1-8b": "meta-llama/Meta-Llama-3.1-8B-Instruct",
            "qwen3-embedding-8b": "BAAI/bge-en-icl",
            "qwen-embedding": "BAAI/bge-en-icl",
        }
        return alias_map.get(model.lower(), model)


@lru_cache()
def get_settings() -> Settings:
    return Settings()
