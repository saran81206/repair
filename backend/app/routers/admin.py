from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload
from app.core.database import get_db
from app.routers.deps import require_role
from app.models.models import User, Partner, ServiceRequest
from app.schemas.schemas import AdminStatsResponse, PartnerResponse, ServiceRequestResponse, APIResponse
from app.services.admin_service import AdminService

router = APIRouter(prefix="/admin", tags=["Admin Portal"])

@router.get("/dashboard", response_model=APIResponse)
async def get_admin_dashboard(
    current_admin: User = Depends(require_role(["ADMIN"])),
    db: AsyncSession = Depends(get_db)
):
    stats = await AdminService.get_dashboard_stats(db)
    return APIResponse(success=True, data=stats, message="Admin dashboard statistics retrieved.")

@router.get("/partners", response_model=APIResponse)
async def list_all_partners(
    current_admin: User = Depends(require_role(["ADMIN"])),
    db: AsyncSession = Depends(get_db)
):
    stmt = select(Partner).order_by(Partner.created_at.desc())
    res = await db.execute(stmt)
    partners = res.scalars().all()
    serialized = [PartnerResponse.model_validate(p) for p in partners]
    return APIResponse(success=True, data=serialized, message="All partner accounts retrieved.")

@router.patch("/partners/{partner_id}", response_model=APIResponse)
async def toggle_partner_verification(
    partner_id: str,
    verified: bool = True,
    current_admin: User = Depends(require_role(["ADMIN"])),
    db: AsyncSession = Depends(get_db)
):
    updated = await AdminService.toggle_partner_verification(
        db=db,
        admin_id=current_admin.id,
        partner_id=partner_id,
        verified=verified
    )
    return APIResponse(success=True, data=PartnerResponse.model_validate(updated), message=f"Partner verification status updated to {verified}.")

@router.get("/requests", response_model=APIResponse)
async def monitor_all_requests(
    current_admin: User = Depends(require_role(["ADMIN"])),
    db: AsyncSession = Depends(get_db)
):
    stmt = (
        select(ServiceRequest)
        .options(
            selectinload(ServiceRequest.product),
            selectinload(ServiceRequest.partner),
            selectinload(ServiceRequest.events)
        )
        .order_by(ServiceRequest.created_at.desc())
    )
    res = await db.execute(stmt)
    requests = res.scalars().all()
    serialized = [ServiceRequestResponse.model_validate(r) for r in requests]
    return APIResponse(success=True, data=serialized, message="Global service requests retrieved.")
