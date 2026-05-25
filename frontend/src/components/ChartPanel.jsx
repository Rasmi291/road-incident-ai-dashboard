export default function ChartPanel({ title, children }) {
  return (
    <section className="chart-panel">
      <header>
        <h2>{title}</h2>
      </header>
      <div className="chart-panel__body">{children}</div>
    </section>
  );
}
