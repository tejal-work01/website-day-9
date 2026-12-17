
from datetime import date

from fastapi import FastAPI, HTTPException, Query, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from database import get_db
from repository import TradeRepository


app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:8000",
        "http://127.0.0.1:8000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class TradeIn(BaseModel):
    symbol: str = Field(min_length=1)
    side: str
    quantity: int = Field(gt=0)
    price: float = Field(gt=0)
    date: date


def get_repository(db: Session = Depends(get_db)):
    return TradeRepository(db)



def with_value(trade):
    return {
        "id": trade.id,
        "symbol": trade.symbol,
        "side": trade.side,
        "quantity": trade.quantity,
        "price": float(trade.price),
        "date": (
            trade.date.isoformat()
            if hasattr(trade.date, "isoformat")
            else trade.date
        ),
        "trade_value": round(trade.quantity * trade.price, 2),
    }



@app.get("/health")
def health():
    return {"status": "healthy"}


@app.get("/trades")
def get_trades(
    symbol: str = None,
    side: str = None,
    limit: int = Query(default=100, gt=0),
    offset: int = Query(default=0, ge=0),
    repository: TradeRepository = Depends(get_repository),
):
    trades = repository.get_trades(
        symbol=symbol,
        side=side,
        limit=limit,
        offset=offset,
    )
    return [with_value(trade) for trade in trades]


@app.get("/trades/search")
def search_trades(
    symbol: str = "",
    side: str = "ALL",
    min_value: float = Query(default=0, ge=0),
    sort_by: str = "date",
    order: str = "desc",
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=5, ge=1, le=100),
    repository: TradeRepository = Depends(get_repository),
):
    result = repository.search_trades(
        symbol=symbol,
        side=side,
        min_value=min_value,
        sort_by=sort_by,
        order=order,
        page=page,
        page_size=page_size,
    )

    return {
        "items": [with_value(trade) for trade in result["items"]],
        "total": result["total"],
        "page": page,
        "page_size": page_size,
    }


@app.get("/trades/{trade_id}")
def get_trade(
    trade_id: int,
    repository: TradeRepository = Depends(get_repository),
):
    trade = repository.get_trade(trade_id)
    return with_value(trade)


@app.post("/trades", status_code=201)
def create_trade(
    trade: TradeIn,
    repository: TradeRepository = Depends(get_repository),
):
    new_trade = repository.create_trade(trade)
    return with_value(new_trade)


@app.put("/trades/{trade_id}")
def update_trade(
    trade_id: int,
    trade: TradeIn,
    repository: TradeRepository = Depends(get_repository),
):
    updated_trade = repository.update_trade(trade_id, trade)
    return with_value(updated_trade)


@app.delete("/trades/{trade_id}", status_code=204)
def delete_trade(
    trade_id: int,
    repository: TradeRepository = Depends(get_repository),
):
    repository.delete_trade(trade_id)
    return Response(status_code=204)


@app.get("/summary")
def get_summary(
    repository: TradeRepository = Depends(get_repository),
):
    return repository.get_summary()


@app.get("/holdings")
def get_holdings(
    repository: TradeRepository = Depends(get_repository),
):
    return repository.get_holdings()


@app.get("/reports/sector-allocation")
def get_sector_allocation(
    repository: TradeRepository = Depends(get_repository),
):
    return repository.get_sector_allocation()
