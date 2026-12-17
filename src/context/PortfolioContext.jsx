
import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useMemo,
  useRef,
} from "react";

import { getTrades, getHoldings } from "../api";

const PortfolioContext = createContext(null);

export function PortfolioProvider({ children }) {
  const [trades, setTrades] = useState([]);
  const [holdings, setHoldings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const started = useRef(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [tradesData, holdingsData] = await Promise.all([
        getTrades(),
        getHoldings(),
      ]);

      setTrades(Array.isArray(tradesData) ? tradesData : []);

      setHoldings(
        Array.isArray(holdingsData?.holdings)
          ? holdingsData.holdings
          : []
      );
    } catch (err) {
      setError(err.message || "Unable to load portfolio data.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Load portfolio data once when the provider mounts.
  const initialLoad = useRef(false);

  useEffect(() => {
    if (initialLoad.current) return;

    initialLoad.current = true;
    refresh();
  }, [refresh]);

  const value = useMemo(
    () => ({
      trades,
      holdings,
      loading,
      error,
      refresh,
    }),
    [trades, holdings, loading, error, refresh]
  );

  return (
    <PortfolioContext.Provider value={value}>
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio() {
  const context = useContext(PortfolioContext);

  if (!context) {
    throw new Error(
      "usePortfolio must be used inside PortfolioProvider"
    );
  }

  return context;
}
