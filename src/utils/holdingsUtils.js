// Day 1–3: Original holdings data
export const holdings = [
  { symbol: "INFY", quantity: 10, avgPrice: 1480 },
  { symbol: "TCS", quantity: 5, avgPrice: 3800 },
  { symbol: "WIPRO", quantity: 20, avgPrice: 440 },
];

// Calculate holdings values using current stock prices
export function getHoldingsData(holdings, stocks = []) {
  return holdings.map((holding) => {
    // Find current stock price from stock dashboard
    const stock = stocks.find(
      (s) => s.symbol === holding.symbol
    );

    // Prevent crash if stock is missing
    const currentPrice = stock ? stock.price : 0;

    const investedValue = holding.quantity * holding.avgPrice;
    const marketValue = holding.quantity * currentPrice;
    const profitLoss = marketValue - investedValue;

    const profitLossPercent =
      investedValue > 0
        ? (profitLoss / investedValue) * 100
        : 0;

    return {
      ...holding,
      currentPrice,
      investedValue,
      marketValue,
      profitLoss,
      profitLossPercent,
    };
  });
}

// Calculate total portfolio values
export function getHoldingsTotals(data = []) {
  return data.reduce(
    (total, item) => ({
      invested: total.invested + item.investedValue,
      market: total.market + item.marketValue,
      profitLoss: total.profitLoss + item.profitLoss,
    }),
    {
      invested: 0,
      market: 0,
      profitLoss: 0,
    }
  );
}