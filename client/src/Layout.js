import { NavLink, Outlet } from "react-router-dom";

function Layout() {
  return (
    <div className="app-shell">
      <header className="top-nav">
        <div className="brand">
          <div className="brand-icon">☁</div>
          <div>
            <h1>MindFlow</h1>
            <p>Track. Reflect. Improve.</p>
          </div>
        </div>

        <nav className="nav-links">
          <NavLink to="/">Overview</NavLink>
          <NavLink to="/habits">Habits</NavLink>
          <NavLink to="/moodEntries">Mood Entries</NavLink>
          <NavLink to="/assignHabits">Assign Habits</NavLink>
        </nav>
      </header>

      <main className="page-container">
        <Outlet />
      </main>
    </div>
  );
}

export default Layout;