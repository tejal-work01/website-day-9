
from sqlalchemy import Column, Integer, String, Float, ForeignKey, CheckConstraint
from sqlalchemy.orm import relationship
from database import Base
from sqlalchemy import Float

class Security(Base):
    __tablename__ = "securities"

    symbol = Column(String(10), primary_key=True)
    name = Column(String(100), nullable=False)
    sector = Column(String(100), nullable=True)
    current_price = Column(Float, nullable=False, default=0)

    trades = relationship("Trade", back_populates="security")

class Trade(Base):
    __tablename__ = "trades"

    id = Column("trade_id", Integer, primary_key=True, autoincrement=True)
    symbol = Column(
        String(10),
        ForeignKey("securities.symbol"),
        nullable=False
    )
    side = Column(String(4), nullable=False)
    quantity = Column(Integer, nullable=False)
    price = Column(Float, nullable=False)
    date = Column("trade_date", String(10), nullable=False)

    security = relationship("Security", back_populates="trades")

    __table_args__ = (
        CheckConstraint("quantity > 0", name="check_quantity_positive"),
        CheckConstraint("side IN ('BUY', 'SELL')", name="check_trade_side"),
        CheckConstraint("price > 0", name="check_price_positive"),
    )