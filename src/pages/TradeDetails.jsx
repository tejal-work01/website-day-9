import { useParams, useNavigate, Link } from "react-router-dom";
import useFetch from "../hooks/useFetch";
import { API_URL } from "../config";
import { deleteTrade } from "../api";
import { useState } from "react";
import { usePortfolio } from "../context/PortfolioContext";

function TradeDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [deleteError, setDeleteError] = useState("");
  const [deleting, setDeleting] = useState(false);
  const { refresh } = usePortfolio();

  const {
    data: trade,
    loading,
    error,
    status,
    refetch,
  } = useFetch(`${API_URL}/trades/${id}`);

  async function handleDelete() {
    if (!window.confirm("Are you sure you want to delete this trade?")) {
      return;
    }

    setDeleting(true);
    setDeleteError("");

    try {
      await deleteTrade(id);
      await refresh();
      navigate("/trades");
    } catch (err) {
      setDeleteError(err.message);
      setDeleting(false);
    }
  }

  if (loading) return <p>Loading...</p>;

  if (status === 404) {
    return (
      <div>
        <h2>Trade not found</h2>
        <Link to="/trades">Back to trades</Link>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <p>{error}</p>
        <button onClick={refetch}>Retry</button>
      </div>
    );
  }

  if (!trade || !trade.id) return <p>No data available</p>;

  return (
    <div>
      <h1>Trade Details</h1>

      <p>Symbol: {trade.symbol}</p>
      <p>Side: {trade.side}</p>
      <p>Quantity: {trade.quantity}</p>
      <p>Price: {trade.price}</p>
      <p>Date: {trade.date}</p>

      <p>
        Trade Value: {(trade.quantity * trade.price).toFixed(2)}
      </p>

      {deleteError && <p style={{ color: "red" }}>{deleteError}</p>}

      <button onClick={handleDelete} disabled={deleting}>
        {deleting ? "Deleting..." : "Delete Trade"}
      </button>

      <button onClick={() => navigate("/trades")}>
        Back to trades
      </button>
    </div>
  );
}

export default TradeDetails;