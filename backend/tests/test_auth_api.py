import pytest
import asyncio
from fastapi.testclient import TestClient
from app.main import app
from app.core.database import engine, Base
from app.utils.seed import seed_database_data

@pytest.fixture(scope="module", autouse=True)
def setup_test_db():
    async def init_db():
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
        await seed_database_data()
    asyncio.run(init_db())

def test_root_endpoint():
    with TestClient(app) as client:
        response = client.get("/")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "online"

def test_login_demo_user():
    with TestClient(app) as client:
        response = client.post("/api/v1/auth/login", json={
            "email": "user@example.com",
            "password": "password123"
        })
        print("LOGIN RESPONSE:", response.status_code, response.json())
        assert response.status_code == 200
        res = response.json()
        assert res["success"] is True
        assert "access_token" in res["data"]
