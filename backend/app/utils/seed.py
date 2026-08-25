import uuid
from datetime import datetime, timedelta
from sqlalchemy.future import select
from app.core.database import AsyncSessionLocal
from app.core.security import get_password_hash
from app.models.models import (
    User, Product, Partner, Recommendation, ServiceRequest, RequestEvent,
    Verification, EcoTransaction, Reward, Notification
)

async def seed_database_data():
    async with AsyncSessionLocal() as db:
        # Check if already seeded
        res = await db.execute(select(User))
        if res.scalars().first():
            return # Already seeded

        print("Seeding demo database data for Recycling Platform...")

        default_pwd = get_password_hash("password123")

        # 1. USERS
        users_data = [
            # Consumer User
            User(id="user-consumer-1", name="Aarav Sharma", email="user@example.com", password_hash=default_pwd, phone="+91 98765 43210", role="USER", latitude=28.6139, longitude=77.2090),
            User(id="user-consumer-2", name="Priya Patel", email="priya@example.com", password_hash=default_pwd, phone="+91 98765 43211", role="USER", latitude=28.6250, longitude=77.2180),
            
            # Recycling Agent Users
            User(id="user-recycler-1", name="EcoWaste Recycling Hub Owner", email="recycler@example.com", password_hash=default_pwd, phone="+91 98222 33344", role="RECYCLING_AGENT", latitude=28.6100, longitude=77.2050),
            User(id="user-recycler-2", name="CleanEarth E-Waste Hub", email="cleanearth@example.com", password_hash=default_pwd, phone="+91 98222 33345", role="RECYCLING_AGENT", latitude=28.6220, longitude=77.2120),
            User(id="user-recycler-3", name="Urban Metals & Recovery", email="urbanmetals@example.com", password_hash=default_pwd, phone="+91 98222 33346", role="RECYCLING_AGENT", latitude=28.6350, longitude=77.2250),

            # Admin User
            User(id="user-admin-1", name="Platform Administrator", email="admin@example.com", password_hash=default_pwd, phone="+91 99999 99999", role="ADMIN", latitude=28.6139, longitude=77.2090),
        ]
        db.add_all(users_data)
        await db.flush()

        # 2. PARTNERS (Recycling Agents)
        partners_data = [
            Partner(
                id="partner-recycle-1",
                owner_id="user-recycler-1",
                type="RECYCLING",
                business_name="EcoWaste Collection Center",
                description="Government-certified e-waste and glass recycling hub with doorstep pickup.",
                phone="+91 98222 33344",
                email="recycle@ecowaste.org",
                address="12 Connaught Place, New Delhi",
                latitude=28.6315,
                longitude=77.2167,
                service_categories=["glass", "e-waste", "metals", "plastics"],
                verified=True,
                rating=4.9
            ),
            Partner(
                id="partner-recycle-2",
                owner_id="user-recycler-2",
                type="RECYCLING",
                business_name="CleanEarth E-Waste & Scrap Center",
                description="Circular economy collection agent offering instant doorstep pickup for scrap electronics and containers.",
                phone="+91 98222 33345",
                email="pickup@cleanearth.in",
                address="23 Nehru Place, New Delhi",
                latitude=28.5494,
                longitude=77.2520,
                service_categories=["e-waste", "computers", "phones", "glass"],
                verified=True,
                rating=4.8
            ),
            Partner(
                id="partner-recycle-3",
                owner_id="user-recycler-3",
                type="RECYCLING",
                business_name="GreenCycle Urban Metals & Recovery",
                description="Specialized metal alloy and polymer recycling processing plant.",
                phone="+91 98222 33346",
                email="metals@greencycle.org",
                address="88 Okhla Industrial Estate Phase 3, New Delhi",
                latitude=28.5355,
                longitude=77.2633,
                service_categories=["metals", "appliances", "batteries"],
                verified=True,
                rating=4.7
            )
        ]
        db.add_all(partners_data)
        await db.flush()

        # 3. PRODUCTS
        products_data = [
            Product(
                id="prod-1",
                user_id="user-consumer-1",
                category="Glass Storage Jar",
                brand="Borosil",
                model="Airtight 500ml",
                condition="Clean transparent glass",
                description="Airtight storage jar turned in for thermal glass recycling."
            ),
            Product(
                id="prod-2",
                user_id="user-consumer-1",
                category="Smartphone E-Waste",
                brand="Apple",
                model="iPhone 13",
                condition="Shattered screen glass & worn battery",
                description="Legacy smartphone for metal component extraction and recycling."
            ),
            Product(
                id="prod-3",
                user_id="user-consumer-2",
                category="Legacy Cathode TV",
                brand="Sony",
                model="Trinitron 21",
                condition="Obsolete CRT television",
                description="Old television stored in attic for 10 years."
            )
        ]
        db.add_all(products_data)
        await db.flush()

        # 3b. RECOMMENDATIONS WITH PREDICTED POINTS
        recs_data = [
            Recommendation(
                id="rec-1",
                product_id="prod-1",
                action="RECYCLE",
                priority=1,
                reason="100% pure silicate glass suitable for remanufacturing.",
                estimated_complexity="LOW",
                predicted_points=50
            ),
            Recommendation(
                id="rec-2",
                product_id="prod-2",
                action="RECYCLE",
                priority=1,
                reason="Precious metal circuit extraction and e-waste processing.",
                estimated_complexity="MEDIUM",
                predicted_points=120
            ),
            Recommendation(
                id="rec-3",
                product_id="prod-3",
                action="RECYCLE",
                priority=1,
                reason="Zero-landfill hazardous CRT e-waste recovery.",
                estimated_complexity="HIGH",
                predicted_points=80
            )
        ]
        db.add_all(recs_data)
        await db.flush()

        # 4. SERVICE REQUESTS
        req1 = ServiceRequest(
            id="req-1",
            user_id="user-consumer-1",
            product_id="prod-1",
            partner_id="partner-recycle-1",
            request_type="RECYCLE",
            description="Doorstep pickup of glass storage jar for recycling.",
            status="IN_PROGRESS",
            scheduled_at=datetime.utcnow() + timedelta(days=1)
        )
        req2 = ServiceRequest(
            id="req-2",
            user_id="user-consumer-1",
            product_id="prod-2",
            partner_id="partner-recycle-2",
            request_type="RECYCLE",
            description="Handover of iPhone 13 e-waste for rare earth recycling.",
            status="VERIFIED",
            scheduled_at=datetime.utcnow() - timedelta(days=2)
        )
        db.add_all([req1, req2])
        await db.flush()

        # 5. ECO TRANSACTIONS
        eco_txs = [
            EcoTransaction(
                id="tx-1",
                user_id="user-consumer-1",
                request_id="req-2",
                points=120,
                transaction_type="EARNED_RECYCLE",
                reason="Predicted Eco-Points (120 pts) credited for recycling Smartphone E-Waste handover."
            )
        ]
        db.add_all(eco_txs)
        await db.flush()

        # 6. REWARDS CATALOG
        rewards_data = [
            Reward(
                id="rew-1",
                name="Tree Plantation Certificate in Your Name",
                description="Plant 1 sapling through our NGO partner with real-time GPS tracking link.",
                points_required=100,
                image_url="https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=400&q=80",
                active=True
            ),
            Reward(
                id="rew-2",
                name="Free Doorstep Recycling Pickup Pass",
                description="Get 100% waived pickup fees for heavy scrap containers or bulk e-waste collection.",
                points_required=150,
                image_url="https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=400&q=80",
                active=True
            ),
            Reward(
                id="rew-3",
                name="Eco-Voucher: ₹500 Sustainable Store Credit",
                description="Redeemable at participating eco-friendly consumer goods stores.",
                points_required=250,
                image_url="https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=400&q=80",
                active=True
            ),
            Reward(
                id="rew-4",
                name="Organic Compost & Gardening Kit",
                description="100% recycled organic compost bag delivered to your home.",
                points_required=200,
                image_url="https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=400&q=80",
                active=True
            )
        ]
        db.add_all(rewards_data)

        # 7. NOTIFICATIONS
        notifs = [
            Notification(
                id="n-1",
                user_id="user-consumer-1",
                type="POINTS_EARNED",
                title="Eco-Points Credited! 🌱",
                message="You earned 120 Eco-Points for completing your Smartphone recycling handover."
            )
        ]
        db.add_all(notifs)

        await db.commit()
        print("Database successfully seeded!")
