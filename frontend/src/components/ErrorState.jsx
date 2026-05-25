import { AlertTriangle } from "lucide-react";

export default function ErrorState({ message, onRetry }) {
  return (
    <main className="dashboard-shell">
      <section className="error-state">
        <AlertTriangle size={28} />
        <div>
          <h1>Unable to load dashboard</h1>
          <p>{message}</p>
          <small>Check that FastAPI is running and the frontend API URL matches the backend port.</small>
        </div>
        <button type="button" onClick={onRetry}>
          Retry
        </button>
      </section>
    </main>
  );
}
