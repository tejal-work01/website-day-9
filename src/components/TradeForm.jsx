import { useState } from "react";
import Button from "./Button";

function TradeForm({ stocks, onSubmit, editingTrade, onCancel, error }) {
  return (
    <TradeFormContent
      key={editingTrade ? editingTrade.id : "new"}
      stocks={stocks}
      onSubmit={onSubmit}
      editingTrade={editingTrade}
      onCancel={onCancel}
      error={error}
    />
  );
}

function TradeFormContent({ stocks, onSubmit, editingTrade, onCancel, error }) {
  const [symbol, setSymbol] = useState(
    editingTrade?.symbol || stocks[0]?.symbol || ""
  );
  const [side, setSide] = useState(editingTrade?.side || "BUY");
  const [quantity, setQuantity] = useState(editingTrade?.quantity || "");
  const [price, setPrice] = useState(
    editingTrade?.price || stocks[0]?.price || 0
  );
  const [date, setDate] = useState(editingTrade?.date || "");
  const [orders, setOrders] = useState([]);
  const [formError, setFormError] = useState("");

  const tradeValue = Number(quantity) * Number(price);
  const brokerage = Math.max(tradeValue * 0.001, 20);

  const totalAmount =
    side === "BUY" ? tradeValue + brokerage : tradeValue - brokerage;

  const handleSymbolChange = (e) => {
    const newSymbol = e.target.value;
    setSymbol(newSymbol);

    const stock = stocks.find((s) => s.symbol === newSymbol);

    if (stock) {
      setPrice(stock.price);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!symbol.trim()) {
      setFormError("Symbol cannot be empty");
      return;
    }

    if (quantity === "" || Number(quantity) <= 0) {
      setFormError("Quantity must be greater than 0");
      return;
    }

    if (price === "" || Number(price) <= 0) {
      setFormError("Price must be greater than 0");
      return;
    }

    setFormError("");

    const tradeData = {
      symbol,
      side,
      quantity: Number(quantity),
      price: Number(price),
      date,
    };

    // Day 5: Add or update trade
    if (onSubmit) {
      onSubmit(tradeData);
    }

    // Preserve previous Orders functionality
    if (!editingTrade) {
      const newOrder = {
        id: Date.now(),
        ...tradeData,
        tradeValue,
        brokerage,
        totalAmount,
      };

      setOrders((prev) => [...prev, newOrder]);
      setQuantity("");
    }
  };

  return (
    <div className="trade-form">
      <h2>Trade Entry</h2>

      <form onSubmit={handleSubmit}>
        <label>Symbol</label>
        <select value={symbol} onChange={handleSymbolChange}>
          {stocks.map((stock) => (
            <option key={stock.id} value={stock.symbol}>
              {stock.symbol}
            </option>
          ))}
        </select>

        <label>Side</label>
        <select value={side} onChange={(e) => setSide(e.target.value)}>
          <option value="BUY">BUY</option>
          <option value="SELL">SELL</option>
        </select>

        <label>Quantity</label>
        <input
          type="number"
          min="1"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          placeholder="Enter quantity"
        />

        <label>Price</label>
        <input
          type="number"
          min="0.01"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
        />

        <label>Date</label>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />

        <div className="trade-summary">
          <p>Trade Value: ₹{tradeValue.toFixed(2)}</p>
          <p>Brokerage: ₹{brokerage.toFixed(2)}</p>
          <p>Total Amount: ₹{totalAmount.toFixed(2)}</p>
        </div>

        {(formError || error) && (
          <p className="error">{formError || error}</p>
        )}

        <Button
          label={editingTrade ? "Update Trade" : "Submit Order"}
          type="submit"
        />

        {editingTrade && (
          <Button
            label="Cancel"
            variant="secondary"
            onClick={onCancel}
          />
        )}
      </form>

      <h3>Orders</h3>

      {orders.length === 0 ? (
        <p>No orders yet</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Symbol</th>
              <th>Side</th>
              <th>Quantity</th>
              <th>Price</th>
              <th>Total</th>
            </tr>
          </thead>

          <tbody>
            {orders.map((order) => (
              <tr key={order.id}>
                <td>{order.symbol}</td>
                <td>{order.side}</td>
                <td>{order.quantity}</td>
                <td>₹{order.price.toFixed(2)}</td>
                <td>₹{order.totalAmount.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default TradeForm;