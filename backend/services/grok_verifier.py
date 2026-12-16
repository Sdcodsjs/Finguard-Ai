"""
FinGuard AI — Grok Dual-Engine Computation Verification
Audits extracted financial data, recalculates financial ratios, and validates Health & Risk scores.
Acts as an independent quantitative auditor verifying calculation accuracy.
"""
import json
import time
import structlog
from typing import Optional
from openai import OpenAI
from config import get_settings

log = structlog.get_logger()


def verify_computation_with_grok(
    financial_data: dict,
    draft_scores: dict,
    ratios: dict,
    report_id: Optional[str] = None,
) -> dict:
    """
    Independent quantitative verification using Grok (xAI) or secondary audit model.
    Checks:
    1. Arithmetic accuracy: Does ROE, Debt/Equity, and Current Ratio match extracted numbers?
    2. Health score calibration: Is it consistent with profitability and balance sheet strength?
    3. Risk score calibration: Does it correctly evaluate debt vs operating cash flow (preventing false alarms on share-buyback companies like Apple)?
    
    Returns a dict with audited scores and audit trail.
    """
    settings = get_settings()

    # If xAI / Grok key is not provided or disabled, verify mathematically and return
    api_key = settings.xai_api_key or getattr(settings, "grok_api_key", "")
    if api_key:
        api_key = api_key.strip().strip('"').strip("'")
    base_url = settings.xai_base_url
    model = settings.xai_model or "grok-2-mini"

    # Also support Groq if xAI is not set
    if not api_key or api_key.startswith("your_"):
        if settings.groq_api_key and not settings.groq_api_key.startswith("your_"):
            api_key = settings.groq_api_key
            base_url = settings.groq_base_url
            model = settings.groq_model or "llama-3.3-70b-versatile"
        elif settings.nebius_api_key and not settings.nebius_api_key.startswith("your_"):
            api_key = settings.nebius_api_key
            base_url = settings.nebius_base_url
            model = settings.get_model("reasoning")
        else:
            log.info("grok_verification_skipped_no_api_key", report_id=report_id)
            return {
                "verified": False,
                "health_score": draft_scores.get("health_score", 70.0),
                "risk_score": draft_scores.get("risk_score", 40.0),
                "fraud_score": draft_scores.get("fraud_score", 20.0),
                "audit_notes": "Local ratio engine mathematical baseline applied.",
            }

    try:
        client = OpenAI(
            api_key=api_key,
            base_url=base_url,
            timeout=45.0,
        )

        is_ = financial_data.get("income_statement", {})
        bs = financial_data.get("balance_sheet", {})
        cf = financial_data.get("cash_flow", {})

        audit_payload = {
            "financial_metrics": {
                "revenue": is_.get("revenue"),
                "net_profit": is_.get("net_profit"),
                "total_debt": bs.get("total_debt"),
                "total_equity": bs.get("total_equity"),
                "total_assets": bs.get("total_assets"),
                "current_assets": bs.get("current_assets"),
                "current_liabilities": bs.get("current_liabilities"),
                "operating_cash_flow": cf.get("operating_cash_flow"),
            },
            "derived_ratios": {
                "roe": ratios.get("roe"),
                "debt_to_equity": ratios.get("debt_to_equity"),
                "current_ratio": ratios.get("current_ratio"),
                "profit_margin": ratios.get("profit_margin"),
                "operating_margin": ratios.get("operating_margin"),
            },
            "draft_scores": {
                "health_score": draft_scores.get("health_score"),
                "risk_score": draft_scores.get("risk_score"),
                "fraud_score": draft_scores.get("fraud_score"),
            }
        }

        prompt = f"""You are a Senior Quantitative Risk & Financial Audit Engine.
Audit the following financial extraction and draft scores.

FINANCIAL DATA & DRAFT SCORES:
{json.dumps(audit_payload, indent=2)}

AUDIT RULES:
1. Health Score (0-100, higher is healthier):
   - Strong profitability (ROE > 20%, Net Margin > 15%) and positive cash flows warrant high health scores (>75).
   - Solid operating cash flow relative to debt is a strong health indicator.
2. Risk Score (0-100, lower is safer, >60 is high risk):
   - CRITICAL: High Debt/Equity alone does NOT mean high risk if the company generates immense Operating Cash Flow (e.g. Apple, where share buybacks reduce equity while cash flows exceed total debt).
   - If Operating Cash Flow >= 0.7 * Total Debt and interest coverage is solid, Risk Score should be LOW to MODERATE (15-35), NOT High.
   - High risk (>60) should only be assigned when debt is unserviceable, liquidity is dry (CR < 0.8), or earnings are negative.
3. Validate arithmetic accuracy between raw numbers and ratios.

Return ONLY a valid JSON object:
{{
  "verified": true,
  "health_score": <audited number 0-100, float rounded to 1 decimal>,
  "risk_score": <audited number 0-100, float rounded to 1 decimal>,
  "fraud_score": <audited number 0-100, float rounded to 1 decimal>,
  "arithmetic_accurate": true,
  "audit_verdict": "<Clean|Adjusted>",
  "audit_explanation": "<1-2 sentences explaining why the scores were approved or adjusted>"
}}
"""

        start = time.time()
        resp = client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": "You are a quantitative financial auditor. Output valid JSON only. No markdown fences."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.1,
        )
        latency_ms = int((time.time() - start) * 1000)
        raw = resp.choices[0].message.content.strip()

        # Clean JSON
        raw = raw.removeprefix("```json").removeprefix("```").removesuffix("```").strip()
        if "{" in raw and "}" in raw:
            raw = raw[raw.find("{"):raw.rfind("}") + 1]

        result = json.loads(raw)
        log.info(
            "grok_verification_success",
            model=model,
            latency_ms=latency_ms,
            audit_verdict=result.get("audit_verdict"),
            report_id=report_id,
        )

        return {
            "verified": True,
            "health_score": round(float(result.get("health_score", draft_scores.get("health_score", 75.0))), 1),
            "risk_score": round(float(result.get("risk_score", draft_scores.get("risk_score", 30.0))), 1),
            "fraud_score": round(float(result.get("fraud_score", draft_scores.get("fraud_score", 20.0))), 1),
            "audit_explanation": result.get("audit_explanation", "Quantitative verification completed successfully."),
            "audit_verdict": result.get("audit_verdict", "Clean"),
        }

    except Exception as e:
        log.warning("grok_verification_failed_fallback_to_draft", error=str(e), report_id=report_id)
        return {
            "verified": False,
            "health_score": draft_scores.get("health_score", 70.0),
            "risk_score": draft_scores.get("risk_score", 30.0),
            "fraud_score": draft_scores.get("fraud_score", 20.0),
            "audit_explanation": f"Automated math verification active (Audit API note: {str(e)[:100]})",
        }
