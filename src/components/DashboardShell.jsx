import { useState } from "react";
import "./DashboardShell.css";
import Icon from "./Icon";

export default function DashboardShell({
  brandTitle,
  brandSubtitle,
  headerTitle,
  navSections,
  activeTab,
  onSelectTab,
  user,
  onLogout,
  headerAction,
  children,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const todayLabel = new Date().toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const handleNav = (id) => {
    onSelectTab(id);
    setMobileOpen(false);
  };

  return (
    <div className="dash-layout">
      {mobileOpen && (
        <div
          className="dash-backdrop"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside className={`dash-sidebar ${mobileOpen ? "open" : ""}`}>
        <div className="dash-brand">
          <div className="dash-brand-icon">
            <Icon name="compass" size={20} />
          </div>
          <div className="dash-brand-text">
            <strong>{brandTitle}</strong>
            <span>{brandSubtitle}</span>
          </div>
          <button
            className="dash-close-mobile"
            onClick={() => setMobileOpen(false)}
            aria-label="Close menu"
          >
            ✕
          </button>
        </div>

        <nav className="dash-nav">
          {navSections.map((section) => (
            <div key={section.label} className="dash-nav-group">
              <div className="dash-nav-label">{section.label}</div>
              {section.items.map((item) => (
                <button
                  key={item.id}
                  className={`dash-nav-item ${activeTab === item.id ? "active" : ""}`}
                  onClick={() => handleNav(item.id)}
                >
                  <Icon name={item.icon || "compass"} size={17} />
                  <span>{item.label}</span>
                  {item.badge !== undefined && (
                    <span className="dash-nav-badge">{item.badge}</span>
                  )}
                </button>
              ))}
            </div>
          ))}
        </nav>

        <div className="dash-user-card">
          <div className="dash-user-avatar">
            {(user?.name || "U").charAt(0).toUpperCase()}
          </div>
          <div className="dash-user-meta">
            <strong>{user?.name || "User"}</strong>
            <span>{user?.role === "ADMIN" ? "Hotel Administrator" : "Cashier Staff"}</span>
          </div>
          <button
            className="dash-logout-btn"
            onClick={onLogout}
            title="Log out"
            aria-label="Log out"
          >
            <Icon name="logout" size={17} />
          </button>
        </div>
      </aside>

      <div className="dash-main">
        <header className="dash-topbar">
          <div className="dash-topbar-left">
            <button
              className="dash-menu-btn"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              ☰
            </button>
            <h1 className="dash-topbar-title">{headerTitle}</h1>
          </div>

          <div className="dash-topbar-right">
            <span className="dash-date-pill">
              <Icon name="calendar" size={14} /> {todayLabel}
            </span>
            {headerAction}
          </div>
        </header>

        <main className="dash-content">{children}</main>
      </div>
    </div>
  );
}
