from datetime import datetime
from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload
from fastapi import HTTPException
from app.models.models import ServiceRequest, RequestEvent, Notification, Product, Partner, User
from app.schemas.schemas import ServiceRequestCreate

VALID_STATUSES = {
    "PENDING", "ACCEPTED", "REJECTED", "SCHEDULED",
    "IN_PROGRESS", "COMPLETED", "CANCELLED", "VERIFICATION_PENDING", "VERIFIED"
}

class RequestService:
    @staticmethod
    async def create_request(db: AsyncSession, user_id: str, request_in: ServiceRequestCreate) -> ServiceRequest:
        # Validate product and partner existence
        prod_stmt = select(Product).filter(Product.id == request_in.product_id)
        prod_res = await db.execute(prod_stmt)
        if not prod_res.scalars().first():
            raise HTTPException(status_code=404, detail="Product not found.")

        part_stmt = select(Partner).filter(Partner.id == request_in.partner_id)
        part_res = await db.execute(part_stmt)
        partner = part_res.scalars().first()
        if not partner:
            raise HTTPException(status_code=404, detail="Partner not found.")

        db_request = ServiceRequest(
            user_id=user_id,
            product_id=request_in.product_id,
            partner_id=request_in.partner_id,
            request_type=request_in.request_type,
            description=request_in.description,
            status="PENDING",
            scheduled_at=request_in.scheduled_at or datetime.utcnow()
        )
        db.add(db_request)
        await db.flush()

        # Audit Event
        event = RequestEvent(
            request_id=db_request.id,
            actor_id=user_id,
            status="PENDING",
            note="Service request created by user."
        )
        db.add(event)

        # Send Notification to Partner Owner
        notif = Notification(
            user_id=partner.owner_id,
            type="NEW_REQUEST",
            title="New Service Request Received",
            message=f"You have a new {request_in.request_type} request for business {partner.business_name}."
        )
        db.add(notif)

        await db.commit()
        await db.refresh(db_request)
        return await RequestService.get_request_by_id(db, db_request.id)

    @staticmethod
    async def update_request_status(
        db: AsyncSession,
        request_id: str,
        actor_id: str,
        new_status: str,
        note: Optional[str] = None
    ) -> ServiceRequest:
        status_upper = new_status.upper()
        if status_upper not in VALID_STATUSES:
            raise HTTPException(status_code=400, detail=f"Invalid status: {new_status}")

        req_stmt = select(ServiceRequest).filter(ServiceRequest.id == request_id)
        req_res = await db.execute(req_stmt)
        db_request = req_res.scalars().first()
        if not db_request:
            raise HTTPException(status_code=404, detail="Service request not found.")

        db_request.status = status_upper
        db_request.updated_at = datetime.utcnow()

        event = RequestEvent(
            request_id=db_request.id,
            actor_id=actor_id,
            status=status_upper,
            note=note or f"Status updated to {status_upper}"
        )
        db.add(event)

        # Notify user of status update
        notif = Notification(
            user_id=db_request.user_id,
            type="STATUS_UPDATE",
            title=f"Request Status: {status_upper}",
            message=f"Your request status has been updated to {status_upper}."
        )
        db.add(notif)

        await db.commit()
        return await RequestService.get_request_by_id(db, request_id)

    @staticmethod
    async def get_user_requests(db: AsyncSession, user_id: str) -> List[ServiceRequest]:
        stmt = (
            select(ServiceRequest)
            .filter(ServiceRequest.user_id == user_id)
            .options(
                selectinload(ServiceRequest.product),
                selectinload(ServiceRequest.partner),
                selectinload(ServiceRequest.events)
            )
            .order_by(ServiceRequest.created_at.desc())
        )
        result = await db.execute(stmt)
        return result.scalars().all()

    @staticmethod
    async def get_partner_requests(db: AsyncSession, partner_id: str) -> List[ServiceRequest]:
        stmt = (
            select(ServiceRequest)
            .filter(ServiceRequest.partner_id == partner_id)
            .options(
                selectinload(ServiceRequest.product),
                selectinload(ServiceRequest.partner),
                selectinload(ServiceRequest.events)
            )
            .order_by(ServiceRequest.created_at.desc())
        )
        result = await db.execute(stmt)
        return result.scalars().all()

    @staticmethod
    async def get_request_by_id(db: AsyncSession, request_id: str) -> ServiceRequest:
        stmt = (
            select(ServiceRequest)
            .filter(ServiceRequest.id == request_id)
            .options(
                selectinload(ServiceRequest.product),
                selectinload(ServiceRequest.partner),
                selectinload(ServiceRequest.events)
            )
        )
        result = await db.execute(stmt)
        req = result.scalars().first()
        if not req:
            raise HTTPException(status_code=404, detail="Service request not found.")
        return req
