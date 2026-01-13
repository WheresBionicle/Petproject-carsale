from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from database import get_db
from models import Status
from schemas import Status as StatusSchema, StatusCreate, StatusUpdate
from utils import status_to_schema

router = APIRouter(prefix="/status", tags=["status"])

@router.get("", response_model=List[StatusSchema])
def get_statuses(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """Получить все статусы"""
    statuses = db.query(Status).offset(skip).limit(limit).all()
    return [StatusSchema.model_validate(status_to_schema(status)) for status in statuses]

@router.get("/{status_id}", response_model=StatusSchema)
def get_status(status_id: int, db: Session = Depends(get_db)):
    """Получить статус по ID"""
    status = db.query(Status).filter(Status.Status_ID == status_id).first()
    if not status:
        raise HTTPException(status_code=404, detail="Status not found")
    return StatusSchema.model_validate(status_to_schema(status))

@router.post("", response_model=StatusSchema, status_code=201)
def create_status(status: StatusCreate, db: Session = Depends(get_db)):
    """Создать новый статус"""
    db_status = Status(Status_name=status.status_name)
    db.add(db_status)
    db.commit()
    db.refresh(db_status)
    return StatusSchema.model_validate(status_to_schema(db_status))

@router.put("/{status_id}", response_model=StatusSchema)
def update_status(status_id: int, status: StatusUpdate, db: Session = Depends(get_db)):
    """Обновить статус"""
    db_status = db.query(Status).filter(Status.Status_ID == status_id).first()
    if not db_status:
        raise HTTPException(status_code=404, detail="Status not found")
    
    if status.status_name is not None:
        db_status.Status_name = status.status_name
    
    db.commit()
    db.refresh(db_status)
    return StatusSchema.model_validate(status_to_schema(db_status))

@router.delete("/{status_id}")
def delete_status(status_id: int, db: Session = Depends(get_db)):
    """Удалить статус"""
    db_status = db.query(Status).filter(Status.Status_ID == status_id).first()
    if not db_status:
        raise HTTPException(status_code=404, detail="Status not found")
    
    db.delete(db_status)
    db.commit()
    return {"message": "Status deleted successfully"}

