
import {
  holdings,
  getHoldingsData,
  getHoldingsTotals,
} from "../utils/holdingsUtils";

import useFetch from "../hooks/useFetch";
import "./HoldingsTable.css";

function HoldingsTable({ stocks, mode = "stocks", tradeHoldings = [] }) {

  // DAY 6 LEVEL 2: Python-exported holdings
  if (mode === "python") {
    const {
      data: pythonHoldings,
      loading,
      error,
      refetch,
    } = useFetch("/holdings.json");

    // Calculate total market value and total P&L
    const totals = pythonHoldings.reduce(
      (sum, item) => {
        sum.marketValue += Number(item.market_value || 0);
        sum.pnl += Number(item.unrealised_pnl || 0);

        return sum;
      },
      { marketValue: 0, pnl: 0 }
    );

    return (
      <div className="holdings-container">
        <h2>Python Holdings</h2>

        {/* Refresh button */}
        <button onClick={refetch}>Refresh</button>

        {/* Loading state */}
        {loading && <p>Loading...</p>}

        {/* Error state */}
        {!loading && error && (
          <div>
            <p style={{ color: "red" }}>
              Unable to load holdings. Please try again.
            </p>

            <button onClick={refetch}>Retry</button>
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && pythonHoldings.length === 0 && (
          <p>No data available</p>
        )}

        {/* Holdings table */}
        {!loading && !error && pythonHoldings.length > 0 && (
          <div className="table-wrapper">
            <table className="holdings-table">
              <thead>
                <tr>
                  <th>Symbol</th>
                  <th>Net Quantity</th>
                  <th>Average Buy Price</th>
                  <th>Current Price</th>
                  <th>Market Value</th>
                  <th>Unrealised P&amp;L</th>
                  <th>P&amp;L %</th>
                </tr>
              </thead>

              <tbody>
                {pythonHoldings.map((item) => {
                  const pnl = Number(item.unrealised_pnl || 0);
                  const pnlPercent = Number(item.pnl_percent || 0);

                  return (
                    <tr key={item.symbol}>
                      <td>{item.symbol}</td>
                      <td>{item.net_quantity}</td>
                      <td>
                        ₹{Number(item.average_buy_price || 0).toFixed(2)}
                      </td>
                      <td>
                        ₹{Number(item.current_price || 0).toFixed(2)}
                      </td>
                      <td>
                        ₹{Number(item.market_value || 0).toFixed(2)}
                      </td>

                      <td className={pnl >= 0 ? "profit" : "loss"}>
                        ₹{pnl.toFixed(2)}
                      </td>

                      <td className={pnlPercent >= 0 ? "profit" : "loss"}>
                        {pnlPercent.toFixed(2)}%
                      </td>
                    </tr>
                  );
                })}
              </tbody>

              {/* Total row */}
              <tfoot>
                <tr>
                  <td colSpan="4">Total</td>

                  <td>
                    ₹{totals.marketValue.toFixed(2)}
                  </td>

                  <td className={totals.pnl >= 0 ? "profit" : "loss"}>
                    ₹{totals.pnl.toFixed(2)}
                  </td>

                  <td>-</td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>
    );
  }

  // LEVEL 3: Holdings calculated from trades (PRESERVED)
  if (mode === "trades") {
    return (
      <div className="holdings-container">
        <h2>My Holdings</h2>

        <div className="table-wrapper">
          <table className="holdings-table">
            <thead>
              <tr>
                <th>Symbol</th>
                <th>Net Quantity</th>
                <th>Average Buy Price</th>
                <th>Buy Value</th>
                <th>Sell Value</th>
              </tr>
            </thead>

            <tbody>
              {tradeHoldings.length === 0 ? (
                <tr>
                  <td colSpan="5">No holdings available</td>
                </tr>
              ) : (
                tradeHoldings.map((item) => (
                  <tr key={item.symbol}>
                    <td>{item.symbol}</td>
                    <td>{item.quantity}</td>
                    <td>₹{item.averageBuyPrice.toFixed(2)}</td>
                    <td>₹{item.buyValue.toFixed(2)}</td>
                    <td>₹{item.sellValue.toFixed(2)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // EXISTING DAY 1–3 HOLDINGS TABLE (PRESERVED)
  const data = getHoldingsData(holdings, stocks);
  const totals = getHoldingsTotals(data);

  return (
    <div className="holdings-container">
      <h2>My Holdings</h2>

      <div className="table-wrapper">
        <table className="holdings-table">
          <thead>
            <tr>
              <th>Symbol</th>
              <th>Quantity</th>
              <th>Avg Price</th>
              <th>Current Price</th>
              <th>Invested Value</th>
              <th>Market Value</th>
              <th>P&amp;L</th>
              <th>P&amp;L %</th>
            </tr>
          </thead>

          <tbody>
            {data.map((item) => (
              <tr key={item.symbol}>
                <td>{item.symbol}</td>
                <td>{item.quantity}</td>
                <td>₹{item.avgPrice.toFixed(2)}</td>
                <td>₹{item.currentPrice.toFixed(2)}</td>
                <td>₹{item.investedValue.toFixed(2)}</td>
                <td>₹{item.marketValue.toFixed(2)}</td>

                <td className={item.profitLoss >= 0 ? "profit" : "loss"}>
                  ₹{item.profitLoss.toFixed(2)}
                </td>

                <td className={item.profitLoss >= 0 ? "profit" : "loss"}>
                  {item.profitLossPercent.toFixed(2)}%
                </td>
              </tr>
            ))}
          </tbody>

          <tfoot>
            <tr>
              <td colSpan="4">Total</td>
              <td>₹{totals.invested.toFixed(2)}</td>
              <td>₹{totals.market.toFixed(2)}</td>

              <td className={totals.profitLoss >= 0 ? "profit" : "loss"}>
                ₹{totals.profitLoss.toFixed(2)}
              </td>

              <td>-</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}

export default HoldingsTable;
