"""Helper функции для конвертации SQLAlchemy моделей в Pydantic схемы"""
from datetime import date, datetime

def brand_to_schema(brand):
    """Конвертация Brand модели в схему"""
    return {
        "id": int(brand.Brand_ID) if brand.Brand_ID else None,
        "name": str(brand.Name) if brand.Name else None,
        "description": str(brand.Description) if brand.Description else None
    }

def model_to_schema(model):
    """Конвертация Model модели в схему"""
    try:
        brand_data = None
        if model.brand:
            try:
                brand_data = brand_to_schema(model.brand)
            except Exception as e:
                print(f"Error converting brand for model {model.Model_ID}: {str(e)}")
                brand_data = None
        
        return {
            "id": int(model.Model_ID) if model.Model_ID is not None else None,
            "brand_id": int(model.Brand_ID) if model.Brand_ID is not None else None,
            "model_name": str(model.Model_name) if model.Model_name else None,
            "car_year": str(model.Car_year) if model.Car_year else None,
            "brand": brand_data
        }
    except Exception as e:
        print(f"Error in model_to_schema for model {getattr(model, 'Model_ID', 'unknown')}: {str(e)}")
        raise

def trim_to_schema(trim):
    """Конвертация Trim модели в схему"""
    return {
        "id": int(trim.Trim_ID) if trim.Trim_ID else None,
        "trim_type": str(trim.Trim_type) if trim.Trim_type else None
    }

def car_to_schema(car):
    """Конвертация Car модели в схему"""
    try:
        model_data = None
        if car.model:
            try:
                model_data = model_to_schema(car.model)
            except Exception as e:
                print(f"Error converting model for car {car.Car_ID}: {str(e)}")
                model_data = None
        
        trim_data = None
        if car.trim:
            try:
                trim_data = trim_to_schema(car.trim)
            except Exception as e:
                print(f"Error converting trim for car {car.Car_ID}: {str(e)}")
                trim_data = None
        
        return {
            "id": int(car.Car_ID) if car.Car_ID is not None else None,
            "model_id": int(car.Model_ID) if car.Model_ID is not None else None,
            "trim_id": int(car.Trim_ID) if car.Trim_ID is not None else None,
            "price": float(car.Price) if car.Price is not None else None,
            "model": model_data,
            "trim": trim_data
        }
    except Exception as e:
        print(f"Error in car_to_schema for car {getattr(car, 'Car_ID', 'unknown')}: {str(e)}")
        raise

def status_to_schema(status):
    """Конвертация Status модели в схему"""
    return {
        "id": int(status.Status_ID) if status.Status_ID else None,
        "status_name": str(status.Status_name) if status.Status_name else None
    }

def user_to_schema(user):
    """Конвертация User модели в схему"""
    # Безопасно получаем значения полей (на случай, если их нет в БД)
    first_name = getattr(user, 'First_name', None)
    last_name = getattr(user, 'Last_name', None)
    middle_name = getattr(user, 'Middle_name', None)
    full_name = getattr(user, 'Full_name', None)
    
    # Формируем full_name из отдельных полей, если они есть
    if not full_name and (first_name or last_name or middle_name):
        parts = [last_name, first_name, middle_name]
        full_name = " ".join([p for p in parts if p]).strip() or None
    
    return {
        "id": int(user.User_ID) if user.User_ID else None,
        "first_name": str(first_name) if first_name else None,
        "last_name": str(last_name) if last_name else None,
        "middle_name": str(middle_name) if middle_name else None,
        "full_name": str(full_name) if full_name else None,
        "email": str(user.Email) if user.Email else None,
        "date_of_birth": user.Date_of_birth.isoformat() if user.Date_of_birth else None,
        "login": str(user.Login) if user.Login else None
    }

def reservation_to_schema(reservation):
    """Конвертация Reservation модели в схему"""
    # Журнал больше не связан с бронированиями, поэтому car_ids пустой список
    # В будущем можно добавить отдельную таблицу связи Car-Reservation
    car_ids = []
    
    return {
        "id": int(reservation.Reservation_ID) if reservation.Reservation_ID else None,
        "status_id": int(reservation.Status_ID) if reservation.Status_ID else None,
        "model_id": int(reservation.Model_ID) if reservation.Model_ID else None,
        "user_id": int(reservation.User_ID) if reservation.User_ID else None,
        "start_date": str(reservation.Start_date) if reservation.Start_date else None,
        "end_date": str(reservation.End_date) if reservation.End_date else None,
        "car_ids": car_ids,  # Пустой список, так как связь убрана
        "status": status_to_schema(reservation.status) if reservation.status else None,
        "model": model_to_schema(reservation.model) if reservation.model else None,
        "user": user_to_schema(reservation.user) if reservation.user else None
    }

def journal_to_schema(journal):
    """Конвертация JournalOfReservation модели в схему"""
    try:
        car_data = None
        if journal.car:
            try:
                car_data = car_to_schema(journal.car)
            except Exception as e:
                print(f"Error converting car for journal {journal.Journal_ID}: {str(e)}")
                car_data = None
        
        # Обязательные поля: id, car_id, start_date, end_date
        if getattr(journal, 'Journal_ID', None) is None:
            raise ValueError("Journal_ID is None")
        if getattr(journal, 'Car_ID', None) is None:
            raise ValueError(f"Car_ID is None for journal {journal.Journal_ID}")

        # start_date и end_date обязательные поля, не могут быть None
        # Гарантируем, что значения всегда строки
        start_date_val = getattr(journal, 'Journal_start_date', None)
        end_date_val = getattr(journal, 'journal_end_date', None)
        
        if start_date_val is None or end_date_val is None:
            raise ValueError(f"Start or end date is None for journal {journal.Journal_ID}")

        # Конвертируем в строку, обрабатывая разные типы
        if start_date_val is None:
            start_date = ""
        elif isinstance(start_date_val, (date, datetime)):
            start_date = start_date_val.strftime('%Y-%m-%d')
        else:
            start_date = str(start_date_val)
        
        if end_date_val is None:
            end_date = ""
        elif isinstance(end_date_val, (date, datetime)):
            end_date = end_date_val.strftime('%Y-%m-%d')
        else:
            end_date = str(end_date_val)
        
        return {
            "id": int(journal.Journal_ID) if journal.Journal_ID is not None else None,
            "car_id": int(journal.Car_ID) if journal.Car_ID is not None else None,
            "start_date": start_date,
            "end_date": end_date,
            "car": car_data
        }
    except Exception as e:
        print(f"Error in journal_to_schema for journal {getattr(journal, 'Journal_ID', 'unknown')}: {str(e)}")
        raise

def test_drive_to_schema(test_drive):
    """Конвертация TestDrive модели в схему"""
    return {
        "id": test_drive.Testdrive_ID,
        "model_id": test_drive.Model_ID,
        "user_id": test_drive.User_ID,
        "test_drive_date": test_drive.Test_drive_date.isoformat() if test_drive.Test_drive_date else None,
        "model": model_to_schema(test_drive.model) if test_drive.model else None,
        "user": user_to_schema(test_drive.user) if test_drive.user else None
    }

