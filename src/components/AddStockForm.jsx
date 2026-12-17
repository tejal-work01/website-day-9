import { useState } from "react";

function AddStockForm({ onAdd }) {
  const [symbol, setSymbol] = useState("");
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [change, setChange] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!symbol.trim() || !name.trim()) {
      setError("Symbol and name are required");
      return;
    }

    const newStock = {
      symbol: symbol.trim().toUpperCase(),
      name: name.trim(),
      price: Number(price),
      change: Number(change),
      id: Date.now(),
    };

    const result = onAdd(newStock);

    if (result) {
      setSymbol("");
      setName("");
      setPrice("");
      setChange("");
      setError("");
    } else {
      setError("Stock already exists");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="add-stock-form">
      <input
        placeholder="Symbol"
        value={symbol}
        onChange={(e) => setSymbol(e.target.value)}
      />

      <input
        placeholder="Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />

      <input
        type="number"
        placeholder="Price"
        value={price}
        onChange={(e) => setPrice(e.target.value)}
      />

      <input
        type="number"
        placeholder="Change"
        value={change}
        onChange={(e) => setChange(e.target.value)}
      />

      <button type="submit">Add Stock</button>

      {error && <p className="error">{error}</p>}
    </form>
  );
}

export default AddStockForm;