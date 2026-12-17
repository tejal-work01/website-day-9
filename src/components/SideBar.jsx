
import { NavLink } from "react-router-dom";

function Sidebar() {
  const pages = [
    { name: "Dashboard", path: "/dashboard" },
    { name: "Trades", path: "/trades" },
    { name: "Add Trade", path: "/trades/new" },
  ];

  return (
    <aside className="sidebar">
      <h2>Stock Watchlist</h2>

      {pages.map((page) => (
        <NavLink
          key={page.path}
          to={page.path}
          className={({ isActive }) =>
            isActive ? "active" : ""
          }
        >
          {page.name}
        </NavLink>
      ))}
    </aside>
  );
}

export default Sidebar;
