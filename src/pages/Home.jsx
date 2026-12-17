import { API_URL } from "../config";
import useFetch from "../hooks/useFetch";
import AsyncState from "../components/AsyncState";
import DataTable from "../components/DataTable";

const columns = [
  { key: "symbol", header: "Symbol" },
  { key: "quantity", header: "Net Quantity" },
];

function Home() {
  const {
    data: summary,
    loading,
    error,
    refetch,
  } = useFetch(`${API_URL}/summary`);

  const rows = Object.entries(summary?.net_quantity || {}).map(
    ([symbol, quantity]) => ({ symbol, quantity })
  );

  return (
    <div>
      <h1>Home</h1>

      <AsyncState
        loading={loading}
        error={error}
        isEmpty={rows.length === 0}
        onRetry={refetch}
        emptyMessage="No trades found"
      >
        <div className="summary-cards">
          <div>
            <h3>Total Trades</h3>
            <p>{summary?.total_trades}</p>
          </div>
          <div>
            <h3>Total Buy Value</h3>
            <p>{summary?.total_buy_value}</p>
          </div>
          <div>
            <h3>Total Sell Value</h3>
            <p>{summary?.total_sell_value}</p>
          </div>
        </div>

        <h2>Net Quantity</h2>
        <DataTable columns={columns} rows={rows} rowKey="symbol" />
      </AsyncState>
    </div>
  );
}

export default Home;
