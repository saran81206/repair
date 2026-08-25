from typing import List, Dict, Any
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from fastapi import HTTPException
from app.models.models import Reward, Redemption, EcoTransaction, Notification
from app.services.eco_service import EcoService

class RewardService:
    @staticmethod
    async def get_active_rewards(db: AsyncSession) -> List[Reward]:
        stmt = select(Reward).filter(Reward.active == True).order_by(Reward.points_required.asc())
        res = await db.execute(stmt)
        return list(res.scalars().all())

    @staticmethod
    async def redeem_reward(db: AsyncSession, user_id: str, reward_id: str) -> Dict[str, Any]:
        # Fetch reward
        rew_stmt = select(Reward).filter(Reward.id == reward_id, Reward.active == True)
        rew_res = await db.execute(rew_stmt)
        reward = rew_res.scalars().first()
        if not reward:
            raise HTTPException(status_code=404, detail="Reward not found or inactive.")

        # Check balance
        balance = await EcoService.get_user_balance(db, user_id)
        if balance["total_points"] < reward.points_required:
            raise HTTPException(
                status_code=400,
                detail=f"Insufficient Eco-Points. Required: {reward.points_required}, Available: {balance['total_points']}"
            )

        # Create redemption
        redemption = Redemption(
            user_id=user_id,
            reward_id=reward_id,
            points=reward.points_required,
            status="COMPLETED"
        )
        db.add(redemption)

        # Transactional points deduction entry
        tx = EcoTransaction(
            user_id=user_id,
            request_id=None,
            points=-reward.points_required,
            transaction_type="REDEEMED",
            reason=f"Redeemed reward: {reward.name}"
        )
        db.add(tx)

        # Send user notification
        notif = Notification(
            user_id=user_id,
            type="REWARD_REDEEMED",
            title="Reward Redeemed! 🎉",
            message=f"You successfully redeemed '{reward.name}' for {reward.points_required} Eco-Points."
        )
        db.add(notif)

        await db.commit()

        return {
            "success": True,
            "message": f"Successfully redeemed '{reward.name}'!",
            "reward_name": reward.name,
            "points_deducted": reward.points_required,
            "remaining_points": balance["total_points"] - reward.points_required
        }
