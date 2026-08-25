from typing import Optional, List
from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.routers.deps import get_current_user
from app.models.models import User
from app.schemas.schemas import PartnerCreate, PartnerResponse, APIResponse
from app.services.partner_service import PartnerService

router = APIRouter(prefix="/partners", tags=["Partners"])

@router.get("/nearby", response_model=APIResponse)
async def get_nearby_partners(
    lat: float = Query(28.6139, description="User latitude"),
    lng: float = Query(77.2090, description="User longitude"),
    type: Optional[str] = Query(None, description="REPAIR, RECYCLING, or ALL"),
    max_distance_km: float = Query(50.0, description="Search radius in kilometers"),
    db: AsyncSession = Depends(get_db)
):
    partners = await PartnerService.get_nearby_partners(
        db=db,
        user_lat=lat,
        user_lng=lng,
        partner_type=type,
        max_distance_km=max_distance_km
    )
    serialized = []
    for p in partners:
        p_dict = PartnerResponse.model_validate(p).model_dump()
        p_dict["distance_km"] = getattr(p, "distance_km", None)
        serialized.append(p_dict)

    return APIResponse(success=True, data=serialized, message="Nearby partners retrieved successfully.")

@router.post("", response_model=APIResponse)
async def create_partner(
    partner_in: PartnerCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    partner = await PartnerService.create_partner(db, current_user.id, partner_in)
    return APIResponse(success=True, data=PartnerResponse.model_validate(partner), message="Partner profile registered.")

@router.get("/{partner_id}", response_model=APIResponse)
async def get_partner(
    partner_id: str,
    db: AsyncSession = Depends(get_db)
):
    partner = await PartnerService.get_partner_by_id(db, partner_id)
    return APIResponse(success=True, data=PartnerResponse.model_validate(partner), message="Partner details retrieved.")
