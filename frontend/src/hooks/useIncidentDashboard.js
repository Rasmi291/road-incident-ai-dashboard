import { useEffect, useMemo, useState } from "react";

import { getAiSummary } from "../services/aiApi.js";
import { getDashboardAnalytics } from "../services/analyticsApi.js";
import { getAllIncidents } from "../services/incidentsApi.js";
import {
  buildFilteredAnalytics,
  buildStackedRoadWeatherData,
  buildTrendDistribution,
  filterIncidents,
  uniqueOptions,
} from "../utils/analytics.js";

const initialFilters = {
  city: "",
  weather_condition: "",
  road_type: "",
  light_condition: "",
};

export function useIncidentDashboard() {
  const [incidents, setIncidents] = useState([]);
  const [serverAnalytics, setServerAnalytics] = useState(null);
  const [filters, setFilters] = useState(initialFilters);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);
  const [aiSummary, setAiSummary] = useState(null);
  const [aiError, setAiError] = useState("");
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiLastUpdated, setAiLastUpdated] = useState(null);

  async function loadDashboard({ showFullLoader = false } = {}) {
    try {
      if (showFullLoader) {
        setIsLoading(true);
      } else {
        setIsRefreshing(true);
      }
      setError("");
      const [analyticsData, incidentData] = await Promise.all([
        getDashboardAnalytics(),
        getAllIncidents(),
      ]);
      setServerAnalytics(analyticsData);
      setIncidents(incidentData);
      setLastUpdated(new Date());
    } catch (err) {
      setError(err.message || "Unable to load dashboard data.");
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }

  useEffect(() => {
    loadDashboard({ showFullLoader: true });
    refreshAiSummary();
  }, []);

  const filteredIncidents = useMemo(
    () => filterIncidents(incidents, filters, searchTerm),
    [incidents, filters, searchTerm],
  );

  const filterOptions = useMemo(
    () => ({
      cities: uniqueOptions(incidents, "city"),
      weatherConditions: uniqueOptions(incidents, "weather_condition"),
      roadTypes: uniqueOptions(incidents, "road_type"),
      lightConditions: uniqueOptions(incidents, "light_condition"),
    }),
    [incidents],
  );

  const analytics = useMemo(() => buildFilteredAnalytics(filteredIncidents), [filteredIncidents]);
  const trendDistribution = useMemo(
    () => buildTrendDistribution(filteredIncidents),
    [filteredIncidents],
  );
  const stackedRoadWeather = useMemo(
    () => buildStackedRoadWeatherData(filteredIncidents),
    [filteredIncidents],
  );
  async function refreshAiSummary() {
    try {
      setIsAiLoading(true);
      setAiError("");
      const summary = await getAiSummary();
      setAiSummary(summary);
      setAiLastUpdated(new Date());
    } catch (err) {
      setAiError(err.message || "Unable to load AI summary.");
    } finally {
      setIsAiLoading(false);
    }
  }

  function updateFilter(name, value) {
    setFilters((current) => ({ ...current, [name]: value }));
  }

  function resetFilters() {
    setFilters(initialFilters);
    setSearchTerm("");
  }

  return {
    analytics,
    aiError,
    aiLastUpdated,
    aiSummary,
    error,
    filteredIncidents,
    filterOptions,
    filters,
    isLoading,
    isAiLoading,
    isRefreshing,
    lastUpdated,
    refresh: loadDashboard,
    refreshAiSummary,
    resetFilters,
    searchTerm,
    serverAnalytics,
    setSearchTerm,
    stackedRoadWeather,
    trendDistribution,
    updateFilter,
  };
}
