const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8010";

export async function getAiSummary() {
  const url = `${API_BASE_URL}/ai/summary`;

  try {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Backend responded with ${response.status} ${response.statusText}`);
    }

    return response.json();
  } catch (error) {
    console.error("AI summary request failed", { url, apiBaseUrl: API_BASE_URL, error });
    throw new Error(
      `AI summary request failed for ${url}. ${error.message}. Check backend status and AI provider configuration.`,
    );
  }
}
