function Navbar({ userName, isSocketConnected, onLogout, onToggleSidebar }) {
  return (
    <header className="navbar">
      <div className="navbar__left">
        <button
          type="button"
          className="btn btn--outline navbar__menu-btn"
          onClick={onToggleSidebar}
          aria-label="Toggle navigation"
        >
          Menu
        </button>
        <div>
          <h1 className="navbar__title">Equipment Dashboard</h1>
          <p className="navbar__subtitle">Welcome, {userName}</p>
        </div>
      </div>

      <div className="navbar__right">
        <span
          className={`sync-pill ${isSocketConnected ? 'sync-pill--online' : 'sync-pill--offline'}`}
        >
          <span className="sync-pill__dot" />
          {isSocketConnected ? 'Live Sync' : 'Offline'}
        </span>
        <button type="button" className="btn btn--navy" onClick={onLogout}>
          Logout
        </button>
      </div>
    </header>
  );
}

export default Navbar;
