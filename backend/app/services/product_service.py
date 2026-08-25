import os
import uuid
from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload
from fastapi import HTTPException, UploadFile
from app.models.models import Product, ProductImage
from app.schemas.schemas import ProductCreate
from app.core.config import settings

class ProductService:
    @staticmethod
    async def create_product(db: AsyncSession, user_id: str, product_in: ProductCreate) -> Product:
        db_product = Product(
            user_id=user_id,
            category=product_in.category,
            brand=product_in.brand,
            model=product_in.model,
            condition=product_in.condition,
            description=product_in.description
        )
        db.add(db_product)
        await db.commit()
        await db.refresh(db_product)
        return db_product

    @staticmethod
    async def upload_product_image(db: AsyncSession, product_id: str, file: UploadFile) -> ProductImage:
        os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
        file_ext = os.path.splitext(file.filename)[1] or ".jpg"
        filename = f"{uuid.uuid4()}{file_ext}"
        file_path = os.path.join(settings.UPLOAD_DIR, filename)

        contents = await file.read()
        with open(file_path, "wb") as f:
            f.write(contents)

        db_image = ProductImage(
            product_id=product_id,
            storage_path=f"/uploads/{filename}",
            mime_type=file.content_type or "image/jpeg",
            file_size=len(contents)
        )
        db.add(db_image)
        await db.commit()
        await db.refresh(db_image)
        return db_image

    @staticmethod
    async def get_user_products(db: AsyncSession, user_id: str) -> List[Product]:
        stmt = select(Product).filter(Product.user_id == user_id).options(selectinload(Product.images)).order_by(Product.created_at.desc())
        result = await db.execute(stmt)
        return result.scalars().all()

    @staticmethod
    async def get_product_by_id(db: AsyncSession, product_id: str) -> Product:
        stmt = select(Product).filter(Product.id == product_id).options(selectinload(Product.images))
        result = await db.execute(stmt)
        product = result.scalars().first()
        if not product:
            raise HTTPException(status_code=404, detail="Product not found.")
        return product
