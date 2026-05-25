const filters = [
  { name: "city", label: "City", optionKey: "cities" },
  { name: "weather_condition", label: "Weather", optionKey: "weatherConditions" },
  { name: "road_type", label: "Road Type", optionKey: "roadTypes" },
  { name: "light_condition", label: "Light", optionKey: "lightConditions" },
];

export default function FilterPanel({ appliedCount, values, options, onChange, onReset }) {
  return (
    <section className={appliedCount > 0 ? "filter-panel filter-panel--active" : "filter-panel"}>
      <div>
        <h2>Filters</h2>
        <p>
          {appliedCount > 0
            ? `${appliedCount} filter${appliedCount === 1 ? "" : "s"} applied`
            : "Refine every card, chart, and row."}
        </p>
      </div>
      <div className="filter-panel__controls">
        {filters.map((filter) => (
          <label key={filter.name}>
            <span>{filter.label}</span>
            <select
              value={values[filter.name]}
              onChange={(event) => onChange(filter.name, event.target.value)}
            >
              <option value="">All</option>
              {options[filter.optionKey].map((option) => (
                <option value={option} key={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
        ))}
        <button type="button" onClick={onReset}>
          Reset
        </button>
      </div>
    </section>
  );
}
