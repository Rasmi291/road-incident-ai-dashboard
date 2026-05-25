export default function StatCard({ icon: Icon, label, value, accent }) {
  return (
    <section className="stat-card" style={{ "--accent": accent }}>
      <div className="stat-card__icon" aria-hidden="true">
        <Icon size={22} />
      </div>
      <div>
        <p>{label}</p>
        <strong>{value || "No data"}</strong>
      </div>
    </section>
  );
}
