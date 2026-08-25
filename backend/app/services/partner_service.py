from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from fastapi import HTTPException
from app.models.models import Partner
from app.schemas.schemas import PartnerCreate
from app.integrations.maps import MapsService

class PartnerService:
    @staticmethod
    async def create_partner(db: AsyncSession, owner_id: str, partner_in: PartnerCreate) -> Partner:
        db_partner = Partner(
            owner_id=owner_id,
            type=partner_in.type,
            business_name=partner_in.business_name,
            description=partner_in.description,
            phone=partner_in.phone,
            email=partner_in.email,
            address=partner_in.address,
            latitude=partner_in.latitude,
            longitude=partner_in.longitude,
            service_categories=partner_in.service_categories,
            verified=True, # Auto-verify seed/registered partners in demo mode
            rating=4.8
        )
        db.add(db_partner)
        await db.commit()
        await db.refresh(db_partner)
        return db_partner

    @staticmethod
    async def get_nearby_partners(
        db: AsyncSession,
        user_lat: float,
        user_lng: float,
        partner_type: Optional[str] = None,
        category: Optional[str] = None,
        max_distance_km: float = 50.0
    ) -> List[Partner]:
        stmt = select(Partner)
        if partner_type and partner_type.upper() != "ALL":
            # Match exact partner type or 'BOTH'
            stmt = stmt.filter((Partner.type == partner_type.upper()) | (Partner.type == "BOTH"))
        
        result = await db.execute(stmt)
        partners = result.scalars().all()

        # Calculate distances and sort
        sorted_partners = MapsService.filter_and_sort_partners(
            partners=list(partners),
            user_lat=user_lat,
            user_lng=user_lng,
            max_distance_km=max_distance_km
        )
        return sorted_partners

    @staticmethod
    async def get_partner_by_id(db: AsyncSession, partner_id: str) -> Partner:
        stmt = select(Partner).filter(Partner.id == partner_id)
        result = await db.execute(stmt)
        partner = result.scalars().first()
        if not partner:
            raise HTTPException(status_code=404, detail="Partner not found.")
        return partner

    @staticmethod
    async def get_partner_by_owner_id(db: AsyncSession, owner_id: str) -> Optional[Partner]:
        stmt = select(Partner).filter(Partner.owner_id == owner_id)
        result = await db.execute(stmt)
        return result.scalars().first()
