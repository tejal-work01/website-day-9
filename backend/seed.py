
from database import Base, engine, SessionLocal
from db_models import Security, Trade
from datetime import date

Base.metadata.create_all(bind=engine)

session = SessionLocal()

try:
    securities = [
        Security(symbol="INFY", name="Infosys", sector="IT", current_price=1520.5),
        Security(symbol="TCS", name="Tata Consultancy Services", sector="IT", current_price=3890),
        Security(symbol="RELIANCE", name="Reliance Industries", sector="Energy", current_price=2450),
        Security(symbol="HDFCBANK", name="HDFC Bank", sector="Banking", current_price=1650),
        Security(symbol="WIPRO", name="Wipro", sector="IT", current_price=455.25),
        Security(symbol="ITC", name="ITC Limited", sector="FMCG", current_price=430),
    ]

    for security in securities:
        if not session.get(Security, security.symbol):
            session.add(security)

    session.commit()

    missing_trades = [
        Trade(symbol="HDFCBANK", side="BUY", quantity=8, price=1650, date=date(2026, 11, 7)),
        Trade(symbol="ITC", side="BUY", quantity=15, price=430, date=date(2026, 11, 7)),
    ]

    existing_symbols = {
        (trade.symbol, trade.side, trade.quantity, float(trade.price), trade.date)
        for trade in session.query(Trade).all()
    }

    for trade in missing_trades:
        key = (trade.symbol, trade.side, trade.quantity, float(trade.price), trade.date)
        if key not in existing_symbols:
            session.add(trade)

    session.commit()
    print("MySQL seed completed successfully!")

except Exception:
    session.rollback()
    raise

finally:
    session.close()
