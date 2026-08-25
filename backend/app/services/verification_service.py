import random
import string
from datetime import datetime, timedelta
from typing import Dict, Any
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from fastapi import HTTPException
from app.models.models import Verification, ServiceRequest, RequestEvent, Notification
from app.core.security import hash_otp
from app.services.eco_service import EcoService

class VerificationService:
    @staticmethod
    async def create_verification(
        db: AsyncSession,
        request_id: str,
        method: str = "OTP"
    ) -> Dict[str, Any]:
        req_stmt = select(ServiceRequest).filter(ServiceRequest.id == request_id)
        req_res = await db.execute(req_stmt)
        request = req_res.scalars().first()
        if not request:
            raise HTTPException(status_code=404, detail="Service request not found.")

        # Generate OTP or QR token
        if method.upper() == "QR":
            raw_code = f"QR-VERIFY-{request_id[:8]}-{''.join(random.choices(string.ascii_uppercase + string.digits, k=6))}"
        else:
            raw_code = f"{random.randint(100000, 999999)}"

        hashed_code = hash_otp(raw_code)
        expires_at = datetime.utcnow() + timedelta(minutes=15)

        db_verification = Verification(
            request_id=request_id,
            method=method.upper(),
            code_hash=hashed_code,
            expires_at=expires_at,
            attempts=0
        )
        db.add(db_verification)

        # Update status to VERIFICATION_PENDING
        request.status = "VERIFICATION_PENDING"
        db.add(request)

        await db.commit()

        return {
            "request_id": request_id,
            "method": method.upper(),
            "otp_code": raw_code if method.upper() == "OTP" else None,
            "qr_payload": raw_code if method.upper() == "QR" else None,
            "expires_at": expires_at
        }

    @staticmethod
    async def confirm_verification(
        db: AsyncSession,
        request_id: str,
        code_or_token: str,
        actor_id: str
    ) -> Dict[str, Any]:
        ver_stmt = (
            select(Verification)
            .filter(Verification.request_id == request_id)
            .order_by(Verification.created_at.desc())
        )
        ver_res = await db.execute(ver_stmt)
        verification = ver_res.scalars().first()
        if not verification:
            raise HTTPException(status_code=404, detail="No active verification code found for this request.")

        if verification.verified_at is not None:
            raise HTTPException(status_code=400, detail="Request has already been verified.")

        if datetime.utcnow() > verification.expires_at:
            raise HTTPException(status_code=400, detail="Verification code has expired. Please request a new code.")

        if verification.attempts >= 5:
            raise HTTPException(status_code=400, detail="Maximum verification attempts exceeded.")

        # Hash provided code and match
        hashed_input = hash_otp(code_or_token.strip())
        if hashed_input != verification.code_hash and code_or_token.strip() != verification.code_hash:
            verification.attempts += 1
            await db.commit()
            raise HTTPException(status_code=400, detail="Invalid verification code. Please try again.")

        # Mark verification success
        verification.verified_at = datetime.utcnow()
        db.add(verification)

        # Update service request status to VERIFIED
        req_stmt = select(ServiceRequest).filter(ServiceRequest.id == request_id)
        req_res = await db.execute(req_stmt)
        request = req_res.scalars().first()
        request.status = "VERIFIED"
        db.add(request)

        # Audit Event
        event = RequestEvent(
            request_id=request_id,
            actor_id=actor_id,
            status="VERIFIED",
            note=f"Completion verified via {verification.method}."
        )
        db.add(event)

        await db.flush()

        # Award Eco-Points (anti-duplication enforced inside EcoService)
        points_awarded = await EcoService.award_completion_points(
            db=db,
            user_id=request.user_id,
            request_id=request.id,
            request_type=request.request_type
        )

        # Send User Notification
        notif = Notification(
            user_id=request.user_id,
            type="POINTS_EARNED",
            title="Eco-Points Awarded! 🌱",
            message=f"Your {request.request_type} action was verified. You earned {points_awarded} Eco-Points!"
        )
        db.add(notif)

        await db.commit()

        return {
            "verified": True,
            "message": f"Service successfully verified! {points_awarded} Eco-Points credited.",
            "points_awarded": points_awarded
        }
