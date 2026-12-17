
import { useState } from "react";
import useFetch from "../hooks/useFetch";
import usePricePolling from "../hooks/usePricePolling";

function PriceDashboard() {
  const [paused, setPaused] = useState(false);

  // Fetch holdings from Python-generated JSON
  const {
    data: holdings,
    loading: holdingsLoading,
    error: holdingsError,
    refetch: refetchHoldings,
  } = useFetch("/holdings.json");

  // Fetch prices and poll every 5 seconds
  const {
    prices,
    priceChanges,
    loading: pricesLoading,
    error: pricesError,
    lastUpdated,
  } = usePricePolling("/prices.json", paused);

  // Convert prices into an object: { INFY: 1500, TCS: 3800 }
  const priceMap = {};

  if (Array.isArray(prices)) {
    prices.forEach((item) => {
      priceMap[item.symbol] = Number(
        item.current_price ?? item.price
      );
    });
  } else if (prices && typeof prices === "object") {
    Object.entries(prices).forEach(([symbol, value]) => {
      priceMap[symbol] =
        typeof value === "object"
          ? Number(value.current_price ?? value.price)
          : Number(value);
    });
  }

  // Loading state
  if (holdingsLoading || (pricesLoading && Object.keys(priceMap).length === 0)) {
    return <p>Loading Price Dashboard...</p>;
  }

  // Error state
  if (holdingsError || pricesError) {
    return (
      <div>
        <h2>Price Dashboard</h2>

        <p style={{ color: "red" }}>
          {holdingsError || pricesError}
        </p>

        <button onClick={refetchHoldings}>
          Retry Holdings
        </button>
      </div>
    );
  }

  // Calculate values using the latest prices
  const portfolio = holdings.map((item) => {
    const quantity = Number(
      item.net_quantity ?? item.quantity ?? 0
    );

    const averageBuyPrice = Number(
      item.average_buy_price ??
      item.avg_buy_price ??
      item.avg_price ??
      item.averageBuyPrice ??
      0
    );

    const currentPrice = Number(priceMap[item.symbol] ?? 0);

    const marketValue = quantity * currentPrice;
    const investedValue = quantity * averageBuyPrice;

    const pnl = marketValue - investedValue;

    const pnlPercent =
      investedValue !== 0
        ? (pnl / investedValue) * 100
        : 0;

    return {
      symbol: item.symbol,
      quantity,
      averageBuyPrice,
      currentPrice,
      marketValue,
      pnl,
      pnlPercent,
    };
  });

  // Calculate totals
  const totalMarketValue = portfolio.reduce(
    (sum, item) => sum + item.marketValue,
    0
  );

  const totalInvested = portfolio.reduce(
    (sum, item) => sum + item.quantity * item.averageBuyPrice,
    0
  );

  const totalPnL = totalMarketValue - totalInvested;

  const totalPnLPercent =
    totalInvested !== 0
      ? (totalPnL / totalInvested) * 100
      : 0;

  return (
    <div>
      <h2>Auto-Refreshing Price Dashboard</h2>

      {/* Pause / Resume polling */}
      <button onClick={() => setPaused((prev) => !prev)}>
        {paused ? "Resume" : "Pause"}
      </button>

      <p>
        Status:{" "}
        {paused
          ? "Paused"
          : "Refreshing every 5 seconds"}
      </p>

      {/* Show last updated time */}
      <p>
        Last updated:{" "}
        {lastUpdated
          ? lastUpdated.toLocaleTimeString("en-GB")
          : "Not updated yet"}
      </p>

      {/* Portfolio table */}
      <div style={{ overflowX: "auto" }}>
        <table border="1" cellPadding="10">
          <thead>
            <tr>
              <th>Symbol</th>
              <th>Quantity</th>
              <th>Average Buy Price</th>
              <th>Current Price</th>
              <th>Market Value</th>
              <th>Unrealised P&amp;L</th>
              <th>P&amp;L %</th>
            </tr>
          </thead>

          <tbody>
            {portfolio.length === 0 ? (
              <tr>
                <td colSpan="7">No holdings available</td>
              </tr>
            ) : (
              portfolio.map((item) => (
                <tr key={item.symbol}>
                  <td>{item.symbol}</td>

                  <td>{item.quantity}</td>

                  <td>
                    ₹{item.averageBuyPrice.toFixed(2)}
                  </td>

                  {/* Price with increase/decrease arrow */}
                  <td
                    style={{
                      color:
                        priceChanges[item.symbol] === "up"
                          ? "green"
                          : priceChanges[item.symbol] === "down"
                          ? "red"
                          : "inherit",
                    }}
                  >
                    ₹{item.currentPrice.toFixed(2)}

                    {priceChanges[item.symbol] === "up" && " ↑"}
                    {priceChanges[item.symbol] === "down" && " ↓"}
                  </td>

                  <td>
                    ₹{item.marketValue.toFixed(2)}
                  </td>

                  <td
                    style={{
                      color: item.pnl >= 0 ? "green" : "red",
                    }}
                  >
                    ₹{item.pnl.toFixed(2)}
                  </td>

                  <td
                    style={{
                      color: item.pnl >= 0 ? "green" : "red",
                    }}
                  >
                    {item.pnlPercent.toFixed(2)}%
                  </td>
                </tr>
              ))
            )}
          </tbody>

          {/* Portfolio totals */}
          <tfoot>
            <tr>
              <td colSpan="4">
                <b>Total</b>
              </td>

              <td>
                <b>₹{totalMarketValue.toFixed(2)}</b>
              </td>

              <td
                style={{
                  color: totalPnL >= 0 ? "green" : "red",
                }}
              >
                <b>₹{totalPnL.toFixed(2)}</b>
              </td>

              <td
                style={{
                  color: totalPnLPercent >= 0 ? "green" : "red",
                }}
              >
                <b>{totalPnLPercent.toFixed(2)}%</b>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}

export default PriceDashboard;
