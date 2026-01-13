from pydantic import BaseModel, EmailStr, ConfigDict, field_validator
from typing import Optional, List
from datetime import date, datetime

# Brand Schemas
class BrandBase(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None

class BrandCreate(BrandBase):
    name: str

class BrandUpdate(BrandBase):
    pass

class Brand(BrandBase):
    id: int
    
    @field_validator('id', mode='before')
    @classmethod
    def convert_id_to_int(cls, v):
        """Конвертирует id в integer"""
        if v is None:
            return None
        try:
            return int(v)
        except (ValueError, TypeError):
            return v
    
    model_config = ConfigDict(from_attributes=True)

# Model Schemas
class ModelBase(BaseModel):
    brand_id: int
    model_name: Optional[str] = None
    car_year: Optional[str] = None
    
    @field_validator('brand_id', mode='before')
    @classmethod
    def convert_brand_id_to_int(cls, v):
        """Конвертирует brand_id в integer"""
        if v is None:
            return None
        try:
            return int(v)
        except (ValueError, TypeError):
            return v

class ModelCreate(ModelBase):
    model_name: str

class ModelUpdate(BaseModel):
    brand_id: Optional[int] = None
    model_name: Optional[str] = None
    car_year: Optional[str] = None

class Model(ModelBase):
    id: int
    brand: Optional[Brand] = None
    
    @field_validator('id', mode='before')
    @classmethod
    def convert_id_to_int(cls, v):
        """Конвертирует id в integer"""
        if v is None:
            return None
        try:
            return int(v)
        except (ValueError, TypeError):
            return v
    
    model_config = ConfigDict(from_attributes=True)

# Trim Schemas
class TrimBase(BaseModel):
    trim_type: Optional[str] = None

class TrimCreate(TrimBase):
    trim_type: str

class TrimUpdate(TrimBase):
    pass

class Trim(TrimBase):
    id: int
    
    @field_validator('id', mode='before')
    @classmethod
    def convert_id_to_int(cls, v):
        if v is None:
            return None
        try:
            return int(v)
        except (ValueError, TypeError):
            return v
    
    model_config = ConfigDict(from_attributes=True)

# Car Schemas
class CarBase(BaseModel):
    model_id: Optional[int] = None
    trim_id: Optional[int] = None
    price: Optional[float] = None
    
    @field_validator('model_id', 'trim_id', mode='before')
    @classmethod
    def convert_to_int(cls, v):
        if v is None:
            return None
        try:
            return int(v)
        except (ValueError, TypeError):
            return v

class CarCreate(CarBase):
    price: float

class CarUpdate(BaseModel):
    model_id: Optional[int] = None
    trim_id: Optional[int] = None
    price: Optional[float] = None

class Car(CarBase):
    id: int
    model: Optional[Model] = None
    trim: Optional[Trim] = None
    
    @field_validator('id', mode='before')
    @classmethod
    def convert_id_to_int(cls, v):
        if v is None:
            return None
        try:
            return int(v)
        except (ValueError, TypeError):
            return v
    
    model_config = ConfigDict(from_attributes=True)

# Status Schemas
class StatusBase(BaseModel):
    status_name: Optional[str] = None

class StatusCreate(StatusBase):
    status_name: str

class StatusUpdate(StatusBase):
    pass

class Status(StatusBase):
    id: int
    
    model_config = ConfigDict(from_attributes=True)

# User Schemas
class UserBase(BaseModel):
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    middle_name: Optional[str] = None
    full_name: Optional[str] = None  
    email: EmailStr
    date_of_birth: Optional[date] = None
    login: str

class UserCreate(BaseModel):
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    middle_name: Optional[str] = None
    full_name: Optional[str] = None  
    email: EmailStr
    date_of_birth: Optional[date] = None
    login: str
    password: str

class UserUpdate(BaseModel):
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    middle_name: Optional[str] = None
    full_name: Optional[str] = None
    email: Optional[EmailStr] = None
    date_of_birth: Optional[date] = None
    login: Optional[str] = None
    password: Optional[str] = None

class User(UserBase):
    id: int
    
    model_config = ConfigDict(from_attributes=True)

# Auth Schemas
class LoginRequest(BaseModel):
    login: str
    password: str

class LoginResponse(BaseModel):
    message: str
    user: User

class RegisterResponse(BaseModel):
    message: str
    user: User

# Reservation Schemas
class ReservationBase(BaseModel):
    status_id: int
    model_id: int
    user_id: int
    start_date: Optional[str] = None
    end_date: Optional[str] = None
    
    @field_validator('status_id', 'model_id', 'user_id', mode='before')
    @classmethod
    def convert_to_int(cls, v):
        if v is None:
            return None
        try:
            return int(v)
        except (ValueError, TypeError):
            return v

class ReservationCreate(ReservationBase):
    car_ids: Optional[List[int]] = None
    
    @field_validator('car_ids', mode='before')
    @classmethod
    def convert_car_ids_to_int(cls, v):
        if v is None:
            return None
        if isinstance(v, list):
            return [int(item) if item is not None else None for item in v]
        return v

class ReservationUpdate(BaseModel):
    status_id: Optional[int] = None
    model_id: Optional[int] = None
    user_id: Optional[int] = None
    start_date: Optional[str] = None
    end_date: Optional[str] = None

class Reservation(ReservationBase):
    id: int
    status: Optional[Status] = None
    model: Optional[Model] = None
    user: Optional[User] = None
    
    @field_validator('id', mode='before')
    @classmethod
    def convert_id_to_int(cls, v):
        if v is None:
            return None
        try:
            return int(v)
        except (ValueError, TypeError):
            return v
    
    model_config = ConfigDict(from_attributes=True)

# Journal Schemas
class JournalOfReservationBase(BaseModel):
    car_id: Optional[int] = None
    start_date: Optional[str] = None 
    end_date: Optional[str] = None    
    
    @field_validator('car_id', mode='before')
    @classmethod
    def convert_car_id_to_int(cls, v):
        if v is None:
            return None
        try:
            return int(v)
        except (ValueError, TypeError):
            return v
    
    @field_validator('start_date', 'end_date', mode='before')
    @classmethod
    def convert_date_to_string(cls, v):
        if v is None:
            return None
        if isinstance(v, date) and not isinstance(v, datetime):
            return v.strftime('%Y-%m-%d')
        if isinstance(v, str):
            return v
        try:
            return str(v)
        except:
            return v

class JournalOfReservationCreate(JournalOfReservationBase):
    pass

class JournalOfReservation(JournalOfReservationBase):
    id: int
    car: Optional[Car] = None
    
    @field_validator('id', mode='before')
    @classmethod
    def convert_id_to_int(cls, v):
        """Конвертирует id в integer"""
        if v is None:
            return None
        try:
            return int(v)
        except (ValueError, TypeError):
            return v
    
    model_config = ConfigDict(from_attributes=True)

class TestDriveBase(BaseModel):
    model_id: int
    user_id: int
    test_drive_date: Optional[datetime] = None

class TestDriveCreate(TestDriveBase):
    test_drive_date: datetime

class TestDriveUpdate(BaseModel):
    model_id: Optional[int] = None
    user_id: Optional[int] = None
    test_drive_date: Optional[datetime] = None

class TestDrive(TestDriveBase):
    id: int
    model: Optional[Model] = None
    user: Optional[User] = None
    
    model_config = ConfigDict(from_attributes=True)
