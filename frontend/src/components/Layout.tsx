import { Outlet } from "react-router-dom";
import { Link } from "react-router-dom";
import "./Layout.css";

export default function Layout() {
  return (
    <div className="layout">
      <header className="header">
        <Link to="/" className="logo">
          <span className="logo-icon">⚡</span>
          <span className="logo-text">Claude Code Skills</span>
        </Link>
        <span className="header-subtitle">Skill Visualization & Management</span>
      </header>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
