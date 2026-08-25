import json
import traceback
from typing import Optional
from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.routers.deps import get_optional_current_user
from app.models.models import User, AIAnalysis, Recommendation, Product
from app.schemas.schemas import APIResponse, ProductCreate
from app.ai.diagnosis import run_ai_diagnosis
from app.services.product_service import ProductService

router = APIRouter(prefix="/analysis", tags=["AI Analysis"])

@router.post("", response_model=APIResponse)
async def analyze_product_image(
    file: Optional[UploadFile] = File(None),
    product_id: Optional[str] = Form(None),
    user_symptoms: Optional[str] = Form(None),
    category_hint: Optional[str] = Form(None),
    current_user: Optional[User] = Depends(get_optional_current_user),
    db: AsyncSession = Depends(get_db)
):
    try:
        image_bytes = b""
        filename = "product.jpg"

        if file:
            try:
                image_bytes = await file.read()
                filename = file.filename or "product.jpg"
            except Exception as fe:
                print(f"Error reading file bytes: {fe}")

        # If product_id is given but product exists, retrieve info
        if product_id:
            try:
                prod = await ProductService.get_product_by_id(db, product_id)
                category_hint = category_hint or prod.category
                user_symptoms = user_symptoms or prod.description
            except Exception:
                pass

        # Execute AI Assessment Pipeline
        result = await run_ai_diagnosis(
            image_bytes=image_bytes,
            filename=filename,
            symptoms=user_symptoms,
            category_hint=category_hint
        )

        # Determine user ID to attach product to
        target_user_id = current_user.id if current_user else "user-consumer-1"

        # Auto-create product if product_id was not supplied
        if not product_id:
            prod_in = ProductCreate(
                category=result.get("category") or "Recyclable Goods",
                brand=result.get("brand") or "Generic",
                model=result.get("model") or "Standard Item",
                condition=result.get("visible_condition") or "Recyclable",
                description=user_symptoms or "Analyzed product for recycling"
            )
            prod_obj = await ProductService.create_product(
                db=db,
                user_id=target_user_id,
                product_in=prod_in
            )
            product_id = prod_obj.id

        # Save product image if file uploaded
        if file and product_id:
            try:
                await ProductService.upload_product_image(db, product_id, file)
            except Exception as ie:
                print(f"Image upload skipped or errored: {ie}")

        # Store AI Analysis record
        db_analysis = AIAnalysis(
            product_id=product_id,
            status="COMPLETED",
            category=result.get("category"),
            brand=result.get("brand"),
            model=result.get("model"),
            detected_issue=result.get("possible_issue"),
            confidence=result.get("confidence", 0.9),
            analysis_json=result
        )
        db.add(db_analysis)

        # Store Recommendation record
        db_rec = Recommendation(
            product_id=product_id,
            action=result.get("recommended_action", "RECYCLE"),
            priority=1,
            reason=result.get("reason", "Recycling recommendation"),
            estimated_complexity=result.get("estimated_complexity", "LOW"),
            predicted_points=result.get("predicted_points", 50)
        )
        db.add(db_rec)

        await db.commit()
        await db.refresh(db_analysis)

        result["analysis_id"] = db_analysis.id
        result["product_id"] = product_id

        return APIResponse(success=True, data=result, message="AI assessment completed successfully.")
    except Exception as e:
        print("CRITICAL ERROR IN ANALYZE_PRODUCT_IMAGE:")
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Analysis pipeline error: {str(e)}")
