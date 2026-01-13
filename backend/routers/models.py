from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from database import get_db
from models import Model, Brand
from schemas import Model as ModelSchema, ModelCreate, ModelUpdate
from utils import model_to_schema

router = APIRouter(prefix="/models", tags=["models"])

@router.get("", response_model=List[ModelSchema])
def get_models(
    brand_id: Optional[int] = Query(None),
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """Получить все модели"""
    query = db.query(Model)
    if brand_id:
        query = query.filter(Model.Brand_ID == brand_id)
    models = query.offset(skip).limit(limit).all()
    return [ModelSchema.model_validate(model_to_schema(model)) for model in models]

@router.get("/{model_id}", response_model=ModelSchema)
def get_model(model_id: int, db: Session = Depends(get_db)):
    """Получить модель по ID"""
    model = db.query(Model).filter(Model.Model_ID == model_id).first()
    if not model:
        raise HTTPException(status_code=404, detail="Model not found")
    return ModelSchema.model_validate(model_to_schema(model))

@router.post("", response_model=ModelSchema, status_code=201)
def create_model(model: ModelCreate, db: Session = Depends(get_db)):
    """Создать новую модель"""
    # Проверяем существование бренда
    brand = db.query(Brand).filter(Brand.Brand_ID == model.brand_id).first()
    if not brand:
        raise HTTPException(status_code=404, detail="Brand not found")
    
    db_model = Model(
        Brand_ID=model.brand_id,
        Model_name=model.model_name,
        Car_year=model.car_year
    )
    db.add(db_model)
    db.commit()
    db.refresh(db_model)
    return ModelSchema.model_validate(model_to_schema(db_model))

@router.put("/{model_id}", response_model=ModelSchema)
def update_model(model_id: int, model: ModelUpdate, db: Session = Depends(get_db)):
    """Обновить модель"""
    db_model = db.query(Model).filter(Model.Model_ID == model_id).first()
    if not db_model:
        raise HTTPException(status_code=404, detail="Model not found")
    
    if model.brand_id is not None:
        brand = db.query(Brand).filter(Brand.Brand_ID == model.brand_id).first()
        if not brand:
            raise HTTPException(status_code=404, detail="Brand not found")
        db_model.Brand_ID = model.brand_id
    
    if model.model_name is not None:
        db_model.Model_name = model.model_name
    if model.car_year is not None:
        db_model.Car_year = model.car_year
    
    db.commit()
    db.refresh(db_model)
    return ModelSchema.model_validate(model_to_schema(db_model))

@router.delete("/{model_id}")
def delete_model(model_id: int, db: Session = Depends(get_db)):
    """Удалить модель"""
    db_model = db.query(Model).filter(Model.Model_ID == model_id).first()
    if not db_model:
        raise HTTPException(status_code=404, detail="Model not found")
    
    db.delete(db_model)
    db.commit()
    return {"message": "Model deleted successfully"}

