
export const getGainers = (stocks) => {
  return stocks.filter((stock) => stock.change > 0);
};

export const getLosers = (stocks) => {
  return stocks.filter((stock) => stock.change < 0);
};

export const averagePrice = (stocks) => {
  if (stocks.length === 0) return 0;

  const total = stocks.reduce((sum, stock) => sum + stock.price, 0);
  return total / stocks.length;
};

export const getHighestPriced = (stocks) => {
  if (stocks.length === 0) return null;

  return stocks.reduce((highest, stock) =>
    stock.price > highest.price ? stock : highest
  );
};

export const formatPrice = (value) => {
  return "₹" + value.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

export const filterStocks = (stocks, filter, search) => {
  let result = stocks;

  if (filter === "Gainers") {
    result = result.filter((stock) => stock.change > 0);
  } else if (filter === "Losers") {
    result = result.filter((stock) => stock.change < 0);
  }

  result = result.filter(
    (stock) =>
      stock.symbol.toLowerCase().includes(search.toLowerCase()) ||
      stock.name.toLowerCase().includes(search.toLowerCase())
  );

  return result;
};