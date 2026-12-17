import { Link } from "react-router-dom";
import Badge from "./Badge";
import Button from "./Button";

function highlight(symbol, search) {
  const term = search.trim();
  const index = symbol.toLowerCase().indexOf(term.toLowerCase());

  if (!term || index === -1) return symbol;

  return (
    <>
      {symbol.slice(0, index)}
      <mark>{symbol.slice(index, index + term.length)}</mark>
      {symbol.slice(index + term.length)}
    </>
  );
}

export default function tradeColumns({ search, onEdit, onDelete }) {
  return [
    { key: "date", header: "Date", sortable: true },
    {
      key: "symbol",
      header: "Symbol",
      sortable: true,
      render: (trade) => (
        <Link to={`/trades/${trade.id}`}>
          {highlight(trade.symbol, search)}
        </Link>
      ),
    },
    {
      key: "side",
      header: "Side",
      render: (trade) => <Badge side={trade.side} />,
    },
    { key: "quantity", header: "Quantity" },
    { key: "price", header: "Price" },
    {
      key: "value",
      header: "Value",
      sortable: true,
      render: (trade) => Number(trade.trade_value).toFixed(2),
    },
    {
      key: "action",
      header: "Action",
      render: (trade) => (
        <>
          <Button label="Edit" variant="primary" onClick={() => onEdit(trade)} />
          <Button label="Delete" variant="danger" onClick={() => onDelete(trade)} />
        </>
      ),
    },
  ];
}
