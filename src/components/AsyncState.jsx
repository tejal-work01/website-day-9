// Reusable loading, error, retry, and empty states.


export default function AsyncState({
  loading,
  error,
  isEmpty,
  onRetry,
  emptyMessage = "No data available",
  children,
}) {
  if (loading) return <p>Loading...</p>;

  if (error) {
    const message =
      typeof error === "string" ? error : error.message;

    return (
      <div role="alert">
        <p style={{ color: "red" }}>{message}</p>
        {onRetry && <button onClick={onRetry}>Retry</button>}
      </div>
    );
  }

  if (isEmpty) return <p>{emptyMessage}</p>;

  return children;
}
