import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
} from "chart.js";
import { Bar, Doughnut, Line } from "react-chartjs-2";
import { CloudSun, Download, MapPin, Route, ShieldAlert } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

import AiSummary from "../components/AiSummary.jsx";
import ChartPanel from "../components/ChartPanel.jsx";
import EmptyChartState from "../components/EmptyChartState.jsx";
import ErrorState from "../components/ErrorState.jsx";
import FilterPanel from "../components/FilterPanel.jsx";
import IncidentTable from "../components/IncidentTable.jsx";
import LoadingState from "../components/LoadingState.jsx";
import Sidebar from "../components/Sidebar.jsx";
import StatCard from "../components/StatCard.jsx";
import TopNavbar from "../components/TopNavbar.jsx";
import { useIncidentDashboard } from "../hooks/useIncidentDashboard.js";
import { exportIncidentsToCsv, exportIncidentsToExcel } from "../utils/exportData.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  LineElement,
  PointElement,
  Tooltip,
  Legend,
);

const chartColors = ["#2563eb", "#0f766e", "#dc2626", "#ca8a04", "#7c3aed", "#0891b2"];

const standardChartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: "bottom",
      labels: { boxWidth: 12, usePointStyle: true },
    },
  },
};

const stackedChartOptions = {
  ...standardChartOptions,
  scales: {
    x: { stacked: true },
    y: { stacked: true, beginAtZero: true },
  },
};

function chartFromDistribution(distribution, label) {
  return {
    labels: distribution.labels,
    datasets: [
      {
        label,
        data: distribution.data,
        backgroundColor: distribution.labels.map((_, index) => chartColors[index % chartColors.length]),
        borderColor: "#ffffff",
        borderWidth: 2,
        borderRadius: 6,
      },
    ],
  };
}

function trendChartData(distribution) {
  return {
    labels: distribution.labels,
    datasets: [
      {
        label: "Incidents",
        data: distribution.data,
        borderColor: "#2563eb",
        backgroundColor: "rgba(37, 99, 235, 0.14)",
        pointBackgroundColor: "#2563eb",
        tension: 0.35,
      },
    ],
  };
}

function stackedChartData(stackedRoadWeather) {
  return {
    labels: stackedRoadWeather.labels,
    datasets: stackedRoadWeather.datasets.map((dataset, index) => ({
      ...dataset,
      backgroundColor: chartColors[index % chartColors.length],
      borderRadius: 5,
    })),
  };
}

function hasData(distribution) {
  return Boolean(distribution?.data?.length);
}

