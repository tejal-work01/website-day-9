
import {
  getGainers,
  getLosers,
  averagePrice,
  formatPrice,
  getHighestPriced
} from "../utils/stockUtils";

function SummaryCards({ stocks }) {
  const gainers = getGainers(stocks);
  const losers = getLosers(stocks);
  const avg = averagePrice(stocks);
  const highest = getHighestPriced(stocks);

  return (
    <div>
      <div className="summary-container">

        <div className="summary-card">
          <h3>Total Stocks</h3>
          <h2>{stocks.length}</h2>
        </div>

        <div className="summary-card">
          <h3>Gainers</h3>
          <h2 className="positive">{gainers.length}</h2>
        </div>

        <div className="summary-card">
          <h3>Losers</h3>
          <h2 className="negative">{losers.length}</h2>
        </div>

        <div className="summary-card">
          <h3>Average Price</h3>
          <h2>{formatPrice(avg)}</h2>
        </div>

      </div>

      {highest && (
        <p className="highest-stock">
          Highest Priced Stock: <strong>{highest.symbol}</strong>
          {" - "}{formatPrice(highest.price)}
        </p>
      )}
    </div>
  );
}

export default SummaryCards;
