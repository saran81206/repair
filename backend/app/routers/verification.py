from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.routers.deps import get_current_user
from app.models.models import User
from app.schemas.schemas import VerificationSendResponse, VerificationConfirmRequest, APIResponse
from app.services.verification_service import VerificationService

router = APIRouter(prefix="/verification", tags=["Verification"])

@router.post("/send", response_model=APIResponse)
async def generate_verification_code(
    request_id: str,
    method: str = "OTP",
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    result = await VerificationService.create_verification(db, request_id, method)
    return APIResponse(success=True, data=result, message=f"Verification {method} generated successfully.")

@router.post("/confirm", response_model=APIResponse)
async def confirm_verification(
    payload: VerificationConfirmRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    result = await VerificationService.confirm_verification(
        db=db,
        request_id=payload.request_id,
        code_or_token=payload.code_or_token,
        actor_id=current_user.id
    )
    return APIResponse(success=True, data=result, message=result["message"])
