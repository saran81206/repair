from typing import List, Dict, Any
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.sql import func
from fastapi import HTTPException
from app.models.models import User, Product, ServiceRequest, Partner, EcoTransaction, AdminAuditLog

class AdminService:
    @staticmethod
    async def get_dashboard_stats(db: AsyncSession) -> Dict[str, Any]:
        # Count total users
        u_res = await db.execute(select(func.count(User.id)))
        total_users = u_res.scalar() or 0

        # Count total products analyzed
        p_res = await db.execute(select(func.count(Product.id)))
        total_products = p_res.scalar() or 0

        # Count total repairs
        rep_res = await db.execute(select(func.count(ServiceRequest.id)).filter(ServiceRequest.request_type == "REPAIR"))
        total_repairs = rep_res.scalar() or 0

        # Count total recycling
        rec_res = await db.execute(select(func.count(ServiceRequest.id)).filter(ServiceRequest.request_type == "RECYCLE"))
        total_recycling = rec_res.scalar() or 0

        # Count verified partners
        part_res = await db.execute(select(func.count(Partner.id)).filter(Partner.verified == True))
        verified_partners = part_res.scalar() or 0

        # Sum eco points issued
        pts_res = await db.execute(select(func.sum(EcoTransaction.points)).filter(EcoTransaction.points > 0))
        eco_points_issued = pts_res.scalar() or 0

        # Count completed requests
        comp_res = await db.execute(select(func.count(ServiceRequest.id)).filter(ServiceRequest.status.in_(["COMPLETED", "VERIFIED"])))
        completed_requests = comp_res.scalar() or 0

        return {
            "total_users": total_users,
            "total_products_analyzed": total_products,
            "total_repairs": total_repairs,
            "total_recycling": total_recycling,
            "verified_partners": verified_partners,
            "eco_points_issued": eco_points_issued,
            "completed_requests": completed_requests
        }

    @staticmethod
    async def toggle_partner_verification(
        db: AsyncSession,
        admin_id: str,
        partner_id: str,
        verified: bool
    ) -> Partner:
        stmt = select(Partner).filter(Partner.id == partner_id)
        res = await db.execute(stmt)
        partner = res.scalars().first()
        if not partner:
            raise HTTPException(status_code=404, detail="Partner not found.")

        partner.verified = verified
        db.add(partner)

        # Audit Log
        audit = AdminAuditLog(
            admin_id=admin_id,
            action="VERIFY_PARTNER" if verified else "UNVERIFY_PARTNER",
            entity_type="PARTNER",
            entity_id=partner_id,
            metadata_json={"business_name": partner.business_name, "verified": verified}
        )
        db.add(audit)

        await db.commit()
        await db.refresh(partner)
        return partner
