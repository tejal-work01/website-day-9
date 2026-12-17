
import { useState, useEffect, useCallback } from "react";

function useFetch(url) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState(null);
  const [refreshCount, setRefreshCount] = useState(0);

  const refetch = useCallback(() => {
    setRefreshCount((prev) => prev + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchData() {
      setLoading(true);
      setError("");
      setStatus(null);

      try {
        const response = await fetch(url, {
          signal: controller.signal,
        });

        setStatus(response.status);

        if (!response.ok) {
          throw new Error(
            response.status === 404
              ? "Not found"
              : `Request failed (${response.status})`
          );
        }

        const result = await response.json();
setData(result);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(
            err.message || "Unable to connect to the API"
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchData();

    return () => controller.abort();
  }, [url, refreshCount]);

  return { data, loading, error, status, refetch };
}

export default useFetch;