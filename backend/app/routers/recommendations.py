from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.core.database import get_db
from app.routers.deps import get_current_user
from app.models.models import User, Recommendation
from app.schemas.schemas import RecommendationResponse, APIResponse

router = APIRouter(prefix="/recommendations", tags=["Recommendations"])

@router.get("/{product_id}", response_model=APIResponse)
async def get_product_recommendation(
    product_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    stmt = select(Recommendation).filter(Recommendation.product_id == product_id).order_by(Recommendation.created_at.desc())
    res = await db.execute(stmt)
    rec = res.scalars().first()
    if not rec:
        raise HTTPException(status_code=404, detail="No recommendation found for this product.")
    
    return APIResponse(success=True, data=RecommendationResponse.model_validate(rec), message="Recommendation retrieved.")
