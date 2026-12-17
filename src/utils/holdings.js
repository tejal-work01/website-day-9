// DAY 5 LEVEL 3: Calculate holdings using trade history

export function calculateHoldings(trades) {
  const result = {};

  trades.forEach((trade) => {
    const symbol = trade.symbol;
    const quantity = Number(trade.quantity);
    const price = Number(trade.price);
    const value = quantity * price;

    // Create symbol entry if it does not exist
    if (!result[symbol]) {
      result[symbol] = {
        symbol: symbol,
        buyQuantity: 0,
        sellQuantity: 0,
        buyValue: 0,
        sellValue: 0,
      };
    }

    // BUY: Add quantity and value
    if (trade.side === "BUY") {
      result[symbol].buyQuantity += quantity;
      result[symbol].buyValue += value;
    }

    // SELL: Add sold quantity and value
    else if (trade.side === "SELL") {
      result[symbol].sellQuantity += quantity;
      result[symbol].sellValue += value;
    }
  });

  // Calculate final holdings for each symbol
  return Object.values(result)
    .map((stock) => ({
      symbol: stock.symbol,

      // Net holding quantity
      quantity: stock.buyQuantity - stock.sellQuantity,

      // Average BUY price
      averageBuyPrice:
        stock.buyQuantity > 0
          ? stock.buyValue / stock.buyQuantity
          : 0,

      buyValue: stock.buyValue,
      sellValue: stock.sellValue,
    }))
    // Remove symbols with zero holdings
    .filter((stock) => stock.quantity !== 0);
}