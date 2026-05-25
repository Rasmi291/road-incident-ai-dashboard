import { BarChart3, BrainCircuit, Database, LayoutDashboard } from "lucide-react";

const navItems = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "incidents", label: "Incidents", icon: Database },
  { id: "ai-insights", label: "AI Insights", icon: BrainCircuit },
];

export default function Sidebar({ activeSection, onNavigate }) {
  return (
    <aside className="sidebar">
      <div className="sidebar__brand">
        <span>RI</span>
        <div>
          <strong>RoadIntel</strong>
          <p>Incident Analytics</p>
        </div>
      </div>
      <nav className="sidebar__nav" aria-label="Dashboard navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              className={activeSection === item.id ? "is-active" : ""}
              type="button"
              onClick={() => onNavigate(item.id)}
              key={item.id}
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
