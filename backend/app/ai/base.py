from abc import ABC, abstractmethod
from typing import Dict, Any, Optional

class VisionProvider(ABC):
    @abstractmethod
    async def analyze_image(self, image_bytes: bytes, filename: str = "") -> Dict[str, Any]:
        pass

class OCRProvider(ABC):
    @abstractmethod
    async def extract_text(self, image_bytes: bytes) -> str:
        pass

class LLMProvider(ABC):
    @abstractmethod
    async def generate_structured_json(self, prompt: str, image_bytes: Optional[bytes] = None) -> Dict[str, Any]:
        pass

class DiagnosisService(ABC):
    @abstractmethod
    async def diagnose_product(self, image_bytes: bytes, filename: str, symptoms: Optional[str] = None, category_hint: Optional[str] = None) -> Dict[str, Any]:
        pass
