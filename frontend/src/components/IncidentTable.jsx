import { ChevronDown, ChevronLeft, ChevronRight, ChevronsUpDown } from "lucide-react";
import { useMemo, useState } from "react";

const columns = [
  "incident_id",
  "city",
  "road_type",
  "weather_condition",
  "light_condition",
];

const PAGE_SIZE = 10;

function formatHeader(column) {
  return column.replaceAll("_", " ");
}

function cellValue(incident, column) {
  return incident[column] || "Unknown";
}

export default function IncidentTable({ incidents }) {
  const [sortConfig, setSortConfig] = useState({ key: "incident_id", direction: "asc" });
  const [page, setPage] = useState(1);

  const sortedIncidents = useMemo(() => {
    return [...incidents].sort((first, second) => {
      const firstValue = cellValue(first, sortConfig.key).toLowerCase();
      const secondValue = cellValue(second, sortConfig.key).toLowerCase();
      const direction = sortConfig.direction === "asc" ? 1 : -1;
      return firstValue.localeCompare(secondValue) * direction;
    });
  }, [incidents, sortConfig]);

  const totalPages = Math.max(1, Math.ceil(sortedIncidents.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const pageIncidents = sortedIncidents.slice(startIndex, startIndex + PAGE_SIZE);
  const firstVisibleRow = sortedIncidents.length === 0 ? 0 : startIndex + 1;
  const lastVisibleRow = Math.min(startIndex + PAGE_SIZE, sortedIncidents.length);

  function handleSort(column) {
    setPage(1);
    setSortConfig((current) => ({
      key: column,
      direction: current.key === column && current.direction === "asc" ? "desc" : "asc",
    }));
  }

  function changePage(nextPage) {
    setPage(Math.min(Math.max(nextPage, 1), totalPages));
  }

  return (
    <section className="table-panel">
      <header>
        <div>
          <h2>Incident Records</h2>
          <p>
            Showing {firstVisibleRow}-{lastVisibleRow} of {incidents.length} filtered records
          </p>
        </div>
      </header>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              {columns.map((column) => (
                <th key={column}>
                  <button type="button" onClick={() => handleSort(column)}>
                    {formatHeader(column)}
                    {sortConfig.key === column ? (
                      <ChevronDown
                        className={sortConfig.direction === "desc" ? "sort-icon sort-icon--desc" : "sort-icon"}
                        size={15}
                      />
                    ) : (
                      <ChevronsUpDown size={15} />
                    )}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pageIncidents.length === 0 ? (
              <tr>
                <td className="table-empty" colSpan={columns.length}>
                  No incidents match the current filters or search. Clear filters to see all records.
                </td>
              </tr>
            ) : (
              pageIncidents.map((incident, index) => (
                <tr key={`${incident.id || incident.incident_id}-${index}`}>
                  {columns.map((column) => (
                    <td key={column}>{cellValue(incident, column)}</td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <footer className="table-pagination">
        <span>
          Page {safePage} of {totalPages}
        </span>
        <div>
          <button type="button" onClick={() => changePage(safePage - 1)} disabled={safePage === 1}>
            <ChevronLeft size={16} />
            Previous
          </button>
          <button type="button" onClick={() => changePage(safePage + 1)} disabled={safePage === totalPages}>
            Next
            <ChevronRight size={16} />
          </button>
        </div>
      </footer>
    </section>
  );
}
