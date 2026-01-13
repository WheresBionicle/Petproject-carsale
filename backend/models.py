from sqlalchemy import Column, Integer, String, Text, Date, DateTime, Numeric, ForeignKey
from sqlalchemy.orm import relationship
from database import Base

class Brand(Base):
    __tablename__ = 'Brands'
    
    Brand_ID = Column(Integer, primary_key=True, index=True)
    Name = Column(String(18))
    Description = Column(String(18))
    
    # Relationships
    models = relationship('Model', back_populates='brand', cascade='all, delete-orphan')

class Model(Base):
    __tablename__ = 'Models'
    
    Model_ID = Column(Integer, primary_key=True, index=True)
    Brand_ID = Column(Integer, ForeignKey('Brands.Brand_ID'), nullable=False)
    Model_name = Column(Text)
    Car_year = Column(String(18))
    
    # Relationships
    brand = relationship('Brand', back_populates='models')
    cars = relationship('Car', back_populates='model', cascade='all, delete-orphan')
    reservations = relationship('Reservation', back_populates='model')
    test_drives = relationship('TestDrive', back_populates='model')

class Trim(Base):
    __tablename__ = 'Trims'
    
    Trim_ID = Column(Integer, primary_key=True, index=True, autoincrement=False)
    Trim_type = Column(String(18))
    
    # Relationships
    cars = relationship('Car', back_populates='trim')

class Car(Base):
    __tablename__ = 'Cars'
    
    Car_ID = Column(Integer, primary_key=True, index=True)
    Model_ID = Column(Integer, ForeignKey('Models.Model_ID'), nullable=False)
    Trim_ID = Column(Integer, ForeignKey('Trims.Trim_ID'), nullable=False)
    Price = Column(Numeric(10, 2))
    
    # Relationships
    model = relationship('Model', back_populates='cars')
    trim = relationship('Trim', back_populates='cars')
    journal_entries = relationship('JournalOfReservation', back_populates='car')

class Status(Base):
    __tablename__ = 'Status'
    
    Status_ID = Column(Integer, primary_key=True, index=True)
    Status_name = Column(Text)
    
    # Relationships
    reservations = relationship('Reservation', back_populates='status')

class User(Base):
    __tablename__ = 'Users'
    
    User_ID = Column(Integer, primary_key=True, index=True)
    First_name = Column(Text)
    Last_name = Column(Text)
    Middle_name = Column(Text)
    Full_name = Column(Text)  # Оставляем для обратной совместимости, будет формироваться автоматически
    Email = Column(Text, unique=True, nullable=False, index=True)
    Date_of_birth = Column(Date)
    Login = Column(Text, unique=True, nullable=False, index=True)
    Password = Column(Text, nullable=False)
    
    # Relationships
    reservations = relationship('Reservation', back_populates='user')
    test_drives = relationship('TestDrive', back_populates='user')

class Reservation(Base):
    __tablename__ = 'Reservation'
    
    Reservation_ID = Column(Integer, primary_key=True, index=True)
    Status_ID = Column(Integer, ForeignKey('Status.Status_ID'), nullable=False)
    Model_ID = Column(Integer, ForeignKey('Models.Model_ID'), nullable=False)
    User_ID = Column(Integer, ForeignKey('Users.User_ID'), nullable=False)
    Start_date = Column(String(18))
    End_date = Column(String(18))
    
    # Relationships
    status = relationship('Status', back_populates='reservations')
    model = relationship('Model', back_populates='reservations')
    user = relationship('User', back_populates='reservations')

class JournalOfReservation(Base):
    __tablename__ = 'Journal_of_reservation'
    
    Journal_ID = Column(Integer, primary_key=True, index=True)
    Car_ID = Column(Integer, ForeignKey('Cars.Car_ID'), nullable=True)
    Journal_start_date = Column(String, nullable=True)  # Начало периода доступности
    journal_end_date = Column(String, nullable=True)  # Конец периода доступности
    
    # Relationships
    car = relationship('Car', back_populates='journal_entries')

class TestDrive(Base):
    __tablename__ = 'Test_drive'
    
    Testdrive_ID = Column(Integer, primary_key=True, index=True)
    Model_ID = Column(Integer, ForeignKey('Models.Model_ID'), nullable=False)
    User_ID = Column(Integer, ForeignKey('Users.User_ID'), nullable=False)
    Test_drive_date = Column(DateTime)
    
    # Relationships
    model = relationship('Model', back_populates='test_drives')
    user = relationship('User', back_populates='test_drives')
