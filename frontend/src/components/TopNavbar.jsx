import { RefreshCw, Search } from "lucide-react";

function formatLastUpdated(lastUpdated) {
  if (!lastUpdated) {
    return "Not loaded yet";
  }

  return new Intl.DateTimeFormat(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(lastUpdated);
}

export default function TopNavbar({ isRefreshing, lastUpdated, searchTerm, onSearchChange, onRefresh }) {
  return (
    <header className="top-navbar">
      <div>
        <p className="eyebrow">AI-Assisted Platform</p>
        <h1>Road Incident Analytics</h1>
        <p className="last-updated">Last updated: {formatLastUpdated(lastUpdated)}</p>
      </div>
      <div className="top-navbar__actions">
        <label className="search-box">
          <Search size={18} />
          <input
            value={searchTerm}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search incidents"
          />
        </label>
        <button
          className="icon-button"
          type="button"
          onClick={onRefresh}
          disabled={isRefreshing}
          title="Refresh dashboard"
        >
          <RefreshCw className={isRefreshing ? "spin" : ""} size={18} />
          <span>{isRefreshing ? "Refreshing" : "Refresh"}</span>
        </button>
      </div>
    </header>
  );
}
