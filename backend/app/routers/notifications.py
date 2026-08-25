from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.core.database import get_db
from app.routers.deps import get_current_user
from app.models.models import User, Notification
from app.schemas.schemas import NotificationResponse, APIResponse

router = APIRouter(prefix="/notifications", tags=["Notifications"])

@router.get("", response_model=APIResponse)
async def get_user_notifications(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    stmt = (
        select(Notification)
        .filter(Notification.user_id == current_user.id)
        .order_by(Notification.created_at.desc())
    )
    res = await db.execute(stmt)
    notifs = res.scalars().all()
    serialized = [NotificationResponse.model_validate(n) for n in notifs]
    return APIResponse(success=True, data=serialized, message="Notifications fetched.")

@router.patch("/{notification_id}/read", response_model=APIResponse)
async def mark_notification_read(
    notification_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    stmt = select(Notification).filter(Notification.id == notification_id, Notification.user_id == current_user.id)
    res = await db.execute(stmt)
    notif = res.scalars().first()
    if not notif:
        raise HTTPException(status_code=404, detail="Notification not found.")

    notif.read_at = datetime.utcnow()
    await db.commit()
    return APIResponse(success=True, data=NotificationResponse.model_validate(notif), message="Notification marked as read.")
