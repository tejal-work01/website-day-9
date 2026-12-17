
from sqlalchemy import func, event
from sqlalchemy.exc import IntegrityError

from database import engine, SessionLocal
from db_models import Security, Trade

# Enable SQLite foreign key enforcement
@event.listens_for(engine, "connect")
def enable_foreign_keys(dbapi_connection, connection_record):
    cursor = dbapi_connection.cursor()
    cursor.execute("PRAGMA foreign_keys=ON")
    cursor.close()

session = SessionLocal()

try:
    # 1. Count securities and trades
    print("Securities:", session.query(Security).count())
    print("Trades:", session.query(Trade).count())

    # 2. Print all INFY trades ordered by date
    print("\nINFY trades:")
    infy_trades = (
        session.query(Trade)
        .filter(Trade.symbol == "INFY")
        .order_by(Trade.date)
        .all()
    )

    for trade in infy_trades:
        print(trade.id, trade.symbol, trade.side,
              trade.quantity, trade.price, trade.date)

    # 3. Total BUY and SELL values
    buy_total = (
        session.query(func.sum(Trade.quantity * Trade.price))
        .filter(Trade.side == "BUY")
        .scalar()
    )

    sell_total = (
        session.query(func.sum(Trade.quantity * Trade.price))
        .filter(Trade.side == "SELL")
        .scalar()
    )

    print("\nTotal BUY value:", buy_total)
    print("Total SELL value:", sell_total)

    # 4. Add a new trade
    new_trade = Trade(
        symbol="INFY",
        side="BUY",
        quantity=5,
        price=1500,
        date="2026-11-08"
    )

    session.add(new_trade)
    session.commit()

    print("\nNew trade ID:", new_trade.id)

    # Delete the new trade
    session.delete(new_trade)
    session.commit()

    print("Trades after deletion:", session.query(Trade).count())

    # 5. Try invalid quantity
    try:
        bad_trade = Trade(
            symbol="INFY",
            side="BUY",
            quantity=0,
            price=1500,
            date="2026-11-09"
        )

        session.add(bad_trade)
        session.commit()

    except IntegrityError:
        session.rollback()
        print("Invalid trade refused: quantity must be greater than 0")

    # 6. Try invalid symbol
    try:
        bad_trade = Trade(
            symbol="XYZ",
            side="BUY",
            quantity=5,
            price=100,
            date="2026-11-09"
        )

        session.add(bad_trade)
        session.commit()

    except IntegrityError:
        session.rollback()
        print("Invalid trade refused: security symbol does not exist")

finally:
    session.close()