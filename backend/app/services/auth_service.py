from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from fastapi import HTTPException, status
from app.models.models import User
from app.schemas.schemas import UserRegister, UserLogin, UserResponse
from app.core.security import get_password_hash, verify_password, create_access_token

class AuthService:
    @staticmethod
    async def register_user(db: AsyncSession, user_in: UserRegister) -> dict:
        result = await db.execute(select(User).filter(User.email == user_in.email))
        existing_user = result.scalars().first()
        if existing_user:
            raise HTTPException(status_code=400, detail="User with this email already exists.")

        hashed_password = get_password_hash(user_in.password)
        db_user = User(
            name=user_in.name,
            email=user_in.email,
            password_hash=hashed_password,
            phone=user_in.phone,
            role=user_in.role,
            latitude=user_in.latitude or 28.6139,
            longitude=user_in.longitude or 77.2090
        )
        db.add(db_user)
        await db.commit()
        await db.refresh(db_user)

        token = create_access_token(subject=db_user.id, role=db_user.role)
        return {
            "access_token": token,
            "token_type": "bearer",
            "user": UserResponse.model_validate(db_user)
        }

    @staticmethod
    async def login_user(db: AsyncSession, user_in: UserLogin) -> dict:
        result = await db.execute(select(User).filter(User.email == user_in.email))
        user = result.scalars().first()
        if not user or not verify_password(user_in.password, user.password_hash):
            raise HTTPException(status_code=401, detail="Invalid email or password.")

        token = create_access_token(subject=user.id, role=user.role)
        return {
            "access_token": token,
            "token_type": "bearer",
            "user": UserResponse.model_validate(user)
        }
