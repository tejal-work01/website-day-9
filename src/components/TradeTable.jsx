
import Button from "./Button";
import { Link } from "react-router-dom";

function TradeTable({
  currentTrades = [],
  search = "",
  onDelete,
  onEdit,
  sortKey,
  sortDir,
  onSort,
}) {
  const pageTotal = currentTrades.reduce(
    (sum, trade) => sum + trade.quantity * trade.price,
    0
  );

  function heading(label, key) {
    return (
      <th onClick={() => onSort?.(key)} style={{ cursor: "pointer" }}>
        {label}
        {sortKey === key ? (sortDir === "asc" ? " ▲" : " ▼") : ""}
      </th>
    );
  }

  function highlightSymbol(symbol) {
    if (!search.trim()) return symbol;

    const index = symbol.toLowerCase().indexOf(search.toLowerCase());
    if (index === -1) return symbol;

    return (
      <>
        {symbol.slice(0, index)}
        <mark>{symbol.slice(index, index + search.length)}</mark>
        {symbol.slice(index + search.length)}
      </>
    );
  }

  return (
    <table>
      <thead>
        <tr>
          {heading("Date", "date")}
          {heading("Symbol", "symbol")}
          <th>Side</th>
          <th>Quantity</th>
          <th>Price</th>
          {heading("Trade Value", "value")}
          <th>Action</th>
        </tr>
      </thead>

      <tbody>
        {currentTrades.length === 0 ? (
          <tr>
            <td colSpan="7">No trades found</td>
          </tr>
        ) : (
          currentTrades.map((trade) => (
            <tr key={trade.id}>
              <td>{trade.date}</td>
              <td>
                <Link to={`/trades/${trade.id}`}>
                  {highlightSymbol(trade.symbol)}
                </Link>
              </td>
              <td style={{ color: trade.side === "BUY" ? "green" : "red" }}>
                {trade.side}
              </td>
              <td>{trade.quantity}</td>
              <td>{trade.price}</td>
              <td>{(trade.quantity * trade.price).toFixed(2)}</td>
              <td>
                <Button label="Edit" variant="primary" onClick={() => onEdit(trade)} />
                <Button label="Delete" variant="danger" onClick={() => onDelete(trade.id)} />
              </td>
            </tr>
          ))
        )}

        {currentTrades.length > 0 && (
          <tr>
            <td colSpan="5"><strong>Page Total</strong></td>
            <td><strong>{pageTotal.toFixed(2)}</strong></td>
            <td />
          </tr>
        )}
      </tbody>
    </table>
  );
}

export default TradeTable;
