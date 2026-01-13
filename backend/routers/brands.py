from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from database import get_db
from models import Brand
from schemas import Brand as BrandSchema, BrandCreate, BrandUpdate
from utils import brand_to_schema

router = APIRouter(prefix="/brands", tags=["brands"])

@router.get("", response_model=List[BrandSchema])
def get_brands(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """Получить все бренды"""
    brands = db.query(Brand).offset(skip).limit(limit).all()
    return [BrandSchema.model_validate(brand_to_schema(brand)) for brand in brands]

@router.get("/{brand_id}", response_model=BrandSchema)
def get_brand(brand_id: int, db: Session = Depends(get_db)):
    """Получить бренд по ID"""
    brand = db.query(Brand).filter(Brand.Brand_ID == brand_id).first()
    if not brand:
        raise HTTPException(status_code=404, detail="Brand not found")
    return BrandSchema.model_validate(brand_to_schema(brand))

@router.post("", response_model=BrandSchema, status_code=201)
def create_brand(brand: BrandCreate, db: Session = Depends(get_db)):
    """Создать новый бренд"""
    db_brand = Brand(Name=brand.name, Description=brand.description)
    db.add(db_brand)
    db.commit()
    db.refresh(db_brand)
    return BrandSchema.model_validate(brand_to_schema(db_brand))

@router.put("/{brand_id}", response_model=BrandSchema)
def update_brand(brand_id: int, brand: BrandUpdate, db: Session = Depends(get_db)):
    """Обновить бренд"""
    db_brand = db.query(Brand).filter(Brand.Brand_ID == brand_id).first()
    if not db_brand:
        raise HTTPException(status_code=404, detail="Brand not found")
    
    if brand.name is not None:
        db_brand.Name = brand.name
    if brand.description is not None:
        db_brand.Description = brand.description
    
    db.commit()
    db.refresh(db_brand)
    return BrandSchema.model_validate(brand_to_schema(db_brand))

@router.delete("/{brand_id}")
def delete_brand(brand_id: int, db: Session = Depends(get_db)):
    """Удалить бренд"""
    db_brand = db.query(Brand).filter(Brand.Brand_ID == brand_id).first()
    if not db_brand:
        raise HTTPException(status_code=404, detail="Brand not found")
    
    db.delete(db_brand)
    db.commit()
    return {"message": "Brand deleted successfully"}

