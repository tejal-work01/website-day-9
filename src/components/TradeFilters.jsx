export default function TradeFilters({
  search,
  side,
  minValue,
  onChange,
}) {
  return (
    <div className="filters">
      <label>
        Search Symbol:
        <input
          type="text"
          value={search}
          placeholder="Search trades..."
          onChange={(e) => onChange("search", e.target.value)}
        />
      </label>

      <label>
        Side:
        <select
          value={side}
          onChange={(e) => onChange("side", e.target.value)}
        >
          <option value="ALL">All</option>
          <option value="BUY">Buy</option>
          <option value="SELL">Sell</option>
        </select>
      </label>

      <label>
        Minimum Value:
        <input
          type="number"
          min="0"
          value={minValue}
          onChange={(e) => onChange("min", e.target.value)}
        />
      </label>
    </div>
  );
}
