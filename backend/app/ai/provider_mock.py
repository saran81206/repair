from typing import Dict, Any, Optional
from app.ai.base import VisionProvider, OCRProvider, LLMProvider, DiagnosisService

class MockAIProvider(VisionProvider, OCRProvider, LLMProvider, DiagnosisService):
    """
    High-fidelity Fallback AI Engine for Recycling & Eco-Points.
    Simulates Computer Vision & AI classification of recyclable products.
    """

    async def analyze_image(self, image_bytes: bytes, filename: str = "") -> Dict[str, Any]:
        return await self.diagnose_product(image_bytes, filename)

    async def extract_text(self, image_bytes: bytes) -> str:
        return "RECYCLABLE CONTAINER / E-WASTE ITEM BATCH #2026-IND"

    async def generate_structured_json(self, prompt: str, image_bytes: Optional[bytes] = None) -> Dict[str, Any]:
        return {
            "status": "success",
            "extracted_data": "Recyclable product analysis complete"
        }

    async def diagnose_product(
        self,
        image_bytes: bytes,
        filename: str = "",
        symptoms: Optional[str] = None,
        category_hint: Optional[str] = None
    ) -> Dict[str, Any]:
        fn = filename.lower()
        sym = (symptoms or "").lower()
        cat_h = (category_hint or "").lower()

        # Intelligent classification heuristic for recycling items
        if "jar" in fn or "glass" in fn or "jar" in cat_h or "glass" in cat_h or "jar" in sym:
            category = "Glass Jar Container"
            brand = "Borosil / Mason"
            model = "Airtight Storage 500ml"
            condition = "Clean transparent glass with lid"
            issue = "Ready for glass recycling & thermal remanufacturing"
            confidence = 0.95
            rec_action = "RECYCLE"
            reason = "Pure silicate glass container with 100% recycling efficiency."
        elif "phone" in fn or "mobile" in fn or "smartphone" in cat_h or "iphone" in fn or "screen" in sym:
            category = "Smartphone E-Waste"
            brand = "Apple"
            model = "iPhone 13"
            condition = "Cracked display & battery degraded"
            issue = "Precious metal circuit recovery & lithium extraction"
            confidence = 0.92
            rec_action = "RECYCLE"
            reason = "High e-waste material recovery value. Contains copper, gold, and rare earth elements."
        elif "tv" in fn or "crt" in fn or "television" in cat_h or "cathode" in cat_h:
            category = "Legacy Cathode TV"
            brand = "Sony"
            model = "Trinitron 21"
            condition = "Obsolete electronic chassis & tube"
            issue = "Hazardous CRT glass recovery & copper coil extraction"
            confidence = 0.94
            rec_action = "RECYCLE"
            reason = "Recommended for safe, zero-landfill e-waste processing and heavy metal recovery."
        elif "can" in fn or "metal" in fn or "aluminum" in cat_h or "tin" in sym:
            category = "Metal Scrap / Aluminum Container"
            brand = "Generic Metal"
            model = "Scrap Container"
            condition = "Pressed metal container"
            issue = "Smelting & raw metal re-ingoting"
            confidence = 0.91
            rec_action = "RECYCLE"
            reason = "High purity metallic alloy suitable for immediate industrial recycling."
        elif "washing" in fn or "fridge" in fn or "appliance" in cat_h or "machine" in fn:
            category = "Appliance Scrap"
            brand = "Samsung"
            model = "EcoBubble Home Appliance"
            condition = "Non-functional motor & frame wear"
            issue = "Scrap sheet metal and motor winding copper recovery"
            confidence = 0.89
            rec_action = "RECYCLE"
            reason = "Heavy metal and polymer recovery through certified recycling channels."
        else:
            category = category_hint or "Recyclable Goods"
            brand = "Generic Container"
            model = "Standard Item"
            condition = "Used recyclable material"
            issue = symptoms or "Ready for sorting and eco-friendly recovery"
            confidence = 0.85
            rec_action = "RECYCLE"
            reason = "Product submitted for eco-friendly collection and points distribution."

        return {
            "category": category,
            "brand": brand,
            "model": model,
            "visible_condition": condition,
            "possible_issue": issue,
            "confidence": confidence,
            "recommended_action": rec_action,
            "reason": reason,
            "additional_information_needed": []
        }
