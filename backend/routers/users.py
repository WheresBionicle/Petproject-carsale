from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from database import get_db
from models import User
from schemas import User as UserSchema, UserCreate, UserUpdate
from utils import user_to_schema

router = APIRouter(prefix="/users", tags=["users"])

@router.get("", response_model=List[UserSchema])
def get_users(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """Получить всех пользователей"""
    users = db.query(User).offset(skip).limit(limit).all()
    # Явно конвертируем каждый пользователь в схему через словарь
    result = []
    for user in users:
        user_dict = user_to_schema(user)
        # Используем model_construct для создания объекта из словаря
        user_schema = UserSchema(**user_dict)
        result.append(user_schema)
    return result

@router.get("/{user_id}", response_model=UserSchema)
def get_user(user_id: int, db: Session = Depends(get_db)):
    """Получить пользователя по ID"""
    user = db.query(User).filter(User.User_ID == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user_dict = user_to_schema(user)
    return UserSchema(**user_dict)

@router.post("", response_model=UserSchema, status_code=201)
def create_user(user: UserCreate, db: Session = Depends(get_db)):
    """Создать нового пользователя"""
    # Проверяем уникальность email и login
    if db.query(User).filter(User.Email == user.email).first():
        raise HTTPException(status_code=400, detail="Email already exists")
    
    if db.query(User).filter(User.Login == user.login).first():
        raise HTTPException(status_code=400, detail="Login already exists")
    
    # Формируем Full_name из отдельных полей
    name_parts = [user.last_name, user.first_name, user.middle_name]
    full_name = " ".join([p for p in name_parts if p]).strip() if any(name_parts) else user.full_name
    
    db_user = User(
        First_name=user.first_name or None,
        Last_name=user.last_name or None,
        Middle_name=user.middle_name or None,
        Full_name=full_name,
        Email=user.email,
        Date_of_birth=user.date_of_birth,
        Login=user.login,
        Password=user.password  # В продакшене нужно хешировать пароль
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    user_dict = user_to_schema(db_user)
    return UserSchema(**user_dict)

@router.put("/{user_id}", response_model=UserSchema)
def update_user(user_id: int, user: UserUpdate, db: Session = Depends(get_db)):
    """Обновить пользователя"""
    db_user = db.query(User).filter(User.User_ID == user_id).first()
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Обновляем отдельные поля имени
    if user.first_name is not None:
        db_user.First_name = user.first_name
    if user.last_name is not None:
        db_user.Last_name = user.last_name
    if user.middle_name is not None:
        db_user.Middle_name = user.middle_name
    
    if user.first_name is not None or user.last_name is not None or user.middle_name is not None:
        name_parts = [
            db_user.Last_name or user.last_name,
            db_user.First_name or user.first_name,
            db_user.Middle_name or user.middle_name
        ]
        full_name = " ".join([p for p in name_parts if p]).strip() or None
        db_user.Full_name = full_name
    elif user.full_name is not None:
        db_user.Full_name = user.full_name
    if user.email is not None:
        existing_user = db.query(User).filter(User.Email == user.email).first()
        if existing_user and existing_user.User_ID != user_id:
            raise HTTPException(status_code=400, detail="Email already exists")
        db_user.Email = user.email
    if user.date_of_birth is not None:
        db_user.Date_of_birth = user.date_of_birth
    if user.login is not None:
        existing_user = db.query(User).filter(User.Login == user.login).first()
        if existing_user and existing_user.User_ID != user_id:
            raise HTTPException(status_code=400, detail="Login already exists")
        db_user.Login = user.login
    if user.password is not None:
        db_user.Password = user.password 
    
    db.commit()
    db.refresh(db_user)
    user_dict = user_to_schema(db_user)
    return UserSchema(**user_dict)

@router.delete("/{user_id}")
def delete_user(user_id: int, db: Session = Depends(get_db)):
    """Удалить пользователя"""
    db_user = db.query(User).filter(User.User_ID == user_id).first()
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")
    
    db.delete(db_user)
    db.commit()
    return {"message": "User deleted successfully"}

