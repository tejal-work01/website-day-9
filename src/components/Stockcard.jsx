function Stockcard({ stock, onRemove }) {
  const isPositive = stock.change >= 0;

  return (
    <div className="stock-card">
      <h3>{stock.name}</h3>
      <p>{stock.symbol}</p>
      <h2>₹{stock.price.toFixed(2)}</h2>
    

      <p className={isPositive ? "positive" : "negative"}>
        {isPositive ? "▲" : "▼"} {Math.abs(stock.change)}%
      </p>

      <button onClick={() => onRemove(stock.id)}>
        Remove
      </button>
    </div>

  
  );
}

export default Stockcard;
