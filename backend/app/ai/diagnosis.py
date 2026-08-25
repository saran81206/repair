from typing import Dict, Any, Optional
from app.core.config import settings
from app.ai.provider_mock import MockAIProvider
from app.ai.decision_engine import DecisionEngine

async def run_ai_diagnosis(
    image_bytes: bytes,
    filename: str = "",
    symptoms: Optional[str] = None,
    category_hint: Optional[str] = None
) -> Dict[str, Any]:
    """
    Orchestrates product vision analysis, issue detection, and decision engine.
    Returns structured result payload.
    """
    # Instantiate provider based on config settings
    if settings.AI_PROVIDER.upper() == "MOCK" or not settings.AI_API_KEY:
        provider = MockAIProvider()
    else:
        # Fallback to mock if API key isn't configured
        provider = MockAIProvider()

    # Step 1: AI Vision & Text Diagnosis
    ai_raw = await provider.diagnose_product(
        image_bytes=image_bytes,
        filename=filename,
        symptoms=symptoms,
        category_hint=category_hint
    )

    # Step 2: Pass through Deterministic Decision Engine
    decision = DecisionEngine.evaluate(
        category=ai_raw.get("category", "Appliance"),
        condition=ai_raw.get("visible_condition", "Damaged"),
        confidence=ai_raw.get("confidence", 0.8),
        possible_issue=ai_raw.get("possible_issue", ""),
        symptoms=symptoms or "",
        ai_recommendation_hint=ai_raw.get("recommended_action", "REPAIR")
    )

    # Combine into unified response format
    final_output = {
        "category": ai_raw.get("category"),
        "brand": ai_raw.get("brand"),
        "model": ai_raw.get("model"),
        "visible_condition": ai_raw.get("visible_condition"),
        "possible_issue": ai_raw.get("possible_issue"),
        "confidence": ai_raw.get("confidence"),
        "recommended_action": decision.get("action", "RECYCLE"),
        "reason": decision.get("reason"),
        "estimated_complexity": decision.get("estimated_complexity"),
        "predicted_points": decision.get("predicted_points", 50),
        "additional_information_needed": ai_raw.get("additional_information_needed", [])
    }

    return final_output
