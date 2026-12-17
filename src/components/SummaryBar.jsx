function SummaryBar({ trades, filteredTrades }) {
  const tradeList = trades || filteredTrades || [];

  const totalTrades = tradeList.length;

  const buyValue = tradeList
    .filter((trade) => trade.side === "BUY")
    .reduce((total, trade) => total + trade.quantity * trade.price, 0);

  const sellValue = tradeList
    .filter((trade) => trade.side === "SELL")
    .reduce((total, trade) => total + trade.quantity * trade.price, 0);

  const netValue = buyValue - sellValue;

  return (
    <div className="summary-bar">
      <div>
        <strong>Total Trades:</strong> {totalTrades}
      </div>

      <div>
        <strong>BUY Value:</strong> ₹{buyValue.toFixed(2)}
      </div>

      <div>
        <strong>SELL Value:</strong> ₹{sellValue.toFixed(2)}
      </div>

      <div>
        <strong>Net Value:</strong> ₹{netValue.toFixed(2)}
      </div>
    </div>
  );
}

export default SummaryBar;