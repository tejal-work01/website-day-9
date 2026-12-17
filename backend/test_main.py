
import pytest
from datetime import date

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from main import app
from database import Base, get_db
from db_models import Security, Trade

@pytest.fixture
def client():
    # Create a separate in-memory SQLite database
    test_engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )

    Base.metadata.create_all(bind=test_engine)

    TestingSessionLocal = sessionmaker(
        autocommit=False,
        autoflush=False,
        bind=test_engine,
    )

    def override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db

    # Add test data
    db = TestingSessionLocal()

    db.add(
        Security(
            symbol="INFY",
            name="Infosys",
            sector="IT",
            current_price=1520.5,
        )
    )

    db.add(
        Trade(
            symbol="INFY",
            side="BUY",
            quantity=10,
            price=1500,
            date=date(2026, 11, 2),
        )
    )

    db.commit()
    db.close()

    with TestClient(app) as test_client:
        yield test_client

    app.dependency_overrides.clear()
    Base.metadata.drop_all(bind=test_engine)
    test_engine.dispose()

# Test 1: Create a trade
def test_create_trade(client):
    response = client.post(
        "/trades",
        json={
            "symbol": "INFY",
            "side": "BUY",
            "quantity": 2,
            "price": 1600,
            "date": "2026-12-16",
        },
    )

    assert response.status_code == 201
    assert response.json()["symbol"] == "INFY"

# Test 2: Read an existing trade
def test_read_trade(client):
    response = client.get("/trades/1")

    assert response.status_code == 200
    assert response.json()["symbol"] == "INFY"
    assert response.json()["quantity"] == 10

# Test 3: Reject invalid quantity
def test_validation_failure(client):
    response = client.post(
        "/trades",
        json={
            "symbol": "INFY",
            "side": "BUY",
            "quantity": 0,
            "price": 1500,
            "date": "2026-12-16",
        },
    )

    assert response.status_code == 422

# Test 4: Reject unknown stock symbol
def test_unknown_symbol(client):
    response = client.post(
        "/trades",
        json={
            "symbol": "UNKNOWN",
            "side": "BUY",
            "quantity": 2,
            "price": 100,
            "date": "2026-12-16",
        },
    )

    assert response.status_code == 400

# Test 5: Reject selling more shares than held
def test_sell_rule(client):
    response = client.post(
        "/trades",
        json={
            "symbol": "INFY",
            "side": "SELL",
            "quantity": 11,
            "price": 1600,
            "date": "2026-12-16",
        },
    )

    assert response.status_code == 400