from datetime import datetime
from typing import List, Optional, Any, Dict
from pydantic import BaseModel, EmailStr, Field

# --- AUTH & USER SCHEMAS ---
class UserRegister(BaseModel):
    name: str
    email: EmailStr
    password: str
    phone: Optional[str] = None
    role: str = "USER" # USER, RECYCLING_AGENT, ADMIN
    latitude: Optional[float] = 28.6139 # Default to Delhi/NCR or modern city coordinates
    longitude: Optional[float] = 77.2090

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: str
    name: str
    email: EmailStr
    phone: Optional[str] = None
    role: str
    avatar_url: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    created_at: datetime

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


# --- PRODUCT SCHEMAS ---
class ProductCreate(BaseModel):
    category: str
    brand: Optional[str] = None
    model: Optional[str] = None
    condition: str
    description: Optional[str] = None

class ProductImageResponse(BaseModel):
    id: str
    product_id: str
    storage_path: str
    created_at: datetime

    class Config:
        from_attributes = True

class ProductResponse(BaseModel):
    id: str
    user_id: str
    category: str
    brand: Optional[str] = None
    model: Optional[str] = None
    condition: str
    description: Optional[str] = None
    images: List[ProductImageResponse] = []
    created_at: datetime

    class Config:
        from_attributes = True


# --- AI ANALYSIS & RECOMMENDATION SCHEMAS ---
class AIAnalysisRequest(BaseModel):
    product_id: Optional[str] = None
    image_url: Optional[str] = None
    user_symptoms: Optional[str] = None
    category_hint: Optional[str] = None

class AIAnalysisResult(BaseModel):
    category: str
    brand: str
    model: str
    visible_condition: str
    possible_issue: str
    confidence: float
    recommended_action: str = "RECYCLE" # RECYCLE
    reason: str
    predicted_points: int = 50
    additional_information_needed: List[str] = []

class AIAnalysisResponse(BaseModel):
    id: str
    product_id: str
    status: str
    category: Optional[str]
    brand: Optional[str]
    model: Optional[str]
    detected_issue: Optional[str]
    confidence: float
    analysis_json: Dict[str, Any]
    created_at: datetime

    class Config:
        from_attributes = True

class RecommendationResponse(BaseModel):
    id: str
    product_id: str
    action: str = "RECYCLE" # RECYCLE
    priority: int
    reason: str
    estimated_complexity: str
    predicted_points: int = 50
    created_at: datetime

    class Config:
        from_attributes = True


# --- PARTNER SCHEMAS ---
class PartnerCreate(BaseModel):
    business_name: str
    type: str = "RECYCLING" # RECYCLING
    description: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    address: str
    latitude: float
    longitude: float
    service_categories: List[str] = []

class PartnerResponse(BaseModel):
    id: str
    owner_id: str
    type: str
    business_name: str
    description: Optional[str]
    phone: Optional[str]
    email: Optional[str]
    address: str
    latitude: float
    longitude: float
    service_categories: Optional[List[str]] = []
    verified: bool
    rating: float
    distance_km: Optional[float] = None
    created_at: datetime

    class Config:
        from_attributes = True


# --- SERVICE REQUEST SCHEMAS ---
class ServiceRequestCreate(BaseModel):
    product_id: str
    partner_id: str
    request_type: str = "RECYCLE" # RECYCLE
    description: Optional[str] = None
    scheduled_at: Optional[datetime] = None

class RequestEventResponse(BaseModel):
    id: str
    status: str
    note: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True

class ServiceRequestResponse(BaseModel):
    id: str
    user_id: str
    product_id: str
    partner_id: str
    request_type: str
    description: Optional[str]
    status: str
    scheduled_at: Optional[datetime]
    created_at: datetime
    product: Optional[ProductResponse] = None
    partner: Optional[PartnerResponse] = None
    events: List[RequestEventResponse] = []

    class Config:
        from_attributes = True

class StatusUpdateRequest(BaseModel):
    status: str
    note: Optional[str] = None


# --- VERIFICATION SCHEMAS ---
class VerificationSendResponse(BaseModel):
    request_id: str
    method: str
    otp_code: Optional[str] = None # Returned in demo mode for UI display
    qr_payload: Optional[str] = None
    expires_at: datetime

class VerificationConfirmRequest(BaseModel):
    request_id: str
    code_or_token: str

class VerificationConfirmResponse(BaseModel):
    verified: bool
    message: str
    points_awarded: int = 0


# --- ECO & REWARD SCHEMAS ---
class EcoTransactionResponse(BaseModel):
    id: str
    points: int
    transaction_type: str
    reason: str
    created_at: datetime

    class Config:
        from_attributes = True

class PointsBalanceResponse(BaseModel):
    total_points: int
    earned_points: int
    redeemed_points: int

class RewardResponse(BaseModel):
    id: str
    name: str
    description: Optional[str]
    points_required: int
    image_url: Optional[str]
    active: bool

    class Config:
        from_attributes = True

class RewardRedeemRequest(BaseModel):
    reward_id: str


# --- NOTIFICATION SCHEMAS ---
class NotificationResponse(BaseModel):
    id: str
    type: str
    title: str
    message: str
    read_at: Optional[datetime]
    created_at: datetime

    class Config:
        from_attributes = True


# --- ADMIN SCHEMAS ---
class AdminStatsResponse(BaseModel):
    total_users: int
    total_products_analyzed: int
    total_repairs: int
    total_recycling: int
    verified_partners: int
    eco_points_issued: int
    completed_requests: int

class APIResponse(BaseModel):
    success: bool = True
    data: Optional[Any] = None
    message: str = "Operation successful"
