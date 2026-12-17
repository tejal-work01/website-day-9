import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { stocks } from "../data/stocks";
import useTrades from "../hooks/useTrades";
import useDebounce from "../hooks/useDebounce";
import usePagination from "../hooks/usePagination";
import useToast from "../hooks/useToast";

import AsyncState from "../components/AsyncState";
import DataTable from "../components/DataTable";
import Pagination from "../components/Pagination";
import SummaryBar from "../components/SummaryBar";
import Toast from "../components/Toast";
import TradeFilters from "../components/TradeFilters";
import TradeForm from "../components/TradeForm";
import tradeColumns from "../components/tradeColumns";

const PAGE_SIZE = 5;

function TradesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const search =
  searchParams.get("symbol") ||
  searchParams.get("search") ||
  "";

  const side = searchParams.get("side") || "ALL";
  const minValue = searchParams.get("min") || "";

  const symbol = useDebounce(search.trim(), 400);
  const debouncedMin = useDebounce(minValue, 400);

  const [sort, setSort] = useState(null);
  const [total, setTotal] = useState(0);
  const [editingTrade, setEditingTrade] = useState(null);
  const [formError, setFormError] = useState("");
  const { toast, showToast, hideToast } = useToast();
  const { page, pageCount, goTo, setPage } = usePagination(total, PAGE_SIZE);

  // Go back to page 1 when a filter changes
  const filterKey = JSON.stringify([symbol, side, debouncedMin]);
  const [lastFilterKey, setLastFilterKey] = useState(filterKey);

  

  if (filterKey !== lastFilterKey) {
    setLastFilterKey(filterKey);
    setPage(1);
  }

  const data = useTrades({
    symbol,
    side,
    minValue: Number(debouncedMin) > 0 ? Number(debouncedMin) : "",
    sortBy: sort?.key || "date",
    order: sort?.dir || "asc",
    page,
    pageSize: PAGE_SIZE,
  });

  useEffect(() => {
    setTotal(data.total);
  }, [data.total]);

  useEffect(() => {
    document.title = `Trades (${data.allTrades.length})`;
  }, [data.allTrades.length]);

  function updateFilter(key, value) {
    const next = new URLSearchParams(searchParams);

    if (!value || value === "ALL") next.delete(key);
    else next.set(key, value);

    setSearchParams(next, { replace: true });
  }

  // ascending -> descending -> cleared
  function handleSort(key) {
    setSort((current) => {
      if (current?.key !== key) return { key, dir: "asc" };
      if (current.dir === "asc") return { key, dir: "desc" };
      return null;
    });
    setPage(1);
  }

  function closeForm() {
    setEditingTrade(null);
    setFormError("");
  }

  async function handleUpdate(tradeData) {
    setFormError("");

    try {
      await data.editTrade(editingTrade.id, tradeData);
      closeForm();
      showToast("Trade updated");
    } catch (err) {
      setFormError(err.message);
    }
  }

  async function handleDelete(trade) {
    if (!window.confirm("Are you sure you want to delete this trade?")) return;

    if (editingTrade?.id === trade.id) closeForm();

    try {
      await data.removeTrade(trade);
      showToast("Trade deleted");
    } catch (err) {
      showToast(`Delete failed: ${err.message}`, "error");
    }
  }

  const columns = tradeColumns({
    search,
    onEdit: (trade) => {
      setEditingTrade(trade);
      setFormError("");
    },
    onDelete: handleDelete,
  });

  const pageTotal = data.trades.reduce(
    (sum, trade) => sum + trade.trade_value,
    0
  );

  return (
    <div>
      <h2>Trades Management</h2>

      <Link to="/trades/new">
        <button>Add New Trade</button>
      </Link>
      <button onClick={data.refetch}>Refresh Trades</button>

      {editingTrade && (
        <TradeForm
          stocks={stocks}
          onSubmit={handleUpdate}
          editingTrade={editingTrade}
          onCancel={closeForm}
          error={formError}
        />
      )}

      <SummaryBar trades={data.allTrades} />

      <TradeFilters
        search={search}
        side={side}
        minValue={minValue}
        onChange={updateFilter}
      />

      <p>{data.total} matching trades</p>

      <AsyncState
        loading={data.loading && data.trades.length === 0}
        error={data.error}
        isEmpty={data.trades.length === 0}
        onRetry={data.refetch}
        emptyMessage="No trades found"
      >
        <DataTable
          columns={columns}
          rows={data.trades}
          sortKey={sort?.key}
          sortDir={sort?.dir}
          onSort={handleSort}
        />
        <p>
          <strong>Page Total: {pageTotal.toFixed(2)}</strong>
        </p>
      </AsyncState>

      <Pagination
        currentPage={page}
        totalPages={pageCount}
        setCurrentPage={goTo}
      />

      <Toast toast={toast} onClose={hideToast} />
    </div>
  );
}

export default TradesPage;
