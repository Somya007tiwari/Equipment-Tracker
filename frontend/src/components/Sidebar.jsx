function Sidebar({ activeFilter, onSelectFilter, isOpen, onClose }) {
  const navItems = [
    { label: 'All Equipment', value: 'All' },
    { label: 'Available', value: 'Available' },
    { label: 'In Use', value: 'In Use' },
    { label: 'Under Maintenance', value: 'Under Maintenance' },
  ];

  return (
    <>
      {isOpen && <div className="sidebar-backdrop" onClick={onClose} />}
      <aside className={`sidebar ${isOpen ? 'sidebar--open' : ''}`}>
        <div className="sidebar__brand">
          <div className="sidebar__logo">ER</div>
          <div>
            <div className="sidebar__name">EyeROV</div>
            <div className="sidebar__tag">Equipment Tracker</div>
          </div>
        </div>

        <nav className="sidebar__nav" aria-label="Equipment status views">
          <div className="sidebar__section-label">Inventory Views</div>
          {navItems.map((item) => (
            <button
              key={item.value}
              type="button"
              className={`sidebar__link ${activeFilter === item.value ? 'sidebar__link--active' : ''}`}
              onClick={() => {
                onSelectFilter(item.value);
                onClose();
              }}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="sidebar__footer">
          <small>Marine Robotics Operations</small>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
