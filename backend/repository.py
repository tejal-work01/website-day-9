
from sqlalchemy import func, case
from fastapi import HTTPException

from db_models import Trade, Security

class TradeRepository:
    def __init__(self, db):
        self.db = db

    def get_trade(self, trade_id):
        trade = self.db.query(Trade).filter(
            Trade.id == trade_id
        ).first()

        if trade is None:
            raise HTTPException(status_code=404, detail="Trade not found")

        return trade

    def get_trades(self, symbol=None, side=None, limit=100, offset=0):
        query = self.db.query(Trade)

        if symbol:
            query = query.filter(
                Trade.symbol == symbol.strip().upper()
            )

        if side:
            query = query.filter(
                Trade.side == side.strip().upper()
            )

        return query.order_by(Trade.id).offset(offset).limit(limit).all()

    def validate_trade(self, data, ignore_id=None):
        symbol = data.symbol.strip().upper()
        side = data.side.strip().upper()

        if side not in ["BUY", "SELL"]:
            raise HTTPException(400, "Side must be BUY or SELL")

        security = self.db.query(Security).filter(
            Security.symbol == symbol
        ).first()

        if security is None:
            raise HTTPException(400, f"Unknown symbol: {symbol}")

        if side == "SELL":
            trades = self.db.query(Trade).filter(
                Trade.symbol == symbol,
                Trade.id != ignore_id
            ).all()

            held = sum(
                t.quantity if t.side == "BUY" else -t.quantity
                for t in trades
            )

            if data.quantity > held:
                raise HTTPException(
                    400,
                    f"Insufficient holdings: you hold {held} of {symbol}"
                )

    def create_trade(self, data):
        self.validate_trade(data)

        trade = Trade(
            symbol=data.symbol.strip().upper(),
            side=data.side.strip().upper(),
            quantity=data.quantity,
            price=data.price,
            date=data.date
        )

        self.db.add(trade)
        self.db.commit()
        self.db.refresh(trade)

        return trade

    def update_trade(self, trade_id, data):
        trade = self.get_trade(trade_id)
        self.validate_trade(data, ignore_id=trade_id)

        trade.symbol = data.symbol.strip().upper()
        trade.side = data.side.strip().upper()
        trade.quantity = data.quantity
        trade.price = data.price
        trade.date = data.date

        self.db.commit()
        self.db.refresh(trade)

        return trade

    def delete_trade(self, trade_id):
        trade = self.get_trade(trade_id)
        self.db.delete(trade)
        self.db.commit()

    def search_trades(
        self, symbol="", side="ALL", min_value=0,
        sort_by="date", order="desc", page=1, page_size=5
    ):
        if sort_by not in ["date", "symbol", "value"]:
            raise HTTPException(400, "Invalid sort field")

        if order.lower() not in ["asc", "desc"]:
            raise HTTPException(400, "Invalid sort order")

        query = self.db.query(Trade)

        if symbol:
            query = query.filter(Trade.symbol.ilike(f"%{symbol}%"))

        if side.upper() in ["BUY", "SELL"]:
            query = query.filter(Trade.side == side.upper())

        trade_value = Trade.quantity * Trade.price
        query = query.filter(trade_value >= min_value)

        # Separate count query
        count_query = self.db.query(func.count(Trade.id))

        if symbol:
            count_query = count_query.filter(
                Trade.symbol.ilike(f"%{symbol}%")
            )

        if side.upper() in ["BUY", "SELL"]:
            count_query = count_query.filter(Trade.side == side.upper())

        count_query = count_query.filter(trade_value >= min_value)
        total = count_query.scalar()

        sort_column = {
            "date": Trade.date,
            "symbol": Trade.symbol,
            "value": trade_value
        }[sort_by]

        if order.lower() == "desc":
            sort_column = sort_column.desc()
        else:
            sort_column = sort_column.asc()

        items = query.order_by(sort_column).offset(
            (page - 1) * page_size
        ).limit(page_size).all()

        return {
            "items": items,
            "total": total,
            "page": page,
            "page_size": page_size
        }

    def get_summary(self):
        trades = self.db.query(
            func.count(Trade.id),
            func.sum(
                case(
                    (Trade.side == "BUY", Trade.quantity * Trade.price),
                    else_=0
                )
            ),
            func.sum(
                case(
                    (Trade.side == "SELL", Trade.quantity * Trade.price),
                    else_=0
                )
            )
        ).one()

        quantities = self.db.query(
            Trade.symbol,
            func.sum(
                case(
                    (Trade.side == "BUY", Trade.quantity),
                    else_=-Trade.quantity
                )
            )
        ).group_by(Trade.symbol).all()

        return {
            "total_trades": trades[0] or 0,
            "total_buy_value": round(float(trades[1] or 0), 2),
            "total_sell_value": round(float(trades[2] or 0), 2),
            "net_quantity": {
                symbol: quantity for symbol, quantity in quantities
            }
        }

    
    def get_holdings(self):
        from sqlalchemy import func, case

        rows = (
            self.db.query(
                Security.symbol,
                Security.sector,
                Security.current_price,

                func.sum(
                    case(
                        (Trade.side == "BUY", Trade.quantity),
                        else_=-Trade.quantity,
                    )
                ).label("net_quantity"),

                func.sum(
                    case(
                        (Trade.side == "BUY", Trade.quantity),
                        else_=0,
                    )
                ).label("buy_quantity"),

                func.sum(
                    case(
                        (
                            Trade.side == "BUY",
                            Trade.quantity * Trade.price,
                        ),
                        else_=0,
                    )
                ).label("buy_value"),
            )
            .join(Trade, Security.symbol == Trade.symbol)
            .group_by(
                Security.symbol,
                Security.sector,
                Security.current_price,
            )
            .all()
        )

        result = []
        total_market_value = 0
        total_unrealised_pnl = 0

        for row in rows:
            net_quantity = int(row.net_quantity or 0)

            if net_quantity <= 0:
                continue

            buy_quantity = float(row.buy_quantity or 0)
            buy_value = float(row.buy_value or 0)
            current_price = float(row.current_price or 0)

            average_buy_price = (
                buy_value / buy_quantity
                if buy_quantity > 0
                else 0
            )

            market_value = net_quantity * current_price

            unrealised_pnl = net_quantity * (
                current_price - average_buy_price
            )

            result.append({
                "symbol": row.symbol,
                "sector": row.sector,
                "net_quantity": net_quantity,
                "average_buy_price": round(average_buy_price, 2),
                "current_price": round(current_price, 2),
                "market_value": round(market_value, 2),
                "unrealised_pnl": round(unrealised_pnl, 2),
            })

            total_market_value += market_value
            total_unrealised_pnl += unrealised_pnl

        return {
            "holdings": result,
            "total_market_value": round(total_market_value, 2),
            "total_unrealised_pnl": round(total_unrealised_pnl, 2),
        }

        def get_sector_allocation(self):
            net_quantity = func.sum(
                case(
                    (Trade.side == "BUY", Trade.quantity),
                    else_=-Trade.quantity
                )
            )

            market_value = func.sum(
                case(
                    (Trade.side == "BUY", Trade.quantity),
                    else_=-Trade.quantity
                ) * Security.current_price
            )

            rows = self.db.query(
                Security.sector,
                market_value.label("market_value")
            ).join(
                Trade, Security.symbol == Trade.symbol
            ).group_by(
                Security.sector
            ).all()

            total = sum(float(row.market_value or 0) for row in rows)

            return {
                "sectors": [
                    {
                        "sector": row.sector or "Other",
                        "market_value": round(float(row.market_value or 0), 2),
                        "percentage": round(
                            float(row.market_value or 0) / total * 100, 2
                        ) if total else 0
                    }
                    for row in rows
                ],
                "total_market_value": round(total, 2)
            }