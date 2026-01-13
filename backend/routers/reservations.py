from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session, joinedload
from typing import List, Optional
from datetime import datetime, date
from database import get_db
from models import Reservation, Status, Model, User, JournalOfReservation, Car
from schemas import (
    Reservation as ReservationSchema,
    ReservationCreate,
    ReservationUpdate,
    JournalOfReservation as JournalSchema,
    JournalOfReservationCreate,
)
from utils import reservation_to_schema, journal_to_schema

router = APIRouter(prefix="/reservations", tags=["reservations"])


def _to_date(val) -> Optional[date]:
    if val is None:
        return None
    if isinstance(val, date) and not isinstance(val, datetime):
        return val
    s = str(val).strip().replace('"', "").replace("'", "")
    if len(s) >= 10:
        s = s[:10]
    try:
        return datetime.strptime(s, "%Y-%m-%d").date()
    except Exception:
        try:
            return datetime.fromisoformat(s).date()
        except Exception:
            return None


@router.get("", response_model=List[ReservationSchema])
def get_reservations(
    user_id: Optional[int] = Query(None),
    status_id: Optional[int] = Query(None),
    car_id: Optional[int] = Query(None),
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    query = db.query(Reservation).options(
        joinedload(Reservation.model).joinedload(Model.brand),
        joinedload(Reservation.status),
        joinedload(Reservation.user)
    )
    
    if user_id:
        query = query.filter(Reservation.User_ID == user_id)
    if status_id:
        query = query.filter(Reservation.Status_ID == status_id)
    reservations = query.offset(skip).limit(limit).all()
    result = []
    for reservation in reservations:
        reservation_dict = reservation_to_schema(reservation)
        reservation_schema = ReservationSchema(**reservation_dict)
        result.append(reservation_schema)
    return result

@router.get("/journal", response_model=List[JournalSchema])
def get_all_journal_entries(
    car_id: Optional[int] = Query(None, description="Filter by car ID"),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    db: Session = Depends(get_db)
):
    try:
        query = db.query(JournalOfReservation).options(
            joinedload(JournalOfReservation.car)
        )
        
        if car_id is not None:
            try:
                car_id_int = int(car_id)
                query = query.filter(JournalOfReservation.Car_ID == car_id_int)
            except (ValueError, TypeError):
                raise HTTPException(status_code=400, detail="car_id must be a valid integer")
        
        journal_entries = query.order_by(JournalOfReservation.Journal_ID.desc()).offset(skip).limit(limit).all()
        
        result = []
        for entry in journal_entries:
            try:
                journal_dict = journal_to_schema(entry)
                journal_schema = JournalSchema(**journal_dict)
                result.append(journal_schema)
            except Exception as e:
                print(f"Error converting journal entry {entry.Journal_ID}: {str(e)}")
                print(f"Entry data: {entry.__dict__}")
                continue
        return result
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error loading journal entries: {str(e)}")

@router.post("/journal", response_model=JournalSchema, status_code=201)
def create_journal_entry(
    journal: JournalOfReservationCreate,
    db: Session = Depends(get_db)
):
    try:
        car = db.query(Car).filter(Car.Car_ID == journal.car_id).first()
        if not car:
            raise HTTPException(status_code=404, detail=f"Car with ID {journal.car_id} not found")
        
        if not journal.start_date or not journal.end_date:
            raise HTTPException(status_code=400, detail="Start date and end date are required")
        
        if journal.start_date >= journal.end_date:
            raise HTTPException(status_code=400, detail="Start date must be before end date")
        
        journal_entry = JournalOfReservation(
            Car_ID=journal.car_id,
            Journal_start_date=journal.start_date,
            journal_end_date=journal.end_date
        )
        db.add(journal_entry)
        db.commit()
        db.refresh(journal_entry)
        
        journal_entry = db.query(JournalOfReservation).options(
            joinedload(JournalOfReservation.car)
        ).filter(JournalOfReservation.Journal_ID == journal_entry.Journal_ID).first()
        
        journal_dict = journal_to_schema(journal_entry)
        return JournalSchema(**journal_dict)
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Error creating journal entry: {str(e)}")

@router.put("/journal/{journal_id}", response_model=JournalSchema)
def update_journal_entry(
    journal_id: int,
    journal: JournalOfReservationCreate,
    db: Session = Depends(get_db)
):
    journal_entry = db.query(JournalOfReservation).filter(
        JournalOfReservation.Journal_ID == journal_id
    ).first()
    if not journal_entry:
        raise HTTPException(status_code=404, detail="Journal entry not found")
    
    car = db.query(Car).filter(Car.Car_ID == journal.car_id).first()
    if not car:
        raise HTTPException(status_code=404, detail="Car not found")
    
    if not journal.start_date or not journal.end_date:
        raise HTTPException(status_code=400, detail="Start date and end date are required")
    if journal.start_date >= journal.end_date:
        raise HTTPException(status_code=400, detail="Start date must be before end date")
    
    journal_entry.Car_ID = journal.car_id
    journal_entry.Journal_start_date = journal.start_date
    journal_entry.journal_end_date = journal.end_date
    
    db.commit()
    db.refresh(journal_entry)
    
    journal_entry = db.query(JournalOfReservation).options(
        joinedload(JournalOfReservation.car)
    ).filter(JournalOfReservation.Journal_ID == journal_id).first()
    
    journal_dict = journal_to_schema(journal_entry)
    return JournalSchema(**journal_dict)

@router.delete("/journal/{journal_id}")
def delete_journal_entry(journal_id: int, db: Session = Depends(get_db)):
    journal_entry = db.query(JournalOfReservation).filter(
        JournalOfReservation.Journal_ID == journal_id
    ).first()
    if not journal_entry:
        raise HTTPException(status_code=404, detail="Journal entry not found")
    
    db.delete(journal_entry)
    db.commit()
    return {"message": "Journal entry deleted successfully"}

@router.get("/{reservation_id}", response_model=ReservationSchema)
def get_reservation(reservation_id: int, db: Session = Depends(get_db)):
    reservation = db.query(Reservation).filter(Reservation.Reservation_ID == reservation_id).first()
    if not reservation:
        raise HTTPException(status_code=404, detail="Reservation not found")
    reservation_dict = reservation_to_schema(reservation)
    return ReservationSchema(**reservation_dict)

@router.post("", response_model=ReservationSchema, status_code=201)
def create_reservation(reservation: ReservationCreate, db: Session = Depends(get_db)):
    model = db.query(Model).filter(Model.Model_ID == reservation.model_id).first()
    if not model:
        raise HTTPException(status_code=404, detail="Model not found")
    
    user = db.query(User).filter(User.User_ID == reservation.user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    status = db.query(Status).filter(Status.Status_ID == reservation.status_id).first()
    if not status:
        raise HTTPException(status_code=404, detail="Status not found")
    
    db_reservation = Reservation(
        Status_ID=reservation.status_id,
        Model_ID=reservation.model_id,
        User_ID=reservation.user_id,
        Start_date=reservation.start_date,
        End_date=reservation.end_date
    )
    db.add(db_reservation)
    db.commit()
    db.refresh(db_reservation)
    
    reservation_dict = reservation_to_schema(db_reservation)
    return ReservationSchema(**reservation_dict)

@router.put("/{reservation_id}", response_model=ReservationSchema)
def update_reservation(
    reservation_id: int,
    reservation: ReservationUpdate,
    db: Session = Depends(get_db)
):
    db_reservation = db.query(Reservation).filter(Reservation.Reservation_ID == reservation_id).first()
    if not db_reservation:
        raise HTTPException(status_code=404, detail="Reservation not found")
    
    if reservation.status_id is not None:
        status = db.query(Status).filter(Status.Status_ID == reservation.status_id).first()
        if not status:
            raise HTTPException(status_code=404, detail="Status not found")
        db_reservation.Status_ID = reservation.status_id
    
    if reservation.model_id is not None:
        model = db.query(Model).filter(Model.Model_ID == reservation.model_id).first()
        if not model:
            raise HTTPException(status_code=404, detail="Model not found")
        db_reservation.Model_ID = reservation.model_id
    
    if reservation.user_id is not None:
        user = db.query(User).filter(User.User_ID == reservation.user_id).first()
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        db_reservation.User_ID = reservation.user_id
    
    if reservation.start_date is not None:
        db_reservation.Start_date = reservation.start_date
    if reservation.end_date is not None:
        db_reservation.End_date = reservation.end_date
    
    db.commit()
    db.refresh(db_reservation)
    reservation_dict = reservation_to_schema(db_reservation)
    return ReservationSchema(**reservation_dict)

@router.delete("/{reservation_id}")
def delete_reservation(reservation_id: int, db: Session = Depends(get_db)):
    db_reservation = db.query(Reservation).filter(Reservation.Reservation_ID == reservation_id).first()
    if not db_reservation:
        raise HTTPException(status_code=404, detail="Reservation not found")
    
    db.delete(db_reservation)
    db.commit()
    return {"message": "Reservation deleted successfully"}

@router.get("/car/{car_id}/booked-periods")
def get_car_booked_periods(car_id: int, db: Session = Depends(get_db)):
    return {"car_id": car_id, "booked_periods": []}

@router.get("/car/{car_id}/journal-periods")
def get_car_journal_periods(car_id: int, db: Session = Depends(get_db)):
    journal_entries = db.query(JournalOfReservation).filter(
        JournalOfReservation.Car_ID == car_id
    ).all()
    
    all_periods = []
    available_periods = []
    
    for entry in journal_entries:
        start_date = entry.Journal_start_date
        end_date = entry.journal_end_date
        
        if start_date and len(str(start_date)) > 10:
            start_date = str(start_date)[:10]
        if end_date and len(str(end_date)) > 10:
            end_date = str(end_date)[:10]
        
        period_data = {
            "journal_id": entry.Journal_ID,
            "start_date": start_date,
            "end_date": end_date,
            "is_available": True
        }
        
        all_periods.append(period_data)
        available_periods.append({
            "journal_id": entry.Journal_ID,
            "start_date": start_date,
            "end_date": end_date
        })
    
    return {
        "car_id": car_id,
        "all_periods": all_periods,
        "available_periods": available_periods,
        "booked_periods": []
    }

@router.get("/car/{car_id}/available-periods")
def get_car_available_periods(car_id: int, db: Session = Depends(get_db)):
    """Получить свободные периоды для конкретного автомобиля из журнала"""
    available_entries = db.query(JournalOfReservation).filter(
        JournalOfReservation.Car_ID == car_id
    ).all()
    
    available_periods = []
    for entry in available_entries:
        start_date = entry.Journal_start_date
        end_date = entry.journal_end_date
        
        if start_date and len(str(start_date)) > 10:
            start_date = str(start_date)[:10]
        if end_date and len(str(end_date)) > 10:
            end_date = str(end_date)[:10]
        
        available_periods.append({
            "journal_id": entry.Journal_ID,
            "start_date": start_date,
            "end_date": end_date
        })
    
    return {"car_id": car_id, "available_periods": available_periods}

@router.get("/journal", response_model=List[JournalSchema])
def get_all_journal_entries(
    car_id: Optional[int] = Query(None, description="Filter by car ID"),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    db: Session = Depends(get_db)
):
    """Получить все записи журнала бронирований"""
    try:
        query = db.query(JournalOfReservation).options(
            joinedload(JournalOfReservation.car)
        )
        
        if car_id is not None:
            try:
                car_id_int = int(car_id)
                query = query.filter(JournalOfReservation.Car_ID == car_id_int)
            except (ValueError, TypeError):
                raise HTTPException(status_code=400, detail="car_id must be a valid integer")
        
        journal_entries = query.order_by(JournalOfReservation.Journal_ID.desc()).offset(skip).limit(limit).all()
        
        result = []
        for entry in journal_entries:
            try:
                journal_dict = journal_to_schema(entry)
                journal_schema = JournalSchema(**journal_dict)
                result.append(journal_schema)
            except Exception as e:
                print(f"Error converting journal entry {entry.Journal_ID}: {str(e)}")
                print(f"Entry data: {entry.__dict__}")
                continue
        return result
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error loading journal entries: {str(e)}")

@router.post("/journal", response_model=JournalSchema, status_code=201)
def create_journal_entry(
    journal: JournalOfReservationCreate,
    db: Session = Depends(get_db)
):
    """Создать запись в журнале (админ создает свободные периоды)"""
    try:
        car = db.query(Car).filter(Car.Car_ID == journal.car_id).first()
        if not car:
            raise HTTPException(status_code=404, detail=f"Car with ID {journal.car_id} not found")
        
        if not journal.start_date or not journal.end_date:
            raise HTTPException(status_code=400, detail="Start date and end date are required")
        
        if journal.start_date >= journal.end_date:
            raise HTTPException(status_code=400, detail="Start date must be before end date")
        
        journal_entry = JournalOfReservation(
            Car_ID=journal.car_id,
            Journal_start_date=journal.start_date,
            journal_end_date=journal.end_date
        )
        db.add(journal_entry)
        db.commit()
        db.refresh(journal_entry)
        
        journal_entry = db.query(JournalOfReservation).options(
            joinedload(JournalOfReservation.car)
        ).filter(JournalOfReservation.Journal_ID == journal_entry.Journal_ID).first()
        
        journal_dict = journal_to_schema(journal_entry)
        return JournalSchema(**journal_dict)
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Error creating journal entry: {str(e)}")

@router.put("/journal/{journal_id}", response_model=JournalSchema)
def update_journal_entry(
    journal_id: int,
    journal: JournalOfReservationCreate,
    db: Session = Depends(get_db)
):
    """Обновить запись в журнале"""
    journal_entry = db.query(JournalOfReservation).filter(
        JournalOfReservation.Journal_ID == journal_id
    ).first()
    if not journal_entry:
        raise HTTPException(status_code=404, detail="Journal entry not found")
    
    car = db.query(Car).filter(Car.Car_ID == journal.car_id).first()
    if not car:
        raise HTTPException(status_code=404, detail="Car not found")
    
    if not journal.start_date or not journal.end_date:
        raise HTTPException(status_code=400, detail="Start date and end date are required")
    if journal.start_date >= journal.end_date:
        raise HTTPException(status_code=400, detail="Start date must be before end date")
    
    journal_entry.Car_ID = journal.car_id
    journal_entry.Journal_start_date = journal.start_date
    journal_entry.journal_end_date = journal.end_date
    
    db.commit()
    db.refresh(journal_entry)
    
    journal_entry = db.query(JournalOfReservation).options(
        joinedload(JournalOfReservation.car)
    ).filter(JournalOfReservation.Journal_ID == journal_id).first()
    
    journal_dict = journal_to_schema(journal_entry)
    return JournalSchema(**journal_dict)

@router.delete("/journal/{journal_id}")
def delete_journal_entry(journal_id: int, db: Session = Depends(get_db)):
    """Удалить запись из журнала"""
    journal_entry = db.query(JournalOfReservation).filter(
        JournalOfReservation.Journal_ID == journal_id
    ).first()
    if not journal_entry:
        raise HTTPException(status_code=404, detail="Journal entry not found")
    
    db.delete(journal_entry)
    db.commit()
    return {"message": "Journal entry deleted successfully"}


