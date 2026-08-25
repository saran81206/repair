from fastapi import APIRouter, Depends
from app.routers.deps import get_current_user
from app.models.models import User
from app.schemas.schemas import UserResponse, APIResponse

router = APIRouter(prefix="/users", tags=["Users"])

@router.get("/me", response_model=APIResponse)
async def get_me(current_user: User = Depends(get_current_user)):
    return APIResponse(success=True, data=UserResponse.model_validate(current_user), message="Profile fetched successfully.")
