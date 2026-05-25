export function normalizeValue(value) {
  return value === null || value === undefined || value === "" ? "Unknown" : String(value);
}

export function countBy(items, key) {
  return items.reduce((counts, item) => {
    const label = normalizeValue(item[key]);
    counts[label] = (counts[label] || 0) + 1;
    return counts;
  }, {});
}

export function distributionFromCounts(counts) {
  const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);

  return {
    labels: entries.map(([label]) => label),
    data: entries.map(([, count]) => count),
    items: entries.map(([label, count]) => ({ label, count })),
  };
}

export function topItem(distribution) {
  return distribution.items[0]?.label || "No data";
}

export function filterIncidents(incidents, filters, searchTerm) {
  const query = searchTerm.trim().toLowerCase();

  return incidents.filter((incident) => {
    const matchesFilters =
      (!filters.city || normalizeValue(incident.city) === filters.city) &&
      (!filters.weather_condition ||
        normalizeValue(incident.weather_condition) === filters.weather_condition) &&
      (!filters.road_type || normalizeValue(incident.road_type) === filters.road_type) &&
      (!filters.light_condition || normalizeValue(incident.light_condition) === filters.light_condition);

    if (!matchesFilters) {
      return false;
    }

    if (!query) {
      return true;
    }

    return [
      incident.incident_id,
      incident.city,
      incident.road_type,
      incident.weather_condition,
      incident.light_condition,
    ]
      .map(normalizeValue)
      .join(" ")
      .toLowerCase()
      .includes(query);
  });
}

export function uniqueOptions(incidents, key) {
  return [...new Set(incidents.map((incident) => normalizeValue(incident[key])))]
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b));
}

export function buildFilteredAnalytics(incidents) {
  const cityDistribution = distributionFromCounts(countBy(incidents, "city"));
  const weatherDistribution = distributionFromCounts(countBy(incidents, "weather_condition"));
  const roadTypeDistribution = distributionFromCounts(countBy(incidents, "road_type"));
  const lightDistribution = distributionFromCounts(countBy(incidents, "light_condition"));

  return {
    total: incidents.length,
    cityDistribution,
    weatherDistribution,
    roadTypeDistribution,
    lightDistribution,
    topCity: topItem(cityDistribution),
    topWeather: topItem(weatherDistribution),
    topRoadType: topItem(roadTypeDistribution),
  };
}

export function buildTrendDistribution(incidents) {
  const datedIncidents = incidents.filter((incident) => incident.incident_date);

  if (datedIncidents.length > 0) {
    return distributionFromCounts(countBy(datedIncidents, "incident_date"));
  }

  const bucketSize = Math.max(1, Math.ceil(incidents.length / 8));
  const counts = incidents.reduce((groups, _incident, index) => {
    const bucket = `Batch ${Math.floor(index / bucketSize) + 1}`;
    groups[bucket] = (groups[bucket] || 0) + 1;
    return groups;
  }, {});

  return {
    labels: Object.keys(counts),
    data: Object.values(counts),
    items: Object.entries(counts).map(([label, count]) => ({ label, count })),
  };
}

export function buildStackedRoadWeatherData(incidents) {
  const roadTypes = uniqueOptions(incidents, "road_type");
  const weatherTypes = uniqueOptions(incidents, "weather_condition").slice(0, 6);

  const datasets = weatherTypes.map((weather) => ({
    label: weather,
    data: roadTypes.map(
      (roadType) =>
        incidents.filter(
          (incident) =>
            normalizeValue(incident.road_type) === roadType &&
            normalizeValue(incident.weather_condition) === weather,
        ).length,
    ),
  }));

  return { labels: roadTypes, datasets };
}

export function generateAiInsights(analytics, trendDistribution) {
  const latestTrend = trendDistribution.items.at(-1)?.count || 0;
  const previousTrend = trendDistribution.items.at(-2)?.count || 0;
  const trendText =
    latestTrend > previousTrend
      ? "Incident volume is rising in the latest visible period."
      : latestTrend < previousTrend
        ? "Incident volume is easing in the latest visible period."
        : "Incident volume is stable across the latest visible periods.";

  return [
    `${analytics.topCity} is currently the highest affected city in the selected view.`,
    `${analytics.topWeather} is the most common weather condition linked with incidents.`,
    `${analytics.topRoadType} records the highest road-type concentration.`,
    trendText,
  ];
}