export default function DashboardPage() {
  const dashboard = useIncidentDashboard();
  const [activeSection, setActiveSection] = useState("overview");
  const overviewRef = useRef(null);
  const analyticsRef = useRef(null);
  const incidentsRef = useRef(null);
  const aiInsightsRef = useRef(null);

  const sectionRefs = useMemo(
    () => ({
      overview: overviewRef,
      analytics: analyticsRef,
      incidents: incidentsRef,
      "ai-insights": aiInsightsRef,
    }),
    [],
  );

  const cityChart = useMemo(
    () => chartFromDistribution(dashboard.analytics.cityDistribution, "Incidents"),
    [dashboard.analytics.cityDistribution],
  );
  const weatherChart = useMemo(
    () => chartFromDistribution(dashboard.analytics.weatherDistribution, "Incidents"),
    [dashboard.analytics.weatherDistribution],
  );
  const roadChart = useMemo(
    () => chartFromDistribution(dashboard.analytics.roadTypeDistribution, "Incidents"),
    [dashboard.analytics.roadTypeDistribution],
  );
  const lineChart = useMemo(
    () => trendChartData(dashboard.trendDistribution),
    [dashboard.trendDistribution],
  );
  const stackedChart = useMemo(
    () => stackedChartData(dashboard.stackedRoadWeather),
    [dashboard.stackedRoadWeather],
  );

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visibleEntry = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

        if (visibleEntry?.target.id) {
          setActiveSection(visibleEntry.target.id);
        }
      },
      {
        root: null,
        rootMargin: "-20% 0px -65% 0px",
        threshold: [0.1, 0.25, 0.5],
      },
    );

    Object.values(sectionRefs).forEach((sectionRef) => {
      if (sectionRef.current) {
        observer.observe(sectionRef.current);
      }
    });

    return () => observer.disconnect();
  }, [sectionRefs, dashboard.isLoading, dashboard.error]);

  function scrollToSection(sectionId) {
    setActiveSection(sectionId);
    sectionRefs[sectionId]?.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  if (dashboard.isLoading) {
    return <LoadingState />;
  }

  if (dashboard.error && dashboard.filteredIncidents.length === 0 && !dashboard.lastUpdated) {
    return <ErrorState message={dashboard.error} onRetry={dashboard.refresh} />;
  }

  const appliedFilterCount = Object.values(dashboard.filters).filter(Boolean).length;

  return (
    <div className="platform-layout">
      <Sidebar activeSection={activeSection} onNavigate={scrollToSection} />
      <main className="platform-main">
        <TopNavbar
          isRefreshing={dashboard.isRefreshing}
          lastUpdated={dashboard.lastUpdated}
          searchTerm={dashboard.searchTerm}
          onSearchChange={dashboard.setSearchTerm}
          onRefresh={dashboard.refresh}
        />

        {dashboard.error ? (
          <section className="inline-error">
            <strong>Refresh failed.</strong>
            <span>{dashboard.error}</span>
            <button type="button" onClick={dashboard.refresh}>
              Retry
            </button>
          </section>
        ) : null}

        <FilterPanel
          appliedCount={appliedFilterCount}
          values={dashboard.filters}
          options={dashboard.filterOptions}
          onChange={dashboard.updateFilter}
          onReset={dashboard.resetFilters}
        />

        <section
          className="stats-grid dashboard-section"
          id="overview"
          ref={overviewRef}
          aria-label="Dashboard summary"
        >
          <StatCard icon={ShieldAlert} label="Filtered Incidents" value={dashboard.analytics.total} accent="#2563eb" />
          <StatCard icon={MapPin} label="Top Affected City" value={dashboard.analytics.topCity} accent="#dc2626" />
          <StatCard icon={CloudSun} label="Most Common Weather" value={dashboard.analytics.topWeather} accent="#0f766e" />
          <StatCard icon={Route} label="Most Common Road Type" value={dashboard.analytics.topRoadType} accent="#ca8a04" />
        </section>

        <section className="dashboard-section" id="ai-insights" ref={aiInsightsRef}>
          <AiSummary
            error={dashboard.aiError}
            isLoading={dashboard.isAiLoading}
            lastUpdated={dashboard.aiLastUpdated}
            summary={dashboard.aiSummary}
            onRefresh={dashboard.refreshAiSummary}
          />
        </section>

        <section
          className="charts-grid charts-grid--platform dashboard-section"
          id="analytics"
          ref={analyticsRef}
          aria-label="Incident analytics charts"
        >
          <ChartPanel title="City Distribution">
            {hasData(dashboard.analytics.cityDistribution) ? (
              <Bar data={cityChart} options={standardChartOptions} />
            ) : (
              <EmptyChartState />
            )}
          </ChartPanel>

          <ChartPanel title="Incident Trend">
            {hasData(dashboard.trendDistribution) ? (
              <Line data={lineChart} options={standardChartOptions} />
            ) : (
              <EmptyChartState />
            )}
          </ChartPanel>

          <ChartPanel title="Weather Doughnut">
            {hasData(dashboard.analytics.weatherDistribution) ? (
              <Doughnut data={weatherChart} options={standardChartOptions} />
            ) : (
              <EmptyChartState />
            )}
          </ChartPanel>

          <ChartPanel title="Road Type Doughnut">
            {hasData(dashboard.analytics.roadTypeDistribution) ? (
              <Doughnut data={roadChart} options={standardChartOptions} />
            ) : (
              <EmptyChartState />
            )}
          </ChartPanel>

          <ChartPanel title="Road Type by Weather">
            {dashboard.stackedRoadWeather.labels.length ? (
              <Bar data={stackedChart} options={stackedChartOptions} />
            ) : (
              <EmptyChartState />
            )}
          </ChartPanel>
        </section>

        <section className="export-bar">
          <div>
            <h2>Export Filtered Data</h2>
            <p>Download the records currently visible in the table.</p>
          </div>
          <div>
            <button type="button" onClick={() => exportIncidentsToCsv(dashboard.filteredIncidents)}>
              <Download size={16} />
              CSV
            </button>
            <button type="button" onClick={() => exportIncidentsToExcel(dashboard.filteredIncidents)}>
              <Download size={16} />
              Excel
            </button>
          </div>
        </section>

        <section className="dashboard-section" id="incidents" ref={incidentsRef}>
          <IncidentTable incidents={dashboard.filteredIncidents} />
        </section>
      </main>
    </div>
  );
}
