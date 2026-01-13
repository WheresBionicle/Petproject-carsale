from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from database import get_db
from models import TestDrive, Model, User
from schemas import TestDrive as TestDriveSchema, TestDriveCreate, TestDriveUpdate
from utils import test_drive_to_schema

router = APIRouter(prefix="/test-drives", tags=["test-drives"])

@router.get("", response_model=List[TestDriveSchema])
def get_test_drives(
    user_id: Optional[int] = Query(None),
    model_id: Optional[int] = Query(None),
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """Получить все тест-драйвы"""
    query = db.query(TestDrive)
    
    if user_id:
        query = query.filter(TestDrive.User_ID == user_id)
    if model_id:
        query = query.filter(TestDrive.Model_ID == model_id)
    
    test_drives = query.offset(skip).limit(limit).all()
    result = []
    for test_drive in test_drives:
        test_drive_dict = test_drive_to_schema(test_drive)
        test_drive_schema = TestDriveSchema(**test_drive_dict)
        result.append(test_drive_schema)
    return result

@router.get("/{test_drive_id}", response_model=TestDriveSchema)
def get_test_drive(test_drive_id: int, db: Session = Depends(get_db)):
    """Получить тест-драйв по ID"""
    test_drive = db.query(TestDrive).filter(TestDrive.Testdrive_ID == test_drive_id).first()
    if not test_drive:
        raise HTTPException(status_code=404, detail="Test drive not found")
    test_drive_dict = test_drive_to_schema(test_drive)
    return TestDriveSchema(**test_drive_dict)

@router.post("", response_model=TestDriveSchema, status_code=201)
def create_test_drive(test_drive: TestDriveCreate, db: Session = Depends(get_db)):
    """Создать новый тест-драйв"""
    try:
        model = db.query(Model).filter(Model.Model_ID == test_drive.model_id).first()
        if not model:
            raise HTTPException(status_code=404, detail="Model not found")
        
        user = db.query(User).filter(User.User_ID == test_drive.user_id).first()
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        db_test_drive = TestDrive(
            Model_ID=test_drive.model_id,
            User_ID=test_drive.user_id,
            Test_drive_date=test_drive.test_drive_date
        )
        db.add(db_test_drive)
        db.commit()
        db.refresh(db_test_drive)
        test_drive_dict = test_drive_to_schema(db_test_drive)
        return TestDriveSchema(**test_drive_dict)
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail=f"Error creating test drive: {str(e)}"
        )

@router.put("/{test_drive_id}", response_model=TestDriveSchema)
def update_test_drive(
    test_drive_id: int,
    test_drive: TestDriveUpdate,
    db: Session = Depends(get_db)
):
    """Обновить тест-драйв"""
    db_test_drive = db.query(TestDrive).filter(TestDrive.Testdrive_ID == test_drive_id).first()
    if not db_test_drive:
        raise HTTPException(status_code=404, detail="Test drive not found")
    
    if test_drive.model_id is not None:
        model = db.query(Model).filter(Model.Model_ID == test_drive.model_id).first()
        if not model:
            raise HTTPException(status_code=404, detail="Model not found")
        db_test_drive.Model_ID = test_drive.model_id
    
    if test_drive.user_id is not None:
        user = db.query(User).filter(User.User_ID == test_drive.user_id).first()
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        db_test_drive.User_ID = test_drive.user_id
    
    if test_drive.test_drive_date is not None:
        db_test_drive.Test_drive_date = test_drive.test_drive_date
    
    db.commit()
    db.refresh(db_test_drive)
    test_drive_dict = test_drive_to_schema(db_test_drive)
    return TestDriveSchema(**test_drive_dict)

@router.delete("/{test_drive_id}")
def delete_test_drive(test_drive_id: int, db: Session = Depends(get_db)):
    """Удалить тест-драйв"""
    db_test_drive = db.query(TestDrive).filter(TestDrive.Testdrive_ID == test_drive_id).first()
    if not db_test_drive:
        raise HTTPException(status_code=404, detail="Test drive not found")
    
    db.delete(db_test_drive)
    db.commit()
    return {"message": "Test drive deleted successfully"}

