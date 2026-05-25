const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8010";
const PAGE_SIZE = 500;

async function getJson(path) {
  const url = `${API_BASE_URL}${path}`;

  try {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Backend responded with ${response.status} ${response.statusText}`);
    }

    return response.json();
  } catch (error) {
    console.error("Incidents API request failed", { url, apiBaseUrl: API_BASE_URL, error });
    throw new Error(
      `Incidents request failed for ${url}. ${error.message}. Check backend status, API port, and CORS.`,
    );
  }
}

export async function getAllIncidents() {
  const incidents = [];
  let offset = 0;

  // The backend supports pagination, so this keeps loading until the final page.
  while (true) {
    const page = await getJson(`/incidents/?limit=${PAGE_SIZE}&offset=${offset}`);
    incidents.push(...page);

    if (page.length < PAGE_SIZE) {
      break;
    }

    offset += PAGE_SIZE;
  }

  return incidents;
}
