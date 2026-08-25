from typing import List
from fastapi import APIRouter, Depends, UploadFile, File
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.routers.deps import get_current_user
from app.models.models import User
from app.schemas.schemas import ProductCreate, ProductResponse, ProductImageResponse, APIResponse
from app.services.product_service import ProductService

router = APIRouter(prefix="/products", tags=["Products"])

@router.post("", response_model=APIResponse)
async def create_product(
    product_in: ProductCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    product = await ProductService.create_product(db, current_user.id, product_in)
    return APIResponse(success=True, data=ProductResponse.model_validate(product), message="Product created successfully.")

@router.get("", response_model=APIResponse)
async def get_my_products(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    products = await ProductService.get_user_products(db, current_user.id)
    serialized = [ProductResponse.model_validate(p) for p in products]
    return APIResponse(success=True, data=serialized, message="Products retrieved.")

@router.get("/{product_id}", response_model=APIResponse)
async def get_product(
    product_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    product = await ProductService.get_product_by_id(db, product_id)
    return APIResponse(success=True, data=ProductResponse.model_validate(product), message="Product details retrieved.")

@router.post("/{product_id}/images", response_model=APIResponse)
async def upload_image(
    product_id: str,
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    image = await ProductService.upload_product_image(db, product_id, file)
    return APIResponse(success=True, data=ProductImageResponse.model_validate(image), message="Image uploaded successfully.")
