import { BrainCircuit, RefreshCw, Sparkles } from "lucide-react";

function formatTime(value) {
  if (!value) {
    return "Waiting for AI";
  }

  return new Intl.DateTimeFormat(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(value);
}

export default function AiSummary({ error, isLoading, lastUpdated, summary, onRefresh }) {
  const insights = summary?.insights || [];
  const recommendations = summary?.recommendations || [];

  return (
    <section className="ai-summary">
      <header>
        <BrainCircuit size={22} />
        <div>
          <h2>AI Analytics Summary</h2>
          <p>Live generated insights from backend incident analytics.</p>
        </div>
        <button type="button" onClick={onRefresh} disabled={isLoading}>
          <RefreshCw className={isLoading ? "spin" : ""} size={16} />
          {isLoading ? "Generating" : "Refresh AI"}
        </button>
      </header>

      {isLoading && !summary ? (
        <div className="ai-summary__loading">
          <div />
          <div />
          <div />
        </div>
      ) : null}

      {error ? (
        <div className="ai-summary__error">
          <strong>AI summary unavailable.</strong>
          <span>{error}</span>
        </div>
      ) : null}

      {summary ? (
        <>
          <article className="ai-summary__card">
            <Sparkles size={18} />
            <div>
              <strong>{summary.summary}</strong>
              <p>
                Provider: {summary.provider}
                {summary.model ? ` / ${summary.model}` : ""} / Updated {formatTime(lastUpdated)}
              </p>
            </div>
          </article>

          <div className="ai-summary__grid">
            <div>
              <h3>Insights</h3>
              <ul>
                {insights.map((insight) => (
                  <li key={insight}>{insight}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3>Recommendations</h3>
              <ul>
                {recommendations.map((recommendation) => (
                  <li key={recommendation}>{recommendation}</li>
                ))}
              </ul>
            </div>
          </div>
        </>
      ) : null}
    </section>
  );
}
