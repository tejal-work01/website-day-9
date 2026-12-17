function Filters({
  search,
  setSearch,
  sideFilter,
  setSideFilter,
  minValue,
  setMinValue,
  fromDate,
  setFromDate,
  toDate,
  setToDate,
  sortHighToLow,
  setSortHighToLow,
  clearFilters,
}) {
  return (
    <div className="filters">
      <input
        type="text"
        placeholder="Search symbol..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <select
        value={sideFilter}
        onChange={(e) => setSideFilter(e.target.value)}
      >
        <option value="All">All Sides</option>
        <option value="BUY">Buy</option>
        <option value="SELL">Sell</option>
      </select>

      <input
        type="number"
        placeholder="Minimum trade value"
        value={minValue}
        onChange={(e) => setMinValue(e.target.value)}
      />

      <label>From:</label>
      <input
        type="date"
        value={fromDate}
        onChange={(e) => setFromDate(e.target.value)}
      />

      <label>To:</label>
      <input
        type="date"
        value={toDate}
        onChange={(e) => setToDate(e.target.value)}
      />

      <button onClick={() => setSortHighToLow(!sortHighToLow)}>
        Sort by value {sortHighToLow ? "▼" : "▲"}
      </button>

      <button onClick={clearFilters}>
        Clear Filters
      </button>
    </div>
  );
}

export default Filters;