from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from database import get_db
from models import Trim
from schemas import Trim as TrimSchema, TrimCreate, TrimUpdate
from utils import trim_to_schema

router = APIRouter(prefix="/trims", tags=["trims"])

@router.get("", response_model=List[TrimSchema])
def get_trims(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """Получить все комплектации"""
    trims = db.query(Trim).offset(skip).limit(limit).all()
    return [TrimSchema.model_validate(trim_to_schema(trim)) for trim in trims]

@router.get("/{trim_id}", response_model=TrimSchema)
def get_trim(trim_id: int, db: Session = Depends(get_db)):
    """Получить комплектацию по ID"""
    trim = db.query(Trim).filter(Trim.Trim_ID == trim_id).first()
    if not trim:
        raise HTTPException(status_code=404, detail="Trim not found")
    return TrimSchema.model_validate(trim_to_schema(trim))

@router.post("", response_model=TrimSchema, status_code=201)
def create_trim(trim: TrimCreate, db: Session = Depends(get_db)):
    """Создать новую комплектацию"""
    db_trim = Trim(Trim_type=trim.trim_type)
    db.add(db_trim)
    db.commit()
    db.refresh(db_trim)
    return TrimSchema.model_validate(trim_to_schema(db_trim))

@router.put("/{trim_id}", response_model=TrimSchema)
def update_trim(trim_id: int, trim: TrimUpdate, db: Session = Depends(get_db)):
    """Обновить комплектацию"""
    db_trim = db.query(Trim).filter(Trim.Trim_ID == trim_id).first()
    if not db_trim:
        raise HTTPException(status_code=404, detail="Trim not found")
    
    if trim.trim_type is not None:
        db_trim.Trim_type = trim.trim_type
    
    db.commit()
    db.refresh(db_trim)
    return TrimSchema.model_validate(trim_to_schema(db_trim))

@router.delete("/{trim_id}")
def delete_trim(trim_id: int, db: Session = Depends(get_db)):
    """Удалить комплектацию"""
    db_trim = db.query(Trim).filter(Trim.Trim_ID == trim_id).first()
    if not db_trim:
        raise HTTPException(status_code=404, detail="Trim not found")
    
    db.delete(db_trim)
    db.commit()
    return {"message": "Trim deleted successfully"}

