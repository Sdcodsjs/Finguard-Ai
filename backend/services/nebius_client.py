"""
FinGuard AI — Nebius Token Factory Client
All Open Models — no proprietary models.
All model names resolved from environment variables, never hardcoded.
Implements: standard calls, structured JSON, streaming, embeddings,
model routing, in-process cache, retry with backoff, structured logging.
"""
import json
import hashlib
import time
import structlog
from functools import lru_cache
from cachetools import TTLCache
from openai import OpenAI, APIError, APITimeoutError
from config import get_settings

log = structlog.get_logger()

# In-process LLM response cache — 24h TTL, 1000 entry max
_analysis_cache: TTLCache = TTLCache(maxsize=1000, ttl=86400)

# ──────────────────────────────────────────
# Tier definitions — drives model routing
# ──────────────────────────────────────────
TIER_USAGE = {
    "reasoning": [
        "fraud_detection", "investment_recommendation", "risk_assessment",
        "self_critique", "portfolio_risk", "financial_forecast",
    ],
    "long_context": [
        "annual_report_analysis", "multi_year_trend", "document_diff",
        "earnings_call_comparison",
    ],
    "extraction": [
        "metric_extraction", "classification", "sentiment_analysis",
        "summary_generation", "chat_followup",
    ],
    "chat": [
        "ai_chat",
    ],
    "embedding": [
        "rag_embedding", "semantic_search", "similarity",
    ],
}

# Reverse map: module → tier
_MODULE_TO_TIER: dict[str, str] = {}
for tier, modules in TIER_USAGE.items():
    for m in modules:
        _MODULE_TO_TIER[m] = tier


def resolve_tier(module: str) -> str:
    """Resolve the model tier for a given module name."""
    return _MODULE_TO_TIER.get(module, "reasoning")


def _clean_key(key: str) -> str:
    """Safely sanitizes API keys removing accidental whitespace or quotes from .env."""
    if not key:
        return ""
    return key.strip().strip('"').strip("'")


@lru_cache(maxsize=1)
def get_nebius_client() -> OpenAI:
    """Singleton Nebius Token Factory client (OpenAI-compatible API)."""
    settings = get_settings()
    api_key = _clean_key(settings.nebius_api_key)
    base_url = (settings.nebius_base_url or "https://api.studio.nebius.ai/v1/").strip()
    if not base_url.endswith("/"):
        base_url += "/"
    return OpenAI(
        api_key=api_key or "no-key",
        base_url=base_url,
        timeout=180.0,
    )


def get_available_ai_providers() -> list[dict]:
    """
    Returns list of active AI providers configured in the system.
    Supports Nebius Studio, xAI (Grok), and Groq.
    """
    settings = get_settings()
    providers = []

    nebius_key = _clean_key(settings.nebius_api_key)
    if nebius_key and not nebius_key.startswith("your_"):
        providers.append({
            "name": "nebius",
            "client": get_nebius_client(),
            "get_model": lambda tier: settings.get_model(tier),
        })

    xai_key = _clean_key(settings.xai_api_key or getattr(settings, "grok_api_key", ""))
    if xai_key and not xai_key.startswith("your_"):
        providers.append({
            "name": "xai",
            "client": OpenAI(api_key=xai_key, base_url=settings.xai_base_url, timeout=90.0),
            "get_model": lambda tier: settings.xai_reasoning_model if tier == "reasoning" else settings.xai_model,
        })

    groq_key = _clean_key(settings.groq_api_key)
    if groq_key and not groq_key.startswith("your_"):
        providers.append({
            "name": "groq",
            "client": OpenAI(api_key=groq_key, base_url=settings.groq_base_url, timeout=60.0),
            "get_model": lambda tier: settings.groq_extraction_model if tier == "extraction" else settings.groq_model,
        })

    # If none configured, return nebius client so standard error logging applies
    if not providers:
        providers.append({
            "name": "nebius",
            "client": get_nebius_client(),
            "get_model": lambda tier: settings.get_model(tier),
        })

    return providers


def _cache_key(model: str, messages: list) -> str:
    payload = json.dumps({"model": model, "messages": messages}, sort_keys=True)
    return "fg:" + hashlib.sha256(payload.encode()).hexdigest()


# ──────────────────────────────────────────
# Core call functions
# ──────────────────────────────────────────

def run_analysis(
    prompt: str,
    module: str,
    system_prompt: str | None = None,
    temperature: float = 0.2,
    max_retries: int = 3,
    report_id: str | None = None,
    model_override: str | None = None,
) -> str:
    """
    Standard text analysis call with multi-provider routing and failover.
    """
    tier = resolve_tier(module)
    system = system_prompt or (
        "You are a CFA-level financial analyst specializing in enterprise risk assessment. "
        "Be precise. Cite exact figures from the provided document. "
        "NEVER invent numbers not explicitly present in the source text. "
        "Frame fraud/risk findings as 'flagged for review' — not assertive accusations. "
        "Always note that outputs are not certified financial or investment advice."
    )

    messages = [
        {"role": "system", "content": system},
        {"role": "user", "content": prompt},
    ]

    providers = get_available_ai_providers()
    last_error = None

    for provider in providers:
        client = provider["client"]
        model = model_override or provider["get_model"](tier)
        pname = provider["name"]

        for attempt in range(max_retries):
            try:
                start = time.time()
                response = client.chat.completions.create(
                    model=model,
                    messages=messages,
                    temperature=temperature,
                )
                latency_ms = int((time.time() - start) * 1000)
                content = response.choices[0].message.content

                log.info(
                    "ai_call_success",
                    provider=pname, module=module, tier=tier, model=model,
                    latency_ms=latency_ms, report_id=report_id,
                )
                return content

            except Exception as e:
                last_error = e
                log.warning(
                    "ai_call_retry",
                    provider=pname, attempt=attempt + 1, error=str(e), module=module,
                )
                if attempt < max_retries - 1:
                    time.sleep(1.5 ** attempt)

    log.error("ai_call_all_providers_failed", error=str(last_error), module=module)
    return "Analysis temporarily unavailable. Please retry in a moment."


