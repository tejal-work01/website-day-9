import { useState, useEffect, useRef } from "react";

function usePricePolling(url, paused) {
  const [prices, setPrices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  const requestCount = useRef(0);

  useEffect(() => {
    if (paused) return;

    let timer;

    const controller = new AbortController();

    async function fetchPrices() {
      // Identify this request so old responses can be ignored
      const currentRequest = ++requestCount.current;

      try {
        const response = await fetch(url, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Failed to load prices");
        }

        const data = await response.json();

        // Ignore an older request if a newer request was started
        if (currentRequest !== requestCount.current) return;

        setPrices(data);
        setError("");
        setLastUpdated(new Date());
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message);
        }
      } finally {
        setLoading(false);
      }
    }

    // Fetch immediately when polling starts
    fetchPrices();

    // Poll once every 5 seconds
    timer = setInterval(fetchPrices, 5000);

    // Stop timer and cancel pending request
    return () => {
      clearInterval(timer);
      controller.abort();
    };
  }, [url, paused]);

  return { prices, loading, error, lastUpdated };
}

export default usePricePolling;