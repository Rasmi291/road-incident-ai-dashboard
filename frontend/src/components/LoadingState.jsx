export default function LoadingState() {
  return (
    <main className="dashboard-shell dashboard-shell--loading">
      <div className="dashboard-header skeleton-header">
        <div>
          <div className="skeleton-line skeleton-line--short" />
          <div className="skeleton-line skeleton-line--title" />
        </div>
      </div>
      <div className="loading-grid">
        <div />
        <div />
        <div />
        <div />
      </div>
      <div className="loading-layout">
        <div />
        <div />
        <div />
      </div>
    </main>
  );
}