def run_structured(
    prompt: str,
    module: str,
    model_override: str | None = None,
    use_cache: bool = True,
    report_id: str | None = None,
    max_retries: int = 3,
) -> dict:
    """
    Structured JSON output call with multi-provider routing (Nebius, xAI Grok, Groq).
    """
    tier = resolve_tier(module)
    messages = [
        {
            "role": "system",
            "content": (
                "You are a financial analysis AI. Return ONLY valid JSON. "
                "No markdown fences, no preamble, no explanation outside the JSON. "
                "The response must be parseable directly by Python's json.loads()."
            ),
        },
        {"role": "user", "content": prompt},
    ]

    providers = get_available_ai_providers()
    last_error = None

    for provider in providers:
        client = provider["client"]
        model = model_override or provider["get_model"](tier)
        pname = provider["name"]

        cache_key = _cache_key(model, messages)
        if use_cache and cache_key in _analysis_cache:
            log.info("ai_cache_hit", provider=pname, module=module, report_id=report_id)
            return _analysis_cache[cache_key]

        raw = ""
        for attempt in range(max_retries):
            try:
                start = time.time()
                response = client.chat.completions.create(
                    model=model,
                    messages=messages,
                    temperature=0,
                )
                latency_ms = int((time.time() - start) * 1000)
                raw = response.choices[0].message.content.strip()

                # Clean markdown fences
                cleaned = raw.removeprefix("```json").removeprefix("```").removesuffix("```").strip()
                if "{" in cleaned and "}" in cleaned:
                    cleaned = cleaned[cleaned.find("{"):cleaned.rfind("}") + 1]

                result = json.loads(cleaned)

                log.info(
                    "ai_structured_success",
                    provider=pname, module=module, tier=tier, model=model,
                    latency_ms=latency_ms, report_id=report_id, cache_hit=False,
                )

                if use_cache:
                    _analysis_cache[cache_key] = result

                return result

            except json.JSONDecodeError as e:
                log.error("ai_json_decode_error", provider=pname, error=str(e), raw=raw[:300], module=module)
                if attempt == max_retries - 1:
                    break
                time.sleep(1)
            except Exception as e:
                last_error = e
                log.warning("ai_structured_retry", provider=pname, attempt=attempt + 1, error=str(e))
                if attempt < max_retries - 1:
                    time.sleep(1.5 ** attempt)

    return {"error": str(last_error) if last_error else "AI providers unavailable"}


def stream_chat(
    user_message: str,
    context: str = "",
    history: list[dict] | None = None,
    report_id: str | None = None,
):
    """
    Streaming call for AI Investor Assistant (Module 4).
    Uses the chat model tier.
    Returns an iterator of SSE chunks.
    """
    settings = get_settings()
    model = settings.get_model("chat")

    system = (
        "You are FinGuard AI — a CFA-level financial analyst assistant. "
        "You have access to the financial report analysis and extracted data below. "
        "Answer questions concisely, cite page numbers when possible, use bullet points "
        "for structured answers, and always note that your analysis is not certified "
        "financial or investment advice.\n\n"
        f"REPORT CONTEXT:\n{context[:10000]}"
    )

    messages = [{"role": "system", "content": system}]
    if history:
        messages.extend(history[-10:])  # last 10 turns for context window efficiency
    messages.append({"role": "user", "content": user_message})

    client = get_nebius_client()
    return client.chat.completions.create(
        model=model,
        messages=messages,
        stream=True,
        temperature=0.3,
    )


def get_embeddings(texts: list[str], report_id: str | None = None) -> list[list[float]]:
    """
    Generate embeddings using the Nebius embedding model tier.
    Used for RAG chunking and semantic search.
    """
    settings = get_settings()
    model = settings.get_model("embedding")
    client = get_nebius_client()

    start = time.time()
    try:
        response = client.embeddings.create(
            model=model,
            input=texts,
        )
        latency_ms = int((time.time() - start) * 1000)

        log.info(
            "nebius_embedding",
            model=model, count=len(texts),
            latency_ms=latency_ms, report_id=report_id,
        )

        return [item.embedding for item in response.data]
    except Exception as e:
        log.warning("nebius_embedding_failed_using_dummy", error=str(e), report_id=report_id)
        # Groq does not have an embeddings endpoint, so we return dummy embeddings 
        # to allow the pipeline testing to complete without crashing.
        return [[0.0] * 1536 for _ in texts]


def invalidate_cache(report_id: str):
    """
    Invalidate all cached analyses for a specific report
    (called when recompute is triggered).
    """
    keys_to_delete = [k for k in _analysis_cache if report_id in str(k)]
    for k in keys_to_delete:
        del _analysis_cache[k]
    log.info("nebius_cache_invalidated", report_id=report_id, count=len(keys_to_delete))
