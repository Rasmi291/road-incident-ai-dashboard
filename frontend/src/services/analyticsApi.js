const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8010";

async function getJson(path) {
  const url = `${API_BASE_URL}${path}`;

  try {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Backend responded with ${response.status} ${response.statusText}`);
    }

    return response.json();
  } catch (error) {
    console.error("Analytics API request failed", {
      url,
      apiBaseUrl: API_BASE_URL,
      error,
    });

    throw new Error(
      `Analytics request failed for ${url}. ${error.message}. Confirm FastAPI is running on ${API_BASE_URL} and CORS allows this frontend port.`,
    );
  }
}

export async function getDashboardAnalytics() {
  const [
    totalIncidents,
    cityDistribution,
    weatherDistribution,
    roadTypeDistribution,
    dashboardSummary,
  ] = await Promise.all([
    getJson("/analytics/total-incidents"),
    getJson("/analytics/city-distribution"),
    getJson("/analytics/weather-distribution"),
    getJson("/analytics/road-type-distribution"),
    getJson("/analytics/dashboard-summary"),
  ]);

  return {
    totalIncidents,
    cityDistribution,
    weatherDistribution,
    roadTypeDistribution,
    dashboardSummary,
  };
}
