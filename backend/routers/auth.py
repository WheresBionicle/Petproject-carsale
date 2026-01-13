from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import User
from schemas import LoginRequest, LoginResponse, RegisterResponse, UserCreate, User as UserSchema

router = APIRouter(prefix="/auth", tags=["auth"])

@router.post("/login", response_model=LoginResponse)
def login(credentials: LoginRequest, db: Session = Depends(get_db)):
    """Авторизация пользователя"""
    try:
        user = db.query(User).filter(User.Login == credentials.login).first()
        
        if not user or user.Password != credentials.password:
            raise HTTPException(status_code=401, detail="Invalid login or password")
        
        from utils import user_to_schema
        try:
            user_dict = user_to_schema(user)
        except Exception as e:
            raise HTTPException(
                status_code=500, 
                detail=f"Error converting user to schema: {str(e)}"
            )
        
        try:
            user_schema = UserSchema.model_validate(user_dict)
        except Exception as e:
            raise HTTPException(
                status_code=500, 
                detail=f"Error validating user schema: {str(e)}"
            )
        
        return LoginResponse(
            message="Login successful",
            user=user_schema
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Internal server error during login: {str(e)}"
        )

@router.post("/register", response_model=RegisterResponse, status_code=201)
def register(user: UserCreate, db: Session = Depends(get_db)):
    """Регистрация нового пользователя"""
    try:
        if db.query(User).filter(User.Email == user.email).first():
            raise HTTPException(status_code=400, detail="Email already exists")
        
        if db.query(User).filter(User.Login == user.login).first():
            raise HTTPException(status_code=400, detail="Login already exists")
        
        name_parts = [user.last_name, user.first_name, user.middle_name]
        full_name = " ".join([p for p in name_parts if p]).strip() if any(name_parts) else user.full_name
        
        try:
            db_user = User(
                First_name=user.first_name or None,
                Last_name=user.last_name or None,
                Middle_name=user.middle_name or None,
                Full_name=full_name,
                Email=user.email,
                Date_of_birth=user.date_of_birth,
                Login=user.login,
                Password=user.password  
            )
            db.add(db_user)
            db.commit()
            db.refresh(db_user)
        except Exception as e:
            db.rollback()
            raise HTTPException(
                status_code=500,
                detail=f"Error creating user in database: {str(e)}"
            )
        
        from utils import user_to_schema
        try:
            user_dict = user_to_schema(db_user)
        except Exception as e:
            raise HTTPException(
                status_code=500,
                detail=f"Error converting user to schema: {str(e)}"
            )
        
        try:
            user_schema = UserSchema.model_validate(user_dict)
        except Exception as e:
            raise HTTPException(
                status_code=500,
                detail=f"Error validating user schema: {str(e)}"
            )
        
        return RegisterResponse(
            message="Registration successful",
            user=user_schema
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Internal server error during registration: {str(e)}"
        )

