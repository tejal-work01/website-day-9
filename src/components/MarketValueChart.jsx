
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
  BarChart, Bar, XAxis, YAxis,
  Tooltip, CartesianGrid,
} from "recharts";

import Card from "./Card";
import AsyncState from "./AsyncState";
import { usePortfolio } from "../context/PortfolioContext";
import { useTheme } from "../context/ThemeContext";
import { formatINR } from "../utils/format";
import {
  buildSectorData,
  buildActivityData,
} from "../utils/chartData";

const COLORS = ["#3b82f6", "#f59e0b", "#10b981", "#a855f7", "#64748b"];

function MarketValueChart() {
  const { holdings, trades, loading, error, refresh } = usePortfolio();
  const { theme } = useTheme();
  const navigate = useNavigate();

  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const sectorData = useMemo(
    () => buildSectorData(holdings),
    [holdings]
  );

  const marketValueData = useMemo(
    () => holdings.map((holding) => ({
      symbol: holding.symbol,
      market_value: Number(holding.market_value || 0),
    })),
    [holdings]
  );

  const filteredTrades = useMemo(
    () => trades.filter((trade) =>
      (!fromDate || trade.date >= fromDate) &&
      (!toDate || trade.date <= toDate)
    ),
    [trades, fromDate, toDate]
  );

  const activityData = useMemo(
    () => buildActivityData(filteredTrades),
    [filteredTrades]
  );

  const totalMarketValue = useMemo(
    () => holdings.reduce(
      (sum, holding) => sum + Number(holding.market_value || 0),
      0
    ),
    [holdings]
  );

  const totalPnl = useMemo(
    () => holdings.reduce(
      (sum, holding) => sum + Number(holding.unrealised_pnl || 0),
      0
    ),
    [holdings]
  );

  const chartText = theme === "dark" ? "#f1f5f9" : "#334155";
  const gridColor = theme === "dark" ? "#475569" : "#e2e8f0";

  const tooltipStyle = {
    backgroundColor: "var(--card-color)",
    color: "var(--text-color)",
    border: "1px solid var(--border-color)",
  };

  return (
    <section>
      <h2>Market Value Dashboard</h2>

      <div className="summary-cards">
        <Card title="Total Market Value">
          <h2>{formatINR(totalMarketValue)}</h2>
        </Card>

        <Card title="Total Unrealised P&L">
          <h2 style={{ color: totalPnl >= 0 ? "green" : "red" }}>
            {formatINR(totalPnl)}
          </h2>
        </Card>

        <Card title="Number of Holdings">
          <h2>{holdings.length}</h2>
        </Card>
      </div>

      <AsyncState
        loading={loading}
        error={error}
        isEmpty={!holdings.length && !trades.length}
        onRetry={refresh}
        emptyMessage="No portfolio data found"
      >
        <Card title="Market Value by Sector">
          <div style={{ width: "100%", height: 350 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={sectorData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={75}
                  outerRadius={120}
                  label={{ fill: chartText }}
                >
                  {sectorData.map((entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => formatINR(value)} contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ color: chartText }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Market Value by Symbol (Click a bar)">
          <div style={{ width: "100%", height: 350 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={marketValueData}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis dataKey="symbol" stroke={chartText} />
                <YAxis stroke={chartText} />
                <Tooltip formatter={(value) => formatINR(value)} contentStyle={tooltipStyle} />
                <Bar
                  dataKey="market_value"
                  name="Market Value"
                  fill="#3b82f6"
                  cursor="pointer"
                  onClick={(entry) => {
                    const symbol = entry?.payload?.symbol;
                    if (symbol) {
                      navigate(`/trades?symbol=${encodeURIComponent(symbol)}`);
                    }
                  }}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Trade Activity by Date">
          <div style={{ display: "flex", gap: "15px", flexWrap: "wrap" }}>
            <label>
              From:
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
              />
            </label>

            <label>
              To:
              <input
                type="date"
                value={toDate}
                min={fromDate || undefined}
                onChange={(e) => setToDate(e.target.value)}
              />
            </label>

            <button onClick={() => {
              setFromDate("");
              setToDate("");
            }}>
              Clear Dates
            </button>
          </div>

          <p>Trades in selected range: {filteredTrades.length}</p>

          <div style={{ width: "100%", height: 350 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={activityData}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis dataKey="date" stroke={chartText} />
                <YAxis stroke={chartText} />
                <Tooltip formatter={(value) => formatINR(value)} contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ color: chartText }} />
                <Bar dataKey="BUY" name="BUY" stackId="activity" fill="#16a34a" />
                <Bar dataKey="SELL" name="SELL" stackId="activity" fill="#dc2626" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </AsyncState>
    </section>
  );
}

export default MarketValueChart;
