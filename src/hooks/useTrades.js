
import { useMemo } from "react";
import { deleteTrade, updateTrade } from "../api";
import { usePortfolio } from "../context/PortfolioContext";

export default function useTrades({
  symbol,
  side,
  minValue,
  sortBy,
  order,
  page,
  pageSize,
}) {
  const { trades: allTrades, loading, error, refresh } = usePortfolio();

  const filteredTrades = useMemo(() => {
    let result = allTrades.filter((trade) => {
      const value = Number(trade.quantity) * Number(trade.price);

      return (
        (!symbol || trade.symbol.toLowerCase().includes(symbol.toLowerCase())) &&
        (side === "ALL" || trade.side === side) &&
        (!minValue || value >= Number(minValue))
      );
    });

    result.sort((a, b) => {
      const aValue =
        sortBy === "value"
          ? Number(a.quantity) * Number(a.price)
          : a[sortBy];

      const bValue =
        sortBy === "value"
          ? Number(b.quantity) * Number(b.price)
          : b[sortBy];

      const comparison =
        typeof aValue === "number"
          ? aValue - bValue
          : String(aValue ?? "").localeCompare(String(bValue ?? ""));

      return order === "desc" ? -comparison : comparison;
    });

    return result.map((trade) => ({
      ...trade,
      trade_value: Number(trade.quantity) * Number(trade.price),
    }));
  }, [allTrades, symbol, side, minValue, sortBy, order]);

  const total = filteredTrades.length;

  const paginatedTrades = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredTrades.slice(start, start + pageSize);
  }, [filteredTrades, page, pageSize]);

  async function removeTrade(trade) {
    await deleteTrade(trade.id);
    await refresh();
  }

  async function editTrade(id, trade) {
    await updateTrade(id, trade);
    await refresh();
  }

  return {
    trades: paginatedTrades,
    total,
    allTrades,
    loading,
    error,
    refetch: refresh,
    removeTrade,
    editTrade,
  };
}