from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.routers.deps import get_current_user
from app.models.models import User
from app.schemas.schemas import ServiceRequestCreate, ServiceRequestResponse, StatusUpdateRequest, APIResponse
from app.services.request_service import RequestService
from app.services.partner_service import PartnerService

router = APIRouter(prefix="/requests", tags=["Service Requests"])

@router.post("", response_model=APIResponse)
async def create_service_request(
    request_in: ServiceRequestCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    request = await RequestService.create_request(db, current_user.id, request_in)
    return APIResponse(success=True, data=ServiceRequestResponse.model_validate(request), message="Service request created successfully.")

@router.get("", response_model=APIResponse)
async def get_requests(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    if current_user.role in ["REPAIR_PARTNER", "RECYCLING_AGENT"]:
        # Find partner ID for current user
        partner = await PartnerService.get_partner_by_owner_id(db, current_user.id)
        if not partner:
            return APIResponse(success=True, data=[], message="No partner profile registered.")
        requests = await RequestService.get_partner_requests(db, partner.id)
    else:
        requests = await RequestService.get_user_requests(db, current_user.id)

    serialized = [ServiceRequestResponse.model_validate(r) for r in requests]
    return APIResponse(success=True, data=serialized, message="Service requests retrieved.")

@router.get("/{request_id}", response_model=APIResponse)
async def get_request_by_id(
    request_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    req = await RequestService.get_request_by_id(db, request_id)
    return APIResponse(success=True, data=ServiceRequestResponse.model_validate(req), message="Request details retrieved.")

@router.patch("/{request_id}/status", response_model=APIResponse)
async def update_request_status(
    request_id: str,
    status_in: StatusUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    updated = await RequestService.update_request_status(
        db=db,
        request_id=request_id,
        actor_id=current_user.id,
        new_status=status_in.status,
        note=status_in.note
    )
    return APIResponse(success=True, data=ServiceRequestResponse.model_validate(updated), message=f"Request status updated to {status_in.status}.")
