import os
import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from fastapi.testclient import TestClient

from app.core.config import settings
from app.core.database import Base, get_db
from app.main import app
from app.core.security import get_password_hash, create_access_token
from app.models.user import User
from app.models.station import Station
from app.models.train import Train
from app.models.schedule import Schedule

# Isolated Test Database
TEST_DB_URL = settings.TEST_DATABASE_URL

test_engine = create_engine(
    TEST_DB_URL,
    pool_pre_ping=True,
    echo=False,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=test_engine)

@pytest.fixture(scope="session", autouse=True)
def setup_test_database():
    """Ensure test database tables exist before running test suite."""
    Base.metadata.create_all(bind=test_engine)
    yield
    # We do not drop tables to allow rapid local test iteration, but fixtures clean up data

@pytest.fixture
def db_session():
    """Provide a transactional database session that rolls back changes after each test."""
    connection = test_engine.connect()
    transaction = connection.begin()
    session = TestingSessionLocal(bind=connection)

    yield session

    session.close()
    transaction.rollback()
    connection.close()

@pytest.fixture
def client(db_session):
    """Override get_db with test database session."""
    def override_get_db():
        try:
            yield db_session
        finally:
            pass

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()

@pytest.fixture
def seed_data(db_session):
    """Seed test database with core stations and trains if not already present."""
    # Stations
    mas = db_session.query(Station).filter(Station.code == "MAS").first()
    if not mas:
        mas = Station(code="MAS", name="Chennai Central", division="MAS", zone="SR", platform_count=15)
        db_session.add(mas)
    
    ms = db_session.query(Station).filter(Station.code == "MS").first()
    if not ms:
        ms = Station(code="MS", name="Chennai Egmore", division="MAS", zone="SR", platform_count=11)
        db_session.add(ms)

    tbm = db_session.query(Station).filter(Station.code == "TBM").first()
    if not tbm:
        tbm = Station(code="TBM", name="Tambaram", division="MAS", zone="SR", platform_count=8)
        db_session.add(tbm)

    cgl = db_session.query(Station).filter(Station.code == "CGL").first()
    if not cgl:
        cgl = Station(code="CGL", name="Chengalpattu", division="MAS", zone="SR", platform_count=8)
        db_session.add(cgl)

    mdu = db_session.query(Station).filter(Station.code == "MDU").first()
    if not mdu:
        mdu = Station(code="MDU", name="Madurai Junction", division="MDU", zone="SR", platform_count=8)
        db_session.add(mdu)

    db_session.flush()

    # Train 12637 Pandian SF
    train = db_session.query(Train).filter(Train.train_number == "12637").first()
    if not train:
        train = Train(
            train_number="12637",
            name="Pandian Superfast Express",
            train_type="Superfast Express",
            priority="HIGH-PRIORITY",
            origin_station_id=ms.id,
            destination_station_id=mdu.id,
            distance_km=497.0,
            max_mps=110,
            coaches_info="16 Coaches (LHB)",
            loco_info="WAP-7 RPM",
            route_name="Chord Line DN"
        )
        db_session.add(train)
        db_session.flush()

        # Add stops
        stops = [
            (ms.id, 1, "Source", "21:40", 0.0, "4"),
            (tbm.id, 2, "22:08", "22:10", 29.0, "8"),
            (cgl.id, 3, "22:38", "22:40", 56.0, "6"),
            (mdu.id, 4, "05:35", "Terminus", 497.0, "3"),
        ]
        for s_id, seq, arr, dep, dist, pf in stops:
            sched = Schedule(
                train_id=train.id,
                station_id=s_id,
                stop_sequence=seq,
                scheduled_arrival=arr,
                scheduled_departure=dep,
                distance_from_source_km=dist,
                platform_number=pf
            )
            db_session.add(sched)
        db_session.flush()

    return {"ms": ms, "tbm": tbm, "cgl": cgl, "mdu": mdu, "train": train}

@pytest.fixture
def admin_user(db_session):
    user = db_session.query(User).filter(User.email == "test_admin@railpulse.ai").first()
    if not user:
        user = User(
            email="test_admin@railpulse.ai",
            hashed_password=get_password_hash("AdminPass123!"),
            full_name="Test Controller Admin",
            role="admin",
            is_active=True,
            is_superuser=True
        )
        db_session.add(user)
        db_session.flush()
    return user

@pytest.fixture
def passenger_user(db_session):
    user = db_session.query(User).filter(User.email == "test_passenger@railpulse.ai").first()
    if not user:
        user = User(
            email="test_passenger@railpulse.ai",
            hashed_password=get_password_hash("PassengerPass123!"),
            full_name="Test Passenger 1",
            role="passenger",
            is_active=True,
            is_superuser=False
        )
        db_session.add(user)
        db_session.flush()
    return user

@pytest.fixture
def second_passenger_user(db_session):
    user = db_session.query(User).filter(User.email == "test_passenger2@railpulse.ai").first()
    if not user:
        user = User(
            email="test_passenger2@railpulse.ai",
            hashed_password=get_password_hash("PassengerPass123!"),
            full_name="Test Passenger 2",
            role="passenger",
            is_active=True,
            is_superuser=False
        )
        db_session.add(user)
        db_session.flush()
    return user

@pytest.fixture
def admin_token(admin_user):
    return create_access_token({"sub": str(admin_user.id), "email": admin_user.email, "role": "admin"})

@pytest.fixture
def passenger_token(passenger_user):
    return create_access_token({"sub": str(passenger_user.id), "email": passenger_user.email, "role": "passenger"})

@pytest.fixture
def second_passenger_token(second_passenger_user):
    return create_access_token({"sub": str(second_passenger_user.id), "email": second_passenger_user.email, "role": "passenger"})
