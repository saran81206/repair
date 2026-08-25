import pytest
from app.ai.decision_engine import DecisionEngine

def test_decision_engine_repair():
    result = DecisionEngine.evaluate(
        category="Washing Machine",
        condition="Door latch broken",
        confidence=0.88,
        possible_issue="Door lock switch failure",
        symptoms="Door won't lock"
    )
    assert result["action"] == "REPAIR"
    assert "reasons" in str(result).lower() or "reason" in result
    assert result["scores"]["repair"] > result["scores"]["recycle"]

def test_decision_engine_recycle():
    result = DecisionEngine.evaluate(
        category="Legacy Cathode TV",
        condition="Burnt circuit board and shattered chassis",
        confidence=0.92,
        possible_issue="Obsolete CRT leak and rusted PCB",
        symptoms="No power, severe physical damage"
    )
    assert result["action"] == "RECYCLE"
    assert result["scores"]["recycle"] > result["scores"]["repair"]

def test_decision_engine_reuse():
    result = DecisionEngine.evaluate(
        category="Smartphone",
        condition="Working good condition",
        confidence=0.95,
        possible_issue="No functional issues found",
        symptoms="Upgrading to newer model"
    )
    assert result["action"] == "REUSE"
    assert result["scores"]["reuse"] > result["scores"]["repair"]
