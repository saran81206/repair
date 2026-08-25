from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.schemas.schemas import UserRegister, UserLogin, Token, APIResponse
from app.services.auth_service import AuthService

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/register", response_model=APIResponse)
async def register(user_in: UserRegister, db: AsyncSession = Depends(get_db)):
    result = await AuthService.register_user(db, user_in)
    return APIResponse(success=True, data=result, message="User registered successfully.")

@router.post("/login", response_model=APIResponse)
async def login(user_in: UserLogin, db: AsyncSession = Depends(get_db)):
    result = await AuthService.login_user(db, user_in)
    return APIResponse(success=True, data=result, message="Login successful.")
