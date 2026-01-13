from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from database import get_db
from models import Car, Model, Trim
from schemas import Car as CarSchema, CarCreate, CarUpdate
from utils import car_to_schema

router = APIRouter(prefix="/cars", tags=["cars"])

@router.get("", response_model=List[CarSchema])
def get_cars(
    model_id: Optional[int] = Query(None),
    trim_id: Optional[int] = Query(None),
    min_price: Optional[float] = Query(None),
    max_price: Optional[float] = Query(None),
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """Получить все автомобили"""
    query = db.query(Car)
    
    if model_id:
        query = query.filter(Car.Model_ID == model_id)
    if trim_id:
        query = query.filter(Car.Trim_ID == trim_id)
    if min_price:
        query = query.filter(Car.Price >= min_price)
    if max_price:
        query = query.filter(Car.Price <= max_price)
    
    cars = query.offset(skip).limit(limit).all()
    return [CarSchema.model_validate(car_to_schema(car)) for car in cars]

@router.get("/{car_id}", response_model=CarSchema)
def get_car(car_id: int, db: Session = Depends(get_db)):
    """Получить автомобиль по ID"""
    car = db.query(Car).filter(Car.Car_ID == car_id).first()
    if not car:
        raise HTTPException(status_code=404, detail="Car not found")
    return CarSchema.model_validate(car_to_schema(car))

@router.post("", response_model=CarSchema, status_code=201)
def create_car(car: CarCreate, db: Session = Depends(get_db)):
    """Создать новый автомобиль"""
    # Проверяем существование модели и комплектации
    model = db.query(Model).filter(Model.Model_ID == car.model_id).first()
    if not model:
        raise HTTPException(status_code=404, detail="Model not found")
    
    trim = db.query(Trim).filter(Trim.Trim_ID == car.trim_id).first()
    if not trim:
        raise HTTPException(status_code=404, detail="Trim not found")
    
    db_car = Car(
        Model_ID=car.model_id,
        Trim_ID=car.trim_id,
        Price=car.price
    )
    db.add(db_car)
    db.commit()
    db.refresh(db_car)
    return CarSchema.model_validate(car_to_schema(db_car))

@router.put("/{car_id}", response_model=CarSchema)
def update_car(car_id: int, car: CarUpdate, db: Session = Depends(get_db)):
    """Обновить автомобиль"""
    db_car = db.query(Car).filter(Car.Car_ID == car_id).first()
    if not db_car:
        raise HTTPException(status_code=404, detail="Car not found")
    
    if car.model_id is not None:
        model = db.query(Model).filter(Model.Model_ID == car.model_id).first()
        if not model:
            raise HTTPException(status_code=404, detail="Model not found")
        db_car.Model_ID = car.model_id
    
    if car.trim_id is not None:
        trim = db.query(Trim).filter(Trim.Trim_ID == car.trim_id).first()
        if not trim:
            raise HTTPException(status_code=404, detail="Trim not found")
        db_car.Trim_ID = car.trim_id
    
    if car.price is not None:
        db_car.Price = car.price
    
    db.commit()
    db.refresh(db_car)
    return CarSchema.model_validate(car_to_schema(db_car))

@router.delete("/{car_id}")
def delete_car(car_id: int, db: Session = Depends(get_db)):
    """Удалить автомобиль"""
    db_car = db.query(Car).filter(Car.Car_ID == car_id).first()
    if not db_car:
        raise HTTPException(status_code=404, detail="Car not found")
    
    db.delete(db_car)
    db.commit()
    return {"message": "Car deleted successfully"}

