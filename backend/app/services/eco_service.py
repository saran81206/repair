from typing import List, Dict, Any
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.models.models import EcoTransaction, ServiceRequest, Recommendation, Product, AIAnalysis

class EcoService:
    @staticmethod
    async def award_completion_points(
        db: AsyncSession,
        user_id: str,
        request_id: str,
        request_type: str
    ) -> int:
        # Check if points already awarded for this request_id (Prevent Double-Claiming)
        stmt = select(EcoTransaction).filter(EcoTransaction.request_id == request_id)
        res = await db.execute(stmt)
        if res.scalars().first():
            return 0 # Already awarded

        # Fetch Service Request & associated product recommendations for predicted points
        req_stmt = select(ServiceRequest).filter(ServiceRequest.id == request_id)
        req_res = await db.execute(req_stmt)
        service_req = req_res.scalars().first()

        points = 50 # Default predicted points
        product_title = "recyclable product"

        if service_req and service_req.product_id:
            # Query recommendation or analysis for predicted points
            rec_stmt = (
                select(Recommendation)
                .filter(Recommendation.product_id == service_req.product_id)
                .order_by(Recommendation.created_at.desc())
            )
            rec_res = await db.execute(rec_stmt)
            rec = rec_res.scalars().first()
            if rec and getattr(rec, "predicted_points", None):
                points = rec.predicted_points

            prod_stmt = select(Product).filter(Product.id == service_req.product_id)
            prod_res = await db.execute(prod_stmt)
            prod = prod_res.scalars().first()
            if prod:
                product_title = f"{prod.category} ({prod.brand or ''} {prod.model or ''})".strip()

        db_tx = EcoTransaction(
            user_id=user_id,
            request_id=request_id,
            points=points,
            transaction_type="EARNED_RECYCLE",
            reason=f"Predicted Eco-Points ({points} pts) credited for recycling {product_title} handover."
        )
        db.add(db_tx)
        await db.flush()

        return points

    @staticmethod
    async def get_user_balance(db: AsyncSession, user_id: str) -> Dict[str, int]:
        stmt = select(EcoTransaction).filter(EcoTransaction.user_id == user_id)
        res = await db.execute(stmt)
        transactions = res.scalars().all()

        earned = sum(tx.points for tx in transactions if tx.points > 0)
        redeemed = abs(sum(tx.points for tx in transactions if tx.points < 0))
        total_balance = earned - redeemed

        return {
            "total_points": total_balance,
            "earned_points": earned,
            "redeemed_points": redeemed
        }

    @staticmethod
    async def get_user_transactions(db: AsyncSession, user_id: str) -> List[EcoTransaction]:
        stmt = (
            select(EcoTransaction)
            .filter(EcoTransaction.user_id == user_id)
            .order_by(EcoTransaction.created_at.desc())
        )
        res = await db.execute(stmt)
        return list(res.scalars().all())
