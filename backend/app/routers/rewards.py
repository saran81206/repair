from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.routers.deps import get_current_user
from app.models.models import User
from app.schemas.schemas import RewardRedeemRequest, RewardResponse, EcoTransactionResponse, PointsBalanceResponse, APIResponse
from app.services.eco_service import EcoService
from app.services.reward_service import RewardService

router = APIRouter(prefix="/rewards", tags=["Eco Rewards"])

@router.get("/balance", response_model=APIResponse)
async def get_points_balance(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    balance = await EcoService.get_user_balance(db, current_user.id)
    return APIResponse(success=True, data=balance, message="Points balance retrieved.")

@router.get("/transactions", response_model=APIResponse)
async def get_transactions_history(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    txs = await EcoService.get_user_transactions(db, current_user.id)
    serialized = [EcoTransactionResponse.model_validate(t) for t in txs]
    return APIResponse(success=True, data=serialized, message="Eco transaction history retrieved.")

@router.get("/catalog", response_model=APIResponse)
async def get_rewards_catalog(
    db: AsyncSession = Depends(get_db)
):
    rewards = await RewardService.get_active_rewards(db)
    serialized = [RewardResponse.model_validate(r) for r in rewards]
    return APIResponse(success=True, data=serialized, message="Rewards catalog retrieved.")

@router.post("/redeem", response_model=APIResponse)
async def redeem_reward(
    payload: RewardRedeemRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    result = await RewardService.redeem_reward(db, current_user.id, payload.reward_id)
    return APIResponse(success=True, data=result, message=result["message"])
