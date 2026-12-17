
import { NavLink, Outlet } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import { usePortfolio } from "../context/PortfolioContext";

function Layout() {
  const { theme, toggleTheme } = useTheme();

  const linkStyle = ({ isActive }) => ({
    fontWeight: isActive ? "bold" : "normal",
    textDecoration: isActive ? "underline" : "none",
    color: "var(--text-color)",
  });
  const { trades, holdings } = usePortfolio();

  const totalMarketValue = holdings.reduce(
    (sum, holding) => sum + Number(holding.market_value || 0),
    0
  );

  return (
    <div>
      <nav
        style={{
          display: "flex",
          alignItems: "center",
          gap: "20px",
          padding: "15px",
          backgroundColor: "var(--card-color)",
        }}
      >
        <NavLink to="/" end style={linkStyle}>
          Home
        </NavLink>

        <NavLink to="/dashboard" style={linkStyle}>
          Dashboard
        </NavLink>

        <NavLink to="/trades" end style={linkStyle}>
          Trades
        </NavLink>

        <NavLink to="/trades/new" style={linkStyle}>
          Add Trade
        </NavLink>

        <span>
          Trades: {trades.length} | Market Value: ₹
          {totalMarketValue.toFixed(2)}
        </span>

        <button
          onClick={toggleTheme}
          style={{ marginLeft: "auto", padding: "10px" }}
        >
          {theme === "light" ? "Dark Mode" : "Light Mode"}
        </button>
      </nav>

      <hr />

      <main>
        <Outlet />
      </main>
    </div>
  );
}

export default Layout;
