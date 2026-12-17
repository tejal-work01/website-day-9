
import { useState } from "react";
import { Routes, Route } from "react-router-dom";

import { stocks as initialStocks } from "./data/stocks";
import { trades as initialTrades } from "./data/trades";
import { filterStocks } from "./utils/stockUtils";

import Header from "./components/Header";
import Footer from "./components/Footer";
import Counter from "./components/Counter";
import QuantityInput from "./components/QuantityInput";
import SideToggle from "./components/SideToggle";

import StockCard from "./components/StockCard";
import SummaryCards from "./components/SummaryCards";
import FilterButtons from "./components/FilterButtons";
import SearchBar from "./components/SearchBar";
import AddStockForm from "./components/AddStockForm";
import HoldingsTable from "./components/HoldingsTable";
import TradeForm from "./components/TradeForm";

import DashboardPage from "./pages/DashboardPage";
import Home from "./pages/Home";
import TradesPage from "./pages/TradesPage";
import TradeDetails from "./pages/TradeDetails";
import NotFound from "./pages/NotFound";

import Layout from "./layouts/Layout";
import AddTradePage from "./pages/AddTradePage";

function App() {
  // Existing stock dashboard state
  const [stocks, setStocks] = useState(initialStocks);
  const [stockFilter, setStockFilter] = useState("All");
  const [stockSearch, setStockSearch] = useState("");

  // Existing trade state for dashboard calculations
  const [tradeList] = useState(initialTrades);

  // Existing stock filtering
  const filteredStocks = filterStocks(
    stocks,
    stockFilter,
    stockSearch
  );

  // Add stock
  const handleAddStock = (newStock) => {
    const exists = stocks.some(
      (stock) =>
        stock.symbol.toLowerCase() ===
        newStock.symbol.toLowerCase()
    );

    if (exists) return false;

    setStocks((prev) => [...prev, newStock]);
    return true;
  };

  // Remove stock
  const handleRemoveStock = (id) => {
    setStocks((prev) =>
      prev.filter((stock) => stock.id !== id)
    );
  };

  return (
    <div className="app">

      <Routes>

        {/* Common navigation layout */}
        <Route element={<Layout />}>

          {/* Home page */}
          <Route path="/" element={<Home />} />

          {/* Existing stock dashboard */}
          <Route
            path="/dashboard"
            element={
              <div className="dashboard-content">

                <section>
                  <h2>Day 1 – React Basics</h2>
                  <Counter />
                  <QuantityInput />
                  <SideToggle />
                </section>

                <hr />

                <section>
                  

                  <div className="stock-container">
                    <h2>Stock Dashboard</h2>

                    <SummaryCards stocks={stocks} />

                    <SearchBar
                      search={stockSearch}
                      onSearch={setStockSearch}
                    />

                    <FilterButtons
                      filter={stockFilter}
                      onFilterChange={setStockFilter}
                    />

                    <AddStockForm onAdd={handleAddStock} />

                    <div className="stock-list">
                      {filteredStocks.length === 0 ? (
                        <p>No stocks found.</p>
                      ) : (
                        filteredStocks.map((stock) => (
                          <StockCard
                            key={stock.id}
                            stock={stock}
                            onRemove={handleRemoveStock}
                          />
                        ))
                      )}
                    </div>
                  </div>

                  <section className="holdings-section">
                    <HoldingsTable stocks={stocks} />
                  </section>

                  <TradeForm stocks={stocks} />
                </section>

                <hr />

                <DashboardPage trades={tradeList} />

              </div>
            }
          />

          {/* Trades page */}
          <Route path="/trades" element={<TradesPage />} />

          <Route path="/trades/new" element={<AddTradePage />} />

          <Route path="/trades/:id" element={<TradeDetails />} />

        </Route>

        {/* Invalid URL */}
        <Route path="*" element={<NotFound />} />

      </Routes>

      <Footer />

    </div>
  );
}

export default App;