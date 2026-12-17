
export function buildSectorData(holdings) {
  const sectors = {};

  holdings.forEach((holding) => {
    const sector = holding.sector || "Other";

    sectors[sector] =
      (sectors[sector] || 0) + Number(holding.market_value || 0);
  });

  return Object.entries(sectors).map(([name, value]) => ({
    name,
    value,
  }));
}

export function buildActivityData(trades) {
  const dates = {};

  trades.forEach((trade) => {
    const date = trade.date;

    if (!dates[date]) {
      dates[date] = { date, BUY: 0, SELL: 0 };
    }

    dates[date][trade.side.toUpperCase()] +=
      Number(trade.quantity) * Number(trade.price);
  });

  return Object.values(dates).sort(
    (a, b) => a.date.localeCompare(b.date)
  );
}
