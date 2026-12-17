
import { useMemo } from "react";
import Card from "../components/Card";
import HoldingsTable from "../components/HoldingsTable";
import MarketValueChart from "../components/MarketValueChart";
import { usePortfolio } from "../context/PortfolioContext";

function DashboardPage() {
  const { trades, holdings, loading, error } = usePortfolio();

  const totalBuyValue = useMemo(
    () =>
      trades
        .filter((trade) => trade.side === "BUY")
        .reduce(
          (total, trade) =>
            total + Number(trade.quantity) * Number(trade.price),
          0
        ),
    [trades]
  );

  const totalSellValue = useMemo(
    () =>
      trades
        .filter((trade) => trade.side === "SELL")
        .reduce(
          (total, trade) =>
            total + Number(trade.quantity) * Number(trade.price),
          0
        ),
    [trades]
  );

  if (loading) return <p>Loading dashboard...</p>;
  if (error) return <p>{error}</p>;

  return (
    <div>
      <h1>Dashboard</h1>

      <div className="summary-cards">
        <Card title="Symbols Held">
          <h2>{holdings.length}</h2>
        </Card>

        <Card title="Total BUY Value">
          <h2>₹{totalBuyValue.toFixed(2)}</h2>
        </Card>

        <Card title="Total SELL Value">
          <h2>₹{totalSellValue.toFixed(2)}</h2>
        </Card>
      </div>

      <Card title="My Holdings">
        <HoldingsTable holdings={holdings} />
      </Card>

      <MarketValueChart />
    </div>
  );
}

export default DashboardPage;
