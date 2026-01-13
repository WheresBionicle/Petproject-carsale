from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine, Base
from routers import (
    brands, models, trims, cars, status, users, auth, reservations, test_drives
)

# Создаем таблицы (в продакшене используйте миграции)
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Car Dealership API",
    description="API для сайта автосалона",
    version="1.0.0"
)

# Настройка CORS для работы с React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Регистрация роутеров
app.include_router(brands.router, prefix="/api")
app.include_router(models.router, prefix="/api")
app.include_router(trims.router, prefix="/api")
app.include_router(cars.router, prefix="/api")
app.include_router(status.router, prefix="/api")
app.include_router(users.router, prefix="/api")
app.include_router(auth.router, prefix="/api")
app.include_router(reservations.router, prefix="/api")
app.include_router(test_drives.router, prefix="/api")

@app.get("/api/health")
def health_check():
    """Проверка работоспособности API"""
    return {"status": "ok", "message": "API is running"}

@app.get("/")
def root():
    """Корневой endpoint"""
    return {
        "message": "Car Dealership API",
        "docs": "/docs",
        "health": "/api/health"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)















