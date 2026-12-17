
import { Outlet } from "react-router-dom";
import Sidebar from "./SideBar";
import Header from "../components/Header";

function Layout() {
  return (
    <div className="layout">
      <Sidebar />

      <main className="main-content">
        <Header />
        <Outlet />
      </main>
    </div>
  );
}

export default Layout;